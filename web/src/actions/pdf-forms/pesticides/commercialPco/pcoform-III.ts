'use server';
import { PDFDocument, rgb, StandardFonts, PDFFont, PDFPage } from 'pdf-lib';
import fs, { stat } from 'fs/promises';
import { FormPdfWithData } from '@/sharedinterfaces/additionalInterfaces/formPdfWithData.interface';
import { findLicenseByID, updateLicensebyLicenseId } from '@/actions/license/license';
import { preAuthorizeApplicant } from '@/actions/applicant/authorizeApplicant';
import { preAuthorizeStaff } from '@/actions/staff/authorizeStaff';
import { getDistrictName, getMandalName, getVillageName, formattedDate } from '@/components/utils/helpers';
import { savePdf } from '@/components/utils/getPdf';
import { generateQRCodeWithImage } from '@/components/utils/qr-code-generator';
import { getHashXML } from '@/actions/utils/eSign/eSign';

export async function generatePesticidePCOFormIIIPreview(
    id?: string,
    token?: string,
    appLicenseId?: string,
    isLegacy = false,
    isPreview = false,
    formData?: any
) {
    try {
        let staffName = '';
        let staffDesignation = '';
        let staff;
        if (!isLegacy) {
            staff = await preAuthorizeStaff(token || '');
            staffName = staff?.name || '';
            staffDesignation = staff?.username?.split('_')[0] || '';
        }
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
        const dateOfIssueDate = licenses?.createdTimeStamp ? new Date(licenses.createdTimeStamp) : new Date();
        const dateOfApprovedDate = licenses?.updatedTimeStamp ? new Date(licenses?.updatedTimeStamp) : new Date();
        const dateOfValidity = licenses?.validity ? new Date(licenses.validity) : new Date();
        const formattedDateOfIssue = dateOfIssueDate.toLocaleString('en-GB', {
            day: '2-digit',
            month: '2-digit',
            year: '2-digit',
        });
        const formattedDateOfValidity = dateOfApprovedDate.toLocaleString('en-GB', {
            day: '2-digit',
            month: '2-digit',
            year: '2-digit',
        });
        const addressOfPremises = licenseData.addressOfPremises;
        const Premises = licenseData.premisesAddress;
        let validUptoDate;
        if (!isLegacy) {
        const validUpto = new Date(dateOfIssueDate.getTime() + 5 * 365 * 24 * 60 * 60 * 1000);
        validUptoDate = validUpto.toLocaleString('en-GB', {
            day: '2-digit',
            month: '2-digit',
            year: '2-digit',
        });
        } else {
        const validUpto = new Date(dateOfIssueDate.getTime());
        validUptoDate = dateOfValidity.toLocaleString('en-GB', {
            day: '2-digit',
            month: '2-digit',
            year: '2-digit',
        });
        }
        const insecticideDetails = licenseData.insecticideDetails;
        const legacyInsecticideDetails = licenseData.approvalOfTechnicalExpertise;
        const formatAddress = (applicantAddress: any) => {
            if (!applicantAddress) return '';
            return [
                applicantAddress.doorNo,
                applicantAddress.location,
                applicantAddress.vtc ? getVillageName(applicantAddress.district, applicantAddress.mmc, applicantAddress.vtc) : '',
                applicantAddress.mmc ? getMandalName(applicantAddress.district, applicantAddress.mmc) : '',
                applicantAddress.district ? getDistrictName(applicantAddress.district) : '',
                applicantAddress.state ? applicantAddress.state : 'Andhra Pradesh',
                `Pin Code: ${applicantAddress.pinCode}`,
            ]
                .filter(Boolean)
                .join(', ');
        };
        const expertiseDetails = licenseData.approvalOfTechnicalExpertise;

        const pdfDoc = await PDFDocument.create();
        let page = pdfDoc.addPage([595, 842]);
        let { width, height } = page.getSize();

        // Convert QR code data URL to buffer and embed
        const qrCodeBuffer = Buffer.from(qrCodeUrl.replace(/^data:image\/png;base64,/, ''), 'base64');
        const qrCodeImage = await pdfDoc.embedPng(qrCodeBuffer);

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

        let yPosition = height - 50;
        const lineHeight = 22;
        const marginBottom = 50;

        const addNewPage = () => {
            page = pdfDoc.addPage([595, 842]);
            ({ width, height } = page.getSize());
            yPosition = height - 100;
            drawBorderImage();
            drawWatermarkImage();
        };

        const drawText = (text: string, x: number, size = 12, font = regularFont, maxWidth: number = width - 140) => {
            if (yPosition <= marginBottom + 50) addNewPage();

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

            // Draw tick mark to the left of signature text
            page.drawImage(tickMarkBytes, {
                x: containerX - 55, // Adjust left offset
                y: containerY - tickMarkHeight - 25,
                width: tickMarkWidth,
                height: tickMarkHeight,
                opacity: 0.9,
            });

            let currentY = containerY;

            // Licensing Authority
            // page.drawText("Licensing Authority", {
            //     x: containerX,
            //     y: currentY,
            //     size: 12,
            //     font: boldFont,
            // });
            // currentY -= 20;

            // // State
            // page.drawText("State of Andhra Pradesh.", {
            //     x: containerX,
            //     y: currentY,
            //     size: 12,
            //     font: boldFont,
            // });
            // currentY -= 20;

            // Signed By
            page.drawText('Digitally Signed By', {
                x: containerX,
                y: currentY,
                size: 12,
                font: boldFont,
            });
            currentY -= 20;

            // Staff details
            page.drawText(`${staffName}, ${staffDesignation}`, {
                x: containerX,
                y: currentY,
                size: 12,
                font: boldFont,
            });
            currentY -= 20;

            // Date
            page.drawText(`${date}`, {
                x: containerX,
                y: currentY,
                size: 12,
                font: boldFont,
            });
            currentY -= 20;

            // Approved
            page.drawText('Approved.', {
                x: containerX,
                y: currentY,
                size: 12,
                font: boldFont,
            });
            currentY -= 20;

            return currentY;
        };
        const drawImage = () => {
            if (yPosition <= marginBottom + 50) addNewPage();
            page.drawImage(image, {
                x: (width - 100) / 2,
                y: height - 200,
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
        const drawQRCodePage = () => {
            if (yPosition <= marginBottom + 150) addNewPage();
            page.drawImage(qrCodeImage, {
                x: 72,
                y: yPosition,
                width: 100,
                height: 100,
            });
        };

        const drawOperatorTrainingTableHeader = (x: number, y: number) => {
            const headers = ['S.No', 'Particulars of the Insecticide(s)', 'Registered No', 'Valid up to'];
            const columnWidths = [30, 180, 180, 100];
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

        const drawInsecticidesTableRows = (insecticideDetails: any, x: number, y: number) => {
            const columnWidths = [30, 180, 180, 100];
            const rowHeight = 20;
            const lineHeight = 12;

            const insecticideRows = [];
            if (!isLegacy) {
                if (insecticideDetails?.insecticideMethylBromide) {
                    insecticideRows.push({
                        nameOfInsecticide: insecticideDetails?.insecticideMethylBromide?.nameOfInsecticide || 'N/A',
                        principalCertificateNumber:
                            insecticideDetails.insecticideMethylBromide.principalCertificateNumber || 'N/A',
                        dateOfValidity: insecticideDetails.insecticideMethylBromide.dateOfValidity
                            ? new Date(insecticideDetails.insecticideMethylBromide.dateOfValidity).toLocaleString('en-GB', {
                                  year: 'numeric',
                                  month: '2-digit',
                                  day: '2-digit',
                              })
                            : 'N/A',
                    });
                }

                if (insecticideDetails?.insecticideAluminumPhosphine) {
                    insecticideRows.push({
                        nameOfInsecticide: insecticideDetails?.insecticideAluminumPhosphine?.nameOfInsecticide || 'N/A',
                        principalCertificateNumber:
                            insecticideDetails?.insecticideAluminumPhosphine?.principalCertificateNumber || 'N/A',
                        dateOfValidity: insecticideDetails?.insecticideAluminumPhosphine?.dateOfValidity
                            ? new Date(insecticideDetails?.insecticideAluminumPhosphine?.dateOfValidity).toLocaleString('en-GB', {
                                  year: 'numeric',
                                  month: '2-digit',
                                  day: '2-digit',
                              })
                            : 'N/A',
                    });
                }
            }

            insecticideRows.forEach((item, index) => {
                if (y <= marginBottom + rowHeight) {
                    addNewPage();
                    y = drawOperatorTrainingTableHeader(x, height - 50);
                }

                let xPosition = x;
                const row = [index + 1, item.nameOfInsecticide, item.principalCertificateNumber, item.dateOfValidity];

                let maxRowHeight = rowHeight;
                const wrappedTextLines = row.map((cell, cellIndex) => {
                    const words = String(cell).split(' ');
                    let line = '';
                    const lines = [];
                    words.forEach((word) => {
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

                if (y <= marginBottom + maxRowHeight) {
                    addNewPage();
                    y = drawOperatorTrainingTableHeader(x, height - 50);
                }

                row.forEach((cell, cellIndex) => {
                    page.drawRectangle({
                        x: xPosition,
                        y: y - maxRowHeight,
                        width: columnWidths[cellIndex],
                        height: maxRowHeight,
                        borderWidth: 1,
                        borderColor: rgb(0, 0, 0),
                    });

                    let textY = y - 15;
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

                y -= maxRowHeight;
            });

            return y;
        };
        const drawLegacyInsecticidesTableRows = (legacyInsecticideDetails: any, x: number, y: number) => {
            const columnWidths = [30, 180, 180, 100];
            const rowHeight = 20;
            const lineHeight = 12;

            const insecticideRows = [];
            const hasMethylBromide = !!legacyInsecticideDetails?.methylBromide;
            const hasAluminumPhosphine = !!legacyInsecticideDetails?.aluminumPhosphine;

            let nameOfInsecticide = 'N/A';
            if (hasMethylBromide && hasAluminumPhosphine) {
                nameOfInsecticide = 'Both';
            } else if (hasMethylBromide) {
                nameOfInsecticide = 'Methyl Bromide';
            } else if (hasAluminumPhosphine) {
                nameOfInsecticide = 'Aluminum Phosphide';
            }
            if (legacyInsecticideDetails?.methylBromide) {
                insecticideRows.push({
                    nameOfInsecticide,
                    principalCertificateNumber: legacyInsecticideDetails.methylBromide.stateReferenceNumber || 'N/A',
                    dateOfValidity: legacyInsecticideDetails.methylBromide.dateOfValidity
                        ? new Date(legacyInsecticideDetails.methylBromide.dateOfValidity).toLocaleString('en-GB', {
                              year: 'numeric',
                              month: '2-digit',
                              day: '2-digit',
                          })
                        : 'N/A',
                });
            }
            if (legacyInsecticideDetails?.aluminumPhosphine) {
                insecticideRows.push({
                    nameOfInsecticide,
                    principalCertificateNumber: legacyInsecticideDetails.aluminumPhosphine.stateReferenceNumber || 'N/A',
                    dateOfValidity: legacyInsecticideDetails.aluminumPhosphine.dateOfValidity
                        ? new Date(legacyInsecticideDetails.aluminumPhosphine.dateOfValidity).toLocaleString('en-GB', {
                              year: 'numeric',
                              month: '2-digit',
                              day: '2-digit',
                          })
                        : 'N/A',
                });
            }

            insecticideRows.forEach((item, index) => {
                if (y <= marginBottom + rowHeight) {
                    addNewPage();
                    y = drawOperatorTrainingTableHeader(x, height - 50);
                }

                let xPosition = x;
                const row = [index + 1, item.nameOfInsecticide, item.principalCertificateNumber, item.dateOfValidity];

                let maxRowHeight = rowHeight;
                const wrappedTextLines = row.map((cell, cellIndex) => {
                    const words = String(cell).split(' ');
                    let line = '';
                    const lines = [];
                    words.forEach((word) => {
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

                if (y <= marginBottom + maxRowHeight) {
                    addNewPage();
                    y = drawOperatorTrainingTableHeader(x, height - 50);
                }

                row.forEach((cell, cellIndex) => {
                    page.drawRectangle({
                        x: xPosition,
                        y: y - maxRowHeight,
                        width: columnWidths[cellIndex],
                        height: maxRowHeight,
                        borderWidth: 1,
                        borderColor: rgb(0, 0, 0),
                    });

                    let textY = y - 15;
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

                y -= maxRowHeight;
            });

            return y;
        };

        const drawExpertStaffTableHeader = (x: number, y: number) => {
            const headers = ['Sl.No.', 'Name of the Insecticide(s)', 'Name of the Expert Staff', 'Designation', 'Validity'];
            const columnWidths = [30, 120, 160, 120, 70];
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

        const drawExpertStaffTableRows = (expertiseDetails: any, x: number, y: number) => {
            const columnWidths = [30, 120, 160, 120, 70];
            const rowHeight = 20;
            const lineHeight = 12;

            const operatorRows: { nameOfInsecticide: string; nameOfOperator: any; designation: any; validity: string }[] = [];

            // Handle Aluminum Phosphine operators
            if (expertiseDetails.aluminumPhosphine) {
                const aluminumPhosphineData = expertiseDetails?.aluminumPhosphine;
                const operatorData = aluminumPhosphineData?.operatorDetails || [];
                operatorData.forEach((operator: any) => {
                    operatorRows.push({
                        nameOfInsecticide: 'Aluminum Phosphide',
                        nameOfOperator: operator.nameOfOperator || 'N/A',
                        designation: operator.designation || 'N/A',
                        validity: aluminumPhosphineData.dateOfValidity
                            ? formattedDate(aluminumPhosphineData.dateOfValidity)
                            : 'N/A',
                    });
                });
            }

            // Handle Methyl Bromide operators
            if (expertiseDetails.methylBromide) {
                const methylBromideData = expertiseDetails?.methylBromide;
                const operatorData = methylBromideData?.operatorDetails || [];
                operatorData.forEach((operator: any) => {
                    operatorRows.push({
                        nameOfInsecticide: 'Methyl Bromide',
                        nameOfOperator: operator.nameOfOperator || 'N/A',
                        designation: operator.designation || 'N/A',
                        validity: methylBromideData.dateOfValidity ? formattedDate(methylBromideData.dateOfValidity) : 'N/A',
                    });
                });
            }

            operatorRows?.forEach((item, index) => {
                if (y <= marginBottom + rowHeight) {
                    addNewPage();
                    y = drawExpertStaffTableHeader(x, height - 50); // Use drawExpertStaffTableHeader
                }
                console.log('item', item);

                let xPosition = x;
                const row = [
                    index + 1,
                    item.nameOfInsecticide || 'N/A',
                    item.nameOfOperator || 'N/A',
                    item.designation || 'N/A',
                    item.validity || 'N/A',
                ];

                let maxRowHeight = rowHeight;
                const wrappedTextLines = row.map((cell, cellIndex) => {
                    const words = String(cell).split(' ');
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

                if (y <= marginBottom + maxRowHeight) {
                    addNewPage();
                    y = drawExpertStaffTableHeader(x, height - 50); // Use drawExpertStaffTableHeader
                }

                row.forEach((cell, cellIndex) => {
                    page.drawRectangle({
                        x: xPosition,
                        y: y - maxRowHeight,
                        width: columnWidths[cellIndex],
                        height: maxRowHeight,
                        borderWidth: 1,
                        borderColor: rgb(0, 0, 0),
                    });

                    let textY = y - 15;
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

                y -= maxRowHeight;
            });

            return y;
        };

        drawBorderImage();
        drawWatermarkImage();
        drawText(
            'GOVERNMENT OF ANDHRA PRADESH',
            width / 2 - boldFont.widthOfTextAtSize('GOVERNMENT OF ANDHRA PRADESH', 14) / 2,
            14,
            boldFont
        );
        drawText(
            'DEPARTMENT OF AGRICULTURE',
            width / 2 - boldFont.widthOfTextAtSize('DEPARTMENT OF AGRICULTURE', 14) / 2,
            14,
            boldFont
        );
        drawImage();
        page.drawText(`Date : ${formattedDateOfIssue}`, {
            x: width - 170,
            y: height - 120,
            size: 10,
            color: rgb(0, 0, 0),
        });
        yPosition -= 70;
        drawQRCodePage();
        yPosition -= 30;
        drawText('FORM III', width / 2 - regularFont.widthOfTextAtSize('FORM III', 14) / 2, 14, boldFont);
        drawText(
            'LICENSE TO STOCK AND USE OF INSECTICIDES FOR',
            width / 2 - boldFont.widthOfTextAtSize('LICENSE TO STOCK AND USE OF INSECTICIDES FOR', 14) / 2,
            14,
            boldFont
        );

        drawText(
            'COMMERCIAL PEST CONTROL OPERATIONS',
            width / 2 - boldFont.widthOfTextAtSize('COMMERCIAL PEST CONTROL OPERATIONS', 14) / 2,
            14,
            boldFont
        );

        drawText(
            '[See sub-Rule(3A) of Rule 10]',
            width / 2 - boldFont.widthOfTextAtSize('[See sub-rule (3) of rule 9] ', 14) / 2,
            14,
            boldFont
        );
        yPosition -= 10;
        drawDividerImage();
        yPosition -= 20;
        drawText(`1.License Number : `, 52);
        yPosition += 22;
        drawText(`${licenseNumber}`, 150, 12, boldFont);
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
                text: !isLegacy
                    ? `License to carry out commercial pest control operations in the premises situated ${addressOfPremises.doorNo}, ${addressOfPremises?.location}, ${getDistrictName(addressOfPremises?.district)} -${addressOfPremises?.pinCode}, Andhra Pradesh  is granted to `
                    : `License to carry out commercial pest control operations in the premises situated , ${Premises?.location}, ${getDistrictName(Premises?.district)} -${Premises?.pinCode}, Andhra Pradesh  is granted to `,
                font: regularFont,
            },
            {
                text: `\u00A0 M/s ${licenseData.fumigationFirmDetails.firmName}\u00A0`,
                font: boldFont,
            },
            {
                text: '\u00A0 \u00A0 \u00A0Fumigations as specified here under.',
                font: regularFont,
            },
        ];

        drawMixedText(paragraphChunks, 70, fontSize);
        // drawText(`License to carry out commercial pest control operations in the premises situated ${formatAddress(addressOfPremises?.district)} is granted to M/s. ${licenseData.fumigationFirmDetails.firmName.toUpperCase()} Fumigations as specified hereunder:`, 70);
        yPosition -= 20;
        drawText(`The License is valid up to `, 52);
        yPosition += 22;
        drawText(`${validUptoDate}.`, 180, 12, boldFont);
        yPosition -= 10;
        drawText(
            '(Subject to the extension of validity of certificate of Registration of Fumigation Agency & Fumigation Operators)',
            52
        );
        yPosition -= 20;
        yPosition = drawOperatorTrainingTableHeader(52, yPosition);
        if (!isLegacy) {
            yPosition = drawInsecticidesTableRows(insecticideDetails, 52, yPosition);
        } else {
            yPosition = drawLegacyInsecticidesTableRows(legacyInsecticideDetails, 52, yPosition);
        }

        yPosition -= 30;
        drawText(
            '2. The insecticide(s) shall be used for commercial pest control operations under the direction and supervision of the following expert staff:',
            52
        );
        yPosition = drawExpertStaffTableHeader(52, yPosition);
        yPosition = drawExpertStaffTableRows(expertiseDetails, 52, yPosition);
        yPosition -= 20;
        drawText(
            '3. The license is subject to such conditions as may be specified in the rules for the time being in force under the Insecticide Act, 1968 as well as the conditions on the certificate of registration and others as stated below.',
            52
        );
        drawText('CONDITIONS', width / 2 - boldFont.widthOfTextAtSize('DECLARATION', 14) / 2, 14, boldFont);
        yPosition -= 20;
        drawText(
            '1. The license shall be displayed in the prominent place in the premises for which the license is being issued and shall be produced for inspection as and when required by an Insecticides Inspector, licensing officer or any other officer authorized by the Government in this regard.',
            65
        );
        drawText(
            '2. Any change in the name of the expert staff, named in the license, shall forthwith be reported to the licensing officer.',
            65
        );
        drawText(
            '3. The licensee shall scrupulously comply with each and every condition of registration of the insecticide(s), failing which the license of the insecticide is liable to be cancelled.',
            65
        );
        drawText(
            '4. No insecticide shall be sold or exhibited for sale or distributed or issued for use in commercial pest control operations except in packages approved by the Registration Committee from time to time.',
            65
        );
        drawText(
            '5. If the licensee wants to manufacture / sell, stock or exhibit for sale or distribute/stock and use for the commercial pest control operations, any additional insecticide, he may apply to the licensing officer for addition in the license for each such insecticide on payment of the prescribed fees.',
            65
        );
        drawText(
            '6. For pest control operations an application for renewal of the license shall be made as laid down in sub-rule(3A) of rule 10 of the Insecticides Rules, 1971.',
            65
        );
        drawText(
            '7. The licensee shall comply with the provisions of the Insecticide Act, 1968, and the rules made there under, for the time being in force.',
            65
        );
        drawText(
            '8. The license also authorizes the storage and stocking of insecticide(s) manufactured at the licensed premises, in the factory premises for sale by way of wholesale dealing by the licensee.',
            65
        );
        drawText(
            "9. The Licensee shall maintain the record of 'date expired insecticides' separately in the format as per Appendix-A.",
            65
        );
        drawText(
            '10. The Licensee shall maintain the record of sale/distribution of insecticides in the format as per Appendix-B, and shall submit monthly returns to the licensing officer.',
            65
        );
        drawText(
            '11. The licensee shall maintain the stock register for technical and formulated products separately as per Appendix-C1 and C2, respectively. (For Manufacturer only)',
            65
        );
        drawText(
            '12. The licensee shall submit the monthly return for technical grade and formulated insecticides separately as per Appendix-D1 and D2, respectively. (For Manufacturer only)',
            65
        );
        drawText(
            '13. The licensee shall maintain a record of periodical medical examination of persons engaged in connection with insecticides as per Appendix-E.',
            65
        );
        drawText(
            '14. All the registers are to be kept under secured custody by the licensee and shall be provided for scrutiny any time to the insecticide’s inspector, licensing officer or any other officer authorized by the Central Government and / or the State Government.',
            65
        );

        yPosition -= 20;
        if (!isLegacy) {
            yPosition = drawSignatureBlock(page, 350, yPosition, staffName, staffDesignation, formattedDateOfValidity);
        } else {
            drawText('Signature of the Issuing Authority', 330, 12, boldFont);
            drawText('Commissioner & Director of Agriculture', 330, 12, boldFont);
        }

        const pdfBytes = await pdfDoc.save();
        if (isPreview) {
            console.log('isPreview', isPreview);
            console.log('pdfBytes', pdfBytes);
            return pdfBytes;
        }
        if (isLegacy) {
            const savedPdf = await savePdf(pdfBytes, 'pcoform-III', id as string, '', appLicenseId);
            licenseData.licenseDoc = savedPdf;
            if (licenses) {
                licenses.licenseData = licenseData;
                await updateLicensebyLicenseId(licenses);
            }
            return savedPdf.url;
        }

        // return base64string;
        const pdfBBuffer = Buffer.from(pdfBytes);
        const response = await getHashXML(pdfBBuffer, '1', appLicenseId as string);
        console.log('response', response);
        return response;
    } catch (error) {
        console.error('Error generating NOC Form B:', error);
        throw new Error(error instanceof Error ? error.message : 'Error generating NOC Form B');
    }
}
