'use server';
import { PDFDocument, type PDFPage, rgb, StandardFonts, type PDFFont } from 'pdf-lib';
import fs from 'fs/promises';
import { findLicenseByID, updateLicensebyLicenseId } from '@/actions/license/license';
import {
    getDesignationFullForm,
    getDistrictName,
    getMandalName,
    getSubDivisionName,
    getVillageName,
} from '@/components/utils/helpers';
import { generateQRCodeWithImage } from '@/components/utils/qr-code-generator';
import { preAuthorizeStaff } from '@/actions/staff/authorizeStaff';
import { findAllFertilizersGrades, findAllFertilizersCategories } from '@/actions/fertilizers/products/fertilizersProducts';
import type { FertilizersManufacturingA2LicenseFormData } from '@/sharedinterfaces/fertilizers/manufacturing/FertilizersManufacturingA2LicenseFormData';
import { findAllLicensesByLicenseNumbers } from '@/actions/application/application';
import {
    FertilizersManufacturingFLicenseFormData,
    ProductDetails,
} from '@/sharedinterfaces/fertilizers/manufacturing/fertilizerManufacturingFLicenseFormData';
import { FertilizersFormOAndA2 } from '@/sharedinterfaces/fertilizers/manufacturing/fertilizersFormInterfaces.interface';
import { findAllOtherStateA2LicensesByLicenseNumber } from '@/actions/fertilizers/admin-changes/fertilizersFormOChanges';
import { Type } from '@/sharedutilities/enum/type';
import { getHashXML } from '@/actions/utils/eSign/eSign';
import { Address } from '@/sharedinterfaces/address/address.interface';
import { setSessionVariablesForSystem } from '@/actions/utils/rls/setSessionVariables';
import { savePdf } from '@/components/utils/getPdf';
import { Document } from '@/sharedinterfaces/document/document.interface';
// Interface for source of supply data
export interface SourceOfSupplyData {
    firmName: string;
    district: string;
    licenseNumber: string;
    validity: Date | string;
}
// Utility function to format date
export async function generateA2License(
    id?: string,
    token?: string,
    appLicenseId?: string,
    type?: Type,
    formData?: any,
    isPreview: boolean = false,
    isLegacy: boolean = false
) {
    try {
        console.log('formDataformDataformData', JSON.stringify(formData, null, 2));
        let staff
        if (isLegacy) {
            await setSessionVariablesForSystem();
            staff = null
        } else {
            staff = await preAuthorizeStaff(token as string);
        }
        const staffName = staff?.name || 'License Approved';
        const staffDesignation = staff?.username?.split('_')[0] || '';
        let license;
        if (id) {
            license = await findLicenseByID(id);
        }
        const { qrCodeUrl } = await generateQRCodeWithImage(id as string);
        const licenseData: FertilizersManufacturingA2LicenseFormData = isPreview
            ? JSON.parse(JSON.stringify(formData))
            : JSON.parse(JSON.stringify(license?.licenseData));
        if (!licenseData) {
            console.log('licenseData not found');
            return null;
        }
        // console.log("licenseDat", licenseData)
        const personResponsible = licenseData.responsiblePerson || [];
        const chemistDetails = licenseData.chemistDetails;
        const formFDetails = licenseData.formFDetails || [];
        const productDetails = licenseData.productDetails || [];
        const importProducts = licenseData.importedProducts;
        const formODetails = licenseData.formODetails;
        const licenseNumber = license ? license.licenseNumber : 'N/A';
        const formA2Details = licenseData.formA2Details;
        const nameOfBusiness = licenseData?.businessDetails?.nameOfConcern;
        const addressOfBusiness = licenseData?.addressOfManufacturingUnit;
        const village = getVillageName(
            addressOfBusiness?.district as string,
            addressOfBusiness?.mmc as string,
            addressOfBusiness?.vtc as string
        );
        const mandal = getMandalName(addressOfBusiness?.district as string, addressOfBusiness?.mmc as string);
        const division = getSubDivisionName(addressOfBusiness?.district as string, addressOfBusiness?.subDivision as string);
        const district = getDistrictName(addressOfBusiness?.district as string);
        const pdfDoc = await PDFDocument.create();
        // Convert QR code data URL to buffer and embed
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
        const lineHeight = 18;
        const marginBottom = 190;
        const sanitizeText = (text: string): string => {
            if (typeof text !== 'string') {
                return String(text || '')
                    .replace(/[\n\r\t]+/g, ' ')
                    .replace(/[^\x20-\x7E]/g, '');
            }
            return text.replace(/[\n\r\t]+/g, ' ').replace(/[^\x20-\x7E]/g, '');
        };
        const formatDate = (date: string | number | Date | undefined): string => {
            if (!date) return '';
            const validDate = new Date(date);
            if (isNaN(validDate.getTime())) {
                return '';
            }
            const day = String(validDate.getDate()).padStart(2, '0');
            const month = String(validDate.getMonth() + 1).padStart(2, '0');
            const year = validDate.getFullYear();
            return `${day}-${month}-${year}`;
        };
        const imageBytes = await fs.readFile('./public/assets/ap-logo-new.png');
        const stampImageBytes = await fs.readFile('./public/assets/StampA2.png');
        const image = await pdfDoc.embedPng(imageBytes);
        const stampImage = await pdfDoc.embedPng(stampImageBytes);
        const dateOfIssueDate = license ? new Date(license.createdTimeStamp) : new Date();
        const formattedDateOfIssue = `${('0' + dateOfIssueDate.getDate()).slice(-2)}.${('0' + (dateOfIssueDate.getMonth() + 1)).slice(-2)}.${dateOfIssueDate.getFullYear()}`;
        // const validUptoDate =
        //     license && license.validity
        //         ? new Date(license.validity as Date)
        //         : (() => {
        //             const d = new Date(dateOfIssueDate);
        //             d.setFullYear(d.getFullYear() + 5);
        //             d.setDate(d.getDate() - 1); // ✅ subtract 1 day
        //             return d;
        //         })();

        console.log('issueDateissueDateissueDate', dateOfIssueDate);
        
                let validUptoDate: Date;
        
                if (type === Type.RENEWAL && license && license.validity) {
                    console.log('✅ RENEWAL: 5-year validity from issue date');
                    const d = new Date(license.validity as Date);
                    d.setFullYear(d.getFullYear() + 5);
                    d.setDate(d.getDate() - 1);
                    validUptoDate = d;
                } else if (license && license.validity) {  // ✅ Use "else if"
                    console.log('✅ Using existing license validity:', license.validity);
                    validUptoDate = new Date(license.validity as Date);
                } else {
                    // ✅ Handle case when NOT renewal AND no license validity
                    console.log('✅ Default case: 5-year validity');
                    const d = new Date(dateOfIssueDate);
                    d.setFullYear(d.getFullYear() + 5);
                    d.setDate(d.getDate() - 1);
                    validUptoDate = d;
                }
               console.log('🎯 Final validUptoDate:', validUptoDate.toISOString());

               
        const formattedValidUpto = `${('0' + validUptoDate.getDate()).slice(-2)}.${('0' + (validUptoDate.getMonth() + 1)).slice(-2)}.${validUptoDate.getFullYear()}`;
        const drawHeader = (
            page: PDFPage,
            width: number,
            height: number,
            licNumber: string,
            issueDate: string,
            validDate: string,
            docType?: Type
        ) => {
            const headerHeight = 120;
            const typeText = docType === Type.RENEWAL ? 'RENEWAL' : 'NEW';
            const typeWidth = boldFont.widthOfTextAtSize(typeText, 13);
            const typeX = width - 45 - typeWidth;
            page.drawText(typeText, { x: typeX, y: height - 115, size: 13, font: boldFont });
            const titleText = `Authorization Letter Number: ${licNumber}`;
            const titleWidth = boldFont.widthOfTextAtSize(titleText, 12);
            page.drawText(titleText, { x: width - 45 - titleWidth, y: height - 135, size: 12, font: boldFont });

            const issueText = `Date of issue : ${issueDate}`;
            const issueWidth = boldFont.widthOfTextAtSize(issueText, 12);
            page.drawText(issueText, { x: width - 45 - issueWidth, y: height - 150, size: 12, font: boldFont });
            const validText = `Valid up to : ${validDate}`;
            const validWidth = boldFont.widthOfTextAtSize(validText, 12);
            page.drawText(validText, { x: width - 45 - validWidth, y: height - 165, size: 12, font: boldFont });
            page.drawImage(image, {
                x: (width - 70) / 2,
                y: height - headerHeight + 10,
                width: 70,
                height: 70,
            });
        };
        const drawFooter = (
            page: PDFPage,
            width: number,
            height: number,
            sName: string,
            sDesignation: string,
            fDate: string,
            pPlace: string,
            offsetY: number = 0
        ) => {
            const textSize = 10;
            const notifX = width - 180;
            const wrapWidth = 150;
            const lineHeight = 12;
            const yOffset = 10;
            let currentDate = new Date();
            const formattedDateOfIssue = `${String(currentDate.getDate()).padStart(2, '0')}.${String(currentDate.getMonth() + 1).padStart(2, '0')}.${currentDate.getFullYear()}`;

            page.drawText(`Seal : `, { x: 50, y: 120 + yOffset + offsetY, size: textSize, font: boldFont });
            page.drawImage(stampImage, { x: 70, y: 75 + yOffset + offsetY, width: 130, height: 100 });
            page.drawText(`Date : ${formattedDateOfIssue}`, { x: 50, y: 65 + yOffset + offsetY, size: textSize, font: boldFont });
            page.drawText(`Place : ${pPlace}`, { x: 50, y: 50 + yOffset + offsetY, size: textSize, font: boldFont });
            if (!isPreview) {
                page.drawImage(tickMarkBytes, { x: notifX + 25, y: 115 + yOffset + offsetY, width: 45, height: 45, opacity: 0.9 });
            }
            page.drawText('Notified Authority', { x: notifX, y: 123 + yOffset + offsetY, size: 11, font: boldFont });
            if (!isPreview) {
                page.drawText('State: Andhra Pradesh', { x: notifX, y: 110 + yOffset + offsetY, size: 11, font: regularFont });
                page.drawText('Digitally Signed By', { x: notifX, y: 96 + yOffset + offsetY, size: textSize, font: regularFont });
                const nameLines = sharedWrapText(sName, wrapWidth, regularFont, textSize);
                let curY = 84 + yOffset + offsetY;
                nameLines.forEach((line, i) => {
                    page.drawText(line, { x: notifX, y: curY - i * lineHeight, size: textSize, font: regularFont });
                });
                const desigStartY = 84 + yOffset + offsetY - nameLines.length * lineHeight - 2;
                const desigLines = sharedWrapText(sDesignation, wrapWidth, regularFont, textSize);
                desigLines.forEach((line, i) => {
                    page.drawText(line, { x: notifX, y: desigStartY - i * lineHeight, size: textSize, font: regularFont });
                });
                const dateY = desigStartY - desigLines.length * lineHeight - 2;
                page.drawText(formattedDateOfIssue, { x: notifX, y: dateY, size: textSize, font: regularFont });
                page.drawText('Approved', { x: notifX, y: dateY - 12, size: textSize, font: regularFont });

            }
        };
        const drawBorderImage = (page: PDFPage, width: number, height: number) => {
            page.drawImage(borderImage, {
                x: 10,
                y: 10,
                width: width - 20,
                height: height - 20,
            });
        };
        const drawBGImage = (page: PDFPage, width: number, height: number) => {
            page.drawImage(bgImage, {
                x: 30,
                y: 30,
                width: width - 60,
                height: height - 60,
                opacity: 0.1,
            });
        };
        const drawWatermarkImage = (page: PDFPage, height: number) => {
            page.drawImage(watermarkImage, {
                x: 100,
                y: height - 600,
                width: 400,
                height: 400,
                opacity: 0.2,
            });
        };
        const addNewPage = (skipFooter: boolean = false) => {
            const page = pdfDoc.addPage([595, 842]);
            const { width, height } = page.getSize();
            drawBGImage(page, width, height);
            drawBorderImage(page, width, height);
            drawHeader(page, width, height, licenseNumber, formattedDateOfIssue, formattedValidUpto, type);
            if (!skipFooter) {
                drawFooter(
                    page,
                    width,
                    height,
                    staffName,
                    getDesignationFullForm(staffDesignation),
                    formattedDateOfIssue,
                    'Guntur'
                );
            }
            drawWatermarkImage(page, height);
            const headerHeight = 170;
            const margin = 20;
            return { page, width, height, yPosition: height - headerHeight - margin };
        };
        const drawTextWithOverflow = (
            section: { page: any; width: number; height: number; yPosition: number },
            text: string,
            x: number,
            size = 12,
            font = regularFont,
            maxWidth = section.width - 100,
            alignment: 'left' | 'center' | 'right' | 'justify' = 'justify'
        ): number => {
            const sanitizedText = sanitizeText(text); // Sanitize input text
            const words = sanitizedText.split(' ');
            const lines: string[] = [];
            let line = '';
            // Helper function to justify a line of text
            const justifyLine = (lineText: string, maxWidth: number): string => {
                const words = lineText.split(' ').filter((word) => word.length > 0);
                if (words.length === 0) return lineText;
                if (words.length === 1) return words[0];
                const wordsWidth = words.reduce((total, word) => total + font.widthOfTextAtSize(word, size), 0);
                const spacesNeeded = words.length - 1;
                const totalSpaceWidth = maxWidth - wordsWidth;
                if (totalSpaceWidth <= 0 || spacesNeeded === 0) return lineText;
                const baseSpaceWidth = font.widthOfTextAtSize(' ', size);
                const totalSpacesNeeded = Math.floor(totalSpaceWidth / baseSpaceWidth);
                const spaceCountPerGap = Math.floor(totalSpacesNeeded / spacesNeeded);
                const extraSpaces = totalSpacesNeeded % spacesNeeded;
                let justifiedText = words[0];
                for (let i = 1; i < words.length; i++) {
                    justifiedText += ' '.repeat(spaceCountPerGap);
                    if (i <= extraSpaces) {
                        justifiedText += ' ';
                    }
                    justifiedText += words[i];
                }
                return justifiedText;
            };
            for (const word of words) {
                const testLine = line + word + ' ';
                const testWidth = font.widthOfTextAtSize(testLine, size);
                if (testWidth > maxWidth) {
                    lines.push(line.trim());
                    line = word + ' ';
                } else {
                    line = testLine;
                }
            }
            if (line.trim().length > 0) {
                lines.push(line.trim());
            }
            lines?.forEach((lineText, index) => {
                if (section.yPosition <= marginBottom) {
                    const newPage = addNewPage();
                    section.page = newPage.page;
                    section.width = newPage.width;
                    section.height = newPage.height;
                    section.yPosition = newPage.yPosition;
                }
                let drawX = x;
                let textToDraw = lineText;
                switch (alignment) {
                    case 'center':
                        const centerWidth = font.widthOfTextAtSize(lineText, size);
                        drawX = x + (maxWidth - centerWidth) / 2;
                        break;
                    case 'right':
                        const rightWidth = font.widthOfTextAtSize(lineText, size);
                        drawX = x + maxWidth - rightWidth;
                        break;
                    case 'justify':
                        if (index < lines.length - 1) {
                            textToDraw = justifyLine(lineText, maxWidth);
                        }
                        break;
                    case 'left':
                    default:
                        break;
                }
                section.page.drawText(textToDraw, { x: drawX, y: section.yPosition, size, font });
                section.yPosition -= lineHeight;
            });
            return section.yPosition; // Return the updated yPosition
        };
        const drawCenteredTextWithOverflow = (
            section: { page: any; width: number; height: number; yPosition: number },
            text: string,
            x: number = 50,
            size = 12,
            font = regularFont,
            marginBottom = 180
        ): number => {
            const pageWidth = 595; // A4 width
            const marginRight = 50;
            const lineHeight = Math.ceil(size * 1.2);
            const maxWidth = pageWidth - x - marginRight; // usable width = 495
            // Split text into words and wrap based on maxWidth
            const words = text.split(/\s+/);
            const lines: string[] = [];
            let line = '';
            for (const word of words) {
                const testLine = line ? `${line} ${word}` : word;
                const testWidth = font.widthOfTextAtSize(testLine, size);
                if (testWidth <= maxWidth) {
                    line = testLine;
                } else {
                    // push the current line and start a new one
                    lines.push(line.trim());
                    line = word;
                }
            }
            if (line) lines.push(line.trim());
            // Draw each line, all centered within printable width
            lines?.forEach((lineText) => {
                if (section.yPosition <= marginBottom + lineHeight) {
                    const newPage = addNewPage();
                    section.page = newPage.page;
                    section.width = newPage.width;
                    section.height = newPage.height;
                    section.yPosition = newPage.yPosition;
                }
                const textWidth = font.widthOfTextAtSize(lineText, size);
                const drawX = x + (maxWidth - textWidth) / 2; // center align within 50–495
                section.page.drawText(lineText, { x: drawX, y: section.yPosition, size, font });
                section.yPosition -= lineHeight;
            });
            return section.yPosition;
        };
        const drawPersonResponsibleTable = (
            page: PDFPage,
            yPosition: number,
            personResponsible: any[],
        ): { page: PDFPage; yPosition: number } => {
            const tableStartX = 50
            let topY = yPosition // top of the table on the current page
            let tableStartY = topY
            const columnWidths = [70, 70, 35, 70, 70, 90, 90]
            const headerHeight = 30 // fixed header height
            const cellPadding = 5
            const headers = [
                "Person Name",
                "Father Name",
                "Age",
                "Designation",
                "Qualification",
                "Present Address",
                "Permanent Address",
            ]

            const wrapText = (text: string, maxWidth: number, font: any, size: number): string[] => {
                const cleanText = sanitizeText(text)
                const words = cleanText.split(" ")
                let line = ""
                const lines: string[] = []
                words?.forEach((word) => {
                    const testLine = line + word + " "
                    const testWidth = font.widthOfTextAtSize(testLine, size)
                    if (testWidth > maxWidth) {
                        lines.push(line.trim())
                        line = word + " "
                    } else {
                        line = testLine
                    }
                })
                if (line.trim().length > 0) lines.push(line.trim())
                return lines
            }

            const drawHeaders = (pg: PDFPage, currentTopY: number) => {
                let currentX = tableStartX
                headers.forEach((header, index) => {
                    pg.drawRectangle({
                        x: currentX,
                        y: currentTopY - headerHeight,
                        width: columnWidths[index],
                        height: headerHeight,
                        color: rgb(0.8, 0.9, 1),
                    })
                    const wrappedHeader = wrapText(header, columnWidths[index] - cellPadding * 2, boldFont, 10)
                    wrappedHeader.forEach((line, lineIndex) => {
                        // Center align the header text
                        const textWidth = boldFont.widthOfTextAtSize(line, 11)
                        const centerX = currentX + (columnWidths[index] - textWidth) / 2
                        pg.drawText(line, {
                            x: centerX,
                            y: currentTopY - 12 - lineIndex * 12,
                            size: 10,
                            font: boldFont,
                            color: rgb(0, 0, 0),
                        })
                    })
                    currentX += columnWidths[index]
                })

                // top horizontal line for the table
                pg.drawLine({
                    start: { x: tableStartX, y: currentTopY },
                    end: { x: tableStartX + columnWidths.reduce((a, b) => a + b, 0), y: currentTopY },
                    thickness: 1,
                    color: rgb(0, 0, 0),
                })
            }

            // helper to draw vertical borders for a page segment between top and bottom
            const drawVerticalLinesForPage = (pg: PDFPage, top: number, bottom: number) => {
                let currentX = tableStartX
                columnWidths.forEach((w) => {
                    pg.drawLine({
                        start: { x: currentX, y: top },
                        end: { x: currentX, y: bottom },
                        thickness: 1,
                        color: rgb(0, 0, 0),
                    })
                    currentX += w
                })
                // rightmost border
                pg.drawLine({
                    start: { x: currentX, y: top },
                    end: { x: currentX, y: bottom },
                    thickness: 1,
                    color: rgb(0, 0, 0),
                })
            }

            // prepare data
            const getPersonDetails = (person: any) => {
                const details = person.personResponsibleDetails || person.detailsOfChemist || {}
                return [
                    details.name || "N/A",
                    details.fatherName || "N/A",
                    details.age || "N/A",
                    details.designation || "N/A",
                    details.qualification || "N/A",
                    formatAddress(person.presentAddressOfResponsiblePerson || person.presentChemistAddress) || "N/A",
                    formatAddress(person.permanentAddressOfresponsiblePersons || person.permanentChemistAddress) || "N/A",
                ]
            }
            const data = personResponsible?.map(getPersonDetails) || []

            // draw initial headers on the current page and set initial tableStartY
            drawHeaders(page, topY)
            tableStartY = topY - headerHeight

            // iterate rows
            data.forEach((row) => {
                let currentX = tableStartX
                const rowLines = row.map((cell, idx) => wrapText(cell, columnWidths[idx] - cellPadding * 2, regularFont, 10))
                const contentLineCount = Math.max(...rowLines.map((lines) => (lines ? lines.length : 1)))
                const contentHeight = contentLineCount * 12 + 10
                const rowBlockHeight = Math.max(contentHeight, headerHeight)

                // if not enough space, finish verticals for THIS page, then create new page
                if (tableStartY - rowBlockHeight <= marginBottom) {
                    // draw vertical lines for the current page segment before leaving it
                    drawVerticalLinesForPage(page, topY, tableStartY)
                    page.drawLine({
                        start: { x: tableStartX, y: tableStartY },
                        end: { x: tableStartX + columnWidths.reduce((a, b) => a + b, 0), y: tableStartY },
                        thickness: 1,
                        color: rgb(0, 0, 0),
                    })
                    let newPage = addNewPage()
                    page = newPage.page
                    topY = newPage.yPosition - 50
                    // draw headers on the new page and reset tableStartY
                    drawHeaders(page, topY)
                    tableStartY = topY - headerHeight
                }

                // draw cell contents for the row on the CURRENT page
                rowLines.forEach((lines, colIndex) => {
                    lines.forEach((line, lineIndex) => {
                        const textWidth = regularFont.widthOfTextAtSize(line, 10)
                        const centerX = currentX + (columnWidths[colIndex] - textWidth) / 2
                        page.drawText(line, {
                            x: centerX,
                            y: tableStartY - 12 - lineIndex * 12,
                            size: 10,
                            font: regularFont,
                            color: rgb(0, 0, 0),
                        })
                    })
                    currentX += columnWidths[colIndex]
                })

                // horizontal line after the row
                page.drawLine({
                    start: { x: tableStartX, y: tableStartY },
                    end: { x: tableStartX + columnWidths.reduce((a, b) => a + b, 0), y: tableStartY },
                    thickness: 1,
                    color: rgb(0, 0, 0),
                })

                // move down for next row
                tableStartY -= rowBlockHeight
                tableStartY -= 10
            })

            // finish vertical lines for the last page segment
            drawVerticalLinesForPage(page, topY, tableStartY)

            // bottom border (use tableStartY)
            page.drawLine({
                start: { x: tableStartX, y: tableStartY },
                end: { x: tableStartX + columnWidths.reduce((a, b) => a + b, 0), y: tableStartY },
                thickness: 1,
                color: rgb(0, 0, 0),
            })

            return { page, yPosition: tableStartY }
        }


        // ===== PRODUCT DETAILS TABLE SETUP =====
        // Fetch all fertilizer grades from database and create ID to name mapping
        // This allows us to convert grade UUIDs to readable grade names
        const allGrades = await findAllFertilizersGrades(true);
        const idToName: Record<string, string> = {};
        allGrades?.forEach((grade) => {
            idToName[grade.id] = grade.name; // Map grade ID to grade name
        });
        // ===== IMPORTED PRODUCTS TABLE SETUP =====
        // Create category name mapping for imported products
        // This allows us to convert category UUIDs to readable category names
        const allCategories = await findAllFertilizersCategories();
        const categoryIdToName: Record<string, string> = {};
        allCategories?.forEach((category: any) => {
            categoryIdToName[category.id] = category.name; // Map category ID to category name
        });
        // Create product name to grade names mapping
        // This handles cases where multiple products might have the same name
        // and ensures we don't duplicate grades for the same product
        const productToGradesMap: Record<string, string[]> = {};
        if (productDetails && Array.isArray(productDetails)) {
            productDetails?.forEach((product) => {
                const productName = product.nameOfProduct || 'N/A';
                const gradeIds = product.chooseGrades || [];
                // Convert grade IDs to grade names using our mapping
                const gradeNames = gradeIds?.map((gradeId: string) => idToName[gradeId] || 'Unknown Grade');
                // Store in map - if product already exists, merge the grades (remove duplicates)
                if (productToGradesMap[productName]) {
                    productToGradesMap[productName] = [...new Set([...productToGradesMap[productName], ...gradeNames])];
                } else {
                    productToGradesMap[productName] = gradeNames;
                }
            });
        }
        // Generate table data for product details with proper serial numbering
        // Each grade gets its own row, even if multiple grades belong to the same product
        const productTableData: Array<{ productName: string; gradeName: string; sourceType: string }> = [];
        // Convert map to table rows - each grade gets its own row for better readability
        Object.entries(productToGradesMap)?.forEach(([productName, gradeNames]) => {
            gradeNames?.forEach((gradeName) => {
                productTableData.push({
                    productName: productName,
                    gradeName: gradeName,
                    sourceType: 'Self Manufacturer',
                });
            });
        });
        // ===== IMPORTED PRODUCTS DATA TRANSFORMATION =====
        // Transform imported products data into the same format as productTableData
        // This ensures consistent table structure and rendering
        const importedProductsTableData: Array<{ productName: string; gradeName: string; sourceType: string }> = [];
        if (importProducts && Array.isArray(importProducts)) {
            importProducts?.forEach((importedProduct) => {
                const importCategory = importedProduct.importCategory || {};
                // Get category name - prefer chooseFertilizerCategory if available, fallback to firmName
                const categoryName = importCategory?.chooseFertilizerCategory;
                // Get grade names from gradeTypes array
                const gradeNames =
                    Array.isArray(importCategory.gradeTypes) && importCategory.gradeTypes.length > 0
                        ? importCategory.gradeTypes?.map((gradeId: string) => idToName[gradeId] || 'Unknown Grade')
                        : ['N/A'];
                // Create a row for each grade
                gradeNames?.forEach((gradeName) => {
                    importedProductsTableData.push({
                        productName: categoryName,
                        gradeName: gradeName,
                        sourceType: 'Imported',
                    });
                });
            });
        }
        const sharedWrapText = (text: string, maxWidth: number, font: any, size: number, cellPadding: number = 8): string[] => {
            const sanitizedText = sanitizeText(text);
            const words = sanitizedText.split(' ');
            let line = '';
            const lines: string[] = [];
            const availableWidth = maxWidth - cellPadding * 2;
            const splitWord = (word: string, avail: number, font: any, size: number): string[] => {
                const segments: string[] = [];
                let currentSegment = '';
                for (let i = 0; i < word.length; i++) {
                    const char = word[i];
                    const testSegment = currentSegment + char;
                    if (font.widthOfTextAtSize(testSegment, size) > avail) {
                        if (currentSegment) {
                            segments.push(currentSegment + (i < word.length - 1 ? '-' : ''));
                        }
                        currentSegment = char;
                    } else {
                        currentSegment = testSegment;
                    }
                }
                if (currentSegment) segments.push(currentSegment);
                return segments;
            };
            for (const word of words) {
                if (font.widthOfTextAtSize(word, size) > availableWidth) {
                    const segments = splitWord(word, availableWidth, font, size);
                    for (const segment of segments) {
                        const testLine = line ? `${line} ${segment}` : segment;
                        if (font.widthOfTextAtSize(testLine, size) > availableWidth) {
                            if (line.trim()) lines.push(line.trim());
                            line = segment;
                        } else {
                            line = testLine;
                        }
                    }
                } else {
                    const testLine = line ? `${line} ${word}` : word;
                    if (font.widthOfTextAtSize(testLine, size) > availableWidth) {
                        if (line.trim()) lines.push(line.trim());
                        line = word;
                    } else {
                        line = testLine;
                    }
                }
            }
            if (line.trim()) lines.push(line.trim());
            return lines;
        };
        const sharedDrawCenteredText = (
            page: any,
            text: string,
            cellX: number,
            cellTopY: number,
            cellWidth: number,
            cellHeight: number,
            font: any,
            fontSize: number,
            color: any,
            forceSingleLine = false,
            cellPadding: number = 4,
            lineHeight: number = 12
        ) => {
            const wrappedText = sharedWrapText(text, cellWidth, font, fontSize, cellPadding);

            if (!wrappedText || wrappedText.length === 0) return;

            // Calculate the usable area inside the cell (with padding on all sides)
            const innerWidth = cellWidth - cellPadding * 2;
            const innerHeight = cellHeight - cellPadding * 2;

            // Calculate total height of all text lines
            const textBlockHeight = wrappedText.length * lineHeight;

            // Calculate the starting Y position to center vertically
            // cellTopY is the top of the cell, so we go down from there
            const verticalCenterOffset = (innerHeight - textBlockHeight) / 2;
            const startY = cellTopY - cellPadding - verticalCenterOffset;

            // Draw each wrapped line centered horizontally inside the padded width
            for (let i = 0; i < wrappedText.length; i++) {
                const line = wrappedText[i];
                const textWidth = font.widthOfTextAtSize(line, fontSize);

                // Center horizontally within the inner width
                const horizontalOffset = (innerWidth - textWidth) / 2;
                const xPos = cellX + cellPadding + horizontalOffset;

                // Calculate Y position for this line (each line goes down by lineHeight)
                let yPos = startY - (i * lineHeight);
                if (textBlockHeight > 9 && textBlockHeight !== 12) {
                    yPos += 5
                }
                page.drawText(line, { x: xPos, y: yPos, size: fontSize, font, color });
            }
        };

        const mergedBlocks = (blocks: { top: number; bottom: number }[]): { top: number; bottom: number }[] => {
            if (blocks.length === 0) return [];
            const sorted = blocks.slice().sort((a, b) => b.top - a.top);
            const res: { top: number; bottom: number }[] = [];
            let cur = { ...sorted[0] };
            for (let i = 1; i < sorted.length; i++) {
                const b = sorted[i];
                if (b.top <= cur.bottom) {
                    cur.bottom = Math.min(cur.bottom, b.bottom);
                } else {
                    res.push(cur);
                    cur = { ...b };
                }
            }
            res.push(cur);
            return res;
        };

        const drawGroupedProductTable = (
            page: PDFPage,
            yPosition: number,
            tableData: Array<{ productName: string; gradeName: string; sourceType: string }>,
            headers: string[],
            boldFont: any,
            regularFont: any,
            addNewPage: () => { page: PDFPage; width: number; height: number; yPosition: number },
            marginBottom: number = 180,
            // make default padding smaller so cells are tighter
            cellPadding: number = 4
        ): { page: PDFPage; yPosition: number } => {
            const tableStartX = 50;
            let tableStartY = yPosition;
            const columnWidths = [140, 260, 100];
            const totalWidth = columnWidths.reduce((a, b) => a + b, 0);

            // Reduce line height to bring wrapped lines closer together
            const lineHeight = 9;
            const minRowHeight = 12;

            // headers sizing using new lineHeight + smaller padding
            const headerMaxLines = Math.max(
                ...headers.map((h, i) => sharedWrapText(h, columnWidths[i], boldFont, 11, cellPadding).length)
            );
            const headerHeight = headerMaxLines * lineHeight + cellPadding;
            const headerSecH = headerHeight;
            if ((tableStartY - headerHeight) <= marginBottom) {
                let res = addNewPage();
                page = res.page;
                tableStartY = res.yPosition;
            }
            // draw header background rectangles
            let curX = tableStartX;
            headers.forEach((_, i) => {
                page.drawRectangle({
                    x: curX,
                    y: tableStartY - headerSecH,
                    width: columnWidths[i],
                    height: headerSecH,
                    color: rgb(0.8, 0.9, 1),
                });
                curX += columnWidths[i];
            });

            // draw header texts centered
            curX = tableStartX;
            headers.forEach((h, i) => {
                // center vertically at the header box middle
                sharedDrawCenteredText(
                    page,
                    h,
                    curX,
                    tableStartY - headerSecH / 2,
                    columnWidths[i],
                    headerSecH,
                    boldFont,
                    11,
                    rgb(0, 0, 0),
                    false,
                    cellPadding
                );
                curX += columnWidths[i];
            });

            tableStartY -= headerSecH;

            // Header horizontal lines
            page.drawLine({
                start: { x: tableStartX, y: tableStartY + headerHeight },
                end: { x: tableStartX + totalWidth, y: tableStartY + headerHeight },
                thickness: 1,
                color: rgb(0, 0, 0),
            });
            page.drawLine({
                start: { x: tableStartX, y: tableStartY },
                end: { x: tableStartX + totalWidth, y: tableStartY },
                thickness: 1,
                color: rgb(0, 0, 0),
            });
            let headerBottomY = tableStartY;

            // categoryBlocks and vertical helper (unchanged logic)
            let categoryBlocks: { top: number; bottom: number }[] = [];
            const drawVerticalLineSkippingCategories = (x: number, topY: number, bottomY: number) => {
                if (topY <= bottomY) return;
                if (categoryBlocks.length === 0) {
                    page.drawLine({ start: { x, y: topY }, end: { x, y: bottomY }, thickness: 1, color: rgb(0, 0, 0) });
                    return;
                }
                const overlaps = categoryBlocks
                    .map((b) => ({
                        top: Math.min(topY, b.top),
                        bottom: Math.max(bottomY, b.bottom),
                    }))
                    .filter((o) => o.top > o.bottom);
                let merged = mergedBlocks(overlaps);
                merged.sort((a, b) => b.top - a.top);
                let curTop = topY;
                for (const block of merged) {
                    if (curTop > block.top) {
                        page.drawLine({ start: { x, y: curTop }, end: { x, y: block.top }, thickness: 1, color: rgb(0, 0, 0) });
                    }
                    curTop = Math.min(curTop, block.bottom);
                }
                if (curTop > bottomY) {
                    page.drawLine({ start: { x, y: curTop }, end: { x, y: bottomY }, thickness: 1, color: rgb(0, 0, 0) });
                }
            };

            // initial header verticals
            curX = tableStartX;
            columnWidths.forEach((w) => {
                drawVerticalLineSkippingCategories(curX, tableStartY + headerHeight, tableStartY);
                curX += w;
            });
            drawVerticalLineSkippingCategories(curX, tableStartY + headerHeight, tableStartY);

            // sort rows
            const sorted = [...tableData].sort((a, b) => (a.productName ?? '').localeCompare(b.productName ?? ''));

            let currentCategory = '';
            sorted.forEach((row) => {
                const category = row.productName ?? '';
                let [gradePart = '', specPart = ''] = (row.gradeName ?? '').split(/\s*\|+\s*/).map((s) => s.trim());
                if (category === '100% Water Soluble Mixture Fertilizers') {
                    [gradePart = '', specPart = ''] = (row.gradeName ?? '').split(' ').map((s) => s.trim());
                }
                if (!specPart) specPart = gradePart;

                // New category header
                if (category !== currentCategory) {
                    currentCategory = category;
                    const catLines = sharedWrapText(category, totalWidth, boldFont, 11, cellPadding);
                    const catRowH = Math.max(catLines.length * lineHeight + cellPadding, minRowHeight + 6);

                    if (tableStartY - catRowH <= marginBottom) {
                        // close verticals & new page (same logic as before)
                        let vX = tableStartX;
                        columnWidths.forEach((w) => {
                            drawVerticalLineSkippingCategories(vX, headerBottomY, tableStartY);
                            vX += w;
                        });
                        drawVerticalLineSkippingCategories(vX, headerBottomY, tableStartY);
                        page.drawLine({
                            start: { x: tableStartX, y: headerBottomY },
                            end: { x: tableStartX, y: tableStartY },
                            thickness: 1,
                            color: rgb(0, 0, 0),
                        });
                        page.drawLine({
                            start: { x: tableStartX + totalWidth, y: headerBottomY },
                            end: { x: tableStartX + totalWidth, y: tableStartY },
                            thickness: 1,
                            color: rgb(0, 0, 0),
                        });
                        // New page
                        const np = addNewPage();
                        page = np.page;
                        tableStartY = np.yPosition;
                        categoryBlocks = [];
                        // redraw header
                        curX = tableStartX;
                        headers.forEach((_, i) => {
                            page.drawRectangle({
                                x: curX,
                                y: tableStartY - headerSecH,
                                width: columnWidths[i],
                                height: headerSecH,
                                color: rgb(0.8, 0.9, 1),
                            });
                            curX += columnWidths[i];
                        });
                        curX = tableStartX;
                        headers.forEach((h, i) => {
                            sharedDrawCenteredText(
                                page,
                                h,
                                curX,
                                tableStartY - headerSecH / 2,
                                columnWidths[i],
                                headerSecH,
                                boldFont,
                                11,
                                rgb(0, 0, 0),
                                false,
                                cellPadding
                            );
                            curX += columnWidths[i];
                        });
                        tableStartY -= headerSecH;
                        page.drawLine({
                            start: { x: tableStartX, y: tableStartY + headerHeight },
                            end: { x: tableStartX + totalWidth, y: tableStartY + headerHeight },
                            thickness: 1,
                            color: rgb(0, 0, 0),
                        });
                        page.drawLine({
                            start: { x: tableStartX, y: tableStartY },
                            end: { x: tableStartX + totalWidth, y: tableStartY },
                            thickness: 1,
                            color: rgb(0, 0, 0),
                        });
                        curX = tableStartX;
                        columnWidths.forEach((w) => {
                            drawVerticalLineSkippingCategories(curX, tableStartY + headerHeight, tableStartY);
                            curX += w;
                        });
                        drawVerticalLineSkippingCategories(curX, tableStartY + headerHeight, tableStartY);
                        headerBottomY = tableStartY;
                    }

                    const catTopY = tableStartY;
                    const catBottomY = tableStartY - catRowH;

                    // draw category centered (use center Y precisely)
                    sharedDrawCenteredText(
                        page,
                        category,
                        tableStartX,
                        tableStartY - catRowH / 2,
                        totalWidth,
                        catRowH,
                        boldFont,
                        11,
                        rgb(0, 0, 0),
                        false,
                        cellPadding
                    );

                    page.drawLine({
                        start: { x: tableStartX, y: catBottomY },
                        end: { x: tableStartX + totalWidth, y: catBottomY },
                        thickness: 1,
                        color: rgb(0, 0, 0),
                    });

                    categoryBlocks.push({ top: catTopY, bottom: catBottomY });
                    tableStartY -= catRowH + 5;
                }

                // Data row
                const rowData = [gradePart, specPart, row.sourceType];
                // compute line counts with same cellPadding
                const lineCounts = rowData.map((c, i) => sharedWrapText(c, columnWidths[i], regularFont, 11, cellPadding).length);
                // compute dyn height using smaller lineHeight and sensible padding
                const dynH = Math.max(...lineCounts) * lineHeight + cellPadding;
                // ensure a smaller minimum row height
                const finalRowH = Math.max(dynH, minRowHeight);

                if (tableStartY - finalRowH <= marginBottom) {
                    // close verticals and create new page (same as before)
                    let vX = tableStartX;
                    columnWidths.forEach((w) => {
                        drawVerticalLineSkippingCategories(vX, headerBottomY, tableStartY);
                        vX += w;
                    });
                    drawVerticalLineSkippingCategories(vX, headerBottomY, tableStartY);
                    page.drawLine({
                        start: { x: tableStartX, y: headerBottomY },
                        end: { x: tableStartX, y: tableStartY },
                        thickness: 1,
                        color: rgb(0, 0, 0),
                    });
                    page.drawLine({
                        start: { x: tableStartX + totalWidth, y: headerBottomY },
                        end: { x: tableStartX + totalWidth, y: tableStartY },
                        thickness: 1,
                        color: rgb(0, 0, 0),
                    });
                    const np = addNewPage();
                    page = np.page;
                    tableStartY = np.yPosition;
                    categoryBlocks = [];
                    // Redraw header (same as above)
                    curX = tableStartX;
                    headers.forEach((_, i) => {
                        page.drawRectangle({
                            x: curX,
                            y: tableStartY - headerSecH,
                            width: columnWidths[i],
                            height: headerSecH,
                            color: rgb(0.8, 0.9, 1),
                        });
                        curX += columnWidths[i];
                    });
                    curX = tableStartX;
                    headers.forEach((h, i) => {
                        sharedDrawCenteredText(
                            page,
                            h,
                            curX,
                            tableStartY - headerSecH / 2,
                            columnWidths[i],
                            headerSecH,
                            boldFont,
                            11,
                            rgb(0, 0, 0),
                            false,
                            cellPadding
                        );
                        curX += columnWidths[i];
                    });
                    tableStartY -= headerSecH;
                    page.drawLine({
                        start: { x: tableStartX, y: tableStartY + headerHeight },
                        end: { x: tableStartX + totalWidth, y: tableStartY + headerHeight },
                        thickness: 1,
                        color: rgb(0, 0, 0),
                    });
                    page.drawLine({
                        start: { x: tableStartX, y: tableStartY },
                        end: { x: tableStartX + totalWidth, y: tableStartY },
                        thickness: 1,
                        color: rgb(0, 0, 0),
                    });
                    curX = tableStartX;
                    columnWidths.forEach((w) => {
                        drawVerticalLineSkippingCategories(curX, tableStartY + headerHeight, tableStartY);
                        curX += w;
                    });
                    drawVerticalLineSkippingCategories(curX, tableStartY + headerHeight, tableStartY);
                    headerBottomY = tableStartY;
                }
                // draw cells centered vertically: use middle Y = tableStartY - finalRowH/2
                curX = tableStartX;
                rowData.forEach((cell, i) => {
                    sharedDrawCenteredText(
                        page,
                        cell,
                        curX,
                        tableStartY - finalRowH / 2 + 5,
                        columnWidths[i],
                        finalRowH,
                        regularFont,
                        11,
                        rgb(0, 0, 0),
                        i === 0,
                        cellPadding,
                        lineHeight
                    );
                    curX += columnWidths[i];
                });
                // bottom horizontal line
                page.drawLine({
                    start: { x: tableStartX, y: tableStartY - finalRowH },
                    end: { x: tableStartX + totalWidth, y: tableStartY - finalRowH },
                    thickness: 1,
                    color: rgb(0, 0, 0),
                });

                const rowTopY = tableStartY;
                const rowBottomY = tableStartY - finalRowH;
                // draw verticals for the row (same logic)
                const gradeEmpty = (gradePart ?? '').toString().trim() === '';
                const specEmpty = (specPart ?? '').toString().trim() === '';
                if (gradeEmpty && specEmpty) {
                    drawVerticalLineSkippingCategories(tableStartX, rowTopY, rowBottomY);
                    drawVerticalLineSkippingCategories(tableStartX + totalWidth, rowTopY, rowBottomY);
                } else {
                    let vx = tableStartX;
                    columnWidths.forEach((w) => {
                        drawVerticalLineSkippingCategories(vx, rowTopY, rowBottomY);
                        vx += w;
                    });
                    drawVerticalLineSkippingCategories(vx, rowTopY, rowBottomY);
                }
                // move down
                tableStartY -= finalRowH;
                tableStartY -= 4;
            });

            // Final verticals and borders for remainder
            curX = tableStartX;
            columnWidths.forEach((w) => {
                drawVerticalLineSkippingCategories(curX, headerBottomY, tableStartY);
                curX += w;
            });
            drawVerticalLineSkippingCategories(curX, headerBottomY, tableStartY);
            page.drawLine({
                start: { x: tableStartX, y: headerBottomY },
                end: { x: tableStartX, y: tableStartY },
                thickness: 1,
                color: rgb(0, 0, 0),
            });
            page.drawLine({
                start: { x: tableStartX + totalWidth, y: headerBottomY },
                end: { x: tableStartX + totalWidth, y: tableStartY },
                thickness: 1,
                color: rgb(0, 0, 0),
            });
            return { page, yPosition: tableStartY };
        };
        // Optimized drawImportedProductDetailsTable
        const drawImportedProductDetailsTable = (page: PDFPage, yPosition: number): { page: PDFPage; yPosition: number } => {
            return drawGroupedProductTable(
                page,
                yPosition,
                importedProductsTableData,
                ['Product Name', 'Specification', 'Source Type'],
                boldFont,
                regularFont,
                addNewPage,
                marginBottom,
                8
            );
        };
        // Optimized drawProductDetailsTable
        const drawProductDetailsTable = (page: PDFPage, yPosition: number): { page: PDFPage; yPosition: number } => {
            return drawGroupedProductTable(
                page,
                yPosition,
                productTableData,
                ['Product Name', 'Specification', 'Source Type'],
                boldFont,
                regularFont,
                addNewPage,
                marginBottom,
                8
            );
        };
        const formatAddress = (address: any): string => {
            if (!address) return 'N/A';
            return [
                `${capitalizeFirstLetter(address.doorNo)}`,
                capitalizeFirstLetter(address.location),
                address.vtc ? `${getVillageName(address?.district, address.mmc, address.vtc)}(V)` : '',
                address.mmc ? `${getMandalName(address?.district, address.mmc)}(M)` : '',
                address?.district ? `${getDistrictName(address?.district)}(Dist)` : '',
                address.state || 'Andhra Pradesh',
                `Pin Code: ${address.pinCode}`,
            ]
                .filter(Boolean)
                .join(', ');
        };
        const drawTable = (page: PDFPage, yPosition: number, addressOfManufacturingUnit: any, storageAddress: any[]): number => {
            const tableStartX = 40;
            let tableStartY = yPosition;
            const columnWidths = [170, 170, 80, 90]; // Adjusted for 4 columns
            const horizontalPadding = 5; // Add horizontal padding
            const headers = [
                'Place of business',
                'Location of Godowns attached to sale depot',
                'Type of Fertilizers',
                'Source of Supply',
            ];
            const wrapText = (text: string, maxWidth: number, font: any, size: number): string[] => {
                const sanitizedText = sanitizeText(text);
                const words = sanitizedText.split(' ');
                let line = '';
                const lines: string[] = [];
                words?.forEach((word) => {
                    const testLine = line + word + ' ';
                    const testWidth = font.widthOfTextAtSize(testLine, size);
                    // Check if adding this word exceeds the max width (accounting for padding)
                    if (testWidth > maxWidth - horizontalPadding * 2) {
                        // If current line is not empty, save it
                        if (line.trim().length > 0) {
                            lines.push(line.trim());
                        }
                        // Start new line with current word
                        line = word + ' ';
                    } else {
                        line = testLine;
                    }
                });
                // Add the last line if it has content
                if (line.trim().length > 0) {
                    lines.push(line.trim());
                }
                return lines;
            };

            // Calculate header height for background rectangles (accounting for padding)
            const headerHeight =
                Math.max(
                    ...headers?.map(
                        (header, index) => wrapText(header, columnWidths[index] - horizontalPadding * 2, boldFont, 10).length
                    )
                ) * 12;
            // Calculate the full header section height (text height + padding)
            const headerSectionHeight = headerHeight + 10;
            // Draw table header backgrounds
            let currentX = tableStartX;
            headers?.forEach((_, index) => {
                page.drawRectangle({
                    x: currentX,
                    y: tableStartY - headerSectionHeight,
                    width: columnWidths[index],
                    height: headerSectionHeight,
                    color: rgb(0.8, 0.9, 1),
                });
                currentX += columnWidths[index];
            });
            // Draw table headers
            currentX = tableStartX;
            headers?.forEach((header, index) => {
                const wrappedHeader = wrapText(header, columnWidths[index] - horizontalPadding * 2, boldFont, 10);
                wrappedHeader?.forEach((line, lineIndex) => {
                    // Center align the header text
                    const textWidth = boldFont.widthOfTextAtSize(line, 11);
                    const centerX = currentX + (columnWidths[index] - textWidth) / 2;
                    page.drawText(line, {
                        x: centerX,
                        y: tableStartY - 15 - lineIndex * 12,
                        size: 11,
                        font: boldFont,
                        color: rgb(0, 0, 0),
                    });
                });
                currentX += columnWidths[index];
            });
            tableStartY -= headerHeight + 10;
            // Draw table grid lines
            page.drawLine({
                start: { x: tableStartX, y: tableStartY + headerHeight + 10 },
                end: { x: tableStartX + columnWidths.reduce((a, b) => a + b, 0), y: tableStartY + headerHeight + 10 },
                thickness: 1,
                color: rgb(0, 0, 0),
            });
            page.drawLine({
                start: { x: tableStartX, y: tableStartY },
                end: { x: tableStartX + columnWidths.reduce((a, b) => a + b, 0), y: tableStartY },
                thickness: 1,
                color: rgb(0, 0, 0),
            });
            currentX = tableStartX;
            columnWidths?.forEach((width) => {
                page.drawLine({
                    start: { x: currentX, y: tableStartY + headerHeight + 10 },
                    end: { x: currentX, y: tableStartY },
                    thickness: 1,
                    color: rgb(0, 0, 0),
                });
                currentX += width;
            });
            page.drawLine({
                start: { x: currentX, y: tableStartY + headerHeight + 10 },
                end: { x: currentX, y: tableStartY },
                thickness: 1,
                color: rgb(0, 0, 0),
            });
            // Prepare table data
            const storageAddressData = storageAddress.length == 1 ? storageAddress[0] : null;
            const data = [
                [
                    formatAddress(addressOfManufacturingUnit),
                    storageAddressData ? formatAddress(storageAddressData) : 'List Enclosed',
                    'List Enclosed',
                    'List Enclosed',
                ],
            ];
            // Draw table rows
            data?.forEach((row) => {
                currentX = tableStartX;
                const rowLines = row?.map((cell, index) =>
                    wrapText(cell, columnWidths[index] - horizontalPadding * 2, regularFont, 10)
                );
                const rowHeight = Math.max(...rowLines?.map((lines) => lines.length)) * 12;
                row?.forEach((cell, index) => {
                    const wrappedCell = wrapText(cell, columnWidths[index] - horizontalPadding * 2, regularFont, 10);
                    wrappedCell?.forEach((line, lineIndex) => {
                        const textWidth = boldFont.widthOfTextAtSize(line, 11);
                        const centerX = currentX + (columnWidths[index] - textWidth) / 2;
                        page.drawText(line, {
                            x: centerX,
                            y: tableStartY - 15 - lineIndex * 12,
                            size: 11,
                            font: regularFont,
                            color: rgb(0, 0, 0),
                        });
                    });
                    currentX += columnWidths[index];
                });
                page.drawLine({
                    start: { x: tableStartX, y: tableStartY },
                    end: { x: tableStartX + columnWidths.reduce((a, b) => a + b, 0), y: tableStartY },
                    thickness: 1,
                    color: rgb(0, 0, 0),
                });
                tableStartY -= rowHeight + 10;
            });
            // Draw final grid lines
            page.drawLine({
                start: { x: tableStartX, y: tableStartY },
                end: { x: tableStartX + columnWidths.reduce((a, b) => a + b, 0), y: tableStartY },
                thickness: 1,
                color: rgb(0, 0, 0),
            });
            currentX = tableStartX;
            columnWidths?.forEach((width) => {
                page.drawLine({
                    start: { x: currentX, y: yPosition },
                    end: { x: currentX, y: tableStartY },
                    thickness: 1,
                    color: rgb(0, 0, 0),
                });
                currentX += width;
            });
            page.drawLine({
                start: { x: currentX, y: yPosition },
                end: { x: currentX, y: tableStartY },
                thickness: 1,
                color: rgb(0, 0, 0),
            });
            return tableStartY - 20;
        };
        const capitalizeFirstLetter = (str: string | null | undefined): string => {
            if (!str) return "N/A";

            return str
                .split(/[_\s]+/)               // split by _, space or -
                .filter(Boolean)
                .map(word =>
                    word
                        .split('.')             // split by .
                        .map(part =>
                            part
                                ? part.charAt(0).toUpperCase() + part.slice(1).toLowerCase()
                                : ''
                        )
                        .join('.')              // join the dot segments back
                )
                .join(" ");
        };


        const generateStorageAddressTableData = (storageAddress: Address[] | undefined): string[][] => {
            const headers = ['H.No', 'Street Name', 'Village', 'Mandal', 'Sub-Division', 'District'];
            const rows =
                storageAddress?.map((add) => {
                    const village = add?.district && add.mmc && add.vtc ? getVillageName(add?.district, add.mmc, add.vtc) : null;
                    const mandal = add?.district && add.mmc ? getMandalName(add?.district, add.mmc) : null;
                    const subdivision =
                        add?.district && add.subDivision ? getSubDivisionName(add?.district, add.subDivision) : null;
                    const district = getDistrictName(add?.district);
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
        const wrapText = (text: string, maxWidth: number, font: PDFFont, fontSize: number): string[] => {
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
        const drawStorageTable = (
            pageValues: { page: PDFPage; width: number; height: number; yPosition: number },
            startY: number,
            tableData: any[][],
            regularFont: any,
            boldFont: any,
            columnWidths: number[]
        ): { page: PDFPage; width: number; height: number; yPosition: number } => {
            let page = pageValues.page;
            const startX = 40;
            let { width, height, yPosition } = pageValues;
            let currentY = startY;
            const [headers, ...rows] = tableData;
            const calculateRowHeight = (row: any[]) =>
                Math.max(
                    ...row.map(
                        (cell, colIndex) => wrapText(cell?.toString(), columnWidths[colIndex] - 10, regularFont, 10).length
                    )
                ) *
                lineHeight +
                10;
            const headerHeight = calculateRowHeight(headers);
            const rowHeights = rows.map((row) => calculateRowHeight(row));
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
                    let textY = y - 17;
                    wrappedLines.forEach((line) => {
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
            if (currentY - headerHeight <= marginBottom) {
                const newPage = addNewPage();
                page = newPage.page;
                pageValues = newPage;
                currentY = drawHeaders(newPage.yPosition, page);
            } else {
                currentY = drawHeaders(currentY, page);
            }
            let rowIndex = 0;
            while (rowIndex < rows.length) {
                if (currentY - rowHeights[rowIndex] <= marginBottom) {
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
                    wrappedLines.forEach((line) => {
                        const textWidth = regularFont.widthOfTextAtSize(line, 10);
                        const centeredX = xOffset + (columnWidths[colIndex] - textWidth) / 2;
                        page.drawText(line, {
                            x: centeredX + 5,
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
        let licenseNumbers = formODetails?.flatMap((acc) => acc.formOIssuerLicenseNumber);
        licenseNumbers = licenseNumbers
            ? [...licenseNumbers, ...formFDetails?.flatMap((acc) => acc.licensenumber)]
            : formFDetails?.flatMap((acc) => acc.licensenumber);
        let allLicenses = await findAllLicensesByLicenseNumbers(licenseNumbers, token as string);
        let sourceOfSupplyDataList: SourceOfSupplyData[] = [];
        if (allLicenses) {
            // Helper to extract firm name safely
            const getFirmName = (licenseData: any): string => {
                return (
                    licenseData?.businessDetails?.nameOfConcern ??
                    licenseData?.firmDetails?.firmName ??
                    licenseData?.firmName ??
                    'N/A'
                );
            };

            // Helper to extract district name safely
            const getDistrict = (licenseData: any): string => {
                const districtCode =
                    licenseData?.addressOfManufacturingUnit?.district ??
                    licenseData?.premisesAddress?.district ??
                    licenseData?.saleAddress?.district ??
                    null;

                return districtCode ? getDistrictName(districtCode) ?? 'N/A' : 'N/A';
            };

            // Now your loop is clean and readable
            for (const r of allLicenses) {
                const licenseData = r?.licenseData;
                console.log('license data in source of supply', JSON.stringify(r, null, 2));
                sourceOfSupplyDataList.push({
                    firmName: getFirmName(licenseData),
                    district: getDistrict(licenseData),
                    licenseNumber: r.licenseNumber || 'N/A',
                    validity: r.validity || 'N/A',
                });
            }
        }
        const drawSourceOfSupplyTable = (page: PDFPage, yPosition: number): { page: PDFPage, yPosition: number } => {
            const sourceOfSupplyData: SourceOfSupplyData[] = [];

            sourceOfSupplyData.push(...sourceOfSupplyDataList);
            const sourceTableData: any[] = [];
            sourceOfSupplyData?.forEach((item) => {
                const recordData = `M/s. ${capitalizeFirstLetter(item.firmName)}, ${capitalizeFirstLetter(item?.district)} (Dist.), License Number: ${item?.licenseNumber}, Valid up to: ${formatDate(item?.validity)}`;
                sourceTableData.push([recordData]);
            });

            if (formA2Details) {
                for (const item of formA2Details) {
                    const recordData = `M/s. ${capitalizeFirstLetter(item.firmName)}, ${capitalizeFirstLetter(
                        item?.selectState,
                    )}, License Number: ${item?.formA2License}, Valid up to: ${formatDate(item?.dateOfValidity)}`
                    sourceTableData.push([recordData])
                }
            }

            const TABLE_X = 50
            const TABLE_WIDTH = 500
            let currentY = yPosition
            let tableStartY = yPosition // Track where current table section started

            const PADDING_LEFT = 8
            const PADDING_RIGHT = 8
            const PADDING_TOP = 5 // Space from top of row to text
            const PADDING_BOTTOM = 5 // Space from text to bottom of row
            const HEADER_HEIGHT = 32
            const LINE_HEIGHT = 12 // Consistent line height for text
            const BOTTOM_MARGIN_TRIGGER = 190 // More conservative margin

            const headerText = "Source of Supply"

            // ── Page space check helper ─────────────────────────────────────────────
            const needsNewPage = (requiredSpace: number): boolean => {
                if (currentY - requiredSpace < BOTTOM_MARGIN_TRIGGER) {
                    const newPageResult = addNewPage()
                    page = newPageResult.page
                    currentY = newPageResult.yPosition - 20 // Safe top margin on new page
                    tableStartY = currentY // Reset table start for vertical lines
                    return true
                }
                return false
            }

            // ── Draw header function (can be called multiple times) ─────────────────
            const drawTableHeader = () => {
                // Background + border
                page.drawRectangle({
                    x: TABLE_X,
                    y: currentY - HEADER_HEIGHT,
                    width: TABLE_WIDTH,
                    height: HEADER_HEIGHT,
                    color: rgb(0.88, 0.94, 1),
                    borderColor: rgb(0, 0, 0),
                    borderWidth: 1,
                })

                // Centered bold text
                const textWidth = boldFont.widthOfTextAtSize(headerText, 12)
                page.drawText(headerText, {
                    x: TABLE_X + (TABLE_WIDTH - textWidth) / 2,
                    y: currentY - HEADER_HEIGHT / 2 - 4, // Better vertical centering
                    size: 12,
                    font: boldFont,
                    color: rgb(0, 0, 0),
                })

                // Draw left vertical line for header
                page.drawLine({
                    start: { x: TABLE_X, y: currentY },
                    end: { x: TABLE_X, y: currentY - HEADER_HEIGHT },
                    thickness: 1,
                    color: rgb(0, 0, 0),
                })

                // Draw right vertical line for header
                page.drawLine({
                    start: { x: TABLE_X + TABLE_WIDTH, y: currentY },
                    end: { x: TABLE_X + TABLE_WIDTH, y: currentY - HEADER_HEIGHT },
                    thickness: 1,
                    color: rgb(0, 0, 0),
                })
            }

            needsNewPage(HEADER_HEIGHT + 50) // Ensure space for header + at least one row
            drawTableHeader()
            currentY -= HEADER_HEIGHT

            // ── Content rows with improved alignment ─────────────────────────────────
            sourceTableData.forEach((row) => {
                const [fullText] = row

                const wrapped = wrapText(fullText, TABLE_WIDTH - PADDING_LEFT - PADDING_RIGHT, regularFont, 12)

                const textBlockHeight = wrapped.length * LINE_HEIGHT
                const rowHeight = textBlockHeight + PADDING_TOP + PADDING_BOTTOM

                // Check if we need a new page for this row
                if (needsNewPage(rowHeight + 10)) {
                    // Draw closing line for previous table section
                    page.drawLine({
                        start: { x: TABLE_X, y: currentY },
                        end: { x: TABLE_X + TABLE_WIDTH, y: currentY },
                        thickness: 1,
                        color: rgb(0, 0, 0),
                    })

                    // Draw new header on new page
                    drawTableHeader()
                    currentY -= HEADER_HEIGHT
                    tableStartY = currentY + HEADER_HEIGHT // Update table start position
                }

                const rowTopY = currentY
                const rowBottomY = currentY - rowHeight

                page.drawRectangle({
                    x: TABLE_X,
                    y: rowBottomY,
                    width: TABLE_WIDTH,
                    height: rowHeight,
                    color: rgb(1, 1, 1), // White background
                    borderWidth: 1,
                })

                let textY = rowTopY - PADDING_TOP - 11 // Start from top with padding, 11 is font size baseline
                wrapped.forEach((line) => {
                    page.drawText(line.trim(), {
                        x: TABLE_X + PADDING_LEFT,
                        y: textY,
                        size: 11,
                        font: regularFont,
                        color: rgb(0, 0, 0),
                    })
                    textY -= LINE_HEIGHT
                })

                page.drawLine({
                    start: { x: TABLE_X, y: rowBottomY },
                    end: { x: TABLE_X + TABLE_WIDTH, y: rowBottomY },
                    thickness: 1,
                    color: rgb(0, 0, 0), // Lighter color for row separators
                })

                page.drawLine({
                    start: { x: TABLE_X, y: rowTopY },
                    end: { x: TABLE_X, y: rowBottomY },
                    thickness: 1,
                    color: rgb(0, 0, 0),
                })

                page.drawLine({
                    start: { x: TABLE_X + TABLE_WIDTH, y: rowTopY },
                    end: { x: TABLE_X + TABLE_WIDTH, y: rowBottomY },
                    thickness: 1,
                    color: rgb(0, 0, 0),
                })

                currentY = rowBottomY
            })

            page.drawLine({
                start: { x: TABLE_X, y: currentY },
                end: { x: TABLE_X + TABLE_WIDTH, y: currentY },
                thickness: 1,
                color: rgb(0, 0, 0),
            })

            return { page, yPosition: currentY - 20 }
        };
        type TextChunk = {
            text: string;
            font: PDFFont;
        };
        const drawMixedText = (
            section: { page: any; width: number; height: number; yPosition: number },
            chunks: TextChunk[],
            x: number,
            fontSize: number,
            maxWidth: number = section.width - 100,
            justify: boolean = true
        ) => {
            if (section.yPosition <= marginBottom) {
                const newPage = addNewPage();
                section.page = newPage.page;
                section.width = newPage.width;
                section.height = newPage.height;
                section.yPosition = newPage.yPosition;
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
        };

        //const validUptoDate = license ? new Date(license.validity as Date) : new Date();
        // const validUptoDate = license && license.validity ? new Date(license.validity as Date) : new Date(new Date(dateOfIssueDate).setFullYear(dateOfIssueDate.getFullYear() + 5));

        // Page 1

        const page1 = addNewPage(true);
        drawTextWithOverflow(page1, "FORM 'A2'", page1.width / 2 - boldFont.widthOfTextAtSize("FORM 'A2'", 14) / 2, 14, boldFont);
        drawTextWithOverflow(
            page1,
            'ACKNOWLEDGEMENT',
            page1.width / 2 - boldFont.widthOfTextAtSize('ACKNOWLEDGEMENT', 14) / 2,
            14,
            boldFont
        );
        drawTextWithOverflow(
            page1,
            '[See clause 8(3)]',
            page1.width / 2 - boldFont.widthOfTextAtSize('[See clause 8(3)]', 14) / 2,
            14,
            boldFont
        );
        page1.yPosition -= 20;
        const date = new Date(licenseData.challanDetails.challanDate ?? '');
        const formattedDate = `${('0' + date.getDate()).slice(-2)}.${('0' + (date.getMonth() + 1)).slice(-2)}.${date.getFullYear()}`;
        const paragraphChunks: TextChunk[] = [
            {
                text: '1. Received from',
                font: regularFont,
            },
            {
                text: `\u00A0M/S. ${nameOfBusiness ? nameOfBusiness.toLocaleUpperCase() : ''}, ${village?.toLocaleUpperCase()} (V), ${mandal?.toLocaleUpperCase()} (M), ${division?.toLocaleUpperCase()} (DIV), ${district ? district?.toLocaleUpperCase() : 'N/A'} (DISTRICT)\u00A0`,
                font: boldFont,
            },
            {
                text: `a complete memorandum of intimation along with Form “O” , fee of Rs. ${licenseData.challanDetails.amount}/- by challan bearing No(s). ${licenseData.challanDetails.challanNo}, Dt(s):${formattedDate}.`,
                font: regularFont,
            },
        ];
        drawMixedText(page1, paragraphChunks, 50, 12);
        page1.yPosition -= 20;
        drawTextWithOverflow(
            page1,
            `2. This acknowledgement shall be deemed to be the letter of authorization entitling the applicant to carry on the business as applied for a period of 5 years from the date of issue of this Memo of acknowledgement unless suspended or revoked by the competent authority.`,
            50,
            12,
            regularFont,
            page1.width - 100,
            'justify'
        );
        page1.yPosition -= 50;
        page1.yPosition += 60;
        page1.yPosition -= 140; // Adjust for footer block above QR position
        const offsetY = page1.yPosition - 90;
        drawFooter(
            page1.page,
            page1.width,
            page1.height,
            staffName,
            getDesignationFullForm(staffDesignation),
            formattedDateOfIssue,
            'Guntur',
            offsetY
        );
        page1.page.drawImage(qrCodeImage, {
            x: page1.width - 155,
            y: 52,
            width: 100,
            height: 100,
        });
        // Page 2
        const page2 = addNewPage();
        // page2.yPosition = drawProductDetailsTableHeader(page2.page, page2.yPosition);
        page2.yPosition -= 20;
        drawTextWithOverflow(
            page2,
            'LETTER OF AUTHORIZATION TO CARRY ON THE BUSINESS OF SELLING OF',
            page2.width / 2 -
            boldFont.widthOfTextAtSize('LETTER OF AUTHORIZATION TO CARRY ON THE BUSINESS OF SELLING OF', 12) / 2,
            12,
            boldFont
        );
        drawTextWithOverflow(
            page2,
            'FERTILISERS AS A WHOLESALE DEALER IN THE STATE OF ANDHRA PRADESH',
            page2.width / 2 -
            boldFont.widthOfTextAtSize('FERTILISERS AS A WHOLESALE DEALER IN THE STATE OF ANDHRA PRADESH', 12) / 2,
            12,
            boldFont
        );
        page2.yPosition -= 30;
        const businessChunks: TextChunk[] = [
            {
                text: `\u00A0M/S. ${nameOfBusiness ? nameOfBusiness.toLocaleUpperCase() : ''}, ${village?.toLocaleUpperCase()} (V), ${mandal?.toLocaleUpperCase()} (M), ${division?.toLocaleUpperCase()} (DIV), ${district ? district?.toLocaleUpperCase() : 'N/A'} (DISTRICT)\u00A0`,
                font: boldFont,
            },
            {
                text: `\u00A0 is here by granted letter of authorization to carry on the business of selling fertilizers/bio fertilizers/Organic fertilizers at the place specified below in the state of Andhra Pradesh subject to the terms and conditions specified below and to the provision of the Fertilizer (Control) Order,1985.`,
                font: regularFont,
            },
        ];
        drawMixedText(page2, businessChunks, 50, 12);
        // Example of using justify alignment for professional document formatting
        page2.yPosition -= 20;
        drawTextWithOverflow(
            page2,
            'DESCRIPTION OF THE PLACE AND TYPE OF BUSINESS',
            page2.width / 2 - boldFont.widthOfTextAtSize('DESCRIPTION OF THE PLACE AND TYPE OF BUSINESS', 12) / 2,
            12,
            boldFont
        );
        page2.yPosition = drawTable(
            page2.page,
            page2.yPosition,
            licenseData?.addressOfManufacturingUnit,
            licenseData?.storageAddress
        );
        if (licenseData.storageAddress.length > 1) {
            page2.yPosition -= 20;
            drawTextWithOverflow(page2, `List of Godowns`, 50, 12, boldFont);
            const storageAddressTableData = generateStorageAddressTableData(licenseData.storageAddress);
            let res = drawStorageTable(
                page2,
                page2.yPosition,
                storageAddressTableData,
                regularFont,
                boldFont,
                [95, 100, 80, 80, 80, 80]
            );
            page2.yPosition = res.yPosition;
            page2.page = res.page;
        }
        const page3 = addNewPage();
        drawTextWithOverflow(page3, 'Details of Person Responsible:', 50, 14, boldFont);
        let res = drawPersonResponsibleTable(page3.page, page3.yPosition, personResponsible);
        page3.yPosition = res.yPosition;
        page3.page = res.page;
        page3.yPosition -= 20;
        drawTextWithOverflow(page3, 'Details of Chemist:', 50, 14, boldFont);
        res = drawPersonResponsibleTable(page3.page, page3.yPosition, chemistDetails);
        page3.yPosition = res.yPosition;
        page3.page = res.page;
        page3.yPosition -= 20;
        if ((formFDetails && formFDetails.length > 0) || (formA2Details && formA2Details.length > 0) || (formODetails && formODetails.length > 0)) {
            drawTextWithOverflow(page3, `Type of Fertilizers : `, 50, 14, boldFont);
            let res = drawSourceOfSupplyTable(page3.page, page3.yPosition);
            page3.page = res.page
            page3.yPosition = res.yPosition
        }
        if (
            (formFDetails && formFDetails.length > 0) ||
            (formA2Details && formA2Details.length > 0) ||
            (formODetails && formODetails.length > 0) ||
            (importProducts && importProducts.length > 0) ||
            (productDetails && productDetails.length > 0)
        ) {
            // Page 3: List of Products
            const marginBottom = 180;
            const minimumSpaceNeeded = 50;
            let page4: { page: PDFPage; width: number; height: number; yPosition: number };

            if (page3.yPosition - minimumSpaceNeeded > marginBottom) {
                page4 = { ...page3 };
                page4.yPosition -= 20;
            } else {
                page4 = addNewPage();
                page4.yPosition -= 20;
            }
            if (productTableData.length > 0) {
                drawCenteredTextWithOverflow(
                    page4,
                    `LIST OF PRODUCTS MANUFACTURING BY M/S. ${nameOfBusiness ? nameOfBusiness.toLocaleUpperCase() : ''}, ${village?.toLocaleUpperCase()} (V), ${mandal?.toLocaleUpperCase()} (M), ${division?.toLocaleUpperCase()} (DIV), ${district ? district?.toLocaleUpperCase() : 'N/A'} (DISTRICT).`,
                    50,
                    12,
                    boldFont
                );
                let res = drawProductDetailsTable(page4.page, page4.yPosition);
                page4.page = res.page;
                page4.yPosition = res.yPosition;
                page4.yPosition -= 20;
            }
            page4.yPosition -= 10;
            if (formFDetails && formFDetails.length > 0) {
                // console.log("formFDetailsformFDetailsformFDetailsformFDetailsformFDetails", formFDetails)
                for (const formFDetail of formFDetails) {
                    const license = allLicenses.find((license) => license.licenseNumber === formFDetail.licensenumber);
                    console.log('license', license);
                    if (license) {
                        let firmName = await getFirmName(license.licenseData);
                        let distName = getDistrictName(license?.licenseData?.addressOfManufacturingUnit?.district) ||
                            getDistrictName(license?.licenseData?.premisesAddress?.district) ||
                            'N/A'

                        let validity = license?.validity ?? 'N/A';
                        const categoryAndGrades = await extractProductDetailsFromLicense(license.licenseData);
                        if (categoryAndGrades) {
                            const categoryToGradeNames = await createCategoryToGradeNamesMap(categoryAndGrades, idToName);
                            const formFDetailsTableData = await createProductTableDataFromCategoryMap(categoryToGradeNames);
                            drawCenteredTextWithOverflow(
                                page4,
                                `LIST OF PRODUCTS BY M/S.${firmName ? firmName?.toLocaleUpperCase() : ''}, ${distName?.toLocaleUpperCase()}, License Number: ${formFDetail.licensenumber?.toLocaleUpperCase()}, Valid up to: ${await formatDate(validity)}`,
                                50,
                                12,
                                boldFont
                            );
                            let res = drawGroupedProductTable(
                                page4.page,
                                page4.yPosition,
                                formFDetailsTableData,
                                ['Product Name', 'Specification', 'Source Type'],
                                boldFont,
                                regularFont,
                                addNewPage,
                                marginBottom,
                                8
                            );
                            page4.page = res.page;
                            page4.yPosition = res.yPosition;
                            page4.yPosition -= 25;
                        }

                    }
                }
            }
            if (importProducts && Array.isArray(importProducts) && importProducts.length > 0) {
                drawTextWithOverflow(
                    page4,
                    `The Following Imported Products are included in the A.L :`,
                    page4.width / 2 - boldFont.widthOfTextAtSize(`The Following Imported Products are included in the A.L :`, 12) / 2,
                    12,
                    boldFont
                );
                // console.log("Drawing importProducts:", importProducts)
                let res = drawImportedProductDetailsTable(page4.page, page4.yPosition);
                page4.page = res.page;
                page4.yPosition = res.yPosition;
                page4.yPosition -= 25;
            }
            // console.log('formODetails outside if', formODetails);
            if (formODetails && formODetails.length > 0) {
                console.log('formODetailsformFDetailsformFDetailsformFDetailsformFDetails', formODetails);
                for (const formODetail of formODetails) {
                    const license = allLicenses.find((license) => license.licenseNumber === formODetail.formOIssuerLicenseNumber);
                    if (license) {
                        let firmName = await getFirmName(license.licenseData);
                        let distName = getDistrictName(license?.licenseData?.addressOfManufacturingUnit?.district) ||
                            getDistrictName(license?.licenseData?.premisesAddress?.district) ||
                            'N/A'
                        let validity = license?.validity ?? 'N/A';
                        const categoryAndGrades = await extractProductDetailsFromLicense(license.licenseData);
                        if (categoryAndGrades) {
                            const categoryToGradeNames = await createCategoryToGradeNamesMap(categoryAndGrades, idToName);
                            const formODetailsTableData = await createProductTableDataFromCategoryMap(categoryToGradeNames);
                            drawCenteredTextWithOverflow(
                                page4,
                                `LIST OF PRODUCTS BY M/S.${firmName?.toLocaleUpperCase()}, ${distName?.toLocaleUpperCase()}, License Number: ${formODetail.formOIssuerLicenseNumber?.toLocaleUpperCase()}, Valid up to: ${await formatDate(validity)}`,
                                50,
                                12,
                                boldFont
                            );
                            let res = drawGroupedProductTable(
                                page4.page,
                                page4.yPosition,
                                formODetailsTableData,
                                ['Product Name', 'Specification', 'Source Type'],
                                boldFont,
                                regularFont,
                                addNewPage,
                                marginBottom,
                                8
                            );
                            page4.page = res.page;
                            page4.yPosition = res.yPosition;
                            page4.yPosition -= 25;
                        }
                    }
                }
            }
            if (formA2Details && formA2Details.length > 0) {
                // console.log("formFDetailsformFDetailsformFDetailsformFDetailsformFDetails", formFDetails)
                for (const formA2Detail of formA2Details) {
                    // const license = allLicenses.find(license => license.licenseNumber === formA2Detail.formA2License)
                    const license = (await findAllOtherStateA2LicensesByLicenseNumber(formA2Detail.formA2License))?.[0];
                    if (license) {
                        let firmName = license.firmName as string;
                        let district = formA2Detail.selectState;
                        let validity = formA2Detail.dateOfValidity;
                        const categoryAndGrades = await extractProductDetailsFromLicense(license);
                        if (categoryAndGrades) {
                            const categoryToGradeNames = await createCategoryToGradeNamesMap(categoryAndGrades, idToName);
                            const formODetailsTableData = await createProductTableDataFromCategoryMap(categoryToGradeNames);
                            drawCenteredTextWithOverflow(
                                page4,
                                `LIST OF PRODUCTS BY M/S.${firmName?.toLocaleUpperCase()}, ${district ? district?.toLocaleUpperCase() : 'N/A'}, License Number: ${formA2Detail?.formA2License?.toLocaleUpperCase()}, Valid up to: ${await formatDate(validity)}`,
                                50,
                                12,
                                boldFont
                            );
                            let res = drawGroupedProductTable(
                                page4.page,
                                page4.yPosition,
                                formODetailsTableData,
                                ['Product Name', 'Specification', 'Source Type'],
                                boldFont,
                                regularFont,
                                addNewPage,
                                marginBottom,
                                8
                            );
                            page4.page = res.page;
                            page4.yPosition = res.yPosition;
                            page4.yPosition -= 25;
                        }
                    }
                }
            }
        }
        // const pdfBytes = await pdfDoc.save()
        // const document = await savePdf(pdfBytes, "Manufacturing-A2-license", id, "", appLicenseId)
        // licenseData.licenseDoc = document
        // license.licenseData = JSON.parse(JSON.stringify(licenseData))
        // await updateLicensebyLicenseId(license)
        // return document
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
    } catch (error) {
        console.error('Error generating A2 license PDF:', error);
        throw error;
    }
}
// Union type for all possible license data types
export type LicenseData = FertilizersManufacturingFLicenseFormData | FertilizersManufacturingA2LicenseFormData | FertilizersFormOAndA2;

type ProductDetailsWithSource = ProductDetails & {
    source?: 'Self Manufacturer' | 'Imported' | string;
};

export async function extractProductDetailsFromLicense(licenseData: LicenseData): Promise<ProductDetailsWithSource[]> {
    if (!licenseData) return [];
    const productDetailsList: ProductDetailsWithSource[] = [];
    // Check if it's FertilizersManufacturingFLicenseFormData
    if ('productWithInAPStore' in licenseData) {
        const fLicenseData = licenseData as FertilizersManufacturingFLicenseFormData;
        // Extract from productWithInAPStore
        if (fLicenseData.productWithInAPStore) {
            fLicenseData.productWithInAPStore.forEach((p) => {
                productDetailsList.push({
                    category: p.category,
                    gradeAndComposition: p.gradeAndComposition,
                    source: 'Self Manufacturer',
                } as ProductDetailsWithSource);
            });
        }
    }
    // Check if it's FertilizersManufacturingA2LicenseFormData
    if ('productDetails' in licenseData && Array.isArray((licenseData as any).productDetails)) {
        const a2LicenseData = licenseData as FertilizersManufacturingA2LicenseFormData;
        // Extract from main productDetails (A2ProductDetails -> ProductDetails conversion)
        if (a2LicenseData.productDetails) {
            a2LicenseData.productDetails.forEach((a2Product) => {
                productDetailsList.push({
                    category: a2Product.nameOfProduct,
                    gradeAndComposition: a2Product.chooseGrades,
                    source: 'Self Manufacturer',
                } as ProductDetailsWithSource);
            });
        }
        // Extract from importedProducts
        if (a2LicenseData.importedProducts) {
            a2LicenseData.importedProducts.forEach((importedProduct) => {
                productDetailsList.push({
                    category: importedProduct.importCategory.chooseFertilizerCategory,
                    gradeAndComposition: importedProduct.importCategory.gradeTypes,
                    source: 'Imported',
                } as ProductDetailsWithSource);
            });
        }
    } else if (
        ('importedProducts' in licenseData || 'ownProducts' in licenseData) &&
        (Array.isArray((licenseData as any).importedProducts) || Array.isArray((licenseData as any).ownProducts))
    ) {
        const formOAndA2LicenseData = licenseData as FertilizersFormOAndA2;
        if (formOAndA2LicenseData.importedProducts) {
            formOAndA2LicenseData.importedProducts.forEach((importedProduct) => {
                productDetailsList.push({
                    category: importedProduct.chooseFertilizerCategory,
                    gradeAndComposition: importedProduct.gradeAndComposition,
                    source: 'Self Manufacturer',
                } as ProductDetailsWithSource);
            });
        }
        if (formOAndA2LicenseData.ownProducts) {
            formOAndA2LicenseData.ownProducts.forEach((ownProduct) => {
                productDetailsList.push({
                    category: ownProduct.nameOfProduct,
                    gradeAndComposition: ownProduct.chooseGrades,
                    source: 'Self Manufacturer',
                } as ProductDetailsWithSource);
            });
        }
    }
    return productDetailsList;
}
// Helper function to safely get firm name from different license types
export async function getFirmName(licenseData: any): Promise<string> {
    // Try different possible locations for firm name
    return licenseData?.firmName || licenseData?.firmDetails?.firmName || licenseData?.businessDetails?.nameOfConcern || 'N/A';
}
export async function createCategoryToGradeNamesMap(
    productDetails: ProductDetailsWithSource[],
    idToName: Record<string, string>
): Promise<Record<string, Array<{ gradeName: string; source: string }>>> {

    const categoryToGradeEntries: Record<string, Array<{ gradeName: string; source: string }>> = {};

    for (const product of productDetails ?? []) {
        const { category, gradeAndComposition, source } = product;
        const src = source ?? 'Self Manufacturer';

        // Convert grade IDs to readable names
        const gradeNames = (gradeAndComposition ?? [])
            .map((g) => (idToName[g] ? idToName[g] : (g as string)))
            .filter(Boolean);

        // Ensure category exists
        if (!categoryToGradeEntries[category]) {
            categoryToGradeEntries[category] = [];
        }

        // Convert existing list into a Set of unique keys "grade||source"
        const existingSet = new Set(
            categoryToGradeEntries[category].map(
                (entry) => `${entry.gradeName}||${entry.source}`
            )
        );

        // Add all new grade entries
        for (const gName of gradeNames) {
            const key = `${gName}||${src}`;
            if (!existingSet.has(key)) {
                existingSet.add(key);
            }
        }

        // If no grades found → add a single "N/A"
        if (gradeNames.length === 0) {
            const key = `N/A||${src}`;
            if (!existingSet.has(key)) {
                existingSet.add(key);
            }
        }

        // Rebuild the category entry list from set
        categoryToGradeEntries[category] = Array.from(existingSet).map((key) => {
            const [gradeName, source] = key.split('||');
            return { gradeName, source };
        });
    }

    return categoryToGradeEntries;
}

/**
 * createProductTableDataFromCategoryMap
 * - input: category -> [{ gradeName, source }]
 * - output: rows that include the proper sourceType per row
 */
export async function createProductTableDataFromCategoryMap(
    categoryToGradeEntries: Record<string, Array<{ gradeName: string; source: string }>>
): Promise<Array<{ productName: string; gradeName: string; sourceType: string }>> {
    const productTableData: Array<{ productName: string; gradeName: string; sourceType: string }> = [];

    for (const [category, entries] of Object.entries(categoryToGradeEntries ?? {})) {
        for (const ent of entries ?? []) {
            productTableData.push({
                productName: category,
                gradeName: ent.gradeName,
                sourceType: ent.source ?? 'Self Manufacturer',
            });
        }
    }
    return productTableData;
}
