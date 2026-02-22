
'use server';
import { PDFDocument, PDFFont, rgb, StandardFonts, PDFPage, PDFImage } from 'pdf-lib';
import fs, { stat } from 'fs/promises';
import { FormPdfWithData } from '@/sharedinterfaces/additionalInterfaces/formPdfWithData.interface';
import { findPesticideFormulationsApplicationById } from '@/actions/pesticides/state/manufacturing/formulationsApplication';
import { preAuthorizeStaff } from '@/actions/staff/authorizeStaff';
import { findLicenseByID } from '@/actions/license/license';
import { getDistrictName, getMandalName, getVillageName } from '@/components/utils/helpers';
import { savePdf } from '@/components/utils/getPdf';
import { generateQRCodeWithImage } from '@/components/utils/qr-code-generator';
import { updateLicensebyLicenseId } from '@/actions/license/license';
import { Address } from '@/sharedinterfaces/address/address.interface';
import { preAuthorizeForAdminOrStaff } from '@/actions/admin/authorizeAdmin';
import { InsecticideAddress } from '@/sharedinterfaces/pesticides/insecticide/insecticideAddress.interface';
import { getHashXML } from '@/actions/utils/eSign/eSign';
import { getSafeFilePath } from '@/actions/documents/uploadedImage';
import { formattedDate } from '@/components/utils/helpers';
import imageSize from 'image-size';
import sharp from 'sharp';

