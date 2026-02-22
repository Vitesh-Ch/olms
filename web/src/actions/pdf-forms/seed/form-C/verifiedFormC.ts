// src/actions/pdf-forms/seed/form-C/verifiedFormC.ts
'use server';

import { getSafeFilePath } from '@/actions/documents/uploadedImage';
import { readFile, stat } from 'fs/promises';
import { PDFDocument, StandardFonts } from 'pdf-lib';
import { preAuthorizeApplicant } from '@/actions/applicant/authorizeApplicant';
import { findLicenseByID } from '@/actions/license/license';
import { findApplicationByID, updateApplication } from '@/actions/application/application';
import { SeedsDistrictFormData } from '@/sharedinterfaces/seeds/district/seedsDistrictFormData';
import { SeedsStateNotifiedFormData } from '@/sharedinterfaces/seeds/state/seedsStateNotifiedFormData';
import { SeedsStateNonNotifiedFormData } from '@/sharedinterfaces/seeds/state/seedsStateNonNotifiedFormData';
import { SeedsStateBothFormData } from '@/sharedinterfaces/seeds/state/both/seedsStateBothFormData.interface';
import { savePdf } from '@/components/utils/getPdf';
import {
    RenewalDistrictDocs,
    SeedsRenewalApplication,
    StateRenewalDocs,
} from '@/sharedinterfaces/seeds/renewal/renewalAmendment';
import { Level } from '@/sharedutilities/enum/level';
import { getPdfJsLib } from '@/lib/pdfJs';

