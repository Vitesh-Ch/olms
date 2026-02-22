'use server';
import { PDFDocument, PDFFont, rgb, StandardFonts, PDFPage } from 'pdf-lib';
import fs from 'fs/promises';
import { FormPdfWithData } from '@/sharedinterfaces/additionalInterfaces/formPdfWithData.interface';
import { findLicenseByID, updateLicensebyLicenseId } from '@/actions/license/license';
import { savePdf } from '@/components/utils/getPdf';
import { generateQRCodeWithImage } from '@/components/utils/qr-code-generator';
import { preAuthorizeStaff } from '@/actions/staff/authorizeStaff';
import { getDistrictName, getMandalName, getSubDivisionName, getVillageName } from '@/components/utils/helpers';
import { getHashXML } from '@/actions/utils/eSign/eSign';
import { Address } from '@/sharedinterfaces/address/address.interface';

export async function generatePesticidesFormulationsFormIIIPreview(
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
            staffName = staff?.name;
            staffDesignation = staff?.username?.split('_')[0] || '';
        }
        const { qrCodeUrl } = await generateQRCodeWithImage(id || '');
        let licenses;
        let licenseMeta: any = {};
        let licenseData;
        if (isPreview) {
            licenseData = formData;
        } else {
            licenses = await findLicenseByID(id || '');
            licenseData = typeof licenses.licenseData === 'string' ? JSON.parse(licenses.licenseData) : licenses.licenseData;
            licenseMeta = {
        createdTimeStamp: licenses?.createdTimeStamp || new Date(),
        updatedTimeStamp: licenses?.updatedTimeStamp || new Date(),
        licenseNumber: licenses?.licenseNumber || 'PREVIEW-LICENSE-NO',
        // Add any other fields you might need
    };
        }
        console.log('license createdTime', licenseData?.createdTimeStamp)
        console.log('licenses erere', licenses)
        const CibrcDetails = licenseData.cibrcDetails;
        const chemistQualification = licenseData.chemistQualification;
        const addressOfPremises = licenseData.manufacturingAddress;
        const marketersDetails = licenseData.marketerForLicenseDetails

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

        const formatAddress = (address: Address | undefined, includeDoorNo: boolean = true) => {
            if (!address) return '';

            // Normalize codes to uppercase for lookup consistency
            const normalizedDistrict = (address.district ?? '').toLowerCase();
            const normalizedMmc = (address.mmc ?? '').toLowerCase();
            const normalizedVtc = (address.vtc ?? '').toLowerCase();

            // Resolve names with fallbacks (raw code if lookup fails)
            const villageName = address.vtc
                ? getVillageName(normalizedDistrict, normalizedMmc, normalizedVtc) || normalizedVtc
                : '';
            const mandalName = address.mmc
                ? getMandalName(normalizedDistrict, normalizedMmc) || normalizedMmc
                : '';
            const districtName = address.district
                ? getDistrictName(normalizedDistrict) || normalizedDistrict
                : '';

            // Log for debugging (remove in production)
            console.log('Address lookup debug:', { normalizedDistrict, normalizedMmc, normalizedVtc, villageName, mandalName, districtName });

            return [
                includeDoorNo ? address.doorNo : null,
                address.location,
                villageName,
                mandalName,
                districtName,
                address.state ? address.state : 'Andhra Pradesh',
                `Pin Code: ${address.pinCode}`,
            ]
                .filter(Boolean)
                .join(', ');
        };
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

            const drawSignatureBlock = (
                page: PDFPage,
                containerX: number,
                containerY: number,
                staffName: string,
                staffDesignation: string,
                date: string
            ): number => {
                const lineHeight = 18;
                const maxWidth = width - containerX - 72;
                let curY = containerY;
                 const tickMarkWidth = 45;
            const tickMarkHeight = 45;
            if (containerY <= marginBottom + 50) {
                addNewPage();
                containerY = yPosition;
            }

            // Draw tick mark to the left of signature text


            let currentY = containerY;
                const drawLine = (text: string, bold = false, indent = 0) => {
                    const font = bold ? boldFont : regularFont;
                    const words = text.split(' ');
                    let line = '';
                    let first = true;
        
                    for (const w of words) {
                        const test = line + (line ? ' ' : '') + w;
                        const testW = font.widthOfTextAtSize(test, 12);
                        if (testW > maxWidth - indent && line) {
                            page.drawText(line.trim(), {
                                x: containerX + indent,
                                y: curY,
                                size: 12,
                                font,
                            });
                            curY -= lineHeight;
                            line = w + ' ';
                            first = false;
        
                            // Page break if needed
                            if (curY <= marginBottom + 50) {
                                addNewPage();
                                curY = yPosition;
                            }
                        } else {
                            line = test;
                        }
                    }
                    if (line) {
                        page.drawText(line.trim(), {
                            x: containerX + (first ? indent : indent),
                            y: curY,
                            size: 12,
                            font,
                        });
                        curY -= lineHeight;
                    }
                };

                            page.drawImage(tickMarkBytes, {
                x: containerX - 55, // Adjust left offset
                y: containerY - tickMarkHeight - 25,
                width: tickMarkWidth,
                height: tickMarkHeight,
                opacity: 0.9,
            });
        
                drawLine('Licensing Authority', true);
                drawLine('State of Andhra Pradesh', true);
                drawLine('Digitally Signed By');
                drawLine(`${staffName}, ${staffDesignation}`);
                drawLine(date);
                drawLine('Approved');
        
                return curY;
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
        const formatDate = (date: string | number | Date) => {
            if (!date) return '';
            // Convert to Date object
            const validDate = new Date(date);

            // Check if the date is valid
            if (isNaN(validDate.getTime())) {
                throw new Error('Invalid date provided to formatDate');
            }

            // Extract day, month, and year
            const day = String(validDate.getDate()).padStart(2, '0'); // Ensures 2-digit day
            const month = String(validDate.getMonth() + 1).padStart(2, '0'); // Month is zero-based
            const year = validDate.getFullYear();

            return `${day}-${month}-${year}`; // Format as DD-MM-YYYY
        };
        console.log("licenseData **********************",JSON.stringify(licenseData,null,2));
        const ValidityforFormulation = formatDate(licenseData?.pesticidesFormulations?.appcbConsentCapacity?.operations?.validity);
        console.log("ValidityforFormulation **********************",ValidityforFormulation);
        const validityForTechnical = formatDate(licenseData?.cibrcDetails?.[0]?.appcbOperations?.validity);
        const textValue = ValidityforFormulation || validityForTechnical || "_____";
        const drawOperatorTrainingTableHeader = (x: number, y: number) => {
            const headers = [
                'S.No',
                'Particulars of the Insecticide',
                'Registration Number',
                'Date of grant of license',
                'Validity of License',
            ];
            const columnWidths = [30, 170, 150, 75, 65];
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

            const maxCellHeight = Math.max(...headerLines.map((lines) => lines.length * lineHeight + 10)); // +20 for top/bottom padding

            headers.forEach((header, index) => {
                const lines = headerLines[index];
                const textHeight = lines.length * lineHeight;
                const verticalOffset = (maxCellHeight - textHeight) / 2;
                const startTextY = y - verticalOffset - 10; // Start from center, adjust for padding

                // Draw the header cell
                page.drawRectangle({
                    x: xPosition,
                    y: y - maxCellHeight,
                    width: columnWidths[index],
                    height: maxCellHeight,
                    borderWidth: 1,
                    borderColor: rgb(0, 0, 0),
                });

                let textY = startTextY;
                lines.forEach((line) => {
                    const textX = xPosition + (columnWidths[index] - boldFont.widthOfTextAtSize(line, 10)) / 2; // Horizontal center
                    page.drawText(line, {
                        x: textX,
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

const drawOperatorTrainingTableRows = (data: any[], x: number, y: number, licenseMeta: any) => {
    const columnWidths = [30, 170, 150, 75, 65];
    const rowHeight = 20;
    const lineHeight = 12;
    const padding = 10;

    // Use licenseMeta for timestamps — now safe in preview mode
    const createdDate = licenseMeta.createdTimeStamp 
        ? formatDate(licenseMeta.createdTimeStamp) 
        : formatDate(new Date());

    const updatedDate = licenseMeta.updatedTimeStamp 
        ? formatDate(licenseMeta.updatedTimeStamp) 
        : formatDate(new Date());

    data.forEach((item, index) => {
        if (y <= marginBottom + rowHeight) {
            addNewPage();
            y = drawOperatorTrainingTableHeader(x, height - 50);
        }

        // Unified date logic for Legacy / Fresh / Amendment
        let dateForCell: string;

        if (item.dateOfLicenseIssue) {
            // Legacy or existing insecticide from original license
            dateForCell = formatDate(item.dateOfLicenseIssue);
        } else {
            // New insecticide (fresh or added in amendment)
            // Use updatedTimeStamp → this will be current approval date in amendment/fresh/preview
            dateForCell = createdDate ? updatedDate : createdDate;
        }

        const validityText = item.validityType === 'permanent' 
            ? 'Permanent' 
            : (item.validity || 'N/A');

        const row = [
            index + 1,
            item.name || 'N/A',
            item.registrationNo || 'N/A',
            dateForCell,
            validityText
        ];

        // Text wrapping
        let maxRowHeight = rowHeight;
        const wrappedTextLines = row.map((cell, cellIndex) => {
            const colWidth = columnWidths[cellIndex] - 20;
            const text = String(cell);

            const lines: string[] = [];
            let currentLine = "";

            for (let i = 0; i < text.length; i++) {
                const char = text[i];
                const testLine = currentLine + char;
                const testWidth = regularFont.widthOfTextAtSize(testLine, 10);

                if (testWidth > colWidth && currentLine.length > 0) {
                    lines.push(currentLine.trim());
                    currentLine = char;
                } else {
                    currentLine = testLine;
                }
            }

            if (currentLine.trim()) {
                lines.push(currentLine.trim());
            }

            const textHeight = lines.length * lineHeight;
            maxRowHeight = Math.max(maxRowHeight, textHeight + 2 * padding);

            return lines;
        });

        if (y <= marginBottom + maxRowHeight) {
            addNewPage();
            y = drawOperatorTrainingTableHeader(x, height - 50);
        }

        let xPosition = x;
        row.forEach((cell, cellIndex) => {
            const lines = wrappedTextLines[cellIndex];
            const textHeight = lines.length * lineHeight;
            const verticalOffset = (maxRowHeight - textHeight) / 2;
            const startTextY = y - verticalOffset - padding;

            page.drawRectangle({
                x: xPosition,
                y: y - maxRowHeight,
                width: columnWidths[cellIndex],
                height: maxRowHeight,
                borderWidth: 1,
                borderColor: rgb(0, 0, 0),
            });

            let textY = startTextY;
            lines.forEach((line) => {
                page.drawText(line, {
                    x: xPosition + 10,
                    y: textY,
                    size: 10,
                    font: regularFont,
                    color: rgb(0, 0, 0),
                });
                textY -= lineHeight;
            });

            xPosition += columnWidths[cellIndex];
        });

        y -= maxRowHeight;
    });

    return y;
};

        // const drawOperatorTrainingTableRows = (data: any[], x: number, y: number) => {
        //     const dateOfIssueDate = formatDate(licenses?.createdTimeStamp || new Date());
        //     const columnWidths = [30, 170, 150, 75, 65];
        //     const rowHeight = 20;
        //     const lineHeight = 12;
        //     const padding = 10; // Top/bottom padding

        //     data.forEach((item, index) => {
        //         if (y <= marginBottom + rowHeight) {
        //             addNewPage();
        //             y = drawOperatorTrainingTableHeader(x, height - 50);
        //         }

        //         let xPosition = x;
        //         const row = [index + 1, item.name || 'N/A', item.registrationNo || 'N/A', item.dateOfLicenseIssue ? formatDate(item.dateOfLicenseIssue) : dateOfIssueDate ? licenses.updatedTimeStamp || 'N/A', item.validityType === 'permanent' ?'Permanent': item.validity];

        //         let maxRowHeight = rowHeight;
        //         const wrappedTextLines = row.map((cell, cellIndex) => {
        //             const colWidth = columnWidths[cellIndex] - 20; // padding
        //             const text = String(cell);
                
        //             const lines: string[] = []
        //             let currentLine = "";
        //             let currentWidth = 0;
                
        //             for (let i = 0; i < text.length; i++) {
        //                 const char = text[i];
        //                 const testLine = currentLine + char;
        //                 const testWidth = regularFont.widthOfTextAtSize(testLine, 10);
                
        //                 if (testWidth > colWidth) {
        //                     // push fitted part
        //                     lines.push(currentLine.trim());
        //                     currentLine = char; // start new line with overflow char
        //                 } else {
        //                     currentLine = testLine;
        //                 }
        //             }
                
        //             if (currentLine.trim().length > 0) {
        //                 lines.push(currentLine.trim());
        //             }
                
        //             const textHeight = lines.length * lineHeight;
        //             maxRowHeight = Math.max(maxRowHeight, textHeight + 2 * padding);
                
        //             return lines;
        //         });
                
                
        //         if (y <= marginBottom + maxRowHeight) {
        //             addNewPage();
        //             y = drawOperatorTrainingTableHeader(x, height - 50);
        //         }

        //         row.forEach((cell, cellIndex) => {
        //             const lines = wrappedTextLines[cellIndex];
        //             const textHeight = lines.length * lineHeight;
        //             const verticalOffset = (maxRowHeight - textHeight) / 2;
        //             const startTextY = y - verticalOffset - padding;
                
        //             page.drawRectangle({
        //                 x: xPosition,
        //                 y: y - maxRowHeight,
        //                 width: columnWidths[cellIndex],
        //                 height: maxRowHeight,
        //                 borderWidth: 1,
        //                 borderColor: rgb(0, 0, 0),
        //             });
                
        //             let textY = startTextY;
                
        //             lines.forEach((line) => {
        //                 const textX = xPosition + 10;  // LEFT aligned
        //                 page.drawText(line, {
        //                     x: textX,
        //                     y: textY,
        //                     size: 10,
        //                     font: regularFont,
        //                     color: rgb(0, 0, 0),
        //                 });
        //                 textY -= lineHeight;
        //             });
                
        //             xPosition += columnWidths[cellIndex];
        //         });
                

        //         y -= maxRowHeight;
        //     });

        //     return y;
        // };
        const drawExpertStaffTableHeader = (x: number, y: number) => {
            const headers = ['Sl.No.', 'Name of the Insecticide(s)', 'Name of the Expert Staff', 'Qualification', 'Designation'];
            const columnWidths = [30, 200, 110, 80, 70];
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

            const maxCellHeight = Math.max(...headerLines.map((lines) => lines.length * lineHeight + 20)); // +20 for padding

            headers.forEach((header, index) => {
                const lines = headerLines[index];
                const textHeight = lines.length * lineHeight;
                const verticalOffset = (maxCellHeight - textHeight) / 2;
                const startTextY = y - verticalOffset - 10;

                // Draw the header cell
                page.drawRectangle({
                    x: xPosition,
                    y: y - maxCellHeight,
                    width: columnWidths[index],
                    height: maxCellHeight,
                    borderWidth: 1,
                    borderColor: rgb(0, 0, 0),
                });

                let textY = startTextY;
                lines.forEach((line) => {
                    const textX = xPosition + (columnWidths[index] - boldFont.widthOfTextAtSize(line, 10)) / 2; // Horizontal center
                    page.drawText(line, {
                        x: textX,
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
        const drawExpertStaffTableRows = (data: any[], x: number, y: number) => {
            const columnWidths = [30, 200, 110, 80, 70];
            const rowHeight = 20;
            const lineHeight = 12;
            const padding = 10;

            data.forEach((item, index) => {
                if (y <= marginBottom + rowHeight) {
                    addNewPage();
                    y = drawExpertStaffTableHeader(x, height - 50);
                }

                let xPosition = x;
                const row = [
                    index + 1,
                    `1 to ${CibrcDetails?.length}`,
                    item.name || 'N/A',
                    item.qualification || 'N/A',
                    item.designation || 'N/A',
                ];

                let maxRowHeight = rowHeight;
                const wrappedTextLines = row.map((cell, cellIndex) => {
                    const words = String(cell).split(' ');
                    let line = '';
                    const lines = [];
                    words.forEach((word: string) => {
                        const testLine = line + word + ' ';
                        const testWidth = regularFont.widthOfTextAtSize(testLine, 10);
                        if (testWidth > columnWidths[cellIndex] - 20) {
                            lines.push(line.trim());
                            line = word + ' ';
                        } else {
                            line = testLine;
                        }
                    });
                    if (line.trim().length > 0) {
                        lines.push(line.trim());
                    }
                    const textHeight = lines.length * lineHeight;
                    maxRowHeight = Math.max(maxRowHeight, textHeight + 2 * padding);
                    return lines;
                });
                if (y <= marginBottom + maxRowHeight) {
                    addNewPage();
                    y = drawExpertStaffTableHeader(x, height - 50);
                }

                row.forEach((cell, cellIndex) => {
                    const lines = wrappedTextLines[cellIndex];
                    const textHeight = lines.length * lineHeight;
                    const verticalOffset = (maxRowHeight - textHeight) / 2;
                    const startTextY = y - verticalOffset - padding;

                    page.drawRectangle({
                        x: xPosition,
                        y: y - maxRowHeight,
                        width: columnWidths[cellIndex],
                        height: maxRowHeight,
                        borderWidth: 1,
                        borderColor: rgb(0, 0, 0),
                    });

                    let textY = startTextY;
                    lines.forEach((line) => {
                        const textWidth = regularFont.widthOfTextAtSize(line, 10);
                        const textX = xPosition + (columnWidths[cellIndex] - textWidth) / 2; // Horizontal center
                        page.drawText(line, {
                            x: textX,
                            y: textY,
                            size: 10,
                            font: regularFont,
                            color: rgb(0, 0, 0),
                        });
                        textY -= lineHeight;
                    });

                    xPosition += columnWidths[cellIndex];
                });

                y -= maxRowHeight;
            });

            return y;
        };
        const drawMarketerTableHeader = (x: number, y: number) => {
            const headers = ['Sl.No.', 'Name of the Marketer with address', 'Name(s) of the product(s) as per the Mfg. License ', 'Valid Upto'];
            const columnWidths = [30, 250, 120, 100];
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

            const maxCellHeight = Math.max(...headerLines.map((lines) => lines.length * lineHeight + 20)); // +20 for padding

            headers.forEach((header, index) => {
                const lines = headerLines[index];
                const textHeight = lines.length * lineHeight;
                const verticalOffset = (maxCellHeight - textHeight) / 2;
                const startTextY = y - verticalOffset - 10;

                // Draw the header cell
                page.drawRectangle({
                    x: xPosition,
                    y: y - maxCellHeight,
                    width: columnWidths[index],
                    height: maxCellHeight,
                    borderWidth: 1,
                    borderColor: rgb(0, 0, 0),
                });

                let textY = startTextY;
                lines.forEach((line) => {
                    const textX = xPosition + (columnWidths[index] - boldFont.widthOfTextAtSize(line, 10)) / 2; // Horizontal center
                    page.drawText(line, {
                        x: textX,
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
        const drawMarketersTableRows = (data: any[], x: number, y: number) => {
            const columnWidths = [30, 250, 120, 100];
            const rowHeight = 20;
            const lineHeight = 12;
            const padding = 10;

            // Create a map from insecticide name to serial number (1-based index in CibrcDetails)
            const nameToSerial = CibrcDetails.reduce((acc: { [x: string]: any; }, item: { name: string | number; }, idx: number) => {
                acc[item.name] = idx + 1;
                return acc;
            }, {} as Record<string, number>);

            data.forEach((item, index) => {
                if (y <= marginBottom + rowHeight) {
                    addNewPage();
                    y = drawMarketerTableHeader(x, height - 50);
                }

                let xPosition = x;
                // Get serial numbers for selected pesticides (sorted)
                const selectedSerials = (item.marketerPesticides || []).map((name: string) => nameToSerial[name]).filter(Boolean).sort((a: number, b: number) => a - b);
                const insecticideDisplay = selectedSerials.length > 0 ? selectedSerials.join(', ') : 'N/A';

                const row = [
                    index + 1,
                    `${item.nameOfMarketer || ''} ${formatAddress(item.marketerAddress) || ''}` || 'N/A',
                    insecticideDisplay, // Shows serial numbers like "3" or "2, 4"
                    item.validUpto ? formatDate(item.validUpto) : 'N/A',
                ];

                let maxRowHeight = rowHeight;
                const wrappedTextLines = row.map((cell, cellIndex) => {
                    const words = String(cell).split(' ');
                    let line = '';
                    const lines = [];
                    words.forEach((word: string) => {
                        const testLine = line + word + ' ';
                        const testWidth = regularFont.widthOfTextAtSize(testLine, 10);
                        if (testWidth > columnWidths[cellIndex] - 20) {
                            lines.push(line.trim());
                            line = word + ' ';
                        } else {
                            line = testLine;
                        }
                    });
                    if (line.trim().length > 0) {
                        lines.push(line.trim());
                    }
                    const textHeight = lines.length * lineHeight;
                    maxRowHeight = Math.max(maxRowHeight, textHeight + 2 * padding);
                    return lines;
                });
                if (y <= marginBottom + maxRowHeight) {
                    addNewPage();
                    y = drawMarketerTableHeader(x, height - 50);
                }

                row.forEach((cell, cellIndex) => {
                    const lines = wrappedTextLines[cellIndex];
                    const textHeight = lines.length * lineHeight;
                    const verticalOffset = (maxRowHeight - textHeight) / 2;
                    const startTextY = y - verticalOffset - padding;

                    page.drawRectangle({
                        x: xPosition,
                        y: y - maxRowHeight,
                        width: columnWidths[cellIndex],
                        height: maxRowHeight,
                        borderWidth: 1,
                        borderColor: rgb(0, 0, 0),
                    });

                    let textY = startTextY;
                    lines.forEach((line) => {
                        const textWidth = regularFont.widthOfTextAtSize(line, 10);
                        const textX = xPosition + (columnWidths[cellIndex] - textWidth) / 2; // Horizontal center
                        page.drawText(line, {
                            x: textX,
                            y: textY,
                            size: 10,
                            font: regularFont,
                            color: rgb(0, 0, 0),
                        });
                        textY -= lineHeight;
                    });

                    xPosition += columnWidths[cellIndex];
                });

                y -= maxRowHeight;
            });

            return y;
        };
        drawBorderImage();
        drawWatermarkImage();
        yPosition -= 20;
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
        // yPosition -= 50
        drawImage();
        yPosition -= 70;
        drawQRCodePage();
        yPosition -= 30;
        drawText('FORM III', width / 2 - regularFont.widthOfTextAtSize('FORM III', 10) / 2, 12, boldFont);
        drawText(
            'LICENSE TO MANUFACTURE INSECTICIDES ',
            width / 2 - boldFont.widthOfTextAtSize('LICENSE TO MANUFACTURE INSECTICIDES ', 14) / 2,
            14,
            boldFont
        );
        drawText(
            '[See sub-rule (3) of rule 9] ',
            width / 2 - boldFont.widthOfTextAtSize('[See sub-rule (3) of rule 9] ', 14) / 2,
            14,
            boldFont
        );
        yPosition -= 10;
        drawDividerImage();
        yPosition -= 20;
        const licenseNumber = licenses?.licenseNumber;
        const dateOfIssueDate = formatDate((licenses?.updatedTimeStamp) ? new Date(licenses.updatedTimeStamp) : new Date());
        console.log('date of Issue date', dateOfIssueDate)
        drawText(`1.License No:`, 62);
        yPosition += 22;
        drawText(`${licenseNumber}`, 130, 12, boldFont);
        yPosition += 22;

        drawText(`Date: ${dateOfIssueDate}`, 410, 12, boldFont);
        yPosition -= 20;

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
                    ? `License to manufacture the following Insecticide(s) in the premises situated at ${formatAddress(
                          addressOfPremises,
                          true
                      )} is granted to `
                    : `License to manufacture the following Insecticide(s) in the premises situated at ${formatAddress(
                          addressOfPremises,
                          false
                      )} is granted to `,
                font: regularFont,
            },
            {
                text: `M/s ${licenseData.firmDetails.firmName}\u00A0\u00A0 `,
                font: boldFont,
            },
            {
                text: `as specified here under.`,
                font: regularFont,
            },
            
        ];        
        drawMixedText(paragraphChunks, 70, 12);
        // drawText(`License to manufacture the following Insecticide(s) on the premises situated at Venkatarayapuram,Tanuku,West Godavari District, Andhra Pradesh is granted to M/s. Jayalakshmi Fertilisers as specified hereunder : `, 70);
        yPosition = drawOperatorTrainingTableHeader(52, yPosition);
        yPosition = drawOperatorTrainingTableRows(CibrcDetails, 52, yPosition, licenseMeta);
        yPosition -= 23;
        drawText('2. The insecticide(s) shall be manufacture under the direction and supervision of the following staff. ', 52);
        yPosition = drawExpertStaffTableHeader(52, yPosition);
        yPosition = drawExpertStaffTableRows(chemistQualification, 52, yPosition);
        yPosition -= 20;

        yPosition -= 18;
        drawText(
            '3. The license is subject to such conditions as may be specified in the rules for the time being in force under the Insecticide Act, 1968 as well as the conditions on the certificate of registration and others as stated below. ',
            52
        );
        yPosition -= 40;
        drawText('CONDITIONS', width / 2 - boldFont.widthOfTextAtSize('DECLARATION', 14) / 2, 14, boldFont);
        drawText(
            '1. The license shall be displayed in the prominent place in the premises for which the license is being issued and shall be produced for inspection as and when required by an insecticide inspector, licensing officer or any other officer authorized by the Government in this regard.',
            65
        );
        drawText(
            '2. Any change in the name of the expert staff, named in the licence, shall forthwith be reported to the licensing officer.',
            65
        );
        drawText(
            '3. The licensee shall scrupulously comply with each and every condition of registration of the insecticide(s), failing which the licence is liable to be cancelled.',
            65
        );
        drawText(
            '4. No insecticide shall be sold or exhibited for sale or distributed or issued for use in commercial pest control operations except in packages approved by the Registration Committee from time to time.',
            65
        );
        drawText(
            '5. If the licensee wants to manufacture/sell, stock or exhibit for sale or distribute/stock and use for the commercial pest control operations, any additional insecticide, he may apply to the licensing officer for addition in the license for each such insecticide on payment of the prescribed fees.',
            65
        );
        drawText(
            '6. For pest control operations an application for the renewal of the licence shall be made as laid down in sub-rule(3-A) of rule 10 of the Insecticides Rules, 1971.',
            65
        );
        drawText(
            '7. The licensee shall comply with the provisions of the Insecticides Act, 1968, and the rules made there under for the time being in force.',
            65
        );
        drawText(
            '8. The license also authorizes the storage and stocking of insecticide(s) manufactured at the licensed premises, in the factory premises for sale by way of wholesale dealing by the licensee.',
            65
        );
        drawText(
            '9. The licensee shall maintain the record of “date expired insecticides” separately in the format as per Appendix-A.',
            65
        );
        drawText(
            '10. The licensee shall maintain the record of sale/distribution of insecticides in the format as per Appendix-B, and shall submit monthly return to the licensing officer. ',
            65
        );
        drawText(
            '11. The licensee shall maintain the stock register for technical and formulated products separately as per Appendix C1 and C2, respectively.(For Manufacturer only)',
            65
        );
        drawText(
            '12. The licensee shall submit the monthly return for technical grade and formulated insecticides separately as per Appendix D1 and D2, respectively.(For Manufacturer only)',
            65
        );
        drawText(
            '13. The licensee shall maintain a record of periodical medical examination of persons engaged in connection with insecticides as per Appendix-E.  ',
            65
        );
        drawText(
            '14. All the registers are to be kept under secured custody by the licensee and shall be provided for scrutiny any time to the Insecticide Inspector, Licensing officer or any other officer authorized by the Central Government and /or the State Government.',
            65
        );
        drawText(`15. The licensee shall submit the renewed PCB consent order on or before ${textValue} to the undersigned.`, 65);        
        drawText('16. Any other condition(s) as specified by the licensing officer. ', 65);
        yPosition -= 40;
        if (!isLegacy) {
            yPosition = drawSignatureBlock(page, 350, yPosition, staffName, staffDesignation, dateOfIssueDate);
        } else {
            drawText('Licensing Authority ', 320, 14, boldFont);
            drawText('Commissioner & Director of Agriculture', 320, 14, boldFont);
        }

        if (marketersDetails) {
            addNewPage();
            yPosition += 40;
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
            yPosition -= 120;
            drawDividerImage();
            yPosition -= 30;
            const licenseNumber = licenses?.licenseNumber;
            const updatedamenmdmentDate = formatDate((licenses?.updatedTimeStamp) ? new Date(licenses.updatedTimeStamp) : new Date());
            drawText(`1.License No:`, 62);
            yPosition += 22;
            drawText(`${licenseNumber}`, 130, 12, boldFont);
            yPosition += 22;

            drawText(`Date: ${updatedamenmdmentDate}`, 410, 12, boldFont);
            yPosition -= 20;
                    const manufactureChunks: TextChunk[] = [
            {
                text: `Name of the Manufacturer:`,
                font: regularFont,
            },
            {
                text: `\u00A0 M/s ${licenseData.firmDetails.firmName}\u00A0`,
                font: boldFont,
            },
        ];
        drawMixedText(manufactureChunks, 70, 12);
        yPosition -= 20;
        const addressChunks: TextChunk[] = [
            {   
                text: `Address of the Manufacturer:`,
                font: regularFont,
            },
            {
                text: `\u00A0${formatAddress(addressOfPremises, true)} `,
                font: boldFont,
            }
        ]
            drawMixedText(addressChunks, 70, 12);
            yPosition -= 20;
            drawText(
                'The following marketer is permitted to market the following products shown in the below Annexure.',
                65
            );
            yPosition -= 20;
            drawText(
                'ANNEXURE',
                width / 2 - boldFont.widthOfTextAtSize('ANNEXURE', 14) / 2,
                14,
                boldFont
            );
            yPosition -= 20;
            yPosition = drawMarketerTableHeader(52, yPosition);
            yPosition = drawMarketersTableRows(marketersDetails, 52, yPosition);
             yPosition -= 40;
            const neededSpaceForSignature = 150;
            if (yPosition <= neededSpaceForSignature) {
                addNewPage();
                yPosition -= 20; // Adjust as needed for spacing
            } else {
                // Enough space: stay on current page with some spacing
                yPosition -= 40;
            }


            yPosition = drawSignatureBlock(page, 350, yPosition, staffName, staffDesignation, updatedamenmdmentDate);
        }


        const pdfBytes = await pdfDoc.save();
        if (isPreview) {
            console.log('isPreview', isPreview);
            console.log('pdfBytes', pdfBytes);
            return pdfBytes;
        }
        if (isLegacy) {
            const document = await savePdf(pdfBytes, 'Form-III', id as string, '', appLicenseId);
            licenseData.licenseDoc = document;
            if (licenses) {
                licenses.licenseData = JSON.parse(JSON.stringify(licenseData));
                await updateLicensebyLicenseId(licenses);
            }
            return document.url;
        }
        

        // return formPdfWithData
        const pdfBBuffer = Buffer.from(pdfBytes);
        const response = await getHashXML(pdfBBuffer, '1', appLicenseId as string);
        console.log('response', response);
        return response;
    } catch (error) {
        console.error('Error generating NOC Form B:', error);
        throw new Error(error instanceof Error ? error.message : 'Error generating NOC Form B');
    }
}