export async function generateRetailFormulationsFormIIIPreview(
    id?: string,
    token?: string,
    appLicenseId?: string,
    isLegacy = false,
    isPreview = false,
    formData?: any
) {
    console.log(isPreview,formData,"ispreview and FormData",token);
    let staff;
    staff = await preAuthorizeForAdminOrStaff(token || '');
    console.log(staff, 'staff in generateRetailFormulationsFormIIIPreview');
    const { qrCodeUrl } = await generateQRCodeWithImage(id || '');
    let licenseData;
    let licenses;
    if (isPreview) {
        licenseData = formData;
    } else {
       licenses = await findLicenseByID(id || '');
       licenseData = typeof licenses.licenseData === 'string' ? JSON.parse(licenses.licenseData) : licenses.licenseData;
    }
    const licenseNumber = licenses?.licenseNumber;
    const dateOfIssueDate = licenses?.updatedTimeStamp ? new Date(licenses.updatedTimeStamp) : new Date();
    const formattedDateOfIssue = dateOfIssueDate.toLocaleString('en-GB', {
        day: '2-digit',
        month: '2-digit',
        year: '2-digit',
    });
    const validUpto = new Date(dateOfIssueDate.getTime() + 5 * 365 * 24 * 60 * 60 * 1000);
    const salePointAddress = licenseData.salePointAddress;
    const storagePointAddress = licenseData.stockedAddress?.address;
    const godownAddressDetails = licenseData.godownAddress;

    const validUptoDate = new Date(validUpto);
    const formattedValidUpto = `${('0' + validUptoDate.getDate()).slice(-2)}.${('0' + (validUptoDate.getMonth() + 1)).slice(-2)}.${validUptoDate.getFullYear()}`;

    const sanitizeText = (text: string) => text.replace(/\n/g, ' ').trim();
    const safeFilePath = licenseData.applicantDetails.photo?.url
        ? await getSafeFilePath(licenseData.applicantDetails.photo?.url ?? '')
        : null;
    const persons = licenseData.insecticideResponsiblePerson ?? [];

        // Priority: Technical > Responsible > Both
    const selectedPerson =
    persons.find((p: { personType: string; }) => p.personType === 'Technical_Person') ||
    persons.find((p: { personType: string; }) => p.personType === 'Responsible_Person') ||
    persons.find((p: { personType: string; }) => p.personType === 'Both');

    const responsiblePersonData = licenseData.insecticideResponsiblePerson?.[0];
    const responsiblePersonPhotoUrl = selectedPerson?.applicantPhoto?.url ?? ''
        ? await getSafeFilePath(selectedPerson?.applicantPhoto?.url ?? '')
        : '';

    console.log('Responsible person photo path:', responsiblePersonPhotoUrl);

    console.log('respons', responsiblePersonPhotoUrl);
    console.log('applicant *******', safeFilePath);
    console.log('responsible person', licenseData.insecticideResponsiblePerson);

    console.log('licenseData', licenseData);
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
    const insecticideResponsiblePerson = licenseData.insecticideResponsiblePerson;
    try {
        // const application = await findPesticideFormulationsApplicationById(id, token);
        const pdfDoc = await PDFDocument.create();
        let page = pdfDoc.addPage([595, 842]);
        let { width, height } = page.getSize();

        const regularFont = await pdfDoc.embedFont(StandardFonts.TimesRoman);
        const boldFont = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);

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
            if (filePath === null || filePath === undefined || filePath === '') {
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
                return await pdfDoc.embedPng(emptyPngBuffer);
            } else {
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
        }
        };

        let applicantPhoto = await processImage(safeFilePath ?? '');
        let responsiblePersonPhoto = await processImage(responsiblePersonPhotoUrl);

        let yPosition = height - 80;
        const lineHeight = 22;
        const marginBottom = 50;

        const getExpertStaffHeaderHeight = (): number => {
            const headers = ['Sl.No.', 'Person Name', 'Qualification', 'Designation'];
            const columnWidths = [30, 150, 150, 150];
            const lineHeight = 12;
            const headerLines = headers.map((header, index) => {
                const words = header.split(' ');
                let line = '';
                const lines = [];
                words.forEach((word) => {
                    const testLine = line + word + ' ';
                    const testWidth = boldFont.widthOfTextAtSize(testLine, 10);
                    if (testWidth > columnWidths[index]) {
                        lines.push(line.trim());
                        line = word + ' ';
                    } else {
                        line = testLine;
                    }
                });
                if (line.trim().length > 0) {
                    lines.push(line.trim());
                }
                return lines;
            });

            const maxCellHeight = Math.max(...headerLines.map((lines) => lines.length * lineHeight + 10));
            return maxCellHeight;
        };

        const drawExpertStaffHeader = (x: number, y: number): number => {
            const headers = ['Sl.No.', 'Person Name', 'Qualification', 'Designation'];
            const columnWidths = [30, 150, 150, 150];
            const lineHeight = 12;
            let xPosition = x;
            const headerLines = headers.map((header, index) => {
                const words = header.split(' ');
                let line = '';
                const lines = [];
                words.forEach((word) => {
                    const testLine = line + word + ' ';
                    const testWidth = boldFont.widthOfTextAtSize(testLine, 10);
                    if (testWidth > columnWidths[index]) {
                        lines.push(line.trim());
                        line = word + ' ';
                    } else {
                        line = testLine;
                    }
                });
                if (line.trim().length > 0) {
                    lines.push(line.trim());
                }
                return lines;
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
                    page.drawText(line, {
                        x: xPosition + 5,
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

        const drawText = (text: string, x: number, size = 12, font = regularFont, maxWidth: number = width - 144) => {
            if (yPosition <= marginBottom) addNewPage();

            //   const cleanText = sanitizeText(text);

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
        const drawSignatureBlock = (
            currentPage: PDFPage,
            containerX: number,
            containerY: number,
            staffName: string,
            staffDesignation: string,
            date: string
        ): number => {
            const tickMarkWidth = 45;
            const tickMarkHeight = 45;

            // If near bottom — add new page & reset coordinates
            if (containerY <= marginBottom + 100) {
                addNewPage(); // this changes `page` globally
                currentPage = page; // rebind the new page
                containerY = yPosition; // sync with new page Y position
            }

            let currentY = containerY;

            // ✅ Draw tick mark
            currentPage.drawImage(tickMarkBytes, {
                x: containerX - 55,
                y: currentY - tickMarkHeight - 25,
                width: tickMarkWidth,
                height: tickMarkHeight,
                opacity: 0.9,
            });

            // ✅ Draw signature texts
            const lines = [
                'Licensing Authority',
                // 'State of Andhra Pradesh.',
                'Digitally Signed By',
                `${staffName}, ${staffDesignation}`,
                date,
                'Approved.',
            ];

            lines.forEach((line) => {
                currentPage.drawText(line, {
                    x: containerX,
                    y: currentY,
                    size: 12,
                    font: boldFont,
                });
                currentY -= 20;
            });

            return currentY;
        };

        const drawWrappedText = (text: string, x: number, font: PDFFont, fontSize: number, maxWidth: number) => {
            const words = text.split(' ');
            let line = '';
            let currentY = yPosition;

            for (let i = 0; i < words.length; i++) {
                const testLine = line + words[i] + ' ';
                const testWidth = font.widthOfTextAtSize(testLine, fontSize);

                if (testWidth > maxWidth) {
                    if (currentY <= marginBottom + lineHeight) {
                        addNewPage();
                        currentY = yPosition;
                    }
                    page.drawText(line.trim(), { x, y: currentY, size: fontSize, font });
                    currentY -= lineHeight;
                    line = words[i] + ' ';
                } else {
                    line = testLine;
                }
            }

            // Draw remaining line
            if (line.trim()) {
                if (currentY <= marginBottom + lineHeight) {
                    addNewPage();
                    currentY = yPosition;
                }
                page.drawText(line.trim(), { x, y: currentY, size: fontSize, font });
                currentY -= lineHeight;
            }

            yPosition = currentY;
        };

        const drawExpertStaffTableRows = (data: any[], x: number, y: number) => {
            if (data.length === 0) return y;

            const columnWidths = [30, 150, 150, 150];
            const baseRowHeight = 20;
            const lineHeight = 12;

            let currentY = y;
            const headerHeight = getExpertStaffHeaderHeight();
            let needsHeader = true;

            data.forEach((item, index) => {
                let xPosition = x;
                const row = [
                    index + 1,
                    item.responsiblePerson.name || 'N/A',
                    item.responsiblePerson.qualification || 'N/A',
                    item.responsiblePerson.designation || 'N/A',
                ];

                let maxRowHeight = baseRowHeight;
                const wrappedTextLines = row.map((cell, cellIndex) => {
                    const words = String(cell).split(' '); // Ensure `cell` is converted to a string
                    let line = '';
                    const lines = [];
                    words.forEach((word: string) => {
                        const testLine = line + word + ' ';
                        const testWidth = regularFont.widthOfTextAtSize(testLine, 10);
                        if (testWidth > columnWidths[cellIndex] - 10) {
                            lines.push(line.trim());
                            line = word + ' ';
                        } else {
                            line = testLine;
                        }
                    });
                    if (line.trim().length > 0) {
                        lines.push(line.trim());
                    }
                    maxRowHeight = Math.max(maxRowHeight, lines.length * lineHeight);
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
                        const lineSpacing = 2;
                        page.drawText(line, {
                            x: lineX,
                            y: lineY,
                            size: 10,
                            font: regularFont,
                            color: rgb(0, 0, 0),
                        });
                        textY -= lineHeight + lineSpacing;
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
            if (yPosition <= marginBottom + 50) addNewPage();
            page.drawImage(image, {
                x: (width - 90) / 2,
                y: height - 160,
                width: 100,
                height: 105,
            });
            yPosition -= 20; // Increased space after image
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

        const drawApplicantPhotoImage = () => {
            if (yPosition <= marginBottom + 50) addNewPage();
            // drawImageBorder(450, yPosition);
            page.drawImage(applicantPhoto, {
                x: 70,
                y: yPosition,
                width: 120,
                height: 144,
            });
            yPosition -= 10;
        };
        const drawResponsiblePhotoImage = () => {
            if (yPosition <= marginBottom + 50) addNewPage();
            // drawImageBorder(450, yPosition);
            page.drawImage(responsiblePersonPhoto, {
                x: 400,
                y: yPosition,
                width: 120,
                height: 144,
            });
            yPosition -= 10;
        };

        const drawPhotosSection = () => {
            if (yPosition <= marginBottom + 200) addNewPage(); // Ensure space for photos

            const imageY = yPosition - 10; // Small space above images
            const imageHeight = 144;
            const imageWidth = 120;
            const applicantX = 80;
            const responsibleX = 400;
            const titleY = imageY - imageHeight - 10; // Small space below image to title

            // Draw applicant photo first
            page.drawImage(applicantPhoto, {
                x: applicantX,
                y: imageY - imageHeight,
                width: imageWidth,
                height: imageHeight,
            });

            // Draw responsible photo first
            page.drawImage(responsiblePersonPhoto, {
                x: responsibleX,
                y: imageY - imageHeight,
                width: imageWidth,
                height: imageHeight,
            });

            // Draw applicant title (centered below image)
            const applicantTitleWidth = boldFont.widthOfTextAtSize('Applicant Photo', 10);
            page.drawText('Applicant Photo', {
                x: applicantX + (imageWidth - applicantTitleWidth) / 2,
                y: titleY,
                size: 10,
                font: boldFont,
            });

            // Draw responsible title (centered below image)
            const responsibleTitleWidth = boldFont.widthOfTextAtSize('Qualified Person', 10);
            page.drawText('Qualified Person', {
                x: responsibleX + (imageWidth - responsibleTitleWidth) / 2,
                y: titleY,
                size: 10,
                font: boldFont,
            });

            // Update yPosition to below the titles
            yPosition = titleY - 20; // Space below titles
        };

        const drawOperatorTrainingTableHeader = (x: number, y: number) => {
            const headers = [
                'S.No',
                'Firm Name && Address',
                'PC.No',
                'No.of Certificate of Registration',
                'Date of grant of License',
                'Validity of License where ever applicable',
            ];
            const columnWidths = [30, 180, 35, 100, 90, 90];
            const lineHeight = 12;
            let xPosition = x;
            const headerLines = headers.map((header, index) => {
                const words = header.split(' ');
                let line = '';
                const lines = [];
                words.forEach((word) => {
                    const testLine = line + word + ' ';
                    const testWidth = boldFont.widthOfTextAtSize(testLine, 10);
                    if (testWidth > columnWidths[index]) {
                        lines.push(line.trim());
                        line = word + ' ';
                    } else {
                        line = testLine;
                    }
                });
                if (line.trim().length > 0) {
                    lines.push(line.trim());
                }
                return lines;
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
                    page.drawText(line, {
                        x: xPosition + 5,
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

        drawBorderImage();
        drawWatermarkImage();
        drawImage();
        yPosition += 50;
        if(applicantPhoto){
        drawPhotosSection();
        }
        // yPosition -= 60;
        // drawText('Applicant Photo', 90, 10, boldFont);
        // drawApplicantPhotoImage();
        // drawText('Qualified Person', 400, 10, boldFont);
        // drawResponsiblePhotoImage()

        //yPosition -= 30
        drawText('FORM III', width / 2 - regularFont.widthOfTextAtSize('FORM III', 10) / 2, 11, boldFont);
        // drawDoubleLineBorder();
        drawText(
            'GOVERNMENT OF ANDHRAPRADESH DEPARTMENT OF AGRICULTURE',
            width / 2 - regularFont.widthOfTextAtSize('GOVERNMENT OF ANDHRAPRADESH DEPARTMENT OF AGRICULTURE', 12) / 2,
            11,
            boldFont
        );
        drawText(
            'DISTRICT AGRICULTURE OFFICER, LICENCING AUTHORITY',
            width / 2 - regularFont.widthOfTextAtSize('DISTRICT AGRICULTURE OFFICER, LICENCING AUTHORITY', 12) / 2,
            11,
            boldFont
        );
        drawText(
            'LICENCE TO SELL, STOCK OR EXHIBIT FOR SALE OR DISTRIBUTE INSECTICIDES',
            width / 2 -
                regularFont.widthOfTextAtSize('LICENCE TO SELL, STOCK OR EXHIBIT FOR SALE OR DISTRIBUTE INSECTICIDES', 12) / 2,
            11,
            boldFont
        );
        drawText(
            '(See sub-rules(4)of rule10)',
            width / 2 - regularFont.widthOfTextAtSize('(See sub-rules(4)of rule10)', 12) / 2,
            11,
            boldFont
        );
        yPosition -= 10;
        drawDividerImage();
        yPosition -= 20;
        drawText(`License No : `, 72);
        yPosition += 22;
        drawText(` ${licenseNumber}`, 135, 12, boldFont, width - 144);

        yPosition += 22;
        drawText(`Date: ${formattedDateOfIssue}`, 400, 12, boldFont);

        yPosition -= 16;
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

            const flushLine = () => {
                if (line.trim()) {
                    page.drawText(line.trim(), { x: currentX, y: yPosition, size: fontSize, font: currentFont });
                    currentX = x;
                    yPosition -= lineHeight;
                }
                line = '';
            };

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
                text: `\u00A0 M/s ${licenseData.insecticideFirmDetails.firmName} \u00A0`,
                font: boldFont,
            },
            {
                text: `\u00A0 \u00A0 ${licenseData.insecticideFirmDetails.dealerType} \u00A0`,
                font: regularFont,
            },
            {
                text: `\u00A0 \u00A0 \u00A0 Mr/Mrs. ${licenseData.applicantDetails.fullName}\u00A0`,
                font: boldFont,
            },
            {
                text: !isLegacy
                    ? `\u00A0 \u00A0 \u00A0 S/D/o ${licenseData.applicantDetails.fatherName} having the following qualification, as specified here under:`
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

            godownAddressDetails.forEach((item: InsecticideAddress, index: number) => {
                const addressString = formatAddress(item.address, !isLegacy);

                // Format the lease date if goDownType is 'LEASE'
                let leaseInfo = '';
                if (item.goDownType === 'LEASE' && item.goDownleaseDate) {
                    const leaseDate = new Date(item.goDownleaseDate);
                    const formattedLeaseDate = `${('0' + leaseDate.getDate()).slice(-2)}.${('0' + (leaseDate.getMonth() + 1)).slice(-2)}.${leaseDate.getFullYear()}`;
                    leaseInfo = ` - Rental Agreement Valid upto: ${formattedLeaseDate}`;
                }

                const fullText = `${index + 1}. ${addressString}${leaseInfo}`;
                drawWrappedText(fullText, 180, regularFont, 12, 400);
                yPosition -= 10;
            });
        }
        // Remove the erroneous outside drawText line, as it's now handled per item in the loop

        yPosition -= 16;
        if (!isLegacy) {
            drawText(`Firm Name & Address : `, 72, 12, boldFont);
            yPosition += 22;
            drawWrappedText(
                `${licenseData.insecticideFirmDetails.firmName}, ${formatAddress(storagePointAddress, !isLegacy)}`,
                200,
                regularFont,
                12,
                350
            );
        } else {
            drawText(`Firm Name : `, 72, 12, boldFont);
            yPosition += 22;
            drawWrappedText(`${licenseData.insecticideFirmDetails.firmName}`, 150, regularFont, 12, 380);
        }

        yPosition -= 16;
        drawText(
            'As enumerated in their PCI[1] ONE only',
            width / 2 - regularFont.widthOfTextAtSize('As enumerated in their PCI[1] ONE only', 10) / 2,
            11,
            boldFont
        );

        drawText(
            '2. The insecticide(s) shall sell, stock or exhibit for sale or distribute insecticide under the direction and supervision of the following expert staff:',
            72
        );
        yPosition = drawExpertStaffTableRows(insecticideResponsiblePerson, 72, yPosition);

        yPosition -= 16;
        drawText(
            '3. The license is subject to such conditions as may be specified in the rules for the time being in force under the Insecticides Act, 1968 as well as the conditions on the certificate of registration and others as stated below.',
            72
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

        yPosition -= 10;
        drawText('CONDITIONS', width / 2 - boldFont.widthOfTextAtSize('CONDITIONS', 14) / 2, 14, boldFont);
        // Adjusted x-coordinate to 50 and increased maxWidth to reduce left and right spacing
        drawText(
            '1. This license shall be displayed in the prominent place of the premises for which the license is being issued shall be produced for inspection as and when required by the Insecticide Inspector, Licensing officer or any other officer authorized by the Government in this regard.',
            65,
            12,
            regularFont,
            width - 100
        );
        drawText(
            '2. Any change in the name of the expert staff, named in the Licence, shall forthwith be reported to the licensing officer.',
            65,
            12,
            regularFont,
            width - 100
        );
        drawText(
            '3. The licensee shall scrupulously comply with each and every condition of registration of the insecticide(s), failing which the license is liable to be cancelled.',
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
            '5. If the licensee wants to sell, stock or exhibit for sale or distribute/stock and use for the commercial pest control operations, any additional insecticide, he may apply to the licensing officer for addition in the license for each such insecticide on payment of the prescribed fee.',
            65,
            12,
            regularFont,
            width - 100
        );
        drawText(
            '6. For pest control operations an application for the renewal of the license shall be made as laid down in sub-rule(3A) of rule 10 of the Insecticides Rules, 1971.',
            65,
            12,
            regularFont,
            width - 100
        );
        drawText(
            '7. The licensee shall comply with the provisions of the Insecticides Act, 1968, and the rules 1971 made there under for the time being in force.',
            65,
            12,
            regularFont,
            width - 100
        );
        drawText(
            '8. The licensee also authorizes the storage and stocking of insecticide(s) manufactured at the licensed premises, in the factory premises for sale by way of wholesale dealing by the licensee.',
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
            '11. The licensee shall maintain the stock register for technical and formulated products separately as per Appendix-C1 and C2 respectively.(For Manufacturer only)',
            65,
            12,
            regularFont,
            width - 100
        );
        drawText(
            '12. The licensee shall submit the monthly return for technical grade and formulated insecticides separately as per Appendix-D1 and D2, respectively.(For Manufacturer only)',
            65,
            12,
            regularFont,
            width - 100
        );
        drawText(
            '13. The licensee shall maintain a record of periodical medical examination of persons engaged in connection with insecticides as per Appendix-E.',
            65,
            12,
            regularFont,
            width - 100
        );
        drawText(
            '14. All the registers are to be kept under secured custody by the license and shall be provided for scrutiny any time to the insecticides inspector, Licensing officer or any other officer authorized by the Central Government and /or the State Government.',
            65,
            12,
            regularFont,
            width - 100
        );
        // drawText(
        //     `15. The License shall submit the renewed PCB consent order on or before ${formattedValidUpto} to the undersigned.`,
        //     65,
        //     12,
        //     boldFont,
        //     width - 100
        // );
        drawText(`15. Any other condition(s) as specified by the licensing officer.`, 65, 12, regularFont, width - 100);
        yPosition -= 10;
        drawText('N.B. ', 72);
        yPosition -= 10;

        drawText(
            '*  The dealer is expected to go through the provisions of Insecticides Act, 1968 and rules 1971 and its  amendments from time to time.',
            65,
            12,
            regularFont,
            width - 100
        );
        drawText(
            '*  The dealer is liable for prosecution for any lapses committed contrary to the provision of the insecticide Act 1968 and Rules 1971.',
            65,
            12,
            regularFont,
            width - 100
        );
        drawText(
            '*  The dealer is expected to maintain  the particulars of manufacturer, chemist and distributor to the extent of principal certificates received.',
            65,
            12,
            regularFont,
            width - 100
        );
        drawText(`*  The dealer should display particulars od qualified person.`, 65, 12, regularFont, width - 100);
        drawText(
            `* The dealer expected to submit Form -X by the ending of every year in prescribed proforma.`,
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
        if(isPreview){
            console.log('isPreview',isPreview);
            console.log('pdfBytes',pdfBytes);
            return pdfBytes;
        }
        if (isLegacy) {
        const savedPdf = await savePdf(pdfBytes, 'form-III', id as string, '', appLicenseId);
        licenseData.licenseDoc = savedPdf;
        if (licenses) {
            licenses.licenseData = licenseData;
            await updateLicensebyLicenseId(licenses);
        }
            return savedPdf.url;
        }
      
        // return formPdfWithData;
        const pdfBBuffer = Buffer.from(pdfBytes);
        const response = await getHashXML(pdfBBuffer, '1', appLicenseId as string);
        console.log('response', response);
        return response;
    } catch (error) {
        console.error('Error generating NOC Form B:', error);
        throw new Error(error instanceof Error ? error.message : 'Error generating NOC Form B');
    }
}