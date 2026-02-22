'use server';
import { PDFDocument, PDFFont, PDFPage, rgb, StandardFonts } from 'pdf-lib';
import fs from 'fs/promises';
import { findLicenseByID, updateLicensebyLicenseId } from '@/actions/license/license';
import { formatDate, getDistrictName, getMandalName, getSubDivisionName, getVillageName } from '@/components/utils/helpers';
import { generateQRCodeWithImage } from '@/components/utils/qr-code-generator';
import { getHashXML } from '@/actions/utils/eSign/eSign';
import { preAuthorizeStaff } from '@/actions/staff/authorizeStaff';
import {
    ProductDetails,
} from '@/sharedinterfaces/fertilizers/manufacturing/fertilizerManufacturingFLicenseFormData';
import { findAllFertilizersGrades } from '@/actions/fertilizers/products/fertilizersProducts';
import { Type } from '@/sharedutilities/enum/type';
import { Address } from '@/sharedinterfaces/address/address.interface';
import { A2ProductDetails } from '@/sharedinterfaces/fertilizers/manufacturing/FertilizersManufacturingA2LicenseFormData';
import { savePdf } from '@/components/utils/getPdf';
import { Document } from '@/sharedinterfaces/document/document.interface';
import { setSessionVariablesForSystem } from '@/actions/utils/rls/setSessionVariables';

export async function getProductTableDataMap(productDetails: ProductDetails[]): Promise<Map<string, any[][]>> {
    if (productDetails.length === 0) return new Map();
    const tableMap: Map<string, any[][]> = new Map();
    const fertilizerGrades = await findAllFertilizersGrades(true);
    const gradeMap = new Map<string, string>(
        fertilizerGrades.map(grade => [grade.id, grade.name])
    );
    for (const product of productDetails) {
        const tableData: any[][] = [
            ["S.No", "Product Name", "Specification"],
        ];
        const gradeNames = product.gradeAndComposition
            .map(uuid => gradeMap.get(uuid) || 'N/A');
        for (const [gradeIndex, grade] of gradeNames.entries()) {
            await new Promise(resolve => setTimeout(resolve, 0));
            const [productName, specification] = grade.includes(' - ') ? grade.split(' - ') : [grade, 'N/A'];
            tableData.push([
                (gradeIndex + 1).toString(),
                productName || 'N/A',
                specification || 'N/A',
            ]);
        }
        tableMap.set(product.category, tableData);
    }
    return tableMap;
}

