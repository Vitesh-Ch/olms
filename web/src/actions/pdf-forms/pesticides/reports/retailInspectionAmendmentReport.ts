'use server';
import { PDFDocument, PDFFont, PDFPage, rgb, StandardFonts, PDFImage } from 'pdf-lib';
import fs, { stat } from 'fs/promises';
import { FormPdfWithData } from '@/sharedinterfaces/additionalInterfaces/formPdfWithData.interface';
import { setPdfInInspectionReport } from '../../seed/reports/inspectionReport';
import { savePdf } from '@/components/utils/getPdf';
import { findApplicationStatusById } from '@/actions/applicationStatus/applicationStatus';
import { preAuthorizeStaff } from '@/actions/staff/authorizeStaff';
import { formatDate } from '@/components/utils/helpers';
import sharp from "sharp"
import imageSize from "image-size"
import { getSafeFilePath } from "@/actions/documents/uploadedImage"
import { Address } from '@/sharedinterfaces/address/address.interface';
import { getVillageName, getMandalName, getDistrictName, formattedDate } from '@/components/utils/helpers';

export async function generateRetailInspectionAmendmentReport(id: string, token: string) {
    try {
        const staff = await preAuthorizeStaff(token);
        const staffName = staff?.name;
        const staffDesignation = staff?.username?.split('_')[0] || '';
        const date = new Date();
        const formattedString = await formattedDate(date);
        const tickMark = await fs.readFile('./public/assets/Check-2.png');
        const pdfDoc = await PDFDocument.create();
        const tickMarkBytes = await pdfDoc.embedPng(tickMark);
        const applicationStatus = await findApplicationStatusById(id, token);
        const formData = JSON.parse(JSON.stringify(applicationStatus.application?.formData));
        const verificationData = JSON.parse(JSON.stringify(applicationStatus.verificationData));
        const premisesPhoto = verificationData?.saleInspectionDetails?.premisesPhoto;
        let page = pdfDoc.addPage([595, 842]);
        let { width, height } = page.getSize();
        const regularFont = await pdfDoc.embedFont(StandardFonts.TimesRoman);
        const boldFont = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);
        const imageBytes = await fs.readFile('./public/assets/ap-logo-new.png');
        const image = await pdfDoc.embedPng(imageBytes);
        let yPosition = height - 50;
        const lineHeight = 22;
        const marginBottom = 50;
        const dateOfInspection = await formatDate(verificationData.dateOfInspection)
        const addNewPage = () => {
            page = pdfDoc.addPage([595, 842]);
            ({ width, height } = page.getSize());
            yPosition = height - 50;
        };

        const drawText = (text: string, x: number, size = 12, font = regularFont, maxWidth: number = width - 140) => {
            if (yPosition <= marginBottom) addNewPage();

            if (maxWidth) {
                const words = text.split(' ');
                let line = '';
                for (const word of words) {
                    const testLine = line + word + ' ';
                    const testWidth = font.widthOfTextAtSize(testLine, size);
                    if (testWidth > maxWidth) {
                        page.drawText(line, { x, y: yPosition, size, font });
                        yPosition -= lineHeight;
                        line = word + ' ';
                    } else {
                        line = testLine;
                    }
                }
                if (line.trim().length > 0) {
                    page.drawText(line, { x, y: yPosition, size, font });
                    yPosition -= lineHeight;
                }
            } else {
                page.drawText(text, { x, y: yPosition, size, font });
                yPosition -= lineHeight;
            }
        };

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
            premisesPhoto: { id: string; key: string; url: string; name: string; label: string }[],
            pdfDoc: PDFDocument
        ): Promise<PDFImage[]> => {
            const images: PDFImage[] = [];

            try {
                const photoItems = premisesPhoto.filter(
                    (item) => item.key === "premisesPhoto"
                );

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
                console.error("Error generating inspection images:", error);
            }

            return images;
        };

        const drawMultipleImages = (images: PDFImage[]) => {
            if (!images || images.length === 0) return;

            const title = "Inspection Site Photos";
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

        const formatAddress = (input: Address | Address[] | undefined): string | string[] => {
            if (!input) return "";

            const format = (address: Address): string => {
                return [
                    address.doorNo ? `D.No:-${address.doorNo}` : '',
                    address.location,
                    address.vtc ? getVillageName(address.district ?? "", address.mmc ?? "", address.vtc) : '',
                    address.mmc ? getMandalName(address.district ?? "", address.mmc) : '',
                    address.district ? getDistrictName(address.district) : '',
                    address.state ? address.state : 'Andhra Pradesh',
                    `Pin Code: ${address.pinCode}`
                ].filter(Boolean).join(", ");
            };

            if (Array.isArray(input)) {
                return input.map(addr => format(addr));
            } else {
                return format(input);
            }
        };
        const drawSignatureBlock = (
            currentPage: PDFPage,
            containerX: number,
            containerY: number,
            staffName: string,
            staffDesignation: string,
            date: string, // Expect a pre-formatted date string
            tickMarkBytes: any
        ): number => {
            const tickMarkWidth = 45;
            const tickMarkHeight = 45;
            const lineHeight = 22;

            if (containerY <= marginBottom + 50) {
                addNewPage();
                containerY = yPosition;
                currentPage = page;
            }

            currentPage.drawImage(tickMarkBytes, {
                x: containerX - 55, // Tick mark to the left of x: 400 (i.e., 400 - 55 = 345)
                y: containerY - tickMarkHeight + 5,
                width: tickMarkWidth,
                height: tickMarkHeight,
                opacity: 0.9,
            });

            currentPage.drawText('Digitally Signed By Inspecting Officer', {
                x: containerX, // Keep at x: 400
                y: containerY,
                size: 13,
                font: regularFont,
            });
            currentPage.drawText(`${staffName.toUpperCase()}, ${staffDesignation}`, {
                x: containerX, // Keep at x: 400
                y: containerY - lineHeight,
                size: 12,
                font: boldFont,
            });
            currentPage.drawText(`Date : ${date}`, {
                x: containerX, // Keep at x: 400
                y: containerY - lineHeight * 2,
                size: 14,
                font: regularFont,
            });

            return containerY - lineHeight * 3;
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

        function wrapText(text: string, maxWidth: number, font: PDFFont, fontSize: number): string[] {
            const words = text.split(' ');
            const lines: string[] = [];
            let currentLine = '';

            for (const word of words) {
                const testLine = currentLine + word + ' ';
                const testWidth = font.widthOfTextAtSize(testLine, fontSize);
                if (testWidth > maxWidth) {
                    lines.push(currentLine.trim());
                    currentLine = word + ' ';
                } else {
                    currentLine = testLine;
                }
            }
            if (currentLine.trim().length > 0) {
                lines.push(currentLine.trim());
            }
            return lines;
        }

        const drawInspectionTable = (data: any[], x: number, y: number) => {
            const columnWidths = [30, 250, 220];
            const lineHeight = 15;
        
            for (const row of data) {
                let xPosition = x;
        
                // Wrap key and value text
                const keyLines = wrapText(row.key, columnWidths[1] - 12, regularFont, 12);
                let valueLines: string[] = [];
        
                if (Array.isArray(row.value)) {
                    row.value.forEach((val: string, index: number) => {
                        const wrapped = wrapText(`${index + 1}. ${val.trim()}`, columnWidths[2] - 12, regularFont, 12);
                        valueLines.push(...wrapped, '');
                    });
                } else {
                    valueLines = wrapText(String(row.value ?? ''), columnWidths[2] - 12, regularFont, 12);
                }
        
                const maxLines = Math.max(keyLines.length, valueLines.length);
                const adjustedRowHeight = maxLines * lineHeight + 10;
        
                // ✅ CHECK BEFORE DRAWING (fix for cut-off rows)
                if (y - adjustedRowHeight <= 50) {
                    addNewPage();
                    y = height - 50;
                }
        
                // Draw cell outlines and content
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
                    size: 10,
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
                        size: 10,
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
                        size: 10,
                        font: regularFont,
                        color: rgb(0, 0, 0),
                    });
                    valueY -= lineHeight + 3;
                });
        
                y -= adjustedRowHeight;
            }
        
            return y;
        };
        

        const inspectionData = [
            { number: 1, key: 'Date of the Inspection', value: dateOfInspection },
            { number: 2, key: 'Name of the Dealer', value: `${formData.insecticideFirmDetails.firmName}` },
            { number: 3, key: 'License Number', value: `${verificationData?.licenseNumber}` },
            { number: 4, key: 'a) Sale point address', value: `${formatAddress(verificationData?.saleAddress)}` },
            {
                number: '',
                key: 'b) Storage address',
                value: Array.isArray(verificationData?.godownAddress)
                    ? verificationData.godownAddress.map((addr: any) => formatAddress(addr))
                    : `${formatAddress(verificationData?.godownAddress) ?? 'N/A'}`,
            },            {
                number: 5,
                key: 'Whether the applicant is eligible under exemption from educational qualifications as per the Rule 10(1-A) of Insecticide Rule, 1971?',
                value: `${verificationData?.saleInspectionDetails?.isEligibleForEducationalExemption ? 'YES' : 'NO'}`,
            },
            {
                number: 6,
                key: 'If No., Whether the Responsible person engaged has pribedresc qualification as per the Rule 10 (1-A) of Rule, 1971',
                value: `${verificationData?.saleInspectionDetails?.hasResponsiblePersonQualification ? 'YES' : 'NO'}`,
            },
            {
                number: 7,
                key: 'Whether the Applicant has paid prescribed fee/ submitted challan as per the Rule 10 (2) of Insecticide Rules, 1971?',
                value: `${verificationData?.saleInspectionDetails?.hasApplicantPaidChallanFee ? 'YES' : 'NO'}`,
            },
            {
                number: 8,
                key: 'Whether the Godown(s) is/are suitable for storage pesticides?',
                value: `${verificationData?.saleInspectionDetails?.isGodownSuitableForPesticideStorage ? 'YES' : 'NO'}`,
            },
            {
                number: 9,
                key: 'Whether food articles are also stored in any of the above premises?',
                value: `${verificationData?.saleInspectionDetails?.isFoodStoredInPremises ? 'YES' : 'NO'}`,
            },
            {
                number: 10,
                key: 'Whether the Godown(s) is/well ventilated?',
                value: `${verificationData?.saleInspectionDetails?.isGodownWellVentilated ? 'YES' : 'NO'}`,
            },
            {
                number: 11,
                key: 'Whether the Godown(s) is/with sufficient storage space?',
                value: `${verificationData?.saleInspectionDetails?.hasGodownSufficientStorageSpace ? 'YES' : 'NO'}`,
            },
            {
                number: 12,
                key: 'If Yes, approximate area of storage space in square Foot.',
                value: `${verificationData?.saleInspectionDetails?.approximateStorageSpaceAreaSqFt ? `${verificationData?.saleInspectionDetails?.storageSpaceAreaSqFt}` : 'NO'}`,
            },
            {
                number: 13,
                key: 'Recommendations',
                value: (() => {
                    const recommendations = verificationData?.saleInspectionDetails?.inspectionDetails || [];
                    if (recommendations.length === 0) return 'N/A';

                    return recommendations.map((item: any) => {
                        if (item.recommended)
                            return `YES, Recommeded for issue of License, ${item.inspectorName || 'N/A'} ${item.inspectorDesignation || 'N/A'}`;
                        else
                            return `NO, ${item.reason || 'No reason provided'} ${item.inspectorName || 'N/A'}`;
                    });
                })(),
            },
        ];

        drawImage();
        drawText(
            'GOVERNMENT OF ANDHRA PRADESH',
            width / 2 - boldFont.widthOfTextAtSize('GOVERNMENT OF ANDHRA PRADESH', 12) / 2,
            11,
            boldFont
        );
        drawText(
            'DEPARTMENT OF AGRICULTURE',
            width / 2 - boldFont.widthOfTextAtSize('DEPARTMENT OF AGRICULTURE', 12) / 2,
            11,
            boldFont
        );
        drawText(
            'PROFORMA FOR THE VISIT OF THE INSPECTION OFFICER TO A',
            width / 2 - boldFont.widthOfTextAtSize('PROFORMA FOR THE VISIT OF THE INSPECTION OFFICER TO A', 12) / 2,
            11,
            boldFont
        );
        page.drawLine({
            start: {
                x: width / 2 - boldFont.widthOfTextAtSize('PROFORMA FOR THE VISIT OF THE INSPECTION OFFICER TO A', 12) / 2 - 5,
                y: height - 120,
            },
            end: {
                x: width / 2 + boldFont.widthOfTextAtSize('PROFORMA FOR THE VISIT OF THE INSPECTION OFFICER TO A', 12) / 2 + 5,
                y: height - 120,
            },
            thickness: 1,
            color: rgb(0, 0, 0),
        });
        drawText(
            'PESTICIDE DEALER / DISTRIBUTOR',
            width / 2 - boldFont.widthOfTextAtSize('PESTICIDE DEALER / DISTRIBUTOR', 12) / 2,
            11,
            boldFont
        );
        page.drawLine({
            start: { x: width / 2 - boldFont.widthOfTextAtSize('PESTICIDE DEALER / DISTRIBUTOR', 12) / 2 - 5, y: height - 140 },
            end: { x: width / 2 + boldFont.widthOfTextAtSize('PESTICIDE DEALER / DISTRIBUTOR', 12) / 2 + 5, y: height - 140 },
            thickness: 1,
            color: rgb(0, 0, 0),
        });
        yPosition = drawInspectionTable(inspectionData, 50, yPosition);
        yPosition -= 20; // spacing
        drawText(
            'Name of the Insecticide Inspector with Designation:',
            50,
            12,
            boldFont
        );
        const signatureY = yPosition;
        const imagess: PDFImage[] = await multipleImages(premisesPhoto, pdfDoc);
        drawSignatureBlock(page, 350, signatureY, staffName, staffDesignation, formattedString, tickMarkBytes);
        if (imagess && imagess.length > 0) {
            drawMultipleImages(imagess);
        }
        const pdfBytes = await pdfDoc.save();
        const document = await savePdf(
            pdfBytes,
            'inspectionReport',
            id,
            'INSPECTION PROFORMA FOR PESTICIDE RETAIL OUTTLET WHILE ISSUE'
        );
        await setPdfInInspectionReport(applicationStatus, document, token);
        const base64string = Buffer.from(pdfBytes).toString('base64');
        const formPdfWithData: FormPdfWithData = {
            formName: 'Retail Inspection Amendment Report',
            pdf: pdfBytes,
            base64: base64string,
            formData: JSON.parse(JSON.stringify(inspectionData)),
        };
        return formPdfWithData;
    } catch (error) {
        console.error('Error generating Retail Inspection Amendment Report:', error);
        throw new Error(error instanceof Error ? error.message : 'Error generating Retail Inspection Amendment Report');
    }
}
