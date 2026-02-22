import { readFileSync, writeFileSync, mkdirSync } from 'fs';
import { join } from 'path';
import { DOMParser } from '@xmldom/xmldom';
import { SignedXml } from 'xml-crypto';
import signpdf from '@signpdf/signpdf';
import * as fs from 'fs';
import { readdir, stat } from 'fs/promises';
import { v4 as uuidv4 } from 'uuid';
import { format } from 'date-fns';
import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import CDACeSignSigner from './signer';
import { Document } from '@/sharedinterfaces/document/document.interface';
import { findLicenseByApplicationId, updateLicensebyLicenseId } from '@/actions/license/license';
import { setSessionVariablesForSystem } from '@/actions/utils/rls/setSessionVariables';
import {
    findLatestApplicationStatusByApplicationId,
    isCancellationAmendment,
} from '@/actions/applicationStatus/applicationStatus';
import { prisma } from '@/prismaprisma';
import { ApplicationStageStatus, FormStatus, License } from '@prisma/client';
import { findApplicationFormById } from '@/actions/applicationForm/applicationForm';
import { processApplicationStatusSmsForApplicant } from '@/actions/utils/sms/smsTemplateDetails';
import { preAuthorizeStaff } from '@/actions/staff/authorizeStaff';
import { NodeCacheWrapper } from '@/actions/utils/cache/nodeCache';
import { createCache } from '@/actions/utils/cache/cache';
import { ActionsTaken, StepStatus } from '@/sharedinterfaces/applicationStatus/applicationStatus.interface';
import { findApplicationByID } from '@/actions/application/application';
import { SubCategory, Type } from '@/sharedutilities/enum/type';
import { Department } from '@/sharedutilities/enum/department';
import { X509Certificate } from '@peculiar/x509';
import { strictNameMatch } from '../../../components/utils/helpers';

// Configuration
const CERT_PATH = join(process.cwd(), 'src', 'actions', 'utils', 'eSign', 'certs', 'asp-cert.pem');
const UPLOAD_ROOT_PATH = process.env.APPLICATION_UPLOAD_DIR;

const globalCache = globalThis as unknown as { cache?: Cache & NodeCacheWrapper };

const getCache = (): Cache & NodeCacheWrapper => {
    if (!globalCache.cache) {
        const cacheType = process.env.CACHE_TYPE || 'memory';
        globalCache.cache = createCache(cacheType as 'redis' | 'memory') as Cache & NodeCacheWrapper;
        console.debug('[Cache] Initialized global cache instance');
    } else {
        console.debug('[Cache] Reusing global cache instance');
    }
    return globalCache.cache;
};

const cache: Cache & NodeCacheWrapper = getCache();

const calculateFertilizerValidity = (license: License, applicationForm: any): Date => {
    let baseDate = new Date(); // Default start date: Today (for New licenses or Expired Renewals)

    // Debug Log
    console.log('eSign Callback: Calc Validity Inputs', { subCategory: applicationForm.subCategory, type: applicationForm.type, licenseValidity: license?.validity });

    // For Amendment, preserve the existing validity of the license (do not recalculate)
    if ((applicationForm.type === Type.AMMENDMENT || applicationForm.type === 'AMMENDMENT' || applicationForm.type === 'Amendment') && license?.validity) {
        console.log('eSign Callback: Amendment detected, preserving existing validity:', license.validity);
        return new Date(license.validity);
    }

    // Check if it is a Renewal and the license is still active
    // We strictly check for RENEWAL type to avoid using validity from a NEW license (if ever set)
    // Relaxed check for string
    // if ((applicationForm.type === Type.RENEWAL || applicationForm.type === 'RENEWAL' || applicationForm.type === 'Renewal') && license && license.validity) {
    //     const oldExpiry = new Date(license.validity);
    //     // If Old Expiry is in the future (Active), start from the next day to maintain continuity
    //     if (oldExpiry > new Date()) {
    //         baseDate = new Date(oldExpiry);
    //         // Removed +1 day offset to align with user requirement (Result: 30.01.2031)
    //         // baseDate.setDate(baseDate.getDate() + 1); 
    //     }
    // }

    // Check if it is a Renewal - ALWAYS extend from existing license validity date
    if ((applicationForm.type === Type.RENEWAL || applicationForm.type === 'RENEWAL' || applicationForm.type === 'Renewal') && license && license.validity) {
        console.log('✅ RENEWAL: Extending from existing license validity date');
        baseDate = new Date(license.validity);  // Always use existing expiry date as base
    }


    // Determine duration based on subcategory
    let durationYears = 5;
    if (applicationForm.subCategory === SubCategory.MANUFACTURING_F_LICENSE) {
        durationYears = 3;
    }

    // Calculate End Date: Start Date + Duration - 1 Day
    baseDate.setFullYear(baseDate.getFullYear() + durationYears);
    baseDate.setDate(baseDate.getDate() - 1);

    return baseDate;
};


