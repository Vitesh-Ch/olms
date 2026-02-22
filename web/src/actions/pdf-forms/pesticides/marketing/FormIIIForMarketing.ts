import { getFileByUrl } from '@/actions/documents/uploadedImage';
import { findLicenseByID, updateLicensebyLicenseId } from '@/actions/license/license';
import { preAuthorizeStaff } from '@/actions/staff/authorizeStaff';
import { savePdf } from '@/components/utils/getPdf';
import { Document } from '@/sharedinterfaces/document/document.interface';
import { PesticidePDFSFormDataType } from '@/sharedinterfaces/seeds/seedsTypes';
import { PDFDocument, PDFPage, rgb, StandardFonts } from 'pdf-lib';
import { generateQRCodeWithImage } from '@/components/utils/qr-code-generator';
import fs from 'fs/promises';
import { formatDate } from '@/components/utils/helpers';
import { SubCategory } from '@/sharedutilities/enum/type';
import { generatePesticidesMarketingWithInApFinalPreview } from './withInAPFinalPreview';
import { generatePesticidesMarketingOtherThanApFinalPreview } from './otherThanApFinalPreview';
import { generatePesticidesCoMarketingFinalPreview } from './coMarketingFinalPreview';
import { generatePesticidesMarketingByOthersFinalPreview } from './marketingbyothersFinalPreview';
import { getHashXML } from '@/actions/utils/eSign/eSign';

export async function generateFormIIIForPesticidesMarketingLicense(
    id?: string,
    token?: string,
    appLicenseId?: string,
    isLegacy = false,
    subCategory?: SubCategory,
    isAmendment = false,
    isPreview = false,
    formData?: any
) {
    console.log(isLegacy, 'IsLegacy in Form III');
    let staffName = '';
    let staffDesignation = '';
    let staff;
    if (!isLegacy) {
        staff = await preAuthorizeStaff(token || '');
        staffName = staff?.name;
        staffDesignation = staff?.username?.split('_')[0] || '';
        console.log(isLegacy, ' if loop');
    }

    let lincense;
    if(!isPreview && id) {
    lincense = await findLicenseByID(id);
    }
    if (isLegacy) {
        console.log(isLegacy, ' if if loop');
        if (subCategory === SubCategory.OWN_PRODUCTS_WITH_IN_AP) {
            console.log('in if', subCategory);
            await generatePesticidesMarketingWithInApFinalPreview(id || '', token || '', true);
            lincense = await findLicenseByID(id || '');
        } else if (subCategory === SubCategory.OWN_PRODUCTS_OTHER_THAN_AP) {
            await generatePesticidesMarketingOtherThanApFinalPreview(id || '', token || '', true);
            lincense = await findLicenseByID(id || '');
        } else if (subCategory === SubCategory.OWN_PRODUCTS_AND_CO_MARKETING) {
            await generatePesticidesCoMarketingFinalPreview(id || '', token || '', true);
            lincense = await findLicenseByID(id || '');
        } else {
            await generatePesticidesMarketingByOthersFinalPreview(id || '', token || '', true);
            lincense = await findLicenseByID(id || '');
        }
        lincense = await findLicenseByID(id || '');
    }
    if (isAmendment) {
        console.log(isLegacy, ' isAmendment if loop');
        if (subCategory === SubCategory.OWN_PRODUCTS_WITH_IN_AP) {
            console.log('in if', subCategory);
            await generatePesticidesMarketingWithInApFinalPreview(id || '', token || '', true);
            lincense = await findLicenseByID(id || '');
        } else if (subCategory === SubCategory.OWN_PRODUCTS_OTHER_THAN_AP) {
            await generatePesticidesMarketingOtherThanApFinalPreview(id || '', token || '', true);
            lincense = await findLicenseByID(id || '');
        } else if (subCategory === SubCategory.OWN_PRODUCTS_AND_CO_MARKETING) {
            await generatePesticidesCoMarketingFinalPreview(id || '', token || '', true);
            lincense = await findLicenseByID(id || '');
        } else {
            await generatePesticidesMarketingByOthersFinalPreview(id || '', token || '', true);
            lincense = await findLicenseByID(id || '');
        }
        lincense = await findLicenseByID(id || '');
    }
    let licenseData;
    if (isPreview) {
        licenseData = formData;
    } else if(lincense){
        licenseData = JSON.parse(JSON.stringify(lincense.licenseData));
    }else {
        throw new Error('License not found');
    }
    const pdfBytes = await mergePdfs(licenseData.pdfs, id as string, staffName, staffDesignation ?? '', isLegacy);
    if (isPreview) {
        console.log('isPreview', isPreview);
        console.log('pdfBytes', pdfBytes);
        return pdfBytes;
    }
    if (isLegacy) {
        const doc = await savePdf(pdfBytes, 'Form-III', id as string, '', appLicenseId);
        licenseData.licenseDoc = doc;
         if (lincense) {
        lincense.licenseData = JSON.parse(JSON.stringify(licenseData));
        await updateLicensebyLicenseId(lincense);
         }
        return doc.url;
    }
    // return 'successfully generated Form III';
    const pdfBBuffer = Buffer.from(pdfBytes);
    const response = await getHashXML(pdfBBuffer, '1', appLicenseId as string);
    console.log('response', response);
    return response;
}

