'use server'
import { writeFileSync, mkdirSync } from 'fs';
import { join } from 'path';
import { PDFDocument } from 'pdf-lib';
import { pdflibAddPlaceholder } from '@signpdf/placeholder-pdf-lib';
import { createHash } from 'crypto';
import { convertBuffer, removeTrailingNewLine, findByteRange } from '@signpdf/utils';
import { format } from "date-fns";
import { inspect } from 'util';
import { computeDigestForPlaceholder, signXmlWithCrypto } from './eSign';
const baseURL = process.env.BASE_URL;
const ASP_ID = process.env.ASP_ID;
const ESP_URL = process.env.ESP_URL;
const RESPONSE_URL = `${baseURL}/api/esign-callback/inspection`;
const KEY_PATH = join(process.cwd(), 'src', 'actions', 'utils', 'eSign', 'certs', 'asp-key.pem');
const UPLOAD_ROOT_PATH = process.env.APPLICATION_UPLOAD_DIR;

export const getInspectionHashXML = async (pdfBuffer: Buffer, authMode: string, aspTxnID: string, fileNameKey: string, applicationId: string) => {
    try {
        console.log('Received eSign POST request', aspTxnID);

        if (!pdfBuffer) {
            throw new Error('Missing required fields');
        }

        const pdfDoc = await PDFDocument.load(pdfBuffer);
        const firstPage = pdfDoc.getPages()[0];
        console.log('PDF loaded successfully');
        await pdflibAddPlaceholder({
            pdfDoc,
            pdfPage: firstPage,
            reason: 'CDAC eSign',
            name: 'CDAC',
            location: 'India',
            contactInfo: 'support@cdac.in',
            signatureLength: 20000,
        });

        const pdfWithPlaceholder = await pdfDoc.save();

        if (!UPLOAD_ROOT_PATH) {
            throw new Error('UPLOAD_ROOT_PATH is not defined');
        }
        // Step 1: Define paths
        const pdfPath = join(UPLOAD_ROOT_PATH!, applicationId); // base directory
        const subPath = join(pdfPath!, 'inspection'); // base directory
        const formattedDate = format(new Date(), "yyyyMMdd-HHmmss");
        const fileName = `${formattedDate}_${applicationId}_${aspTxnID}_inspection_${fileNameKey}.pdf`;
        // Step 2: Create directories if they don't exist
        mkdirSync(subPath, { recursive: true });

        // Step 3: Generate filename and full path
        const unsignedPath = join(subPath, fileName);

        // Step 4: Write the file
        writeFileSync(unsignedPath, pdfWithPlaceholder);

        const fileHash = await computeDigestForPlaceholder(pdfWithPlaceholder);
        const ts = new Date(new Date().getTime() + 5.5 * 3600 * 1000).toISOString().replace(/\.\d{3}Z$/, '');

        const unsignedXml = `
        <Esign ver="2.1" sc="Y" ts="${ts}" txn="${aspTxnID}" ekycId="" ekycIdType="A" aspId="${ASP_ID}" AuthMode="${authMode}" responseSigType="pkcs7" responseUrl="${RESPONSE_URL}">
          <Docs>
            <InputHash id="1" hashAlgorithm="SHA256" docInfo="My Document">${fileHash}</InputHash>
          </Docs>
        </Esign>`;

        const signedXml = await signXmlWithCrypto(unsignedXml);
        console.log("Signed xmlsuccessfully in eSign POST handler", signedXml, ESP_URL, aspTxnID);

        return { signedXml, espUrl: ESP_URL, aspTxnID, success: true };
    } catch (error) {
        console.error('Error in eSign POST handler:', error);
        return { error: 'Internal server error esign', status: 500 };
    }
}
