'use server'
import { PDFDocument, PDFPage } from 'pdf-lib';
import fs from 'fs/promises'
import { getSafeFilePath } from '@/actions/documents/uploadedImage';
import { readFile, stat } from 'fs/promises';
import { findLicenseByID } from '@/actions/license/license';
import { getHashXML } from '@/actions/utils/eSign/eSign';
import path from 'path';
import { preAuthorizeStaff } from '@/actions/staff/authorizeStaff';


async function copyPagesFromExisting(existingPdfDoc: PDFDocument): Promise<PDFDocument> {
    const pdfDoc = await PDFDocument.create()
    const copiedPages = await pdfDoc.copyPages(existingPdfDoc, existingPdfDoc.getPageIndices())
    copiedPages.forEach((page) => pdfDoc.addPage(page))
    return pdfDoc
}
async function addCancelledWatermark(pdfDoc: PDFDocument): Promise<PDFDocument> {
    // Load the "CANCELLED" watermark image (PNG with transparency recommended)
    const cancelledImagePath = path.resolve("./public/assets/Cancelled-image.png")
    const cancelledImageBytes = await fs.readFile(cancelledImagePath)
    const cancelledImage = await pdfDoc.embedPng(cancelledImageBytes)

    // Watermark settings
    const scale = 1 // size relative to page (adjust to taste)

    // Draw the watermark on EVERY page
    pdfDoc.getPages().forEach((page: PDFPage) => {
        const { width, height } = page.getSize()

        // Calculate dimensions for the image
        const imgWidth = width * scale
        const imgHeight = (cancelledImage.height / cancelledImage.width) * imgWidth

        // Center of the page
        const x = 5
        const y = 45

        page.drawImage(cancelledImage, {
            x,
            y,
            width: imgWidth,
            height: imgHeight,
            opacity: 1,
        })
    })
    return pdfDoc
}

export async function generateCancelledLicense(id: string, appLicenseId: string, token: string, isPreview: boolean = false) {
    try {
        await preAuthorizeStaff(token);
        const license: any = await findLicenseByID(id);
        // Helpful debug logging (remove/disable in production)
        console.log('license fetched:', !!license);
        console.log('license.licenseData?.licenseDoc:', license?.licenseData?.licenseDoc);

        // Validate license doc url before using it
        const licenseDocUrl = license?.licenseData?.licenseDoc?.url;
        if (!licenseDocUrl) {
            throw new Error(`Missing license document URL for license id=${id}`);
        }

        // getSafeFilePath must return a filesystem path string. Validate it.
        const filePath = await getSafeFilePath(licenseDocUrl);
        if (!filePath || typeof filePath !== 'string') {
            throw new Error(`getSafeFilePath returned invalid path for url="${licenseDocUrl}": ${filePath}`);
        }

        // make sure file exists
        await stat(filePath).catch(() => {
            throw new Error(`License PDF not found at resolved path: ${filePath}`);
        });
        const existingPdfBytes = await readFile(filePath);
        const existingPdfDoc = await PDFDocument.load(existingPdfBytes);
        let pdfDoc = await copyPagesFromExisting(existingPdfDoc)

        pdfDoc = await addCancelledWatermark(pdfDoc);
        const pdfBytes = await pdfDoc.save();
        if (isPreview) {
            return pdfBytes
        }
        const pdfBBuffer = Buffer.from(pdfBytes);
        const response = await getHashXML(pdfBBuffer, '1', appLicenseId);
        console.log('response', response);
        console.log('license created and id is:', id);
        console.log('application number in pdf', appLicenseId);
        return response;
        // const document: Document = await savePdf(pdfBytes, 'unsigned', id, '', appLicenseId);
        // licenseData.licenseDoc = document;
        // license.licenseData = JSON.parse(JSON.stringify(licenseData));
        // await updateLicensebyLicenseId(license);
        // return document.url;
    } catch (e) {
        console.error(e);
    }
}