export const mergePdfs = async (
    pdfs: Document[] | undefined,
    id: string,
    staffName: string,
    staffDesignation: string,
    isLegacy: boolean
): Promise<Uint8Array<ArrayBufferLike>> => {
    try {
        if (!pdfs) return new Uint8Array([]);
        // Define the desired order of PDFs
        const pdfOrder = ['principalCertificatePdf', 'marketingEndorsementPdf', 'annexurePdf'];
        const { qrCodeUrl } = await generateQRCodeWithImage(id);
        // Map PDFs to their names for ordering
        const pdfMap = new Map<string, Document>();
        pdfs?.forEach((pdf) => {
            if (pdf.name) {
                pdfMap.set(pdf.name, pdf);
            }
        });

        // Fetch PDFs in the specified order
        const base64strings: { name: string; base64: string }[] = [];
        for (const pdfName of pdfOrder) {
            const pdf = pdfMap.get(pdfName);
            if (pdf) {
                const fileData = await getFileByUrl(pdf.url);
                if (fileData?.base64) {
                    base64strings.push({ name: pdfName, base64: fileData.base64 });
                } else {
                    console.warn(`Failed to fetch ${pdfName}`);
                }
            } else {
                console.warn(`PDF ${pdfName} not found in provided documents`);
            }
        }

        // Create a new PDF document for merging
        const mergedPdf = await PDFDocument.create();

        // Convert QR code data URL to buffer and embed
        const qrCodeBuffer = Buffer.from(qrCodeUrl.replace(/^data:image\/png;base64,/, ''), 'base64');
        const qrCodeImage = await mergedPdf.embedPng(qrCodeBuffer);

        // Track page indices for each PDF
        const pdfPageRanges: { name: string; startIndex: number; endIndex: number }[] = [];
        let currentPageIndex = 0;

        // Merge each PDF in the specified order
        for (const pdfData of base64strings) {
            const pdfBytes = Buffer.from(pdfData.base64, 'base64');
            const pdfDoc = await PDFDocument.load(pdfBytes);
            const copiedPages = await mergedPdf.copyPages(pdfDoc, pdfDoc.getPageIndices());
            pdfPageRanges.push({
                name: pdfData.name,
                startIndex: currentPageIndex,
                endIndex: currentPageIndex + copiedPages.length - 1,
            });
            copiedPages.forEach((page) => mergedPdf.addPage(page));
            currentPageIndex += copiedPages.length;
        }

        // Draw QR code on the first page
        const drawQRCodePage = () => {
            const page = mergedPdf.getPage(0);
            page.drawImage(qrCodeImage, {
                x: 72,
                y: 650,
                width: 100,
                height: 100,
            });
        };

        drawQRCodePage();

        // Apply border and watermark to all pages
        const pages = mergedPdf.getPages();
        for (const page of pages) {
            const { width, height } = page.getSize();
            await drawBorderAndWatermark(mergedPdf, page, width, height);
        }

        for (const pdfRange of pdfPageRanges) {
            if (['principalCertificatePdf', 'marketingEndorsementPdf', 'annexurePdf'].includes(pdfRange.name)) {
                const targetPage = mergedPdf.getPages()[pdfRange.endIndex];
                const { width, height } = targetPage.getSize();
                await drawTextOnPage(mergedPdf, targetPage, width, height, staffName, staffDesignation, isLegacy);
            }
        }

        // Save the merged PDF as Base64
        const mergedPdfBytes = await mergedPdf.save();

        return mergedPdfBytes;
    } catch (error) {
        console.error('Error merging PDFs:', error);
        throw new Error('Failed to merge PDFs');
    }
};