export const generateVerifiedFormC = async (
    id: string,
    applicationId: string,
    fileName: string,
    token: string,
    level: string
) => {
    try {
        if (!id || !applicationId || !fileName || !token || !level) {
            return null;
        }

        await preAuthorizeApplicant(token);

        let filePath = '';
        try {
            filePath = await getSafeFilePath(fileName);
            await stat(filePath); // Ensure file exists
        } catch (error) {
            console.error(`File not found or inaccessible: ${filePath}`);
            throw new Error(`File not found: ${fileName}`);
        }

        const license = await findLicenseByID(id);
        let renewalApplication = await findApplicationByID(applicationId);
        const application = license.licenseData as
            | SeedsDistrictFormData
            | SeedsStateNotifiedFormData
            | SeedsStateNonNotifiedFormData
            | SeedsStateBothFormData
            | null;

        const applicantName = application?.applicantDetails.fullName;

        // Load the existing PDF
        const existingPdfBytes = await readFile(filePath);
        const pdfDoc = await PDFDocument.load(existingPdfBytes);

        // Embed fonts
        const regularFont = await pdfDoc.embedFont(StandardFonts.TimesRoman);

        // Get the first page
        let page = pdfDoc.getPage(0);
        let { width, height } = page.getSize();
        const lineHeight = 16;
        const marginBottom = 50;
        let yPosition = height - 50;

        // Sanitize text
        const sanitizeText = (text: string) => text.replace(/\n/g, ' ').replace(/\s+/g, ' ').trim();

        // Add new page if needed
        const addNewPage = () => {
            const newPage = pdfDoc.addPage([595, 842]);
            ({ width, height } = newPage.getSize());
            yPosition = height - 50;
            page = newPage;
            return newPage;
        };
        const formatDate = async (date: string | number | Date): Promise<string> => {
            const d = new Date(date);
            if (isNaN(d.getTime())) throw new Error('Invalid date');
            const day = String(d.getDate()).padStart(2, '0');
            const month = String(d.getMonth() + 1).padStart(2, '0');
            return `${day}-${month}-${d.getFullYear()}`;
        };
        // Draw text with wrapping
        const drawText = (text: string, x: number, size = 12, font = regularFont, maxWidth?: number, indent = 0) => {
            text = text.replace(/\t/g, ' ').trim();
            if (yPosition <= marginBottom) {
                addNewPage();
            }

            const cleanText = sanitizeText(text);

            if (maxWidth) {
                const words = cleanText.split(' ');
                let line = '';
                let isFirstLine = true;

                for (const word of words) {
                    const testLine = line + word + ' ';
                    const currentX = isFirstLine ? x + indent : x;
                    const currentMaxWidth = isFirstLine ? maxWidth - indent : maxWidth;
                    const testWidth = font.widthOfTextAtSize(testLine, size);

                    if (testWidth > currentMaxWidth && line !== '') {
                        page.drawText(line.trim(), {
                            x: currentX,
                            y: yPosition,
                            size,
                            font,
                        });
                        yPosition -= lineHeight;
                        line = word + ' ';
                        isFirstLine = false;

                        if (yPosition <= marginBottom) {
                            addNewPage();
                        }
                    } else {
                        line = testLine;
                    }
                }

                if (line.trim()) {
                    const finalX = isFirstLine ? x + indent : x;
                    page.drawText(line.trim(), {
                        x: finalX,
                        y: yPosition,
                        size,
                        font,
                    });
                    yPosition -= lineHeight;
                }
            } else {
                page.drawText(cleanText, {
                    x: x + indent,
                    y: yPosition,
                    size,
                    font,
                });
                yPosition -= lineHeight;
            }
        };

        // === TEXT EXTRACTION FOR POSITIONING ===
        const arrayBuffer = existingPdfBytes.buffer.slice(
            existingPdfBytes.byteOffset,
            existingPdfBytes.byteOffset + existingPdfBytes.byteLength
        );

        const lines = await getLines(arrayBuffer as ArrayBuffer);
        // const lines = text.split(' ').join(' ').split('\n'); // Normalize whitespace
        let applicantDetailsFound = false;
        let estimatedYPosition = height - 100;

        // Estimate yPosition based on text content
        for (let i = 0; i < lines.length; i++) {
            if (lines[i].includes('Full name and address of the applicant(s):')) {
                applicantDetailsFound = true;
                estimatedYPosition -= (i + 1) * lineHeight;
                break;
            }
        }

        yPosition = applicantDetailsFound ? estimatedYPosition - 70 : 300;

        const signatureX = 370;
        const signatureMaxWidth = 170;
        const indentFirstLine = 0;

        const newDate = await formatDate(new Date());

        drawText('Digitally signed By', signatureX, 12, regularFont);
        drawText(`Mr/Mrs ${applicantName || ''}`.trim(), signatureX, 12, regularFont, signatureMaxWidth, indentFirstLine);
        drawText(
            `ph: ${application?.applicantDetails.mobileNumber || ''}`.trim(),
            signatureX,
            12,
            regularFont,
            signatureMaxWidth,
            indentFirstLine
        );
        drawText(newDate, signatureX, 12, regularFont, signatureMaxWidth, indentFirstLine);

        // Save PDF
        const pdfBytes = await pdfDoc.save();
        const document = await savePdf(pdfBytes, 'Form-C', applicationId);

        let renewalData: SeedsRenewalApplication = JSON.parse(JSON.stringify(renewalApplication.renewalData));
        let districtDocs: RenewalDistrictDocs | StateRenewalDocs;

        if (level === Level.DISTRICT) {
            districtDocs = renewalData.formData.requiredDocsForDistrict ??= {};
        } else {
            districtDocs = renewalData.formData.requiredDocsForState ??= {};
        }

        districtDocs.applicationInFormC = [document];

        if (level === Level.DISTRICT) {
            renewalData.formData.requiredDocsForDistrict = JSON.parse(JSON.stringify(districtDocs));
        } else {
            renewalData.formData.requiredDocsForState = JSON.parse(JSON.stringify(districtDocs));
        }
        renewalData.formData.isVerified = true;
        if (renewalData.formData.requiredDocsForDistrict && level === Level.DISTRICT) {
            renewalData.formData.requiredDocsForDistrict.applicationInFormC = [document];
        }
        if (renewalData.formData.requiredDocsForState && level === Level.STATE) {
            renewalData.formData.requiredDocsForState.applicationInFormC = [document];
        }

        renewalApplication.renewalData = JSON.parse(JSON.stringify(renewalData));
        await updateApplication(applicationId, JSON.parse(JSON.stringify(renewalApplication)));
        return document.url;
    } catch (error) {
        console.error('Error generating PDF:', error);
        throw new Error('Failed to generate PDF');
    }
};

export const getLines = async (arrayBuffer: ArrayBuffer): Promise<string[]> => {
    const pageLines: Record<number, string> = {};

    try {
        const typedArray = new Uint8Array(arrayBuffer);
        // --- KEY CHANGE: AWAIT the getPdfJsLib() call ---
        const pdfjsLib = await getPdfJsLib(); // Get the actual module object
        // ADD THESE CONFIG OPTIONS FOR NODE COMPATIBILITY
        const pdf = await pdfjsLib.getDocument({
            data: typedArray,
            useWorkerFetch: false, // Disable worker fetch in Node
            isEvalSupported: false, // Disable eval for security
            useSystemFonts: true, // Improve text extraction
        }).promise;

        const page = await pdf.getPage(1);
        const textContent = await page.getTextContent();

        for (const item of textContent.items) {
            if (!('str' in item)) continue;
            const text = item.str.trim();
            if (!text) continue;

            const y = Math.round(item.transform[5]);
            pageLines[y] = (pageLines[y] || '') + ' ' + text;
        }

        return Object.keys(pageLines)
            .map(Number)
            .sort((a, b) => b - a)
            .map((y) => pageLines[y].trim())
            .filter((line) => line.length > 0);
    } catch (error) {
        console.error('PDF text extraction failed:', error);
        return [];
    }
};