export async function generateFLicense(
    id?: string,
    appLicenseId?: string,
    token?: string,
    type?: Type,
    formData?: any,
    isPreview: boolean = false,
    isLegacy: boolean = false
) {
    try {
        let staff
        if (isLegacy) {
            await setSessionVariablesForSystem();
            staff = null
        } else {
            staff = await preAuthorizeStaff(token as string);
        }
        const { qrCodeUrl } = await generateQRCodeWithImage(id as string);
        let license
        if (id) {
            license = await findLicenseByID(id as string);
        }
        let licenseData
        if (license) {
            licenseData = typeof license.licenseData === 'string' ? JSON.parse(license.licenseData) : license.licenseData;
        }
        if (isPreview) {
            licenseData = formData
        }
        const personResponsible = licenseData.responsiblePerson || [];
        const chemistDetails = licenseData.chemistDetails || [];
        const productWithOtherThanAP = licenseData.productWithOtherThanAP || [];
        const productWithInAPStore = licenseData.productWithInAPStore || [];
        const licenseNumber = license?.licenseNumber ?? 'N/A';
        const premisesAddress = licenseData.premisesAddress;
        const storageAddress: Address[] = licenseData.storageAddress;
        const date = await formatDate(license?.updatedTimeStamp ?? new Date());
        console.log('storageAddressstorageAddress', storageAddress)
        const capitalizeFirstLetter = (str: string | null | undefined): string => {
            if (!str) return 'N/A';
            return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
        };
        const generateStorageAddressTableData = (storageAddress: Address[] | undefined): string[][] => {
            const headers = ['H.No', 'Street Name', 'Village', 'Mandal', 'Sub-Division', 'District'];
            const rows = storageAddress?.map((add) => {
                const village = add.district && add.mmc && add.vtc ? getVillageName(add.district, add.mmc, add.vtc) : null;
                const mandal = add.district && add.mmc ? getMandalName(add.district, add.mmc) : null;
                const subdivision = add.district && add.subDivision ? getSubDivisionName(add.district, add.subDivision) : null;
                const district = getDistrictName(add.district);
                return [
                    capitalizeFirstLetter(add.doorNo),
                    capitalizeFirstLetter(add.location),
                    capitalizeFirstLetter(village),
                    capitalizeFirstLetter(mandal),
                    capitalizeFirstLetter(subdivision),
                    capitalizeFirstLetter(district),
                ];
            }) || [];
            return [headers, ...rows];
        };

        // Main logic
        const storageAddressTableData = generateStorageAddressTableData(storageAddress);
        console.log('storageAddressTableDatastorageAddressTableData', storageAddressTableData)
        let firmName = licenseData.firmName || licenseData.firmDetails?.firmName || 'N/A';
        const companyName = licenseData.firmName || licenseData.firmDetails?.firmName;
        const dateOfIssue = license?.createdTimeStamp ?? new Date();
        // const validUptoDate = license?.validity ? new Date(license.validity) : new Date(dateOfIssue.getTime() + 3 * 365 * 24 * 60 * 60 * 1000);
        
        
         console.log('issueDateissueDateissueDate', dateOfIssue);

        let validUptoDate: Date;

        if (type === Type.RENEWAL && license && license.validity) {
            console.log('✅ RENEWAL: 3-year validity from issue date');
            const d = new Date(license.validity as Date);
            d.setFullYear(d.getFullYear() + 3);
            d.setDate(d.getDate() - 1);
            validUptoDate = d;
        } else if (license && license.validity) {  // ✅ Use "else if"
            console.log('✅ Using existing license validity:', license.validity);
            validUptoDate = new Date(license.validity as Date);
        } else {
            // ✅ Handle case when NOT renewal AND no license validity
            console.log('✅ Default case: 3-year validity');
            const d = new Date(dateOfIssue);
            d.setFullYear(d.getFullYear() + 3);
            d.setDate(d.getDate() - 1);
            validUptoDate = d;
        }
       console.log('🎯 Final validUptoDate:', validUptoDate.toISOString());

        
        const formattedValidUpto = `${validUptoDate.toLocaleString('en-US', { day: '2-digit' })}.${validUptoDate.toLocaleString('en-US', { month: '2-digit' })}.${validUptoDate.getFullYear()}`;
        const pdfDoc = await PDFDocument.create();
        const qrCodeBuffer = Buffer.from(qrCodeUrl.replace(/^data:image\/png;base64,/, ''), 'base64');
        const qrCodeImage = await pdfDoc.embedPng(qrCodeBuffer);
        const regularFont = await pdfDoc.embedFont(StandardFonts.TimesRoman);
        const boldFont = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);
        const borderImageBytes = await fs.readFile('./public/assets/Fertilizer-border.png');
        const borderImage = await pdfDoc.embedPng(borderImageBytes);
        const watermarkImageBytes = await fs.readFile('./public/assets/Doc-Watermark.png');
        const watermarkImage = await pdfDoc.embedPng(watermarkImageBytes);
        const bgImageBytes = await fs.readFile('./public/assets/Fertilizer-background.png');
        const bgImage = await pdfDoc.embedPng(bgImageBytes);
        const tickMark = await fs.readFile('./public/assets/Check-2.png');
        const tickMarkBytes = await pdfDoc.embedPng(tickMark);
        const imageBytes = await fs.readFile("./public/assets/ap-logo-new.png");
        const stampImageBytes = await fs.readFile("./public/assets/StampA2.png");
        const image = await pdfDoc.embedPng(imageBytes);
        const stampImage = await pdfDoc.embedPng(stampImageBytes);

        const lineHeight = 16;
        const marginBottom = 50;
        const startX = 40;

        const addStampImage = (page: any, yPosition: number) => {
            page.drawImage(stampImage, {
                x: 80,
                y: yPosition,
                width: 110,
                height: 75,
            });
            return yPosition;
        };
        const drawImage = (page: PDFPage, width: number, height: number, yPosition: number) => {
            page.drawImage(image, {
                x: (width - 100) / 2,
                y: height - 140,
                width: 100,
                height: 105,
            });
            return yPosition - 20;
        };
        const addNewPage = () => {
            const page = pdfDoc.addPage([595, 842]);
            const { width, height } = page.getSize();
            page.drawImage(bgImage, {
                x: 30,
                y: 30,
                width: width - 60,
                height: height - 60,
                opacity: 0.2,
            });
            page.drawImage(borderImage, {
                x: 10,
                y: 10,
                width: width - 20,
                height: height - 20,
            });
            page.drawImage(watermarkImage, {
                x: 100,
                y: height - 600,
                width: 400,
                height: 400,
                opacity: 0.3,
            });
            let yPosition = height - 100;
            drawImage(page, width, height, yPosition);
            yPosition -= 40;
            yPosition = drawProductDetailsTableHeader(page, yPosition);
            return { page, width, height, yPosition };
        };



        const wrapText = (text: string, maxWidth: number, font: any, fontSize: number): string[] => {
            const cleanedText = text.replace(/\n/g, ' ').replace(/\r/g, '').trim();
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

        const drawTextWithOverflow = (
            section: { page: PDFPage; width: number; height: number; yPosition: number },
            text: string,
            x: number,
            size = 12,
            font = regularFont,
            maxWidth = section.width - 100,
            disablePageBreak = false,
        ): number => {
            const wrappedLines = wrapText(text, maxWidth, font, size);
            let currentY = section.yPosition;

            wrappedLines.forEach((line, lineIndex) => {
                if (!disablePageBreak && currentY - size <= marginBottom + 150) {
                    const newPage = addNewPage();
                    section.page = newPage.page;
                    section.width = newPage.width;
                    section.height = newPage.height;
                    currentY = newPage.yPosition;
                }

                const isLastLine = lineIndex === wrappedLines.length - 1;
                const words = line.trim().split(/\s+/);
                if (words.length <= 1 || isLastLine) {
                    section.page.drawText(line, {
                        x,
                        y: currentY,
                        size,
                        font,
                        color: rgb(0, 0, 0),
                    });
                } else {
                    const spaceWidth = font.widthOfTextAtSize(' ', size);
                    const totalWordWidth = words.reduce(
                        (sum, word) => sum + font.widthOfTextAtSize(word, size),
                        0
                    );
                    const totalSpaceWidth = spaceWidth * (words.length - 1);
                    const lineWidth = totalWordWidth + totalSpaceWidth;

                    if (lineWidth < maxWidth) {
                        const extraSpace = maxWidth - totalWordWidth;
                        const adjustedSpaceWidth = extraSpace / (words.length - 1);
                        let currentX = x;

                        words.forEach((word, index) => {
                            section.page.drawText(word, {
                                x: currentX,
                                y: currentY,
                                size,
                                font,
                                color: rgb(0, 0, 0),
                            });
                            currentX += font.widthOfTextAtSize(word, size);
                            if (index < words.length - 1) {
                                currentX += adjustedSpaceWidth;
                            }
                        });
                    } else {
                        section.page.drawText(line, {
                            x,
                            y: currentY,
                            size,
                            font,
                            color: rgb(0, 0, 0),
                        });
                    }
                }
                currentY -= size + 2;
            });

            section.yPosition = currentY;
            return currentY;
        };

        const drawTable = (
            pageValues: { page: PDFPage; width: number; height: number; yPosition: number },
            startY: number,
            tableData: any[][],
            regularFont: any,
            boldFont: any,
            columnWidths: number[]
        ): { page: PDFPage; width: number; height: number; yPosition: number } => {
            let page = pageValues.page;
            let { width, height, yPosition } = pageValues;
            let currentY = startY;

            const [headers, ...rows] = tableData;

            const calculateRowHeight = (row: any[]) =>
                Math.max(...row.map((cell, colIndex) =>
                    wrapText(cell?.toString(), columnWidths[colIndex] - 10, regularFont, 10).length
                )) * lineHeight + 10;

            const headerHeight = calculateRowHeight(headers);
            const rowHeights = rows.map(row => calculateRowHeight(row));
            const tableWidth = columnWidths.reduce((sum, w) => sum + w, 0);

            const drawHeaders = (y: number, page: PDFPage) => {
                page.drawRectangle({
                    x: startX,
                    y: y - headerHeight,
                    width: tableWidth,
                    height: headerHeight,
                    color: rgb(0.8, 0.9, 1),
                    opacity: 1,
                });

                page.drawLine({
                    start: { x: startX, y },
                    end: { x: startX + tableWidth, y },
                    thickness: 1,
                    color: rgb(0, 0, 0),
                });

                let xOffset = startX;
                headers.forEach((header, colIndex) => {
                    const wrappedLines = wrapText(header?.toString(), columnWidths[colIndex] - 10, boldFont, 10);
                    let textY = y - 15;
                    wrappedLines.forEach(line => {
                        const textWidth = boldFont.widthOfTextAtSize(line, 10);
                        const centeredX = xOffset + (columnWidths[colIndex] - textWidth) / 2;
                        page.drawText(line, {
                            x: centeredX,
                            y: textY,
                            size: 10,
                            font: boldFont,
                            color: rgb(0, 0, 0),
                        });
                        textY -= lineHeight;
                    });

                    page.drawLine({
                        start: { x: xOffset, y },
                        end: { x: xOffset, y: y - headerHeight },
                        thickness: 1,
                        color: rgb(0, 0, 0),
                    });

                    xOffset += columnWidths[colIndex];
                });

                page.drawLine({
                    start: { x: xOffset, y },
                    end: { x: xOffset, y: y - headerHeight },
                    thickness: 1,
                    color: rgb(0, 0, 0),
                });

                return y - headerHeight;
            };

            if (currentY - headerHeight <= marginBottom + 150) {
                const newPage = addNewPage();
                page = newPage.page;
                pageValues = newPage;
                currentY = drawHeaders(newPage.yPosition, page);
                drawSignatureBlock(newPage, 350, 150, staffName, staffDesignation, date);

            } else {
                currentY = drawHeaders(currentY, page);
            }

            let rowIndex = 0;
            while (rowIndex < rows.length) {
                if (currentY - rowHeights[rowIndex] <= marginBottom + 150) {
                    page.drawLine({
                        start: { x: startX, y: currentY },
                        end: { x: startX + tableWidth, y: currentY },
                        thickness: 1,
                        color: rgb(0, 0, 0),
                    });

                    const newPage = addNewPage();
                    page = newPage.page;
                    pageValues = newPage;
                    currentY = drawHeaders(newPage.yPosition, page);
                    drawSignatureBlock(newPage, 350, 150, staffName, staffDesignation, date);
                }

                page.drawLine({
                    start: { x: startX, y: currentY },
                    end: { x: startX + tableWidth, y: currentY },
                    thickness: 1,
                    color: rgb(0, 0, 0),
                });

                let xOffset = startX;
                rows[rowIndex].forEach((cell, colIndex) => {
                    const wrappedLines = wrapText(cell?.toString(), columnWidths[colIndex] - 10, regularFont, 10);
                    let textY = currentY - 15;
                    wrappedLines.forEach(line => {
                        const textWidth = regularFont.widthOfTextAtSize(line, 10);
                        const centeredX = xOffset + (columnWidths[colIndex] - textWidth) / 2;
                        page.drawText(line, {
                            x: centeredX,
                            y: textY,
                            size: 10,
                            font: regularFont,
                            color: rgb(0, 0, 0),
                        });
                        textY -= lineHeight;
                    });

                    page.drawLine({
                        start: { x: xOffset, y: currentY },
                        end: { x: xOffset, y: currentY - rowHeights[rowIndex] },
                        thickness: 1,
                        color: rgb(0, 0, 0),
                    });

                    xOffset += columnWidths[colIndex];
                });

                page.drawLine({
                    start: { x: xOffset, y: currentY },
                    end: { x: xOffset, y: currentY - rowHeights[rowIndex] },
                    thickness: 1,
                    color: rgb(0, 0, 0),
                });

                currentY -= rowHeights[rowIndex];
                rowIndex++;
            }

            page.drawLine({
                start: { x: startX, y: currentY },
                end: { x: startX + tableWidth, y: currentY },
                thickness: 1,
                color: rgb(0, 0, 0),
            });

            pageValues.yPosition = currentY - 20;
            return pageValues;
        };

        const drawPersonResponsibleTable = (page: PDFPage, yPosition: number, personResponsible: any[]): number => {
            const tableStartX = 40;
            let currentY = yPosition;
            const columnWidths = [80, 75, 35, 75, 70, 90, 90];
            const tableWidth = columnWidths.reduce((sum, w) => sum + w, 0);

            const headers = [
                'Person Name',
                'Father Name',
                'Age',
                'Designation',
                'Qualification',
                'Present Address',
                'Permanent Address',
            ];

            const calculateRowHeight = (row: any[]) =>
                Math.max(...row.map((cell, colIndex) =>
                    wrapText(cell?.toString(), columnWidths[colIndex] - 10, regularFont, 10).length
                )) * lineHeight + 10;

            const drawHeaders = (y: number, page: PDFPage) => {
                page.drawRectangle({
                    x: tableStartX,
                    y: y - (calculateRowHeight(headers) + 10),
                    width: tableWidth,
                    height: (calculateRowHeight(headers) + 10),
                    color: rgb(0.8, 0.9, 1),
                    opacity: 1,
                });

                page.drawLine({
                    start: { x: tableStartX, y },
                    end: { x: tableStartX + tableWidth, y },
                    thickness: 1,
                    color: rgb(0, 0, 0),
                });

                let xOffset = tableStartX;
                headers.forEach((header, colIndex) => {
                    const wrappedLines = wrapText(header?.toString(), columnWidths[colIndex] - 10, boldFont, 10);
                    let textY = y - 15;
                    wrappedLines.forEach(line => {
                        const textWidth = boldFont.widthOfTextAtSize(line, 10);
                        const centeredX = xOffset + (columnWidths[colIndex] - textWidth) / 2;
                        page.drawText(line, {
                            x: centeredX,
                            y: textY,
                            size: 10,
                            font: boldFont,
                            color: rgb(0, 0, 0),
                        });
                        textY -= lineHeight;
                    });

                    page.drawLine({
                        start: { x: xOffset, y },
                        end: { x: xOffset, y: y - (calculateRowHeight(headers) + 10) },
                        thickness: 1,
                        color: rgb(0, 0, 0),
                    });

                    xOffset += columnWidths[colIndex];
                });

                page.drawLine({
                    start: { x: xOffset, y },
                    end: { x: xOffset, y: y - (calculateRowHeight(headers) + 10) },
                    thickness: 1,
                    color: rgb(0, 0, 0),
                });

                return y - (calculateRowHeight(headers) + 10);
            };

            if (currentY - calculateRowHeight(headers) <= marginBottom + 150) {
                const newPage = addNewPage();
                page = newPage.page;
                currentY = newPage.yPosition;
                drawSignatureBlock(newPage, 350, 150, staffName, staffDesignation, date);
            }
            currentY = drawHeaders(currentY, page);

            const getPersonDetails = (person: any) => {
                const details = person.personResponsibleDetails || person.detailsOfChemist || {};
                return [
                    details.name || 'N/A',
                    details.fatherName || 'N/A',
                    details.age || 'N/A',
                    details.designation || 'N/A',
                    details.qualification || 'N/A',
                    formatAddress(person.presentAddressOfResponsiblePerson || person.presentChemistAddress) || 'N/A',
                    formatAddress(person.permanentAddressOfresponsiblePersons || person.permanentChemistAddress) || 'N/A',
                ];
            };

            const data = personResponsible?.map(getPersonDetails);
            let rowIndex = 0;
            while (rowIndex < data.length) {
                const rowHeight = calculateRowHeight(data[rowIndex]);
                if (currentY - rowHeight <= marginBottom + 150) {
                    page.drawLine({
                        start: { x: tableStartX, y: currentY },
                        end: { x: tableStartX + tableWidth, y: currentY },
                        thickness: 1,
                        color: rgb(0, 0, 0),
                    });

                    const newPage = addNewPage();
                    page = newPage.page;
                    currentY = drawHeaders(newPage.yPosition, page);
                    drawSignatureBlock(newPage, 350, 150, staffName, staffDesignation, date);
                }

                page.drawLine({
                    start: { x: tableStartX, y: currentY },
                    end: { x: tableStartX + tableWidth, y: currentY },
                    thickness: 1,
                    color: rgb(0, 0, 0),
                });

                let xOffset = tableStartX;
                data[rowIndex].forEach((cell, colIndex) => {
                    const wrappedLines = wrapText(cell?.toString(), columnWidths[colIndex] - 10, regularFont, 10);
                    let textY = currentY - 15;
                    wrappedLines.forEach(line => {
                        const textWidth = regularFont.widthOfTextAtSize(line, 10);
                        const centeredX = xOffset + (columnWidths[colIndex] - textWidth) / 2;
                        page.drawText(line, {
                            x: centeredX,
                            y: textY,
                            size: 10,
                            font: regularFont,
                            color: rgb(0, 0, 0),
                        });
                        textY -= lineHeight;
                    });

                    page.drawLine({
                        start: { x: xOffset, y: currentY },
                        end: { x: xOffset, y: currentY - rowHeight },
                        thickness: 1,
                        color: rgb(0, 0, 0),
                    });

                    xOffset += columnWidths[colIndex];
                });

                page.drawLine({
                    start: { x: xOffset, y: currentY },
                    end: { x: xOffset, y: currentY - rowHeight },
                    thickness: 1,
                    color: rgb(0, 0, 0),
                });

                currentY -= rowHeight;
                rowIndex++;
            }

            page.drawLine({
                start: { x: tableStartX, y: currentY },
                end: { x: tableStartX + tableWidth, y: currentY },
                thickness: 1,
                color: rgb(0, 0, 0),
            });

            return currentY - 20;
        };
        const sanitizeText = (text: string): string => {
            if (typeof text !== 'string') {
                return String(text || '').replace(/[\n\r\t]+/g, ' ').replace(/[^\x20-\x7E]/g, '');
            }
            return text.replace(/[\n\r\t]+/g, ' ').replace(/[^\x20-\x7E]/g, '');
        };

        const formatAddress = (applicantAddress: any) => {
            if (!applicantAddress) return '';
            const formattedAddress = [
                applicantAddress.doorNo,
                applicantAddress.location,
                applicantAddress.vtc && applicantAddress.isOutsideAp === true ? applicantAddress.vtc : applicantAddress.vtc
                    ? `${getVillageName(applicantAddress.district, applicantAddress.mmc, applicantAddress.vtc)}(v)`
                    : "",
                applicantAddress.mmc && applicantAddress.isOutsideAp === true ? applicantAddress.mmc : applicantAddress.mmc ? `${getMandalName(applicantAddress.district, applicantAddress.mmc)}(m)` : "",
                applicantAddress.district && applicantAddress.isOutsideAp === true ? applicantAddress.district : applicantAddress.district ? `${getDistrictName(applicantAddress.district)}(dist)` : "",
                applicantAddress.state ? applicantAddress.state : "Andhra Pradesh",
                applicantAddress.pinCode,
            ]
                .filter(Boolean)
                .join(', ');
            return formattedAddress;
        };

        const drawProductDetailsTableHeader = (page: PDFPage, yPosition: number) => {
            const pageWidth = page.getWidth();
            const pageHeight = page.getHeight();
            const dateOfIssueDate = new Date(dateOfIssue);
            const formattedDateOfIssue = `${dateOfIssueDate.toLocaleString('en-US', { day: '2-digit' })}.${dateOfIssueDate.toLocaleString('en-US', { month: '2-digit' })}.${dateOfIssueDate.getFullYear()}`;
            const titleChunks: TextChunk[] = [
                { text: "Certificate of Manufacture Number:", font: boldFont },
                { text: `${licenseNumber ?? "N/A"}`, font: regularFont },
            ]
            const dateChunks: TextChunk[] = [
                { text: "Date of issue :", font: boldFont },
                { text: `${formattedDateOfIssue}`, font: regularFont },
            ]
            const validChunks: TextChunk[] = [
                { text: "Valid up to :", font: boldFont },
                { text: `${formattedValidUpto}`, font: regularFont },
            ]
            // Calculate total width of each chunk array
            const titleWidth = titleChunks.reduce((width, chunk) => width + chunk.font.widthOfTextAtSize(chunk.text, 13), 0)
            const dateWidth = dateChunks.reduce((width, chunk) => width + chunk.font.widthOfTextAtSize(chunk.text, 13), 0)
            const validWidth = validChunks.reduce((width, chunk) => width + chunk.font.widthOfTextAtSize(chunk.text, 13), 0)
            const marginRight = 50
            // Calculate starting x for right alignment
            const titleStartX = page.getWidth() - marginRight - titleWidth
            const dateStartX = page.getWidth() - marginRight - dateWidth
            const validStartX = page.getWidth() - marginRight - validWidth
            const textWidth = boldFont.widthOfTextAtSize(type === Type.RENEWAL ? `RENEWAL` : `NEW`, 13);
            const valX = page.getWidth() - 50 - textWidth
            yPosition = drawTextWithOverflow(
                { page, width: pageWidth, height: pageHeight, yPosition },
                type === Type.RENEWAL ? `RENEWAL` : `NEW`,
                valX,
                13,
                boldFont
            )
            let res = drawMixedText({ page, width: pageWidth, height: pageHeight, yPosition }, titleChunks, titleStartX, 13)
            page = res.page
            yPosition = res.yPosition
            res = drawMixedText({ page, width: pageWidth, height: pageHeight, yPosition }, dateChunks, dateStartX, 13)
            page = res.page
            yPosition = res.yPosition
            res = drawMixedText({ page, width: pageWidth, height: pageHeight, yPosition }, validChunks, validStartX, 13)
            page = res.page
            yPosition = res.yPosition
            // yPosition = drawFooterText(type === Type.NEW ? 'NEW' : type === Type.AMMENDMENT ? 'AMMENDMENT' : 'RENEWAL', page, yPosition, boldFont);
            // yPosition = drawFooterText(`Certificate of Manufacture Number: ${licenseNumber}`, page, yPosition);
            // yPosition = drawFooterText(`Date of issue: ${formattedDateOfIssue}`, page, yPosition);

            // yPosition = drawFooterText(`Valid up to: ${formattedValidUpto}`, page, yPosition);
            return yPosition;
        };

        const drawQRCodePage = (page: PDFPage, y: number) => {
            const qrSize = 75;
            page.drawImage(qrCodeImage, {
                x: 420,
                y: 50,
                width: qrSize,
                height: qrSize,
            });
        };
        type TextChunk = {
            text: string
            font: PDFFont
        }
        const drawMixedText = (
            section: { page: any; width: number; height: number; yPosition: number },
            chunks: TextChunk[],
            x: number,
            fontSize: number,
            maxWidth: number = section.width - 100,
            justify: boolean = true,
            disablePageBreak = false,
        ) => {
            if (!disablePageBreak && section.yPosition <= marginBottom + 100) {
                const newPage = addNewPage()
                section.page = newPage.page
                section.width = newPage.width
                section.height = newPage.height
                section.yPosition = newPage.yPosition
                drawSignatureBlock(newPage, 350, 150, staffName, staffDesignation, date);
            }
            let line = '';
            let currentX = x;
            let currentFont = chunks[0]?.font || regularFont;
            let wordsInLine: { word: string; font: PDFFont }[] = [];

            for (const chunk of chunks) {
                const sanitizedText = sanitizeText(chunk.text); // Sanitize each chunk
                // Replace regular spaces with non-breaking spaces for consistent rendering
                const words = sanitizedText.split(' ')?.map((word) => word || '\u00A0');
                for (const word of words) {
                    const testLine = line + (line ? '\u00A0' : '') + word;
                    // Use the chunk's font for accurate width calculation
                    const testWidth = chunk.font.widthOfTextAtSize(testLine, fontSize);

                    if (currentX + testWidth > x + maxWidth) {
                        // Draw the current line with justification
                        if (wordsInLine.length > 1 && justify) {
                            // Calculate natural width of the line (words + spaces)
                            const naturalWidth = wordsInLine.reduce(
                                (width, w) => width + w.font.widthOfTextAtSize(w.word, fontSize),
                                0
                            );
                            // Add space width between words
                            const spaceWidth = regularFont.widthOfTextAtSize('\u00A0', fontSize);
                            const totalSpaceWidth = spaceWidth * (wordsInLine.length - 1);
                            const totalNaturalWidth = naturalWidth + totalSpaceWidth;

                            const extraSpace = maxWidth - totalNaturalWidth;
                            const spacePerGap = extraSpace / (wordsInLine.length - 1);

                            // Draw each word with adjusted spacing
                            let wordX = x;
                            for (let i = 0; i < wordsInLine.length; i++) {
                                const { word, font } = wordsInLine[i];
                                section.page.drawText(word, { x: wordX, y: section.yPosition, size: fontSize, font });
                                wordX += font.widthOfTextAtSize(word, fontSize) + spaceWidth + spacePerGap;
                            }
                        } else {
                            // Non-justified line (e.g., single word or last line)
                            let wordX = x;
                            const spaceWidth = regularFont.widthOfTextAtSize('\u00A0', fontSize);
                            for (let i = 0; i < wordsInLine.length; i++) {
                                const { word, font } = wordsInLine[i];
                                section.page.drawText(word, { x: wordX, y: section.yPosition, size: fontSize, font });
                                wordX += font.widthOfTextAtSize(word, fontSize) + spaceWidth;
                            }
                        }

                        section.yPosition -= lineHeight;
                        currentX = x;
                        line = word + '\u00A0';
                        wordsInLine = [{ word, font: chunk.font }];
                        currentFont = chunk.font;
                    } else {
                        line = testLine;
                        wordsInLine.push({ word, font: chunk.font });
                        currentFont = chunk.font;
                    }
                }
            }

            // Draw the final line (non-justified, preserving individual word fonts)
            if (line) {
                let wordX = x;
                const spaceWidth = regularFont.widthOfTextAtSize('\u00A0', fontSize);
                for (let i = 0; i < wordsInLine.length; i++) {
                    const { word, font } = wordsInLine[i];
                    section.page.drawText(word, { x: wordX, y: section.yPosition, size: fontSize, font });
                    wordX += font.widthOfTextAtSize(word, fontSize) + spaceWidth;
                }
                section.yPosition -= lineHeight;
            }
            return section
        }
        const drawSignatureBlock = (
            section: { page: PDFPage; width: number; height: number; yPosition: number },
            containerX: number,
            containerY: number,
            staffName: string,
            staffDesignation: string,
            date: string
        ): number => {
            const tickMarkWidth = 45;
            const tickMarkHeight = 45;
            const textXOffset = 0; // Keep text fixed at original position
            const textYOffset = 20;
            let dateOfChunks: TextChunk[] = []
            dateOfChunks = [
                { text: "Date : ", font: boldFont },
                { text: `${date}`, font: regularFont },
            ]
            section.yPosition = containerY;

            section = drawMixedText(section, dateOfChunks, 50, 12, 175, true, true);

            containerY -= 60;
            section.yPosition = containerY;
            drawTextWithOverflow(section, `Seal  :`, 50, 12, boldFont, 175, true);
            containerY = addStampImage(section.page, section.yPosition - 15);
            containerY += 70
            // Draw tick mark further to the left
            section.page.drawImage(tickMarkBytes, {
                x: containerX + 20,
                y: containerY,
                width: tickMarkWidth,
                height: tickMarkHeight,
                opacity: 1,
            });
            // Draw text at original position
            let currentY = containerY;
            section.yPosition = currentY + 10;
            currentY = drawTextWithOverflow(section, `Registering Authority`, containerX + textXOffset, 12, boldFont, 175, true);
            currentY = drawTextWithOverflow(section, `State: Andhra Pradesh`, containerX + textXOffset, 12, regularFont, 175, true);
            currentY = drawTextWithOverflow(section, 'Digitally Signed By', containerX + textXOffset, 12, regularFont, 175, true);
            currentY = drawTextWithOverflow(section, `${staffName}, ${staffDesignation}`, containerX + textXOffset, 12, regularFont, 175, true);
            currentY = drawTextWithOverflow(section, `${date}`, containerX + textXOffset, 12, regularFont, 175, true);
            currentY = drawTextWithOverflow(section, 'Approved', containerX + textXOffset, 12, regularFont, 175, true);

            // section.yPosition = currentY;
            return currentY;
        };

        const staffName = staff?.name ?? 'License Approved';
        let staffDesignation = staff?.username?.split('_')[0] ?? '';
        if (staffDesignation === 'CDA') {
            staffDesignation = 'Director of Agriculture';
        }

        // Page 1
        let page1 = addNewPage();
        page1.yPosition = drawTextWithOverflow(page1, "FORM 'F'", page1.width / 2 - boldFont.widthOfTextAtSize("FORM 'F'", 14) / 2, 14, boldFont);
        page1.yPosition = drawTextWithOverflow(
            page1,
            '[See Clause 15(2) and 18(2)]',
            page1.width / 2 - boldFont.widthOfTextAtSize('[See Clause 15(2) and 18(2)]', 14) / 2,
            14,
            boldFont
        );
        page1.yPosition -= 10;
        page1.yPosition = drawTextWithOverflow(
            page1,
            'CERTIFICATE OF MANUFACTURE IN RESPECT OF PHYSICAL/GRANULATED',
            page1.width / 2 - boldFont.widthOfTextAtSize('CERTIFICATE OF MANUFACTURE IN RESPECT OF PHYSICAL/GRANULATED', 13) / 2,
            13,
            boldFont
        );
        page1.yPosition = drawTextWithOverflow(
            page1,
            'MIXTURE/ORGANIC FERTILIZER/BIO-FERTILIZER',
            page1.width / 2 - boldFont.widthOfTextAtSize('MIXTURE/ORGANIC FERTILIZER/BIO-FERTILIZER', 13) / 2,
            13,
            boldFont
        );
        page1.yPosition -= 20;
        page1.yPosition = drawTextWithOverflow(
            page1,
            `M/S: ${firmName?.toUpperCase()} is hereby given the certificate for manufacture of physical/ granulated/ special mixture of fertilizers/ organic fertilizer/ bio fertilizer specified below subject to the terms and conditions of this certificate and to the provisions of the Fertilizer (Control) Order, 1985.`,
            50
        );
        page1.yPosition -= 20;
        page1.yPosition = drawTextWithOverflow(
            page1,
            `Full address of the premises where the mixture of fertilizer or mixture of micronutrient fertilizers, organic fertilizer/ bio fertilizer will be made: ${formatAddress(premisesAddress)?.toUpperCase()}`,
            50
        );
        page1.yPosition -= 50;
        drawSignatureBlock(page1, 350, page1.yPosition, staffName, staffDesignation, date);
        page1.yPosition = drawTextWithOverflow(page1, `Renewed up to${type === Type.RENEWAL ? formattedValidUpto : '___________________'}`, 350);
        page1.yPosition -= 75;
        drawQRCodePage(page1.page, page1.yPosition);

        // Page 2
        let page2 = addNewPage();
        let page2YPosition = page2.yPosition
        drawSignatureBlock(page2, 350, 150, staffName, staffDesignation, date);
        page2.yPosition = page2YPosition
        page2.yPosition = drawTextWithOverflow(page2, 'Details of Person Responsible:', 50, 14, boldFont);
        page2.yPosition = drawPersonResponsibleTable(page2.page, page2.yPosition, personResponsible);
        page2.yPosition = drawTextWithOverflow(page2, 'Details of Chemist:', 50, 14, boldFont);
        page2.yPosition = drawPersonResponsibleTable(page2.page, page2.yPosition, chemistDetails);
        page2.yPosition = drawTextWithOverflow(page2, 'Godowns Address:', 50, 14, boldFont);
        page2 = drawTable(page2, page2.yPosition, storageAddressTableData, regularFont, boldFont, [95, 100, 80, 80, 80, 80])
        page2.yPosition -= 50;

        // Page 3
        let page3 = addNewPage();
        drawSignatureBlock(page3, 350, 150, staffName, staffDesignation, date);
        page3.yPosition = page2YPosition
        page3.yPosition = drawTextWithOverflow(
            page3,
            `List of Products of M/S ${companyName}`,
            page3.width / 2 - boldFont.widthOfTextAtSize(`List of Products of M/S ${companyName}`, 13) / 2,
            13,
            boldFont
        );
        page3.yPosition -= 20;

        if (productWithInAPStore.length > 0) {
            const apTableMap = await getProductTableDataMap(productWithInAPStore);
            const apTablesWithData = Array.from(apTableMap.entries()).filter(
                ([_, tableData]) => tableData.length > 1
            );

            if (apTablesWithData.length > 0) {
                page3.yPosition = drawTextWithOverflow(
                    page3,
                    'Andhra Pradesh Fertilizer Grades',
                    page3.width / 2 - boldFont.widthOfTextAtSize('Andhra Pradesh Fertilizer Grades', 14) / 2,
                    14,
                    boldFont
                );
                page3.yPosition -= 10;
                for (const [key, value] of apTablesWithData) {
                    if (page3.yPosition - 20 <= marginBottom + 150) {
                        page3 = addNewPage();
                        drawSignatureBlock(page3, 350, 150, staffName, staffDesignation, date);
                    }
                    page3.yPosition = drawTextWithOverflow(
                        page3,
                        key,
                        page3.width / 2 - boldFont.widthOfTextAtSize(key, 14) / 2,
                        14,
                        boldFont,
                        page3.width - 100,
                        true
                    );
                    page3 = drawTable(page3, page3.yPosition, value, regularFont, boldFont, [50, 200, 265]);
                    page3.yPosition -= 20;
                }
                page3.yPosition -= 20;
            }
        }

        if (productWithOtherThanAP.length > 0) {
            const productsTableMap = await getProductTableDataMap(productWithOtherThanAP);
            const tablesWithData = Array.from(productsTableMap.entries()).filter(
                ([_, tableData]) => tableData.length > 1
            );
            if (tablesWithData.length > 0) {
                page3.yPosition = drawTextWithOverflow(
                    page3,
                    'Other State Fertilizer Grades',
                    page3.width / 2 - boldFont.widthOfTextAtSize('Other State Fertilizer Grades', 14) / 2,
                    14,
                    boldFont
                );
                page3.yPosition -= 10;
                for (const [key, value] of tablesWithData) {
                    if (page3.yPosition - 20 <= marginBottom + 150) {
                        page3 = addNewPage();
                        drawSignatureBlock(page3, 350, 150, staffName, staffDesignation, date);
                    }
                    page3.yPosition = drawTextWithOverflow(
                        page3,
                        key,
                        page3.width / 2 - boldFont.widthOfTextAtSize(key, 14) / 2,
                        14,
                        boldFont,
                        page3.width - 100,
                        true
                    );
                    page3 = drawTable(page3, page3.yPosition, value, regularFont, boldFont, [50, 200, 250]);
                    page3.yPosition -= 20;
                }
                page3.yPosition -= 30;
            }
        }
        page3.yPosition -= 20;

        // Page 4: Terms and Conditions
        let page4 = addNewPage();
        drawSignatureBlock(page4, 350, 150, staffName, staffDesignation, date);
        page4.yPosition = page2YPosition
        page4.yPosition -= 10;
        page4.yPosition = drawTextWithOverflow(
            page4,
            'TERMS AND CONDITIONS OF THIS CERTIFICATE',
            page4.width / 2 - boldFont.widthOfTextAtSize('TERMS AND CONDITIONS OF THIS CERTIFICATE', 14) / 2,
            14,
            boldFont
        );
        page4.yPosition -= 10;
        page4.yPosition = drawTextWithOverflow(
            page4,
            '1. The holder of this certificate shall display the original thereof in a conspicuous place open to the public in a part of the principal’s premises in which business of making the physical/granulated mixture/organic fertilizer/ bio fertilizer is carried on and also a copy of such certificate in similar manner in every other premises in which that business is carried on. The required number of copies of the certificate shall be obtained on payment of the fees thereof.',
            50,
            11
        );
        page4.yPosition = drawTextWithOverflow(
            page4,
            '2. The holder of this certificate shall not keep in the premises in which he carries on the business of making physical/granulated mixture of bio-fertilizer/organic fertilizer in respect of which a certificate of registration has not been obtained under the Fertilizer (Control) Order, 1985.',
            50,
            11
        );
        page4.yPosition = drawTextWithOverflow(
            page4,
            '3. The holder of this certificate shall comply with the provisions of the Fertilizer (Control) Order, 1985 and the notification, order and direction issued there under for the time being in force.',
            50,
            11
        );
        page4.yPosition = drawTextWithOverflow(
            page4,
            '4. The holder of this certificate shall report forthwith to the Registering Authority any change in the premises specified in the certificate or any new premises on which he carried on the business of making physical/granulated mixture/organic fertilizer/bio-fertilizer and shall produce before the authority the original certificate and copies thereof so that necessary corrections may be made therein by that authority.',
            50,
            11
        );
        page4.yPosition = drawTextWithOverflow(
            page4,
            '5. The holder of this certificate shall ensure that the physical/granulated mixture/organic fertilizer/bio-fertilizer in respect of which a certificate of registration has been obtained is prepared by him or by a person having such qualification, as may be prescribed by the State Government, from time to time under his own direction, supervision and control of the holder or the person having the said qualification.',
            50,
            11
        );
        page4.yPosition = drawTextWithOverflow(
            page4,
            '6. The certificate and copies thereof, if any, will be machine numbered and delivered against the signature of the holder thereof or his agent on the carbon copy of the certificate which will be kept intact bound in the “Certificate Book” by each Registering Authority.',
            50,
            11
        );
        page4.yPosition -= 30;

        const pdfBytes = await pdfDoc.save();
        if (isPreview) {
            console.log('isPreview', isPreview);
            // console.log('pdfBytes', pdfBytes);
            return pdfBytes;
        }
        if (isLegacy && license) {
            const document: Document = await savePdf(pdfBytes, 'unsigned', id as string, '', appLicenseId);
            licenseData.licenseDoc = document;
            license.licenseData = JSON.parse(JSON.stringify(licenseData));
            await updateLicensebyLicenseId(license);
            return document.url;
        }
        const pdfBBuffer = Buffer.from(pdfBytes);
        const response = await getHashXML(pdfBBuffer, '1', appLicenseId as string);
        console.log('response', response);
        console.log('license created and id is:', id);
        console.log('application number in pdf', appLicenseId);
        return response;
        // const document: Document = await savePdf(pdfBytes, 'unsigned', id, '', appLicenseId);
        // licenseData.licenseDoc = document;
        // license.licenseData = JSON.parse(JSON.stringify(licenseData));
        // await updateLicensebyLicenseId(license);
        // return document.url;

    } catch (error) {
        console.error('Error generating F License:', error);
        throw new Error(error instanceof Error ? error.message : 'Error generating F License');
    }
}