const drawBorderAndWatermark = async (mergedPdf: PDFDocument, page: PDFPage, width: number, height: number) => {
    // Embed the border and watermark images
    const borderImageBytes = await fs.readFile('./public/assets/pesticides-border.png');
    const borderImage = await mergedPdf.embedPng(borderImageBytes);
    const watermarkImageBytes = await fs.readFile('./public/assets/Doc-Watermark.png');
    const watermarkImage = await mergedPdf.embedPng(watermarkImageBytes);

    // Draw the border image
    page.drawImage(borderImage, {
        x: 15,
        y: 15,
        width: width - 30,
        height: height - 30,
    });

    // Draw the watermark image
    page.drawImage(watermarkImage, {
        x: 200,
        y: height - 625,
        width: 400,
        height: 400,
        opacity: 0.5,
    });
};

const drawTextOnPage = async (
    mergedPdf: PDFDocument,
    page: PDFPage,
    width: number,
    height: number,
    staffName: string,
    staffDesignation: string,
    isLegacy: boolean
) => {
    // Embed fonts
    const boldFont = await mergedPdf.embedFont(StandardFonts.HelveticaBold);
    const regularFont = await mergedPdf.embedFont(StandardFonts.Helvetica);
    const date = await formatDate(new Date());

    // Embed the tick mark image
    const tickMark = await fs.readFile('./public/assets/Check-2.png');
    const tickMarkBytes = await mergedPdf.embedPng(tickMark);

    // Positioning
    let yPosition = 150; // from bottom
    const marginRight = 90; // distance from right edge
    const containerX = width - marginRight; // anchor near right
    const textBlockWidth = 150; // approximate max width of text
    const textX = containerX - textBlockWidth; // shift text left so it fits
    const tickMarkWidth = 60;
    const tickMarkHeight = 60;
            page.drawImage(tickMarkBytes, {
            x: textX - (tickMarkWidth + 10),
            y: yPosition - tickMarkHeight,
            width: tickMarkWidth,
            height: tickMarkHeight,
            opacity: 0.9,
        });

    if (isLegacy) {
        // Legacy: only 2 lines
        yPosition -= 15;
        page.drawText('Licensing Authority', {
            x: textX,
            y: yPosition,
            size: 12,
            font: boldFont,
            color: rgb(0, 0, 0),
        });

        yPosition -= 15;
        page.drawText('Addl. Director of Agriculture', {
            x: textX,
            y: yPosition,
            size: 12,
            font: boldFont,
            color: rgb(0, 0, 0),
        });
    } else {
        // Tick mark to left of signature block


        // Licensing Authority
        page.drawText('Licensing Authority', {
            x: textX,
            y: yPosition,
            size: 12,
            font: boldFont,
            color: rgb(0, 0, 0),
        });

        // State
        yPosition -= 15;
        page.drawText('State of Andhra Pradesh', {
            x: textX,
            y: yPosition,
            size: 12,
            font: boldFont,
            color: rgb(0, 0, 0),
        });

        // Digitally signed
        yPosition -= 15;
        page.drawText('Digitally Signed By', {
            x: textX,
            y: yPosition,
            size: 12,
            font: boldFont,
            color: rgb(0, 0, 0),
        });

        // Staff details
        if (staffName && staffDesignation) {
            yPosition -= 15;
            page.drawText(`${staffName}, ${staffDesignation}`, {
                x: textX,
                y: yPosition,
                size: 12,
                font: boldFont,
                color: rgb(0, 0, 0),
            });
        }

        // Date
        yPosition -= 15;
        page.drawText(`Date: ${date}`, {
            x: textX,
            y: yPosition,
            size: 12,
            font: boldFont,
            color: rgb(0, 0, 0),
        });

        // Approved
        yPosition -= 15;
        page.drawText('Approved', {
            x: textX,
            y: yPosition,
            size: 12,
            font: boldFont,
            color: rgb(0, 0, 0),
        });
    }
};