export async function POST(req: NextRequest) {
    //   console.log('Request headers:', Object.fromEntries(req.headers.entries()));

    try {
        let result;
        console.log('Received eSign callback request');
        const formData = await req.formData();
        // console.log('Form data received:', formData);

        const eSignResponse = formData.get('eSignResponse') as string;
        const espTxnID = formData.get('espTxnID') as string;
        console.log('eSignResponse:', eSignResponse);
        console.log('espTxnID:', espTxnID);
        const jwt = (await cookies()).get('jwt')?.value;
        console.log('JWT from cookie:', jwt);

        if (!jwt) {
            return NextResponse.json({ error: 'Unauthorized: Missing session token' }, { status: 401 });
        }
        try {
            result = await preAuthorizeStaff(jwt);
        } catch (authError: any) {
            console.error('JWT verification failed:', authError.message || authError);
            return NextResponse.json({ error: 'Unauthorized: Invalid token' }, { status: 401 });
        }

        const applicationStatus = await findLatestApplicationStatusByApplicationId(espTxnID);
        console.log(applicationStatus, 'aplicationStataus');
        if (!applicationStatus) {
            throw new Error('Application is already Approved');
        }
        if (applicationStatus?.processedById !== result.id) {
            throw new Error('Access Denied');
        }

        const cacheKey = `eSign:${espTxnID}`;
        // console.log('Cache key:', cacheKey, 'ESP Transaction ID:', espTxnID);

        let token: string | null;

        try {
            token = (await cache.get(cacheKey)) as string | null;

            if (!token) {
                console.error('Unauthorized: Cache miss for key', cacheKey);
                return NextResponse.json({ error: 'Unauthorized: Invalid or expired token' }, { status: 401 });
            }

            if (token !== espTxnID) {
                console.error(`Unauthorized: Token mismatch. Expected ${espTxnID}, got ${token}`);
                return NextResponse.json({ error: 'Unauthorized: Invalid token' }, { status: 401 });
            }
        } catch (cacheError) {
            console.error('Internal server error: Cache access failed', cacheError);
            return NextResponse.json({ error: 'Internal server error: Cache access failed' }, { status: 500 });
        }

        if (!eSignResponse || !espTxnID) {
            return NextResponse.json({ error: 'Missing eSignResponse or espTxnID' }, { status: 400 });
        }

        // Parse XML response
        const parser = new DOMParser();
        const doc = parser.parseFromString(eSignResponse, 'application/xml');

        const esignRespElement = doc.getElementsByTagName('EsignResp')[0];
        const txn = esignRespElement.getAttribute('txn');
        const status = esignRespElement.getAttribute('status');

        if (!txn || txn !== espTxnID) {
            console.log('Invalid eSignResponse');
            return NextResponse.json({ error: 'Unauthorized: Invalid eSignResponse' }, { status: 401 });
        }

        let signerName = 'Unknown';
        let signerInfo = {};
        const certElement = doc.getElementsByTagName('UserX509Certificate')[0];
        function normalizeField(value?: string | string[]): string | undefined {
            if (!value) return undefined;
            return Array.isArray(value) ? value[0] : value;
        }

        if (certElement?.textContent) {
            try {
                const base64Cert = certElement.textContent.replace(/\s+/g, '');
                const pem = `-----BEGIN CERTIFICATE-----\n${base64Cert.match(/.{1,64}/g)?.join('\n')}\n-----END CERTIFICATE-----`;

                const cert = new X509Certificate(pem);
                const cn = normalizeField(cert.subjectName.getField('CN'));
                const serial = normalizeField(cert.subjectName.getField('SERIALNUMBER'));
                signerName = cn || serial || 'Unknown';

                signerInfo = {
                    name: signerName,
                    organization: normalizeField(cert.subjectName.getField('O')) || 'N/A',
                    state: normalizeField(cert.subjectName.getField('ST')) || 'N/A',
                    country: normalizeField(cert.subjectName.getField('C')) || 'N/A',
                    serial: cert.serialNumber,
                };

                if (strictNameMatch(result?.name || '', signerName)) {
                    // Verify XML Signature
                    const sig = new SignedXml();
                    sig.publicCert = readFileSync(CERT_PATH, 'utf8');
                    sig.loadSignature(
                        doc.getElementsByTagNameNS('http://www.w3.org/2000/09/xmldsig#', 'Signature')[0] as unknown as Node
                    );
                    // const isValid = sig.checkSignature(eSignResponse);
                    // console.log('Signature valid:', isValid);

                    // if (!isValid) {
                    //   console.error('Signature validation errors:', sig);
                    //   return NextResponse.json({ error: 'Invalid signature from C-DAC' }, { status: 400 });
                    // }

                    // Save XML response
                    if (!UPLOAD_ROOT_PATH) {
                        throw new Error('UPLOAD_ROOT_PATH is not defined');
                    }

                    mkdirSync(UPLOAD_ROOT_PATH, { recursive: true });

                    const pdfPath = join(UPLOAD_ROOT_PATH, `${espTxnID}`);
                    const subDirectoryPath = join(pdfPath, 'license');
                    const xmlPath = join(subDirectoryPath, `response_${txn || espTxnID}.xml`);

                    writeFileSync(xmlPath, eSignResponse);

                    if (status === '1') {
                        const partialName = `${espTxnID}_license_unsigned`;
                        const files = await readdir(subDirectoryPath);
                        const matchingFiles = files.filter((file) => file.endsWith('.pdf') && file.includes(partialName));

                        if (!matchingFiles.length) {
                            throw new Error(`No unsigned PDF found for txn ID: ${espTxnID}`);
                        }
                        let fileName;
                        if (matchingFiles.length === 1) {
                            fileName = matchingFiles[0];
                        } else {
                            // Filenames start with 'yyyyMMdd-HHmmss', e.g., "20251017-105247_..."
                            // We extract this timestamp to sort accurately.
                            matchingFiles.sort((a, b) => {
                                const getTimestamp = (fileName: string) => {
                                    const parts = fileName.split('_');
                                    return parts.length > 0 ? parts[0] : ''; // Returns "20251017-105247"
                                };

                                const timestampA = getTimestamp(a);
                                const timestampB = getTimestamp(b);

                                // Sort descending (latest time first)
                                // "20251017-105247" > "20251017-105000"
                                if (timestampA < timestampB) return 1;
                                if (timestampA > timestampB) return -1;
                                return 0;
                            });
                            fileName = matchingFiles[0];

                            if (matchingFiles.length > 1) {
                                console.log(`Multiple files found, selected latest based on timestamp: ${fileName}`);
                            }
                        }




                        const unSignedPDFPath = join(subDirectoryPath, fileName);

                        const formattedDate = format(new Date(), 'yyyyMMdd-HHmmss');
                        const outputFileName = `${formattedDate}_${espTxnID}_license_signed.pdf`;
                        const outputPath = join(subDirectoryPath, outputFileName);

                        const pdfBuffer = readFileSync(unSignedPDFPath);

                        const signer = createCdacSigner(xmlPath);
                        const signedPdf = await signpdf.sign(pdfBuffer, signer);

                        console.log('PDF sign injected successfully');
                        writeFileSync(outputPath, signedPdf);

                        const document: Document = {
                            id: uuidv4(),
                            name: 'signed_license_document',
                            url: outputFileName,
                            label: '',
                        };

                        await setSessionVariablesForSystem();
                        const license = await findLicenseByApplicationId(espTxnID);
                        const exApplication = await findApplicationByID(espTxnID);
                        const isCancellation = await isCancellationAmendment(exApplication.amendmentData);
                        if (exApplication.applicationForm.type === Type.AMMENDMENT && isCancellation) {
                            //cancellationOfLicense
                            let applicationFormData = JSON.parse(JSON.stringify(exApplication.formData));
                            applicationFormData.licenseDoc = document;
                            const updatedApplication = await prisma.application.update({
                                where: { id: espTxnID },
                                data: {
                                    formData: JSON.parse(JSON.stringify(applicationFormData)),
                                    existingLicenseId: license.id,
                                    status: FormStatus.APPROVED,
                                },
                            });
                            console.log('Application status updated successfully');
                            const licenseData = JSON.parse(JSON.stringify(license.licenseData));
                            licenseData.licenseDoc = document;
                            licenseData.eSigned = true;

                            license.licenseData = JSON.parse(JSON.stringify(licenseData));
                            let cancelledLicense = await updateLicensebyLicenseId(license, FormStatus.CANCELLED);
                            if (!cancelledLicense) {
                                throw new Error('License not found');
                            } else {
                                if (applicationStatus) {
                                    let actionsTaken: ActionsTaken = JSON.parse(JSON.stringify(applicationStatus.actionTaken));
                                    actionsTaken.status = StepStatus.APPROVED;
                                    const updatedApplicationStatus = await prisma.applicationStatus.update({
                                        where: {
                                            id: applicationStatus.id,
                                            isDeleted: false,
                                        },
                                        data: {
                                            verificationData: applicationStatus.verificationData
                                                ? JSON.parse(JSON.stringify(applicationStatus.verificationData))
                                                : null,
                                            actionTaken: applicationStatus.actionTaken
                                                ? JSON.parse(JSON.stringify(actionsTaken))
                                                : null,
                                            status: ApplicationStageStatus.COMPLETED,
                                            updatedTimeStamp: new Date(),
                                        },
                                    });

                                    // console.log('Application status updated successfully', updatedApplicationStatus);
                                }

                                if (updatedApplication) {
                                    const applicationForm = await findApplicationFormById(updatedApplication.applicationFormId);
                                    await processApplicationStatusSmsForApplicant(
                                        updatedApplication,
                                        applicationForm,
                                        license.licenseNumber
                                    );
                                }
                                console.log('License cancelled successfully');
                                return NextResponse.json({
                                    success: true,
                                    transactionId: txn || espTxnID,
                                    signedPdfPath: outputFileName,
                                });
                            }
                        }
                        const licenseData = JSON.parse(JSON.stringify(license.licenseData));
                        licenseData.licenseDoc = document;
                        licenseData.eSigned = true;

                        license.licenseData = JSON.parse(JSON.stringify(licenseData));
                        const updatedLicense = await updateLicensebyLicenseId(license);

                        if (!updatedLicense) {
                            throw new Error('License update failed');
                        }

                        let finalApplication;
                        if (updatedLicense) {
                            const updatedFormData = JSON.parse(JSON.stringify(exApplication.formData));
                            // added this document for the history purpose in applicant my license page
                            // we can show the license pdfs as per the application's history not with
                            // the latest pdf while checking the license history in my license tab.
                            updatedFormData.licenseDoc = document;
                            finalApplication = await prisma.application.update({
                                where: { id: espTxnID },
                                data: {
                                    formData: JSON.parse(JSON.stringify(updatedFormData)),
                                    existingLicenseId: license.id,
                                    status: FormStatus.APPROVED,
                                },
                            });
                            console.log('Application status updated successfully');
                        }

                        if (applicationStatus) {
                            let actionsTaken: ActionsTaken = JSON.parse(JSON.stringify(applicationStatus.actionTaken));
                            actionsTaken.status = StepStatus.APPROVED;
                            const updatedApplicationStatus = await prisma.applicationStatus.update({
                                where: {
                                    id: applicationStatus.id,
                                    isDeleted: false,
                                },
                                data: {
                                    verificationData: applicationStatus.verificationData
                                        ? JSON.parse(JSON.stringify(applicationStatus.verificationData))
                                        : null,
                                    actionTaken: applicationStatus.actionTaken ? JSON.parse(JSON.stringify(actionsTaken)) : null,
                                    status: ApplicationStageStatus.COMPLETED,
                                    updatedTimeStamp: new Date(),
                                },
                            });

                            // console.log('Application status updated successfully', updatedApplicationStatus);
                        }

                        const applicationForm = await findApplicationFormById(exApplication.applicationFormId);

                        if (applicationForm.department === Department.FERTILIZERS) {
                            const newValidity = calculateFertilizerValidity(license, applicationForm);

                            await prisma.license.update({
                                where: { id: license.id },
                                data: {
                                    validity: newValidity,
                                },
                            });
                        }

                        if (finalApplication) {
                            try {
                                const applicationForm = await findApplicationFormById(finalApplication.applicationFormId);
                                await processApplicationStatusSmsForApplicant(
                                    finalApplication,
                                    applicationForm,
                                    license.licenseNumber
                                );
                            } catch (smsError) {
                                console.error('Failed to send SMS:', smsError);
                                // Do not fail the request if SMS fails
                            }
                        }

                        const htmlContent = `
                        <html>
                          <body>
                            <script>
                              window.opener.postMessage({ 
                                type: 'ESIGN_SUCCESS', 
                                transactionId: '${txn || espTxnID}', 
                                signedPdfPath: '${outputFileName}' 
                              }, '*');
                              window.close();
                            </script>
                            <p>eSign Successful. Closing window...</p>
                          </body>
                        </html>
                        `;
                        return new NextResponse(htmlContent, {
                            status: 200,
                            headers: { 'Content-Type': 'text/html' },
                        });
                    }
                } else {
                    console.warn(`Signer name mismatch. Signer: ${signerName}, User: ${result.name}`);
                    const htmlContent = `
        <html>
          <body>
            <script>
              window.opener.postMessage({
                type: 'ESIGN_ERROR',
                message:"Aadhaar Name (${signerName}) doesn't match with the AGile User (${result.name}). Please verify and try again."
              }, '*');
              window.close();
            </script>
            <p>Validation Failed. Closing window...</p>
          </body>
        </html>
        `;

                    return new NextResponse(htmlContent, {
                        status: 200, // Return 200 so browser renders the HTML
                        headers: { 'Content-Type': 'text/html' },
                    });
                }
            } catch (err) {
                console.warn('Could not extract signer name from certificate', err);
            }
        }
    } catch (err: any) {
        console.error('eSign callback error:', err);
        const errorMessage = err instanceof Error ? err.message : 'Internal server error';
        const htmlContent = `
        <html><body>
          <script>
            console.error("eSign Error:", "${errorMessage.replace(/"/g, '\\"')}");
            window.opener.postMessage({ type: 'ESIGN_ERROR', message: "${errorMessage.replace(/"/g, '\\"')}" }, '*');
            window.close();
          </script>
        </body></html>`;
        return new NextResponse(htmlContent, { status: 200, headers: { 'Content-Type': 'text/html' } });
    }
}

const createCdacSigner = (xmlPath: string): CDACeSignSigner => {
    const xml = fs.readFileSync(xmlPath, 'utf-8');
    const base64 = xml.match(/<DocSignature[^>]*>([^<]+)<\/DocSignature>/)?.[1];

    if (!base64) {
        throw new Error('❌ No <DocSignature> found in XML');
    }

    const pkcs7 = Buffer.from(base64, 'base64');
    return new CDACeSignSigner(pkcs7);
};