export async function getA2ProductTableDataMap(
    productDetails: A2ProductDetails[]
): Promise<Map<string, any[][]>> {
    if (productDetails.length === 0) return new Map();

    const tableMap: Map<string, any[][]> = new Map();

    // Fetch all available fertilizer grades
    const fertilizerGrades = await findAllFertilizersGrades(true);

    // Build map for fast lookup (id → name)
    const gradeMap = new Map<string, string>(
        fertilizerGrades.map(grade => [grade.id, grade.name])
    );

    // Single combined table
    const tableData: any[][] = [
        ["S.No", "Product Name", "Grades / Specification"],
    ];

    let serial = 1;

    for (const product of productDetails) {
        await new Promise(resolve => setTimeout(resolve, 0));

        // Map UUIDs → grade names
        const gradeNames = product.chooseGrades.map(uuid => gradeMap.get(uuid) || "N/A");

        // Format as numbered multiline list
        const gradeList =
            gradeNames.length > 0
                ? gradeNames.map((g, i) => `${i + 1}. ${g}`).join("\n")
                : "N/A";

        tableData.push([
            serial.toString(),
            product.nameOfProduct || "N/A",
            gradeList,
        ]);

        serial++;
    }

    // Put everything into one table under a single heading
    tableMap.set("", tableData);

    return tableMap;
}
