'use server';
import { PDFDocument, PDFFont, rgb, StandardFonts, PDFPage, PDFImage } from 'pdf-lib';
import fs, { stat } from 'fs/promises';
import { findLicenseByID, updateLicensebyLicenseId } from '@/actions/license/license';
import { getDistrictName, getMandalName, getVillageName } from '@/components/utils/helpers';
import { savePdf } from '@/components/utils/getPdf';
import { generateQRCodeWithImage } from '@/components/utils/qr-code-generator';
import { Address } from '@/sharedinterfaces/address/address.interface';
import { preAuthorizeForAdminOrStaff } from '@/actions/admin/authorizeAdmin';
import { getHashXML } from '@/actions/utils/eSign/eSign';
import { getSafeFilePath } from '@/actions/documents/uploadedImage';
import { formattedDate } from '@/components/utils/helpers';
import imageSize from 'image-size';
import sharp from 'sharp';
import { SalePointAddress } from '@/sharedinterfaces/pesticides/commericalNonFumigation/nonFumigationFormData.interface';
import { InsecticideLicenseNonFumigation } from '@/sharedinterfaces/pesticides/commericalNonFumigation/insecticidesDetailsNonFumigationinterface';
import { ResponsiblePersonNonFumigation } from '@/sharedinterfaces/pesticides/commericalNonFumigation/responsiblePerson.interface';
import { OperatorDetailsNonFumigation } from '@/sharedinterfaces/pesticides/commericalNonFumigation/operatorDetailsNonFumigation.interface';

