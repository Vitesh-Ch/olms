'use server';
import { PDFDocument, PDFFont, rgb, StandardFonts, PDFPage, PDFImage } from 'pdf-lib';
import fs, { stat } from 'fs/promises';
import { FormPdfWithData } from '@/sharedinterfaces/additionalInterfaces/formPdfWithData.interface';
import { findApplicationStatusById } from '@/actions/applicationStatus/applicationStatus';
import { Address } from '@/sharedinterfaces/address/address.interface';
import { getDistrictName, getMandalName, getVillageName, formattedDate } from '@/components/utils/helpers';
import { savePdf } from '@/components/utils/getPdf';
import { setPdfInInspectionReport } from '../../seed/reports/inspectionReport';
import { preAuthorizeStaff } from '@/actions/staff/authorizeStaff';
import sharp from 'sharp';
import imageSize from 'image-size';
import { getSafeFilePath } from '@/actions/documents/uploadedImage';
import { formatDate } from '@/components/utils/helpers';
import { SeasonalInspection } from '@/sharedinterfaces/seasonal/seasonalInspection.interface';
import { updateSeasonalInspectionWithInspectionDoc } from '@/actions/seasonal/seasonalInspections';

interface Document {
    id: string;
    key: string;
    url: string;
    name: string;
    label: string;
}
export async function inspectionFormatForNonFumigationSellStock(
    id: string,
    token: string,
    isSeasonal?: boolean,
    seasonalInspectionData?: SeasonalInspection
) {
    try {
        const staff = await preAuthorizeStaff(token);
        const staffName = staff?.name;
        const staffDesignation = staff?.username?.split('_')[0] || '';
        const date = new Date();
        const formattedString = await formattedDate(date);
        const applicationStatus = isSeasonal ? null : await findApplicationStatusById(id, token);
        const verificationData =
            isSeasonal && seasonalInspectionData
                ? seasonalInspectionData?.inspectionData
                : applicationStatus
                  ? JSON.parse(JSON.stringify(applicationStatus.verificationData))
                  : null;
        const gatherThePremises = verificationData?.saleInspectionDetails?.gatherThePremises as Document[] | undefined;
        const applicationType = verificationData.saleInspectionDetails?.applicationType;
        const premisesAddress = verificationData.saleInspectionDetails?.premisesAddress;
        const storageUnitAddress = verificationData.saleInspectionDetails?.storageUnitAddress;
        const inspectionDate = verificationData?.dateOfInspection ? verificationData?.dateOfInspection : new Date();
        const inspectorNames = (verificationData.saleInspectionDetails.inspectionDetails || [])
            .map((d: any) => d.inspectorName)
            .filter(Boolean)
            .join(', ');

        const remarks = verificationData.saleInspectionDetails.inspectionDetails
            ?.map((inspector: any) =>
                inspector.recommended ? 'Recommended for issues of License' : inspector.reason || 'No reason provided'
            )
            .join(', ');

        const formatAddress = (input: Address | Address[]): string | string[] => {
            if (!input) return '';

            const format = (address: Address): string => {
                return [
                    address.doorNo ? `D.No:-${address.doorNo}` : '',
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

            if (Array.isArray(input)) {
                return input.map((addr) => format(addr));
            } else {
                return format(input);
            }
        };

        const pdfDoc = await PDFDocument.create();
        let page = pdfDoc.addPage([595, 842]);
        let { width, height } = page.getSize();
        const regularFont = await pdfDoc.embedFont(StandardFonts.TimesRoman);
        const boldFont = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);
        const imageBytes = await fs.readFile('./public/assets/ap-logo-new.png');
        const image = await pdfDoc.embedPng(imageBytes);
        const tickMark = await fs.readFile('./public/assets/Check-2.png');
        const tickMarkBytes = await pdfDoc.embedPng(tickMark);
        let yPosition = height - 50;
        const lineHeight = 22;
        const marginBottom = 50;

        const addNewPage = () => {
            page = pdfDoc.addPage([595, 842]);
            ({ width, height } = page.getSize());
            yPosition = height - 50;
        };

        const drawText = (text: string, x: number, size = 12, font = regularFont, maxWidth: number = width - 140) => {
            if (yPosition <= marginBottom) {
                addNewPage();
            }
            if (maxWidth) {
                const words = text.split(" ")
                let line = ""
                for (const word of words) {
                    const testLine = line + word + " "
                    const testWidth = font.widthOfTextAtSize(testLine, size)
                    if (testWidth > maxWidth) {
                        page.drawText(line, { x, y: yPosition, size, font })
                        yPosition -= lineHeight
                        line = word + " "
                    } else {
                        line = testLine
                    }
                }
                if (line.trim().length > 0) {
                    page.drawText(line, { x, y: yPosition, size, font })
                    yPosition -= lineHeight
                }
            } else {
                page.drawText(text, { x, y: yPosition, size, font })
                yPosition -= lineHeight
            }
        }

        const processImage = async (filePath: string, pdfDoc: PDFDocument): Promise<PDFImage> => {
            await stat(filePath);
            const fileExtension = filePath.split('.').pop()?.toLowerCase();
            const buffer = await fs.readFile(filePath);
            const dimensions = imageSize(buffer);
            if (!dimensions.type || !['png', 'jpg', 'jpeg'].includes(dimensions.type)) {
                const convertedBuffer = await sharp(buffer).png().toBuffer();
                return await pdfDoc.embedPng(convertedBuffer);
            } else if (dimensions.type === 'png') {
                return await pdfDoc.embedPng(buffer);
            } else if (['jpg', 'jpeg'].includes(dimensions.type)) {
                return await pdfDoc.embedJpg(buffer);
            } else {
                throw new Error(`Unsupported image format: ${dimensions.type}`);
            }
        };
        const multipleImages = async (
            gatherThePremises: { id: string; key: string; url: string; name: string; label: string }[],
            pdfDoc: PDFDocument
        ): Promise<PDFImage[]> => {
            const images: PDFImage[] = [];

            try {
                const photoItems = gatherThePremises.filter((item) => item.key === 'gatherThePremises');

                for (const photo of photoItems) {
                    try {
                        const safeFilePath = await getSafeFilePath(photo.url);
                        const processedImage = await processImage(safeFilePath, pdfDoc);
                        if (processedImage) images.push(processedImage);
                    } catch (error) {
                        console.error(`Error processing image ${photo.name}:`, error);
                    }
                }
            } catch (error) {
                console.error('Error generating inspection images:', error);
            }

            return images;
        };

        const drawMultipleImages = (images: PDFImage[]) => {
            if (!images || images.length === 0) return;

            const title = 'Inspection Site Photos';
            const titleWidth = boldFont.widthOfTextAtSize(title, 14);

            for (let i = 0; i < images.length; i += 2) {
                addNewPage();

                // Page title
                page.drawText(title, {
                    x: width / 2 - titleWidth / 2,
                    y: height - 60,
                    size: 14,
                    font: boldFont,
                    color: rgb(0, 0, 0),
                });

                // Draw first image
                const firstImage = images[i];
                const imageWidth = width * 0.8;
                const imageHeight = height * 0.35;
                const marginX = (width - imageWidth) / 2;
                let y = height - 120;

                page.drawImage(firstImage, {
                    x: marginX,
                    y: y - imageHeight,
                    width: imageWidth,
                    height: imageHeight,
                });

                // Draw second image (if available)
                const secondImage = images[i + 1];
                if (secondImage) {
                    const secondY = y - imageHeight - 60;
                    page.drawImage(secondImage, {
                        x: marginX,
                        y: secondY - imageHeight,
                        width: imageWidth,
                        height: imageHeight,
                    });
                }
            }

            // Reset yPosition if needed
            yPosition = height - 40;
        };

        const drawSignatureBlock = (
    staffName: string,
    staffDesignation: string,
    date: string,
    tickMarkBytes: any
    ): void => {  // Changed to void since it updates yPosition directly
    const tickMarkWidth = 45;
    const tickMarkHeight = 45;
    const lineHeight = 22;

    // Always check and add new page if needed using current yPosition
    if (yPosition <= marginBottom + 100) {  // Increased buffer space
        addNewPage();
    }

    const containerY = yPosition;  // Use current yPosition

    // Draw tick mark
    page.drawImage(tickMarkBytes, {
        x: 370 - 55,  // Fixed x position
        y: containerY - tickMarkHeight + 5,
        width: tickMarkWidth,
        height: tickMarkHeight,
        opacity: 0.9,
    });

    // Draw signature texts
    page.drawText('Digitally Signed By Inspecting Officer', {
        x: 370,
        y: containerY,
        size: 14,
        font: regularFont,
    });
    
    page.drawText(`${staffName.toUpperCase()}, ${staffDesignation}`, {
        x: 370,
        y: containerY - lineHeight,
        size: 12,
        font: boldFont,
    });
    
    page.drawText(`Date : ${date}`, {
        x: 370,
        y: containerY - lineHeight * 2,
        size: 14,
        font: regularFont,
    });

    // Update global yPosition for next elements
    yPosition = containerY - lineHeight * 3 - 20;
};
        const drawImage = () => {
            if (yPosition <= marginBottom + 50) addNewPage();
            page.drawImage(image, {
                x: (width - 50) / 2,
                y: height - 60,
                width: 50,
                height: 50,
            });
            yPosition -= 20;
        };
        const wrapText = (text: string, maxWidth: number, font: any, fontSize: number): string[] => {
            if (!text) return [];
            const cleanedText = text.replace(/\t/g, '').replace(/\n/g, ' ').replace(/\r/g, '').trim();
            let lines: string[] = [];
            let currentLine = '';

            const splitLongWord = (word: string, maxWidth: number): string[] => {
                const segments: string[] = [];
                let currentSegment = '';
                for (const char of word) {
                    const testSegment = currentSegment + char;
                    if (font.widthOfTextAtSize(testSegment, fontSize) > maxWidth) {
                        if (currentSegment) segments.push(currentSegment);
                        currentSegment = char;
                    } else {
                        currentSegment = testSegment;
                    }
                }
                if (currentSegment) segments.push(currentSegment);
                return segments;
            };

            const words = cleanedText.split(' ');
            for (const word of words) {
                if (font.widthOfTextAtSize(word, fontSize) > maxWidth) {
                    const segments = splitLongWord(word, maxWidth);
                    for (const segment of segments) {
                        const testLine = currentLine ? `${currentLine} ${segment}` : segment;
                        if (font.widthOfTextAtSize(testLine, fontSize) > maxWidth) {
                            if (currentLine) lines.push(currentLine.trim());
                            currentLine = segment;
                        } else {
                            currentLine = testLine;
                        }
                    }
                } else {
                    const testLine = currentLine ? `${currentLine} ${word}` : word;
                    if (font.widthOfTextAtSize(testLine, fontSize) > maxWidth) {
                        if (currentLine) lines.push(currentLine.trim());
                        currentLine = word;
                    } else {
                        currentLine = testLine;
                    }
                }
            }

            if (currentLine.trim()) lines.push(currentLine.trim());
            return lines;
        };
        const drawInspectionTable = (data: any[], x: number, y: number) => {
            const columnWidths = [30, 250, 220];
            const lineHeight = 17;

            data.forEach((row) => {
                let xPosition = x;
                const keyLines = wrapText(row.key, columnWidths[1] - 12, regularFont, 13);
                const valueLines = wrapText(row.value, columnWidths[2] - 12, regularFont, 13);
                const maxLines = Math.max(keyLines.length, valueLines.length, 1);
                const adjustedRowHeight = maxLines * lineHeight + 10;
                page.drawRectangle({
                    x: xPosition,
                    y: y - adjustedRowHeight,
                    width: columnWidths[0],
                    height: adjustedRowHeight,
                    borderWidth: 1,
                    borderColor: rgb(0, 0, 0),
                });
                page.drawText(`${row.number}`, {
                    x: xPosition + 5,
                    y: y - 15,
                    size: 13,
                    font: regularFont,
                    color: rgb(0, 0, 0),
                });
                xPosition += columnWidths[0];
                page.drawRectangle({
                    x: xPosition,
                    y: y - adjustedRowHeight,
                    width: columnWidths[1],
                    height: adjustedRowHeight,
                    borderWidth: 1,
                    borderColor: rgb(0, 0, 0),
                });
                let keyY = y - 15;
                keyLines.forEach((line: string) => {
                    page.drawText(line, {
                        x: xPosition + 5,
                        y: keyY,
                        size: 13,
                        font: regularFont,
                        color: rgb(0, 0, 0),
                    });
                    keyY -= lineHeight;
                });
                xPosition += columnWidths[1];
                page.drawRectangle({
                    x: xPosition,
                    y: y - adjustedRowHeight,
                    width: columnWidths[2],
                    height: adjustedRowHeight,
                    borderWidth: 1,
                    borderColor: rgb(0, 0, 0),
                });
                let valueY = y - 15;
                valueLines.forEach((line: string) => {
                    page.drawText(line, {
                        x: xPosition + 5,
                        y: valueY,
                        size: 13,
                        font: regularFont,
                        color: rgb(0, 0, 0),
                    });
                    valueY -= lineHeight;
                });
                y -= adjustedRowHeight;
                if (y <= 50) {
                    addNewPage();
                    y = height - 50;
                }
            });

            return y;
        };

        const inspectionData = [
            { number: 1, key: 'Whether the Application is for New/Renewal of License', value: `${applicationType}` },
            {
                number: 2,
                key: 'Name, Address of premises inspected',
                value: `${verificationData.saleInspectionDetails?.nameOfThePerson}, ${formatAddress(premisesAddress)}`,
            },
            { number: 3, key: 'Name, Address of the Storage premises', value: `${formatAddress(storageUnitAddress)}` },
            { number: 4, key: 'Date of inspection', value: `${formattedDate(inspectionDate) ?? ''}` },
            { number: 5, key: 'Name(s) of the Inspecting Officers', value: `${inspectorNames}` },
            {
                number: 6,
                key: 'Whether the Agency has been maintaining stock Records or not',
                value: `${verificationData.saleInspectionDetails.isAgencyMaintainingStockRecords ? 'YES' : 'NO'}`,
            },
            {
                number: 7,
                key: 'Stock position of Insecticides on the date of Inspection',
                value: `${new Date().toLocaleDateString()}`,
            },
            {
                number: 8,
                key: 'Whether the firm is submitting regular monthly activity report and returns on stock/use of Insecticide',
                value: `${verificationData.saleInspectionDetails.isFirmSubmittingMonthlyActivityReports ? 'YES' : 'NO'}`,
            },
            { number: 9, key: 'Remarks and recommendations of officers', value: `${remarks}` },
        ];
        drawImage();
        drawText(
            'GOVERNMENT OF ANDHRA PRADESH',
            width / 2 - boldFont.widthOfTextAtSize('GOVERNMENT OF ANDHRA PRADESH', 12) / 2,
            12,
            boldFont
        );
        drawText(
            'DEPARTMENT OF AGRICULTURE',
            width / 2 - boldFont.widthOfTextAtSize('DEPARTMENT OF AGRICULTURE', 12) / 2,
            12,
            boldFont
        );
        drawText(
            'Inspection Report for PCO – Non fumigation (Sell, Stock/Exhibit for',
            width / 2 - boldFont.widthOfTextAtSize('Inspection Report for PCO – Non fumigation (Sell, Stock/Exhibit for', 14) / 2,
            14,
            boldFont
        );
        page.drawLine({
            start: {
                x:
                    width / 2 -
                    boldFont.widthOfTextAtSize('Inspection Report for PCO – Non fumigation (Sell, Stock/Exhibit for', 14) / 2 -
                    5,
                y: height - 120,
            },
            end: {
                x:
                    width / 2 +
                    boldFont.widthOfTextAtSize('Inspection Report for PCO – Non fumigation (Sell, Stock/Exhibit for', 14) / 2 +
                    5,
                y: height - 120,
            },
            thickness: 1,
            color: rgb(0, 0, 0),
        });
        drawText(
            'sale/Distribute House hold insecticides)',
            width / 2 - boldFont.widthOfTextAtSize('sale/Distribute House hold insecticides)', 14) / 2,
            14,
            boldFont
        );
        page.drawLine({
            start: {
                x: width / 2 - boldFont.widthOfTextAtSize('sale/Distribute House hold insecticides)', 14) / 2 - 5,
                y: height - 140,
            },
            end: {
                x: width / 2 + boldFont.widthOfTextAtSize('sale/Distribute House hold insecticides)', 14) / 2 + 5,
                y: height - 140,
            },
            thickness: 1,
            color: rgb(0, 0, 0),
        });
        yPosition = drawInspectionTable(inspectionData, 50, yPosition);
        yPosition -= 20;
        drawText('Note:', 50, 12, boldFont);
        page.drawLine({
            start: { x: 50, y: height - 510 },
            end: { x: 78, y: height - 510 },
            thickness: 1,
            color: rgb(0, 0, 0),
        });
        drawText(
            'As per GSR 620(E) Dt: 03.09.2021 exempted from required qualification for a person to sell, stock or distribute insecticides for House hold purpose.',
            50
        );
        yPosition -= 20;
        const imagess: PDFImage[] = await multipleImages(gatherThePremises ?? ([] as Document[]), pdfDoc);
        drawSignatureBlock(staffName, staffDesignation, formattedString, tickMarkBytes);
        if (imagess && imagess.length > 0) {
            drawMultipleImages(imagess);
        }
        const pdfBytes = await pdfDoc.save();
        const doc = await savePdf(
            pdfBytes,
            'inspction-report-for-pco-non-fumigation-stock-use',
            id as string,
            'Inspection Report for PCO - Non fumigation (Sell, Stock/Exhibit for sale/Distribute House hold insecticides)'
        );
        if (isSeasonal && seasonalInspectionData) {
            if (seasonalInspectionData.inspectionData) {
                seasonalInspectionData.inspectionData.seasonalInpsectionDoc = doc;
            }
            return await updateSeasonalInspectionWithInspectionDoc(
                seasonalInspectionData?.id,
                seasonalInspectionData,
                token as string
            );
        }
        if (applicationStatus) {
            await setPdfInInspectionReport(applicationStatus, doc, token as string);
        }
        const base64string = Buffer.from(pdfBytes).toString('base64');
        const formPdfWithData: FormPdfWithData = {
            formName: 'PCO',
            pdf: pdfBytes,
            base64: base64string,
            formData: JSON.parse(JSON.stringify(inspectionData)),
        };
        return formPdfWithData;
    } catch (error) {
        console.error('Error generating NOC Form B:', error);
        throw new Error(error instanceof Error ? error.message : 'Error generating NOC Form B');
    }
}