export async function generateNonFormulationsFormIIIPreview(
    id?: string,
    token?: string,
    appLicenseId?: string,
    isLegacy = false,
    isPreview = false,
    formData?: any
) {
    try {
        let staff = await preAuthorizeForAdminOrStaff(token || '');
        const { qrCodeUrl } = await generateQRCodeWithImage(id || '');
        let lincenses;
        let licenseData;
        if (isPreview) {
            licenseData = formData;
        } else {
            lincenses = await findLicenseByID(id as string);
            licenseData = typeof lincenses.licenseData === 'string' ? JSON.parse(lincenses.licenseData) : lincenses.licenseData;
        }
        const licenseNumber = lincenses?.licenseNumber;
        const dateOfIssueDate = lincenses?.createdTimeStamp ? new Date(lincenses.createdTimeStamp) : new Date();
        const dateOfApproveDate = lincenses?.updatedTimeStamp ? new Date(lincenses?.updatedTimeStamp) : new Date();
        const formattedDateOfIssue = `${dateOfIssueDate.toLocaleString('en-US', { month: '2-digit' })}.${dateOfIssueDate.toLocaleString('en-US', { day: '2-digit' })}.${dateOfIssueDate.getFullYear()}`;
        const operatorDetails = licenseData.nonFumigationoperatorTraningDetails || [];
        const salePointAddress = licenseData.salePointAddress;
        const storagePointAddress = licenseData.premisesAddress;
        const godownAddressDetails = licenseData.godownAddress;
        const nonFumigationInsecticideDetails = licenseData.nonFumigationInsecticideDetails || [];
        console.log('data non-fumigation form III', licenseData);

        const safeFilePath = licenseData.applicantDetails.photo?.url
            ? await getSafeFilePath(licenseData.applicantDetails.photo?.url ?? '')
            : null;
        const technicalPersonData = licenseData.nonFumigationoperatorTraningDetails?.[0];
        const technicalPersonPhotoUrl = technicalPersonData?.operatorPhoto?.url
            ? await getSafeFilePath(technicalPersonData.operatorPhoto.url)
            : '';

        const responsiblePersonData = Array.isArray(licenseData.responsiblePerson)
            ? licenseData.responsiblePerson[0] || {}
            : licenseData.responsiblePerson || {};

        const formatAddress = (address: Address | undefined, includeDoorNo: boolean = true) => {
            if (!address) return '';

            return [
                includeDoorNo ? address.doorNo : null,
                address.location,
                address.vtc ? getVillageName(address.district ?? '', address.mmc ?? '', address.vtc) : '',
                address.mmc ? getMandalName(address.district ?? '', address.mmc) : '',
                address.district ? getDistrictName(address.district) : '',
                address.state ? address.state : 'Andhra Pradesh',
                `Pin Code: ${address.pinCode}`,
            ]
                .filter(Boolean)
                .join(', ');
        };

        const pdfDoc = await PDFDocument.create();
        let page = pdfDoc.addPage([595, 842]);
        let { width, height } = page.getSize();

        const regularFont = await pdfDoc.embedFont(StandardFonts.TimesRoman);
        const boldFont = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);

        const wrapText = (text: string, maxWidth: number, font: PDFFont, fontSize: number) => {
            const words = String(text).split(' ');
            const lines: string[] = [];
            let currentLine = '';

            words.forEach((word) => {
                let testLine = currentLine ? currentLine + ' ' + word : word;
                let testWidth = font.widthOfTextAtSize(testLine, fontSize);

                if (testWidth <= maxWidth) {
                    currentLine = testLine;
                } else {
                    if (currentLine) {
                        lines.push(currentLine);
                    }

                    let remainingWord = word;
                    while (font.widthOfTextAtSize(remainingWord, fontSize) > maxWidth) {
                        let splitIndex = 0;
                        let low = 1;
                        let high = remainingWord.length;
                        while (low <= high) {
                            let mid = Math.floor((low + high) / 2);
                            if (font.widthOfTextAtSize(remainingWord.slice(0, mid), fontSize) <= maxWidth) {
                                splitIndex = mid;
                                low = mid + 1;
                            } else {
                                high = mid - 1;
                            }
                        }
                        if (splitIndex === 0) splitIndex = 1;
                        lines.push(remainingWord.slice(0, splitIndex));
                        remainingWord = remainingWord.slice(splitIndex);
                    }
                    currentLine = remainingWord;
                }
            });

            if (currentLine) {
                lines.push(currentLine);
            }
            return lines;
        };

        const imageBytes = await fs.readFile('./public/assets/ap-logo-new.png');
        const image = await pdfDoc.embedPng(imageBytes);
        const borderImageBytes = await fs.readFile('./public/assets/pesticides-border.png');
        const borderImage = await pdfDoc.embedPng(borderImageBytes);
        const watermarkImageBytes = await fs.readFile('./public/assets/Doc-Watermark.png');
        const watermarkImage = await pdfDoc.embedPng(watermarkImageBytes);
        const dividerImageBytes = await fs.readFile('./public/assets/pesticides-divider.png');
        const dividerImage = await pdfDoc.embedPng(dividerImageBytes);
        const tickMark = await fs.readFile('./public/assets/Check-2.png');
        const tickMarkBytes = await pdfDoc.embedPng(tickMark);
        // Convert QR code data URL to buffer and embed
        const qrCodeBuffer = Buffer.from(qrCodeUrl.replace(/^data:image\/png;base64,/, ''), 'base64');
        const qrCodeImage = await pdfDoc.embedPng(qrCodeBuffer);


        const processImage = async (filePath: string): Promise<PDFImage> => {
            const emptyPngBuffer = Buffer.from([
                0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A,
                0x00, 0x00, 0x00, 0x0D, 0x49, 0x48, 0x44, 0x52,
                0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01,
                0x08, 0x06, 0x00, 0x00, 0x00, 0x1F, 0x15, 0xC4,
                0x89, 0x00, 0x00, 0x00, 0x0A, 0x49, 0x44, 0x41,
                0x54, 0x08, 0xD7, 0x63, 0xF8, 0x0F, 0x00, 0x00,
                0x01, 0x00, 0x01, 0x0B, 0x38, 0xE5, 0xAE, 0x0B,
                0x00, 0x00, 0x00, 0x00, 0x49, 0x45, 0x4E, 0x44,
                0xAE, 0x42, 0x60, 0x82
            ]);

            if (!filePath) {
                return await pdfDoc.embedPng(emptyPngBuffer);
            }

            try {
                await stat(filePath);
                const buffer = await fs.readFile(filePath);

                let dimensions;
                try {
                    dimensions = imageSize(buffer);
                } catch (e) {
                    console.error(`image-size failed for ${filePath}, attempting sharp conversion:`, e);
                    try {
                        const convertedBuffer = await sharp(buffer).png().toBuffer();
                        return await pdfDoc.embedPng(convertedBuffer);
                    } catch (sharpError) {
                        console.error(`Sharp conversion also failed for ${filePath}:`, sharpError);
                        return await pdfDoc.embedPng(emptyPngBuffer);
                    }
                }

                if (!dimensions.type || !['png', 'jpg', 'jpeg'].includes(dimensions.type)) {
                    try {
                        const convertedBuffer = await sharp(buffer).png().toBuffer();
                        return await pdfDoc.embedPng(convertedBuffer);
                    } catch (sharpError) {
                        console.error(`Sharp conversion failed for unsupported type ${dimensions.type}:`, sharpError);
                        return await pdfDoc.embedPng(emptyPngBuffer);
                    }
                } else if (dimensions.type === 'png') {
                    return await pdfDoc.embedPng(buffer);
                } else if (['jpg', 'jpeg'].includes(dimensions.type)) {
                    return await pdfDoc.embedJpg(buffer);
                } else {
                    try {
                        const convertedBuffer = await sharp(buffer).png().toBuffer();
                        return await pdfDoc.embedPng(convertedBuffer);
                    } catch (sharpError) {
                        return await pdfDoc.embedPng(emptyPngBuffer);
                    }
                }
            } catch (error) {
                console.error(`Error processing image ${filePath}:`, error);
                return await pdfDoc.embedPng(emptyPngBuffer);
            }
        };

        let applicantPhoto = await processImage(safeFilePath ?? '');
        let technicalPersonPhoto = await processImage(technicalPersonPhotoUrl);


        let yPosition = height - 80;
        const lineHeight = 22;
        const marginBottom = 50;

        const getExpertStaffHeaderHeight = (): number => {
            const headers = ['Sl.No.', 'Person Name', 'Qualification', 'Designation'];
            const columnWidths = [30, 150, 150, 150];
            const lineHeight = 12;
            const headerLines = headers.map((header, index) => {
                return wrapText(header, columnWidths[index] - 5, boldFont, 10);
            });

            const maxCellHeight = Math.max(...headerLines.map((lines) => lines.length * lineHeight + 10));
            return maxCellHeight;
        };

        const drawExpertStaffHeader = (x: number, y: number): number => {
            const headers = ['Sl.No.', 'Person Name', 'Qualification', 'Designation'];
            const columnWidths = [40, 150, 140, 150];
            const lineHeight = 12;
            let xPosition = x;
            const headerLines = headers.map((header, index) => {
                return wrapText(header, columnWidths[index] - 5, boldFont, 10);
            });

            const maxCellHeight = Math.max(...headerLines.map((lines) => lines.length * lineHeight + 10));

            headers.forEach((header, index) => {
                const lines = headerLines[index];

                // Draw the header cell
                page.drawRectangle({
                    x: xPosition,
                    y: y - maxCellHeight,
                    width: columnWidths[index],
                    height: maxCellHeight,
                    borderWidth: 1,
                    borderColor: rgb(0, 0, 0),
                    color: rgb(1, 1, 1),
                });

                let textY = y - 10;
                lines.forEach((line) => {
                    const textWidth = boldFont.widthOfTextAtSize(line, 10);
                    const centeredX = xPosition + (columnWidths[index] - textWidth) / 2;
                    page.drawText(line, {
                        x: centeredX,
                        y: textY,
                        size: 10,
                        font: boldFont,
                        color: rgb(0, 0, 0),
                    });
                    textY -= lineHeight;
                });

                xPosition += columnWidths[index];
            });

            return y - maxCellHeight;
        };

        const getInsecticideHeaderHeight = (): number => {
            const headers = ['Sl.No.', 'Principle Certificates', 'Particulars of the Insecticide', 'License No', 'Date of Issue', 'Valid Up to'];
            const columnWidths = [35, 115, 105, 100, 65, 60];
            const lineHeight = 12;
            const headerLines = headers.map((header, index) => {
                return wrapText(header, columnWidths[index] - 5, boldFont, 10);
            });

            const maxCellHeight = Math.max(...headerLines.map((lines) => lines.length * lineHeight + 10));
            return maxCellHeight;
        };

        const drawInsecticidesHeader = (x: number, y: number): number => {
            const headers = ['Sl.No.', 'Principle Certificates', 'Particulars of the Insecticide', 'License No', 'Date of Issue', 'Valid Up to'];
            const columnWidths = [35, 115, 105, 100, 65, 60];
            const lineHeight = 12;
            let xPosition = x;
            const headerLines = headers.map((header, index) => {
                return wrapText(header, columnWidths[index] - 5, boldFont, 10);
            });

            const maxCellHeight = Math.max(...headerLines.map((lines) => lines.length * lineHeight + 10));

            headers.forEach((header, index) => {
                const lines = headerLines[index];

                // Draw the header cell
                page.drawRectangle({
                    x: xPosition,
                    y: y - maxCellHeight,
                    width: columnWidths[index],
                    height: maxCellHeight,
                    borderWidth: 1,
                    borderColor: rgb(0, 0, 0),
                    color: rgb(1, 1, 1),
                });

                let textY = y - 10;
                lines.forEach((line) => {
                    const textWidth = boldFont.widthOfTextAtSize(line, 10);
                    const centeredX = xPosition + (columnWidths[index] - textWidth) / 2;
                    page.drawText(line, {
                        x: centeredX,
                        y: textY,
                        size: 10,
                        font: boldFont,
                        color: rgb(0, 0, 0),
                    });
                    textY -= lineHeight;
                });

                xPosition += columnWidths[index];
            });

            return y - maxCellHeight;
        };

        const drawExpertStaffTableRows = (data: OperatorDetailsNonFumigation[], x: number, y: number) => {
            if (data.length === 0) return y;

            const columnWidths = [40, 150, 140, 150];
            const baseRowHeight = 20;
            const lineHeight = 12;

            let currentY = y;
            const headerHeight = getExpertStaffHeaderHeight();
            let needsHeader = true;

            data.forEach((item, index) => {
                let xPosition = x;
                const row = [
                    index + 1,
                    item?.nameOfOperator || 'N/A',
                    item?.qualification || 'N/A',
                    item?.designation || 'N/A',
                ];

                let maxRowHeight = baseRowHeight;
                const lineSpacing = 2;
                const wrappedTextLines = row.map((cell, cellIndex) => {
                    const lines = wrapText(String(cell), columnWidths[cellIndex] - 10, regularFont, 10);
                    const cellHeight = lines.length * (lineHeight + lineSpacing) + 10;
                    maxRowHeight = Math.max(maxRowHeight, cellHeight);
                    return lines;
                });

                const spaceNeeded = (needsHeader ? headerHeight : 0) + maxRowHeight;
                if (currentY <= marginBottom + spaceNeeded) {
                    addNewPage();
                    ({ width, height } = page.getSize());
                    currentY = height - 50;
                    needsHeader = true;
                }

                if (needsHeader) {
                    currentY = drawExpertStaffHeader(x, currentY);
                    needsHeader = false;
                }

                row.forEach((cell, cellIndex) => {
                    page.drawRectangle({
                        x: xPosition,
                        y: currentY - maxRowHeight,
                        width: columnWidths[cellIndex],
                        height: maxRowHeight,
                        borderWidth: 1,
                        borderColor: rgb(0, 0, 0),
                    });

                    let textY = currentY - 15;
                    wrappedTextLines[cellIndex].forEach((line) => {
                        const lineX = xPosition + 5;
                        const lineY = textY;
                        page.drawText(line, {
                            x: lineX,
                            y: lineY,
                            size: 10,
                            font: regularFont,
                            color: rgb(0, 0, 0),
                        });
                        textY -= (lineHeight + lineSpacing);
                    });

                    xPosition += columnWidths[cellIndex];
                });

                currentY -= maxRowHeight;
            });

            return currentY;
        };

        const drawInsecticidesTableRows = (data: InsecticideLicenseNonFumigation[], x: number, y: number) => {
            if (data.length == 0) return y;

            const columnWidths = [35, 115, 105, 100, 65, 60];
            const baseRowHeight = 20;
            const lineHeight = 12;

            let currentY = y;
            const headerHeight = getInsecticideHeaderHeight();
            let needsHeader = true;

            data.forEach((item, index) => {
                let xPosition = x;
                const row = [
                    index + 1,
                    item?.EndorsementCertificate || 'N/A',
                    item?.nameOfInsecticide || 'N/A',
                    (item?.licenseNumber && item.licenseNumber !== '' ? item.licenseNumber : 'N/A'),
                    formattedDate(item.dateOfIssue ?? '') || 'N/A',
                    (item.validityType === 'permanent' ? 'Permanent' : formattedDate(item.dateOfValidity)) || 'N/A',
                ];

                let maxRowHeight = baseRowHeight;
                const lineSpacing = 2;
                const wrappedTextLines = row.map((cell, cellIndex) => {
                    const lines = wrapText(String(cell), columnWidths[cellIndex] - 10, regularFont, 10);
                    const cellHeight = lines.length * (lineHeight + lineSpacing) + 10;
                    maxRowHeight = Math.max(maxRowHeight, cellHeight);
                    return lines;
                });

                const spaceNeeded = (needsHeader ? headerHeight : 0) + maxRowHeight;
                if (currentY <= marginBottom + spaceNeeded) {
                    addNewPage();
                    ({ width, height } = page.getSize());
                    currentY = height - 50;
                    needsHeader = true;
                }

                if (needsHeader) {
                    currentY = drawInsecticidesHeader(x, currentY);
                    needsHeader = false;
                }

                row.forEach((cell, cellIndex) => {
                    page.drawRectangle({
                        x: xPosition,
                        y: currentY - maxRowHeight,
                        width: columnWidths[cellIndex],
                        height: maxRowHeight,
                        borderWidth: 1,
                        borderColor: rgb(0, 0, 0),
                    });

                    let textY = currentY - 15;
                    wrappedTextLines[cellIndex].forEach((line) => {
                        const lineX = xPosition + 5;
                        const lineY = textY;
                        page.drawText(line, {
                            x: lineX,
                            y: lineY,
                            size: 10,
                            font: regularFont,
                            color: rgb(0, 0, 0),
                        });
                        textY -= (lineHeight + lineSpacing);
                    });

                    xPosition += columnWidths[cellIndex];
                });

                currentY -= maxRowHeight;
            });

            return currentY;
        };

        const addNewPage = () => {
            page = pdfDoc.addPage([595, 842]);
            ({ width, height } = page.getSize());
            yPosition = height - 100;
            drawBorderImage();
            drawWatermarkImage();
        };

        const drawImage = () => {
            page.drawImage(image, {
                x: (width - 80) / 2,
                y: height - 130,
                width: 80,
                height: 84,
            });
        };

        const drawBorderImage = () => {
            page.drawImage(borderImage, {
                x: 15,
                y: 15,
                width: width - 30,
                height: height - 30,
            });
        };

        const drawWatermarkImage = () => {
            page.drawImage(watermarkImage, {
                x: 100,
                y: height - 600,
                width: 400,
                height: 400,
                opacity: 0.5,
            });
        };

        const drawDividerImage = () => {
            page.drawImage(dividerImage, {
                x: 150,
                y: yPosition,
                width: 300,
                height: 20,
            });
        };

        const drawPhotosSection = () => {
            const photoWidth = 85;
            const photoHeight = 100;
            const startY = height - 50;

            page.drawImage(applicantPhoto, {
                x: 60,
                y: startY - photoHeight,
                width: photoWidth,
                height: photoHeight,
            });
            page.drawText('Applicant Photo', {
                x: 60 + (photoWidth - boldFont.widthOfTextAtSize('Applicant Photo', 9)) / 2,
                y: startY - photoHeight - 15,
                size: 9,
                font: boldFont,
            });

            page.drawImage(technicalPersonPhoto, {
                x: width - 60 - photoWidth,
                y: startY - photoHeight,
                width: photoWidth,
                height: photoHeight,
            });
            page.drawText('Qualified Person', {
                x: width - 60 - photoWidth + (photoWidth - boldFont.widthOfTextAtSize('Qualified Person', 9)) / 2,
                y: startY - photoHeight - 15,
                size: 9,
                font: boldFont,
            });

            yPosition = startY - photoHeight - 40;
        };

        const drawSignatureBlock = (
            page: PDFPage,
            containerX: number,
            containerY: number,
            staffName: string,
            staffDesignation: string,
            date: string
        ): number => {
            const tickMarkWidth = 45;
            const tickMarkHeight = 45;
            if (containerY <= marginBottom + 50) {
                addNewPage();
                containerY = yPosition;
            }

            page.drawImage(tickMarkBytes, {
                x: containerX - 55,
                y: containerY - tickMarkHeight - 25,
                width: tickMarkWidth,
                height: tickMarkHeight,
                opacity: 0.9,
            });

            let currentY = containerY;

            page.drawText('Licensing Authority', { x: containerX, y: currentY, size: 12, font: boldFont });
            currentY -= 20;
            page.drawText('State of Andhra Pradesh.', { x: containerX, y: currentY, size: 12, font: boldFont });
            currentY -= 20;
            page.drawText('Digitally Signed By', { x: containerX, y: currentY, size: 12, font: boldFont });
            currentY -= 20;

            const fullNameText = `${staffName}, ${staffDesignation}`;
            const maxWidth = 220;
            const words = fullNameText.split(' ');
            let line = '';
            for (const word of words) {
                const testLine = line ? line + ' ' + word : word;
                if (boldFont.widthOfTextAtSize(testLine, 12) > maxWidth) {
                    page.drawText(line.trim(), { x: containerX, y: currentY, size: 12, font: boldFont });
                    currentY -= 20;
                    line = word;
                } else {
                    line = testLine;
                }
            }
            if (line.trim()) {
                page.drawText(line.trim(), { x: containerX, y: currentY, size: 12, font: boldFont });
            }
            currentY -= 20;

            page.drawText(`${date}`, { x: containerX, y: currentY, size: 12, font: boldFont });
            currentY -= 20;
            page.drawText('Approved.', { x: containerX, y: currentY, size: 12, font: boldFont });
            currentY -= 20;

            return currentY;
        };

        const drawText = (text: string, x: number, size = 12, font = regularFont, maxWidth: number = width - 144) => {
            if (yPosition <= marginBottom) addNewPage();

            if (maxWidth) {
                const lines = wrapText(text, maxWidth, font, size);
                lines.forEach((line) => {
                    page.drawText(line, { x, y: yPosition, size, font });
                    yPosition -= lineHeight;
                });
            } else {
                page.drawText(text, { x, y: yPosition, size, font });
                yPosition -= lineHeight;
            }
        };

        const drawWrappedText = (text: string, x: number, font: PDFFont, fontSize: number, maxWidth: number) => {
            const lines = wrapText(text, maxWidth, font, fontSize);
            let currentY = yPosition;

            lines.forEach((line) => {
                if (currentY <= marginBottom + lineHeight) {
                    addNewPage();
                    currentY = yPosition;
                }
                page.drawText(line, { x, y: currentY, size: fontSize, font });
                currentY -= lineHeight;
            });

            yPosition = currentY;
        };


        drawBorderImage();
        drawWatermarkImage();
        drawImage();
        drawPhotosSection();

        yPosition = height - 140;

        const drawCenter = (text: string, size: number, font = boldFont) => {
            page.drawText(text, {
                x: (width - font.widthOfTextAtSize(text, size)) / 2,
                y: yPosition,
                size,
                font,
                color: rgb(0, 0, 0),
            });
            yPosition -= size + 6;
        };

        drawCenter('GOVERNMENT OF ANDHRA PRADESH', 13);
        drawCenter('FORM III', 16);
        drawCenter('(On letter head of the Licensing Officer)', 10, regularFont);
        yPosition -= 8;
        drawCenter('LICENSE TO MANUFACTURE INSECTICIDES', 11);
        drawCenter('[See sub-rule (3) of rule 9]', 10, regularFont);
        drawCenter('Or', 12);
        drawCenter('LICENSE TO SELL, STOCK OR EXHIBIT FOR SALE OR DISTRIBUTE INSECTICIDES,', 11);
        drawCenter('[See sub-rules (4) of rule 10]', 10, regularFont);
        drawCenter('Or', 12);
        drawCenter('STOCK AND USE OF INSECTICIDES FOR COMMERCIAL PEST CONTROL OPERATIONS', 11);
        drawCenter('[See sub-rules (3A) and (4) of Rule 10]', 10, regularFont);
        yPosition -= 5;
        page.drawText('(Separate license to be issued for manufacture/sale, stock etc. / pest control operations)', {
            x: (width - regularFont.widthOfTextAtSize('(Separate license to be issued for manufacture/sale, stock etc. / pest control operations)', 9)) / 2,
            y: yPosition,
            size: 9,
            font: regularFont,
            color: rgb(0, 0, 0),
        });
        yPosition -= 25;
        drawDividerImage();
        yPosition -= 20;

        page.drawText(`${licenseNumber}`, { x: 52, y: yPosition, size: 11, font: regularFont, color: rgb(0, 0, 0) });
        page.drawText(formattedDateOfIssue, { x: width - 150, y: yPosition, size: 11, font: regularFont, color: rgb(0, 0, 0) });
        yPosition -= lineHeight;
        const fontSize = 12;
        type TextChunk = {
            text: string;
            font: PDFFont;
        };
        const drawMixedText = (chunks: TextChunk[], x: number, fontSize: number, maxWidth: number = width - 144) => {
            if (yPosition <= marginBottom) addNewPage();

            let line = '';
            let currentX = x;
            let currentFont = chunks[0]?.font || regularFont;


            for (const chunk of chunks) {
                const words = chunk.text.split(' ');
                for (const word of words) {
                    const testLine = line + word + ' ';
                    const testWidth = chunk.font.widthOfTextAtSize(testLine, fontSize);

                    if (currentX + testWidth > x + maxWidth) {
                        // Print current line before wrapping
                        page.drawText(line, { x: currentX, y: yPosition, size: fontSize, font: currentFont });
                        yPosition -= lineHeight;
                        currentX = x;
                        line = word + ' ';
                        currentFont = chunk.font;
                    } else {
                        if (currentFont !== chunk.font && line.trim().length > 0) {
                            // Flush line with previous font
                            page.drawText(line, { x: currentX, y: yPosition, size: fontSize, font: currentFont });
                            currentX += currentFont.widthOfTextAtSize(line.trim(), fontSize);
                            line = word + ' ';
                            currentFont = chunk.font;
                        } else {
                            line = testLine;
                            currentFont = chunk.font;
                        }
                    }
                }
            }

            // Final flush
            if (line.trim()) {
                page.drawText(line.trim(), { x: currentX, y: yPosition, size: fontSize, font: currentFont });
                yPosition -= lineHeight;
            }
        };

        const paragraphChunks: TextChunk[] = [
            {
                text: `It is granted to`,
                font: regularFont,
            },
            {
                text: `\u00A0 M/s ${licenseData.nonFumigationFirmDetails.firmName} \u00A0`,
                font: boldFont,
            },
            {
                text: `\u00A0 \u00A0 ${licenseData.nonFumigationFirmDetails.firmType} \u00A0`,
                font: regularFont,
            },
            {
                text: `\u00A0 \u00A0 \u00A0 Mr/Mrs. ${responsiblePersonData?.nameOfPerson || ''}\u00A0`,
                font: boldFont,
            },
            {
                text: !isLegacy
                    ? `\u00A0 \u00A0 \u00A0 ${responsiblePersonData?.ownerShipType || ''}, ${responsiblePersonData?.qualification || ''} having the following qualification, as specified here under:`
                    : `\u00A0 \u00A0 \u00A0 having the following qualification, as specified here under:`,
                font: regularFont,
            },
        ];

        drawMixedText(paragraphChunks, 70, fontSize);
        yPosition -= 10;
        drawText(`License to sell, stock or exhibit for sale or distribute insecticide(s) in the premises situated at`, 70);
        drawText(`Sale Point : `, 72, 12, boldFont);
        yPosition += 23;
        drawWrappedText(`${formatAddress(salePointAddress.address, !isLegacy)}`, 140, regularFont, 12, 380);
        if (salePointAddress.leaseDate && salePointAddress.salePointType === 'LEASE') {
            drawText(`Rental Agreement Valid for sale point upto ${formattedDate(salePointAddress.leaseDate)}`, 160, 12, boldFont);
        }
        yPosition -= 10;
        // Assuming godownAddressDetails is the array from licenseData.godownAddress or similar
        // and it matches the structure: array of objects with 'address', 'goDownType', 'goDownleaseDate'

        if (Array.isArray(godownAddressDetails) && godownAddressDetails.length > 0) {
            drawText(`Godown Address(es):`, 72, 12, boldFont);
            yPosition += 22;

            godownAddressDetails.forEach((item: SalePointAddress, index: number) => {
                const addressString = formatAddress(item.address, !isLegacy);

                // Format the lease date if goDownType is 'LEASE'
                let leaseInfo = '';
                if (item.salePointType === 'LEASE' && item.leaseDate) {
                    const godownLeaseDate = new Date(item.leaseDate);
                    const formattedLeaseDate = `${('0' + godownLeaseDate.getDate()).slice(-2)}.${('0' + (godownLeaseDate.getMonth() + 1)).slice(-2)}.${godownLeaseDate.getFullYear()}`;
                    leaseInfo = ` - Rental Agreement Valid upto: ${formattedLeaseDate}`;
                }

                const fullText = `${index + 1}. ${addressString}${leaseInfo}`;
                drawWrappedText(fullText, 180, regularFont, 12, 400);
                yPosition -= 10;
            });
        }
        // Remove the erroneous outside drawText line, as it's now handled per item in the loop

        yPosition -= 5;
        if (!isLegacy) {
            drawText(`Firm Name & Address : `, 72, 12, boldFont);
            yPosition += 22;
            drawText(`${licenseData.nonFumigationFirmDetails.firmName}`, 200, 12, boldFont);
            drawWrappedText(`${formatAddress(storagePointAddress, !isLegacy)}`, 200, regularFont, 12, 350);
        } else {
            drawText(`Firm Name : `, 72, 12, boldFont);
            yPosition += 22;
            drawWrappedText(`${licenseData.nonFumigationFirmDetails.firmName}`, 150, regularFont, 12, 380);
        }
        yPosition -= 5;
        yPosition = drawInsecticidesTableRows(nonFumigationInsecticideDetails, 60, yPosition);
        yPosition -= 16;
        drawText('2. The insecticide(s) shall sell, stock or exhibit for sale or distribute insecticide under the direction and supervision of the following expert staff:', 72);
        yPosition = drawExpertStaffTableRows(operatorDetails, 60, yPosition);

        yPosition -= 16;
        drawText(
            `3. The licence is subject to such conditions as may be specified in the   rules for the time being in force under the Insecticides act, 1968 as well as the conditions on the certificate of registration and others as stated below.`,
            52
        );
        yPosition -= 10;
        drawText('Place : ', 72);
        yPosition += 22;
        drawText(`${getDistrictName(licenseData.salePointAddress.address.district)}`, 110, 12, boldFont);
        yPosition += 22;

        const staffName = staff?.name;
        const staffDesignation = staff?.username?.split('_')[0] || '';
        if (!isLegacy) {
            yPosition = drawSignatureBlock(page, 350, yPosition, staffName as string, staffDesignation, formattedDateOfIssue);
        } else {
            drawText(`signature of the licensing officer`, 400, 12);
            drawText(`Deputy Agricultural Officer`, 400, 12);
        }
        drawText('CONDITIONS', width / 2 - boldFont.widthOfTextAtSize('DECLARATION', 14) / 2, 14, boldFont);
        drawText(
            '1. This licensee shall be displayed in the prominent place in the premises for which the licence is being issued and shall be produced for inspection as and when required by an Insecticide Inspector, licensing officer or any other officer, authorized by the Government in this regard.',
            65,
            12,
            regularFont,
            width - 100
        );
        drawText(
            '2. Any change in the name of the expert staff, named in the license, shall forthwith be reported to the licensing officer.',
            65,
            12,
            regularFont,
            width - 100
        );
        drawText(
            '3. The Licensee shall scrupulously comply with each and every condition of registration of the insecticide(s), failing which the licensee is liable to be cancelled.',
            65,
            12,
            regularFont,
            width - 100
        );
        drawText(
            '4. No insecticide shall be sold or exhibited for sale or distributed or issued for use in commercial pest control operations except in packages approved by the Registration Committee from time to time.',
            65,
            12,
            regularFont,
            width - 100
        );

        drawText(
            '5. If the licensee wants to manfacture /sell, stock or exhibit for sale or distribute / stock and use for commercial pest control operations, any additional insecticide, he may apply to the licensing officer for addition in the license for each such insecticide on payment of the prescribed fee.',
            65,
            12,
            regularFont,
            width - 100
        );
        drawText(
            '6. For pest control operations an application for the renewal of the licensee shall be made as laid down in sub-rule (3A) of rule 10 of the insecticides Rules, 1971. ',
            65,
            12,
            regularFont,
            width - 100
        );
        drawText(
            '7. The licensee shall comply with the provisions of the Insecticides Act, 1968, and the rules made there under for the time being in force.',
            65,
            12,
            regularFont,
            width - 100
        );
        drawText(
            '8. The license also authorizes the storage and stocking of Insecticide(s) manufactured at the licenses premises, in the factory premises for sale by way of wholesale dealing by the licensee.',
            65,
            12,
            regularFont,
            width - 100
        );
        drawText(
            '9. The licensee shall maintain the record of date expired insecticides separately in the format as per Appendix-A.',
            65,
            12,
            regularFont,
            width - 100
        );
        drawText(
            '10. The licensee shall maintain the record of sale/distribution of insecticides in the format as per Appendix-B and shall submit monthly return to the Licensing Officer.',
            65,
            12,
            regularFont,
            width - 100
        );
        drawText(
            '11. The licensee shall maintain the stock register for technical and formulated products separately as per Appendix C1 and C2, respectively (For Manufacturer only).',
            65,
            12,
            regularFont,
            width - 100
        );
        drawText(
            '12. The licensee shall submit the monthly return for technical grade and formulated insecticides seperately as per Appendix D1 and D2, respectively (For Manufacturer only).',
            65,
            12,
            regularFont,
            width - 100
        );
        drawText(
            '13. The licensee shall maintain a record of periodical medical examination of persons engaged in connection with insecticides as per Appendix E.',
            65,
            12,
            regularFont,
            width - 100
        );
        drawText(
            '14. All the registers are to be kept under secured  custody by the licensee and shall be provide for scrunity any time  to the Insecticide Inspector, Licensing Officer or any other officer authorized by the Central Government and / or  the State Government.',
            65,
            12,
            regularFont,
            width - 100
        );
        drawText(
            '15. Any other condition(s) as specified by the licensing officer.',
            65,
            12,
            regularFont,
            width - 100
        );

        yPosition -= 20;
        let topY = yPosition;
        if (topY <= marginBottom + 120) {
            addNewPage();
            yPosition = height - 100;
            topY = yPosition;
        }
        // Draw QR code
        page.drawImage(qrCodeImage, {
            x: 72,
            y: topY - 100,
            width: 100,
            height: 100,
        });

        if (!isLegacy) {
            yPosition = drawSignatureBlock(page, 350, topY, staffName as string, staffDesignation as string, formattedDateOfIssue);
        } else {
            page.drawText(`signature of the licensing officer`, {
                x: 360,
                y: topY,
                size: 12,
                font: boldFont,
            });
            page.drawText(`Deputy Agricultural Officer`, {
                x: 350,
                y: topY - 20,
                size: 12,
                font: boldFont,
            });
            yPosition = topY - 40;
        }
        yPosition = topY - 120;

        const pdfBytes = await pdfDoc.save();
        if (isPreview) {
            console.log('isPreview', isPreview);
            console.log('pdfBytes', pdfBytes);
            return pdfBytes;
        }
        if (isLegacy) {
            const savedPdf = await savePdf(pdfBytes, 'nonFumigationform-III', id as string, '', appLicenseId as string);
            licenseData.licenseDoc = savedPdf;
            if (lincenses) {
                lincenses.licenseData = licenseData;
                await updateLicensebyLicenseId(lincenses);
            }

            return savedPdf.url;
        }
        // For eSign - Convert Uint8Array to Buffer
        const pdfBBuffer = Buffer.from(pdfBytes);
        const response = await getHashXML(pdfBBuffer, '1', appLicenseId as string);
        console.log('response', response);
        return response;
    } catch (error) {
        console.error('Error generating NOC Form B:', error);
        throw new Error(error instanceof Error ? error.message : 'Error generating NOC Form B');
    }
}
