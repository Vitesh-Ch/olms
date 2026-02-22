'use server';
import { PDFDocument, PDFFont, PDFPage, rgb, StandardFonts } from 'pdf-lib';
import fs from 'fs/promises';
import { findSeedsDistrictLicenseById } from '@/actions/seeds/license/district/districtSeedsLicense';
import {
    formatingAddress,
    getDistrictName,
    getSeedsDistrictSealPaths,
    newFormatDate,
    wrapTextHeader,
} from '@/components/utils/helpers';
import { preAuthorizeStaff } from '@/actions/staff/authorizeStaff';
import { generateQRCodeWithImage } from '@/components/utils/qr-code-generator';
import { getHashXML } from '@/actions/utils/eSign/eSign';
import { SeedsDistrictFormData } from '@/sharedinterfaces/seeds/district/seedsDistrictFormData';
import { findLegacyDataById } from '@/actions/applicant/myLicense';
import { setSessionVariablesForSystem } from '@/actions/utils/rls/setSessionVariables';
import { ResponsiblePersonType } from '@/sharedutilities/enum/responsiblePersonType';
import { findApplicationByID } from '@/actions/application/application';
import { SeedsDistrictLicense } from '@/sharedinterfaces/seeds/license/seedsDistrictLicense.interface';
import { Type } from '@/sharedutilities/enum/type';

export const generateDistrictFormB = async (
    id?: string,
    token?: string,
    appLicenseId?: string,
    isPreview: boolean = false,
    applicationId?: string
) => {
    if (!token) throw new Error('Required valid token to generate form-B');
    const staff = await preAuthorizeStaff(token);
    let license: SeedsDistrictLicense = {} as SeedsDistrictLicense;
    if (isPreview) {
        const application = await findApplicationByID(applicationId ?? '', token);
        license.licenseData = JSON.parse(JSON.stringify(application.formData));
        license.licenseData.legacyId = (JSON.parse(JSON.stringify(application.formData)) as SeedsDistrictFormData).legacyId;
        if (application.applicationForm.type === Type.AMMENDMENT) {
            const existingLicense = await findSeedsDistrictLicenseById(id ?? '', token);
            license.licenseNumber = existingLicense.licenseNumber;
            license.createdTimeStamp = existingLicense.createdTimeStamp;
            if(license.licenseData.saleAddress.status === 'REJECTED') {
                license.licenseData.saleAddress = existingLicense.licenseData.saleAddress;
            }
        }
    } else {
        license = await findSeedsDistrictLicenseById(id ?? '', token);
    }
    const legacyId = (license.licenseData as unknown as SeedsDistrictFormData)?.legacyId;
    let legacy;

    let oldLicenseNumber;
    if (legacyId) {
        await setSessionVariablesForSystem();
        legacy = await findLegacyDataById(legacyId);
        if (legacy) {
            oldLicenseNumber = legacy.licenseNumber;
        }
    }
    const pdfDoc = await PDFDocument.create();
    let page = pdfDoc.addPage([595, 842]); // A4 size
    let { width, height } = page.getSize();

    // Embed fonts
    const regularFont = await pdfDoc.embedFont(StandardFonts.TimesRoman);
    const boldFont = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);
    const italicFont = await pdfDoc.embedFont(StandardFonts.TimesRomanItalic);
    const italicsBoldFont = await pdfDoc.embedFont(StandardFonts.TimesRomanBoldItalic);

    // Load and embed the image
    const imageBytes = await fs.readFile('./public/assets/ap-logo-new.png');
    const image = await pdfDoc.embedPng(imageBytes);
    const sealImageBytes = await fs.readFile(getSeedsDistrictSealPaths(license.licenseData.saleAddress.district ?? ''));
    const sealImage = await pdfDoc.embedPng(sealImageBytes);
    const borderImageBytes = await fs.readFile('./public/assets/seeds-border.png');
    const borderImage = await pdfDoc.embedPng(borderImageBytes);
    const watermarkImageBytes = await fs.readFile('./public/assets/Doc-Watermark.png');
    const watermarkImage = await pdfDoc.embedPng(watermarkImageBytes);
    const bgImageBytes = await fs.readFile('./public/assets/Fertilizer-background.png');
    const bgImage = await pdfDoc.embedPng(bgImageBytes);
    const tickMark = await fs.readFile('./public/assets/Check-2.png');
    const tickMarkBytes = await pdfDoc.embedPng(tickMark);
    // Convert QR code data URL to buffer and embed
    const { qrCodeUrl } = await generateQRCodeWithImage(id ?? '');
    const qrCodeBuffer = Buffer.from(qrCodeUrl.replace(/^data:image\/png;base64,/, ''), 'base64');
    const qrCodeImage = await pdfDoc.embedPng(qrCodeBuffer);

    let yPosition = height - 50;
    const lineHeight = 20;
    const marginBottom = 50;

    const firmNameH = license.licenseData.firmDetails.firmName ?? '';
    const saleAddressFormatted = formatingAddress(license.licenseData.saleAddress);
    const issueDateStr = legacy
        ? await newFormatDate(legacy.dateOfLicenseIssue as Date)
        : await newFormatDate(license.createdTimeStamp as Date);
    const validityDateStr = await newFormatDate(license?.validity ?? '');
    const licenseNo = license.licenseNumber ?? 'N/A';

    const drawFinalPageHeader = (page: PDFPage) => {
        const { width, height } = page.getSize();

        const rightColumnWidth = 280; // Total usable width for the block
        const rightColumnStartX = width + 20 - rightColumnWidth; // ~475 on A4
        const maxContentWidth = 140; // Width available for firm name/address text after label

        let headerY = height - 50;

        page.drawText(`License No: ${licenseNo}`, {
            x: rightColumnStartX - 260, // Slight adjustment to keep original feel but safe
            y: headerY,
            size: 10,
            font: regularFont,
            color: rgb(0, 0, 0),
        });

        headerY -= 14;
        page.drawText(`Date of Issue: ${issueDateStr}`, {
            x: rightColumnStartX - 260,
            y: headerY,
            size: 10,
            font: regularFont,
            color: rgb(0, 0, 0),
        });

        headerY -= 14;
        page.drawText(`Date of Validity: ${validityDateStr}`, {
            x: rightColumnStartX - 260,
            y: headerY,
            size: 10,
            font: regularFont,
            color: rgb(0, 0, 0),
        });

        headerY = height - 50; // Slight upward adjustment if needed to prevent crowding
        const blockStartX = rightColumnStartX - 5 + 20; // Align with license lines above

        // Firm Name
        const firmLabel = 'Firm Name: ';
        const firmLabelWidth = regularFont.widthOfTextAtSize(firmLabel, 10);

        page.drawText(firmLabel, {
            x: blockStartX,
            y: headerY,
            size: 10,
            font: regularFont,
            color: rgb(0, 0, 0),
        });

        const firmNameLines = wrapTextHeader(firmNameH, regularFont, 10, maxContentWidth);

        firmNameLines.forEach((line, index) => {
            page.drawText(line.trim(), {
                x: index === 0 ? blockStartX + firmLabelWidth : blockStartX,
                y: headerY - index * 12,
                size: 10,
                font: regularFont,
                color: rgb(0, 0, 0),
            });
        });

        // Adjust Y for next section
        headerY -= firmNameLines.length * 12;

        // Address
        const addrLabel = 'Address: ';
        const addrLabelWidth = regularFont.widthOfTextAtSize(addrLabel, 10);

        page.drawText(addrLabel, {
            x: blockStartX,
            y: headerY,
            size: 10,
            font: regularFont,
            color: rgb(0, 0, 0),
        });

        const addressLines = wrapTextHeader(saleAddressFormatted, regularFont, 10, maxContentWidth);

        addressLines.forEach((line, index) => {
            const xPos = index === 0 ? blockStartX + addrLabelWidth + 5 : blockStartX; // Consistent indentation

            page.drawText(line.trim(), {
                x: xPos,
                y: headerY - index * 12,
                size: 10,
                font: regularFont,
                color: rgb(0, 0, 0),
            });
        });
    };

    const addNewPage = (): void => {
        page = pdfDoc.addPage([595, 842]);
        ({ width, height } = page.getSize());
        yPosition = height - 150;
        drawBGImage(page, width, height);
        drawBorderImage();
        drawWatermarkImage();
    };

    // Function to draw text and check for page overflow
    const drawText = (text: string, x: number, size = 12, font = regularFont, maxWidth: number = width - 144, indent = 0) => {
        text = text.replace(/\t/g, ' ').trim();
        if (yPosition <= marginBottom) addNewPage();

        if (maxWidth) {
            const words = text.split(' ');
            let lineWords: string[] = [];
            let lineWidths: number[] = [];
            let isFirstLine = true;

            for (let i = 0; i < words.length; i++) {
                const word = words[i];
                const wordWidth = font.widthOfTextAtSize(word, size);
                const testLine = lineWords.length > 0 ? lineWords.join(' ') + ' ' + word : word;
                const currentX = isFirstLine ? x + indent : x;
                const currentMaxWidth = isFirstLine ? maxWidth - indent : maxWidth;
                const testWidth = font.widthOfTextAtSize(testLine, size);

                if (testWidth > currentMaxWidth && lineWords.length > 0) {
                    // Calculate total word width and number of spaces
                    const totalWordWidth = lineWidths.reduce((sum, w) => sum + w, 0);
                    const spaceCount = lineWords.length - 1;
                    let spaceWidth = font.widthOfTextAtSize(' ', size); // Default space width

                    // Justify the line (except for the last line of the text)
                    if (i < words.length && spaceCount > 0) {
                        // Calculate extra space to distribute
                        const remainingWidth = currentMaxWidth - totalWordWidth;
                        spaceWidth = remainingWidth / spaceCount; // Distribute evenly across spaces
                    }

                    // Draw the line with justified spacing
                    let currentXPosition = currentX;
                    for (let j = 0; j < lineWords.length; j++) {
                        page.drawText(lineWords[j], { x: currentXPosition, y: yPosition, size, font });
                        currentXPosition += lineWidths[j];
                        if (j < lineWords.length - 1) {
                            currentXPosition += spaceWidth; // Add justified space
                        }
                    }

                    yPosition -= lineHeight;
                    lineWords = [word];
                    lineWidths = [wordWidth];
                    isFirstLine = false;
                } else {
                    lineWords.push(word);
                    lineWidths.push(wordWidth);
                }
            }

            // Draw the last line (left-aligned or indented)
            if (lineWords.length > 0) {
                const currentX = isFirstLine ? x + indent : x;
                const lastLine = lineWords.join(' ');
                page.drawText(lastLine, { x: currentX, y: yPosition, size, font });
                yPosition -= lineHeight;
            }
        } else {
            page.drawText(text, { x: x + indent, y: yPosition, size, font });
            yPosition -= lineHeight;
        }
    };

    // Function to draw an image at the top
    const drawImage = () => {
        if (yPosition <= marginBottom + 50) addNewPage();
        page.drawImage(image, {
            x: (width - 100) / 2,
            y: height - 140,
            width: 100,
            height: 105,
        });
        yPosition -= 20; // Increased space after image
    };

    const drawSealImage = () => {
        if (yPosition <= marginBottom) {
            addNewPage();
        }
        drawText(`Seal:`, 72);
        yPosition -= 20;
        page.drawImage(sealImage, {
            x: 100,
            y: yPosition,
            width: 75,
            height: 75,
        });
        yPosition -= 20;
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
    const drawBGImage = (page: PDFPage, width: number, height: number) => {
        page.drawImage(bgImage, {
            x: 30,
            y: 30,
            width: width - 60,
            height: height - 60,
            opacity: 0.1,
        });
    };

    const drawQRCodePage = () => {
        if (yPosition <= marginBottom + 50) {
            addNewPage();
            yPosition -= 50;
        }
        yPosition -= 20;
        page.drawImage(qrCodeImage, {
            x: 72,
            y: yPosition,
            width: 100,
            height: 100,
        });
        yPosition -= 20;
    };

    const startX = 50;
    const formatString = (value: string | undefined): string => {
        if (!value) return '';
        if (typeof value !== 'string') {
            return String(value);
        }
        return value.replace(/_/g, ' ');
    };

    const wrapText = (text: string, maxWidth: number, font: any, fontSize: number): string[] => {
        if (!text || typeof text !== 'string') return [''];
        text = text.replace(/\t/g, ' ');
        const lines: string[] = [];
        const paragraphs = text.split('\n');

        paragraphs.forEach((paragraph) => {
            const words = paragraph.split(' ');
            let currentLine = '';

            words.forEach((word) => {
                if (!word) return;
                let testLine = currentLine ? `${currentLine} ${word}` : word;
                let testWidth = font.widthOfTextAtSize(testLine, fontSize);

                if (testWidth <= maxWidth) {
                    currentLine = testLine;
                    return;
                }

                if (!currentLine) {
                    let chunk = '';
                    for (const char of word) {
                        const testChunk = chunk + char;
                        const chunkWidth = font.widthOfTextAtSize(testChunk, fontSize);
                        if (chunkWidth > maxWidth) {
                            if (chunk) {
                                lines.push(chunk);
                                chunk = char;
                            } else {
                                lines.push(char);
                                chunk = '';
                            }
                        } else {
                            chunk = testChunk;
                        }
                    }
                    currentLine = chunk;
                    return;
                }
                lines.push(currentLine);
                currentLine = word;
                testWidth = font.widthOfTextAtSize(currentLine, fontSize);
                if (testWidth > maxWidth) {
                    let chunk = '';
                    for (const char of currentLine) {
                        const testChunk = chunk + char;
                        const chunkWidth = font.widthOfTextAtSize(testChunk, fontSize);
                        if (chunkWidth > maxWidth) {
                            if (chunk) lines.push(chunk);
                            chunk = char;
                        } else {
                            chunk = testChunk;
                        }
                    }
                    currentLine = chunk;
                }
            });

            if (currentLine) lines.push(currentLine);
        });

        return lines.length > 0 ? lines : [''];
    };

    const drawTable = (startY: number, tableData: any[][], regularFont: any, boldFont: any, columnWidths: number[]) => {
        let currentY = startY;
        const [headers, ...rows] = tableData;

        const cellPadding = 5;
        const effectiveWidth = (width: number) => width - 2 * cellPadding;

        const calculateRowHeight = (row: any[], font: any) =>
            Math.max(
                ...row.map(
                    (cell, colIndex) => wrapText(cell?.toString(), effectiveWidth(columnWidths[colIndex]), font, 12).length
                )
            ) *
            lineHeight +
            2 * cellPadding;

        const headerHeight = calculateRowHeight(headers, boldFont);
        const rowHeights = rows.map((row) => calculateRowHeight(row, regularFont));
        const tableWidth = columnWidths.reduce((sum, w) => sum + w, 0);
        const firstRowHeight = rows.length > 0 ? rowHeights[0] : 0;
        const requiredSpace = headerHeight + firstRowHeight + 20;
        if (currentY - requiredSpace < marginBottom + 40) {
            addNewPage();
            currentY = yPosition;
        }
        const drawHeaders = (y: number) => {
            page.drawRectangle({
                x: startX,
                y: y - headerHeight,
                width: tableWidth,
                height: headerHeight,
                color: rgb(55 / 255, 176 / 255, 109 / 255),
                opacity: 1,
            });
            page.drawLine({
                start: { x: startX, y },
                end: { x: startX + tableWidth, y },
                thickness: 0.5,
                color: rgb(0, 0, 0),
            });
            let xOffset = startX;
            headers.forEach((header, colIndex) => {
                const wrappedLines = wrapText(header?.toString(), effectiveWidth(columnWidths[colIndex]), boldFont, 12);
                let textY = y - cellPadding - 12;
                wrappedLines.forEach((line) => {
                    const textWidth = boldFont.widthOfTextAtSize(line, 12);
                    const xLeft = xOffset + cellPadding;
                    const xCentered = xLeft + (effectiveWidth(columnWidths[colIndex]) - textWidth) / 2;
                    page.drawText(line, {
                        x: xCentered,
                        y: textY,
                        size: 12,
                        font: boldFont,
                        color: rgb(0, 0, 0),
                    });
                    textY -= lineHeight;
                });

                page.drawLine({
                    start: { x: xOffset, y },
                    end: { x: xOffset, y: y - headerHeight },
                    thickness: 0.5,
                    color: rgb(0, 0, 0),
                });

                xOffset += columnWidths[colIndex];
            });

            page.drawLine({
                start: { x: xOffset, y },
                end: { x: xOffset, y: y - headerHeight },
                thickness: 0.5,
                color: rgb(0, 0, 0),
            });

            return y - headerHeight;
        };

        if (currentY - headerHeight < marginBottom + 50) {
            addNewPage();
            currentY = drawHeaders(yPosition);
        } else {
            currentY = drawHeaders(currentY);
        }

        let rowIndex = 0;
        while (rowIndex < rows.length) {
            if (currentY - rowHeights[rowIndex] < marginBottom + 50) {
                page.drawLine({
                    start: { x: startX, y: currentY },
                    end: { x: startX + tableWidth, y: currentY },
                    thickness: 0.5,
                    color: rgb(0, 0, 0),
                });

                addNewPage();
                currentY = drawHeaders(yPosition);
            }

            page.drawLine({
                start: { x: startX, y: currentY },
                end: { x: startX + tableWidth, y: currentY },
                thickness: 0.5,
                color: rgb(0, 0, 0),
            });

            let xOffset = startX;
            rows[rowIndex].forEach((cell, colIndex) => {
                const wrappedLines = wrapText(cell?.toString(), effectiveWidth(columnWidths[colIndex]), regularFont, 12);
                let textY = currentY - cellPadding - 12;

                wrappedLines.forEach((line) => {
                    const textWidth = regularFont.widthOfTextAtSize(line, 12);
                    const xLeft = xOffset + cellPadding;
                    const xCentered = xLeft + (effectiveWidth(columnWidths[colIndex]) - textWidth) / 2;
                    page.drawText(line, {
                        x: xCentered,
                        y: textY,
                        size: 12,
                        font: regularFont,
                        color: rgb(0, 0, 0),
                    });
                    textY -= lineHeight;
                });

                page.drawLine({
                    start: { x: xOffset, y: currentY },
                    end: { x: xOffset, y: currentY - rowHeights[rowIndex] },
                    thickness: 0.5,
                    color: rgb(0, 0, 0),
                });

                xOffset += columnWidths[colIndex];
            });

            page.drawLine({
                start: { x: xOffset, y: currentY },
                end: { x: xOffset, y: currentY - rowHeights[rowIndex] },
                thickness: 0.5,
                color: rgb(0, 0, 0),
            });

            currentY -= rowHeights[rowIndex];
            rowIndex++;
        }

        page.drawLine({
            start: { x: startX, y: currentY },
            end: { x: startX + tableWidth, y: currentY },
            thickness: 0.5,
            color: rgb(0, 0, 0),
        });

        yPosition = currentY - 20;
    };
    type TextChunk = {
        text: string;
        font: PDFFont;
    };

    const drawMixedText = (
        chunks: TextChunk[],
        x: number,
        fontSize: number,
        maxWidth: number = width - 144,
        justify: boolean = true
    ) => {
        if (yPosition <= marginBottom) addNewPage();

        let line = '';
        let currentX = x;
        let currentFont = chunks[0]?.font || regularFont;
        let wordsInLine: { word: string; font: PDFFont }[] = [];

        for (const chunk of chunks) {
            // Replace regular spaces with non-breaking spaces for consistent rendering
            const text = chunk.text ?? '';
            const words = text.split(' ').map((word) => word || '\u00A0');
            for (const word of words) {
                const testLine = line + (line ? '\u00A0' : '') + word;
                const testWidth = currentFont.widthOfTextAtSize(testLine, fontSize);

                if (currentX + testWidth > x + maxWidth) {
                    // Draw the current line with justification
                    if (wordsInLine.length > 1 && justify) {
                        // Calculate natural width of the line
                        const naturalWidth = wordsInLine.reduce(
                            (width, w) => width + w.font.widthOfTextAtSize(w.word + '\u00A0', fontSize),
                            0
                        );
                        const extraSpace = maxWidth - naturalWidth;
                        const spacePerGap = extraSpace / (wordsInLine.length - 1);

                        // Draw each word with adjusted spacing
                        let wordX = x;
                        for (let i = 0; i < wordsInLine.length; i++) {
                            const { word, font } = wordsInLine[i];
                            page.drawText(word, { x: wordX, y: yPosition, size: fontSize, font });
                            wordX +=
                                font.widthOfTextAtSize(word, fontSize) + spacePerGap + font.widthOfTextAtSize('\u00A0', fontSize);
                        }
                    } else {
                        // Non-justified line (e.g., single word)
                        let wordX = x;
                        for (let i = 0; i < wordsInLine.length; i++) {
                            const { word, font } = wordsInLine[i];
                            page.drawText(word, { x: wordX, y: yPosition, size: fontSize, font });
                            wordX += font.widthOfTextAtSize(word, fontSize) + font.widthOfTextAtSize('\u00A0', fontSize);
                        }
                    }

                    yPosition -= lineHeight;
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
            for (let i = 0; i < wordsInLine.length; i++) {
                const { word, font } = wordsInLine[i];
                page.drawText(word, { x: wordX, y: yPosition, size: fontSize, font });
                wordX += font.widthOfTextAtSize(word, fontSize) + font.widthOfTextAtSize('\u00A0', fontSize);
            }
            yPosition -= lineHeight;
        }
    };
    drawBGImage(page, width, height);
    drawBorderImage();
    drawWatermarkImage();
    drawImage();
    yPosition -= 80;
    drawText("FORM 'B'", width / 2 - boldFont.widthOfTextAtSize("FORM 'B'", 14) / 2, 14, boldFont);
    drawText('(See clause 5)', width / 2 - italicFont.widthOfTextAtSize('(See clause 5)', 10) / 2, 10, italicFont);
    // yPosition -= 10;
    drawText(
        ' LICENCE TO CARRY ON THE BUSINESS OF A DEALER IN SEEDS',
        width / 2 - italicsBoldFont.widthOfTextAtSize(' LICENCE TO CARRY ON THE BUSINESS OF A DEALER IN SEEDS', 12) / 2,
        12,
        italicsBoldFont
    );
    yPosition -= 16;
    drawText(`New License No: `, 72);
    yPosition += 20;
    drawText(` ${license.licenseNumber ? license.licenseNumber : 'N/A'}`, 160, 12, boldFont, width - 144);
    const currentDate = legacy ? legacy.dateOfLicenseIssue : (license.createdTimeStamp ?? new Date());
    const createdDate = await newFormatDate(currentDate ?? new Date());
    yPosition += 20;
    drawText(`Date: ${createdDate}`, 400, 12, boldFont);
    if (oldLicenseNumber) {
        drawText(`Old License No: `, 72);
        yPosition += 20;
        drawText(` ${oldLicenseNumber}`, 160, 12, boldFont, width - 144);
    }
    yPosition -= 20;
    const fontSize = 12;
    const firmName = license.licenseData.firmDetails.firmName ?? '';

    const paragraphChunks: TextChunk[] = [
        {
            text: 'Subject to the provisions of the Seeds (Control) Order, 1983 and to the terms and conditions of this Licence Shri /M/s',
            font: regularFont,
        },
        {
            text: `\u00A0${firmName}\u00A0`, // Non-breaking spaces before and after firmName
            font: boldFont,
        },
        {
            text: 'is hereby granted licence to sell, export/ import (e-market) and store for the said purposes of seeds.',
            font: regularFont,
        },
    ];

    drawMixedText(paragraphChunks, 70, fontSize);

    yPosition -= 16;

    drawText('2. The licensee shall carry on the aforesaid business at:', 100);
    const defaultCellHeight = 25; // Default height
    const startY = yPosition;

    // Format the sale address
    const saleAddr = license.licenseData.saleAddress;
    const formattedSaleAddress = (saleAddr.status !== 'REJECTED' && (isPreview || !saleAddr.status || saleAddr.status === 'APPROVED')) ? formatingAddress(saleAddr) : 'N/A';

    // Format the storage addresses
    const formattedStorageAddresses = license.licenseData.storageAddresses
        .filter((addr) => addr.status !== 'REJECTED' && (isPreview || !addr.status || addr.status === 'APPROVED'))
        .map((addr) => formatingAddress(addr))
        .join('\n');

    // Define custom column widths
    const columnWidths = [250, 250];
    const tableData = [
        ['Place for Sale', 'Place for Storage'],
        [formattedSaleAddress, formattedStorageAddresses],
    ];

    const numCols = tableData[0].length;

    // Function to wrap text and return lines
    const wrapTextOld = (text: string, maxWidth: number, font: PDFFont, fontSize: number) => {
        if (!text) return [];
        text = text.replace(/\t/g, ' ');

        // Handle newline characters properly
        if (text.includes('\n')) {
            const paragraphs = text.split('\n');
            let allLines: any[] = [];
            for (const paragraph of paragraphs) {
                const lines = wrapTextParagraphOld(paragraph, maxWidth, font, fontSize);
                allLines = [...allLines, ...lines, '']; // Add empty line between paragraphs
            }
            if (allLines.length > 0 && allLines[allLines.length - 1] === '') {
                allLines.pop(); // Remove last empty line
            }
            return allLines;
        } else {
            return wrapTextParagraphOld(text, maxWidth, font, fontSize);
        }
    };

    // Function to wrap a single paragraph
    const wrapTextParagraphOld = (
        text: string,
        maxWidth: number,
        font: { widthOfTextAtSize: (arg0: any, arg1: any) => number },
        fontSize: any
    ) => {
        if (!text) return [];
        text = text.replace(/\t/g, ' ');
        const words = text.split(' ');
        const lines = [];
        let currentLine = '';

        words.forEach((word: string) => {
            const testLine = currentLine ? `${currentLine} ${word}` : word;
            const testWidth = font.widthOfTextAtSize(testLine, fontSize);

            if (testWidth <= maxWidth) {
                currentLine = testLine;
            } else {
                if (currentLine) {
                    lines.push(currentLine);
                }

                // Handle very long words
                if (font.widthOfTextAtSize(word, fontSize) > maxWidth) {
                    let remainingWord = word;
                    while (remainingWord.length > 0) {
                        let i = remainingWord.length;
                        let subWord = remainingWord;

                        while (font.widthOfTextAtSize(subWord, fontSize) > maxWidth && i > 0) {
                            i--;
                            subWord = remainingWord.substring(0, i);
                        }

                        if (i === 0) {
                            // Special case: even a single character is too wide
                            // Just add the first character and move on
                            subWord = remainingWord[0];
                            remainingWord = remainingWord.substring(1);
                        } else {
                            remainingWord = remainingWord.substring(i);
                        }

                        lines.push(subWord);
                    }
                } else {
                    currentLine = word;
                }
            }
        });

        if (currentLine) {
            lines.push(currentLine);
        }

        return lines;
    };

    // Calculate row heights dynamically
    const rowHeights = tableData.map((row, rowIndex) => {
        const font = rowIndex === 0 ? boldFont : regularFont;
        let maxLines = 1;

        row.forEach((cell, colIndex) => {
            const cellText = String(cell || '');
            const lines = wrapTextOld(cellText, columnWidths[colIndex] - 20, font, 12); // Subtract padding
            maxLines = Math.max(maxLines, lines.length);
        });

        return Math.max(defaultCellHeight, maxLines * (12 + 4) + 20); // Font size + line spacing + padding
    });

    const tableHeight = rowHeights.reduce((sum, height) => sum + height, 0);
    const tableWidth = columnWidths.reduce((sum, width) => sum + width, 0);

    // Function to draw table grid with dynamic row heights
    const drawTableGrid = () => {
        let currentY = startY;

        // ----> Draw background for the first row <----
        const firstRowHeight = rowHeights[0]; // assuming rowHeights includes the header row
        page.drawRectangle({
            x: startX,
            y: currentY - firstRowHeight,
            width: columnWidths.reduce((a, b) => a + b, 0),
            height: firstRowHeight,
            color: rgb(55 / 255, 176 / 255, 109 / 255),
            opacity: 1,
        });

        // ----> Draw horizontal lines (same as before) <----
        for (let i = 0; i <= tableData.length; i++) {
            page.drawLine({
                start: { x: startX, y: currentY },
                end: { x: startX + tableWidth, y: currentY },
                thickness: 0.5,
                color: rgb(0, 0, 0),
            });

            if (i < tableData.length) {
                currentY -= rowHeights[i];
            }
        }

        // ----> Draw vertical lines (same as before) <----
        let currentX = startX;
        for (let i = 0; i <= numCols; i++) {
            page.drawLine({
                start: { x: currentX, y: startY },
                end: { x: currentX, y: startY - tableHeight },
                thickness: 0.5,
                color: rgb(0, 0, 0),
            });

            if (i < numCols) {
                currentX += columnWidths[i];
            }
        }
    };

    // Signature Block with Tickmark
    const drawSignatureBlock = (
        page: PDFPage,
        containerX: number,
        containerY: number,
        staffName: string,
        staffDesignation: string,
        date: string,
        districtName: string
    ): number => {
        const lineHeight = 18;
        const maxWidth = width - containerX - 72;
        let curY = containerY;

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
        drawLine('Licensing Authority', true);
        drawLine(`${districtName} District`, true);
        drawLine('Digitally Signed By');
        drawLine(`${staffName}`, false, 0);
        drawLine(`${staffDesignation}`, false, 0);
        drawLine(date);

        drawLine('Approved');

        return curY;
    };

    // Function to draw table contents with wrapped text
    const drawTableContents = () => {
        let currentY = startY;

        tableData.forEach((row, rowIndex) => {
            const font = rowIndex === 0 ? boldFont : regularFont;
            let currentX = startX;
            const rowHeight = rowHeights[rowIndex];

            row.forEach((cell, colIndex) => {
                const cellText = String(cell || '');
                const lines = wrapTextOld(cellText, columnWidths[colIndex] - 20, font, 12); // Subtract padding
                const lineHeight = 12 + 4; // Font size + line spacing

                lines.forEach((line, lineIndex) => {
                    const padding = 10; // Horizontal padding
                    const xOffset = (columnWidths[colIndex] - font.widthOfTextAtSize(line, 12)) / 2;
                    const x = rowIndex === 0 ? currentX + padding + xOffset : currentX + padding;
                    const yOffset = rowIndex === 0 ? (rowHeight - lines.length * lineHeight) / 2 : 15;
                    const y = currentY - yOffset - lineIndex * lineHeight;

                    page.drawText(line, {
                        x: x,
                        y: y - 10,
                        size: 12,
                        font,
                        color: rgb(0, 0, 0),
                    });
                });

                currentX += columnWidths[colIndex];
            });

            currentY -= rowHeight;
        });
    };

    // Draw the complete table
    drawTableGrid();
    drawTableContents(); // Update yPosition for next content
    yPosition = startY - tableHeight - 30;
    const currDate = legacy ? legacy.dateOfLicenseIssue : (license.updatedTimeStamp ?? new Date());
    const date = await newFormatDate(currDate ?? new Date());
    const approvedDate = await newFormatDate(new Date());
    // Signature
    const tickMarkWidth = 45;
    const tickMarkHeight = 45;
    const marginTop = 30; // Added margin top after table
    if (yPosition <= 180) addNewPage();
    page.drawImage(tickMarkBytes, {
        x: 400 - tickMarkWidth / 2, // Center above signature block
        y: yPosition - marginTop,
        width: tickMarkWidth,
        height: tickMarkHeight,
        opacity: 0.9,
    });
    yPosition -= 10 + tickMarkHeight; // Adjust yPosition after tick mark
    const staffName = staff?.name;
    const staffDesignation = staff?.username?.split('_')[0] || '';
    const saleDistrict = getDistrictName(license.licenseData.saleAddress.district) ?? '';
    yPosition = drawSignatureBlock(page, 350, yPosition, staffName, staffDesignation, approvedDate, saleDistrict);
    yPosition += 100;
    drawQRCodePage();
    drawText(`Date: ${approvedDate}`, 72);
    yPosition -= 20;
    drawSealImage();
    yPosition -= 20;
    if (yPosition <= 65 || yPosition <= 130) addNewPage();
    drawText(
        'TERMS & CONDITIONS OF LICENCE',
        width / 2 - boldFont.widthOfTextAtSize('TERMS & CONDITIONS OF LICENCE', 14) / 2,
        14,
        boldFont
    );
    yPosition -= 16;
    drawText(
        'i. The license shall be displayed at a prominent and conspicuous place in part of the business premises open to the public.',
        72,
        12,
        regularFont,
        width - 144
    );
    const ii = `ii. The holder of the license shall comply with the provisions of the Seeds (Control) Order, 1983 and the notifcations issued there under and for the time being in force. `;
    yPosition -= 16;
    drawText(ii, 72, 12, regularFont, width - 144);
    yPosition -= 16;
    const licenseDate = license ? license?.validity : '';
    const licenseFormatDate = await newFormatDate(licenseDate ?? '');
    const iiiChunks: TextChunk[] = [
        {
            text: 'iii. This licence comes into force with immediate effect and shall be valid upto ',
            font: regularFont,
        },
        {
            text: licenseFormatDate ?? '',
            font: boldFont,
        },
        {
            text: ' if previously cancelled or suspended.',
            font: regularFont,
        },
    ];
    drawMixedText(iiiChunks, 72, 12, width - 144);
    yPosition -= 16;
    const iv = ` iv.The holder of the licence shall, from time to time, report to the licensing authority any change in the premises where he carries on his business of sale, export, import or storage for his said purposes of seeds. `;
    drawText(iv, 72, 12, regularFont, width - 144);
    yPosition -= 16;
    const v = `v.The licensee shall give every facility to the licensing authority or any other Officer acting under his Authority for the purpose of inspecting his stock in any shop, depot or godown or other place/places used by him for the purpose of storage, sale or export of seeds. `;
    drawText(v, 72, 12, regularFont, width - 144);
    yPosition -= 25;

    addNewPage();
    drawText('Annexure', width / 2 - boldFont.widthOfTextAtSize('Annexure', 14) / 2, 14, boldFont);
    yPosition += 20;
    page.drawLine({
        start: { x: width / 2 - boldFont.widthOfTextAtSize('Annexure', 14) / 2, y: yPosition - 2 },
        end: { x: width / 2 + boldFont.widthOfTextAtSize('Annexure', 14) / 2, y: yPosition - 2 },
        thickness: 1,
        color: rgb(0, 0, 0),
    });
    yPosition -= 25;
    // drawText(`Date of Issue: ${createdDate}`, 400, 12, boldFont);
    // drawText(`Date of Validity: ${licenseFormatDate}`, 400, 12, boldFont);
    yPosition += 20;
    // drawMixedText(
    //     [
    //         { text: 'License No: ', font: regularFont },
    //         { text: license.licenseNumber ?? 'N/A', font: boldFont },
    //     ],
    //     72,
    //     12,
    //     width - 144
    // );
    // if (legacyId) {
    //     drawMixedText(
    //         [
    //             { text: 'Old License No: ', font: regularFont },
    //             { text: oldLicenseNumber ?? 'N/A', font: boldFont },
    //         ],
    //         72,
    //         12,
    //         width - 144
    //     );
    // }
    yPosition -= 10;
    // const formdata = license.licenseData;
    // drawMixedText(
    //     [
    //         { text: 'Name of the Firm: ', font: regularFont },
    //         { text: formdata.firmDetails.firmName ?? '', font: boldFont },
    //     ],
    //     72,
    //     12,
    //     width - 144
    // );
    yPosition -= 8;

    const address = formatingAddress(license.licenseData.postalAddress);
    const name = license.licenseData.applicantDetails.fullName ?? '--';
    const email = license.licenseData.applicantDetails.emailID ?? '--';
    const phone = license.licenseData.applicantDetails.mobileNumber ?? '--';
    const fathersName = license.licenseData.applicantDetails.fatherName ?? '--';
    const addressTableData = [
        ['Name', 'Phone no', 'Email id', 'Address'],
        [`Sri/Smt ${name}, S/o ${fathersName}`, phone, email, address],
    ];
    const thirdColumnWidths = [130, 100, 100, 170];

    drawText('Details of the Proprietor/Partner/Manager/Karta:', 72);
    const firmcapcityname = license.licenseData.firmDetails.firmCapacity;
    yPosition += 20;
    drawText(`${formatString(firmcapcityname)}`, 310, 12, boldFont);

    drawTable(yPosition, addressTableData, regularFont, boldFont, thirdColumnWidths);
    yPosition -= 16;
    drawText('Details of the Person(s) responsible:', 72);
    const responsiblePersons = license.licenseData.responsiblePersons;
    const responciblePersonsTableColumnWidths = [40, 80, 105, 70, 120, 85];
    const getResponsibilityText = (type: ResponsiblePersonType | undefined): string => {
        switch (type) {
            case ResponsiblePersonType.BOTH:
                return 'Legal & Day to Day Activities';
            case ResponsiblePersonType.LEGAL_MATTERS:
                return 'Legal Matters';
            case ResponsiblePersonType.DAY_TO_DAY_ACTIVITIES:
                return 'Day to Day Activities';
            default:
                return '';
        }
    };
    const responciblePersonTableData = [
        ['Sl.No', 'Name of the Person', 'Email Id', 'Phone Number', 'Address', 'Responsibility'],
        ...Object.entries(responsiblePersons).map(([, value], index) => [
            (index + 1).toString(),
            'Sri/Smt ' + value.name ? value.name : '--' + ',' + ' S/o ' + value.fatherName ? value.fatherName : '--',
            value.emailID ?? '--',
            value.mobileNumber ?? '--',
            formatingAddress(value.postalAddress) ?? '--',
            getResponsibilityText(value.responsibleFor) || '--',
        ]),
    ];
    drawTable(yPosition, responciblePersonTableData, regularFont, boldFont, responciblePersonsTableColumnWidths);

    if (yPosition <= marginBottom + 100) addNewPage();

    page.drawImage(tickMarkBytes, {
        x: 400 - tickMarkWidth / 2,
        y: yPosition - marginTop,
        width: tickMarkWidth,
        height: tickMarkHeight,
        opacity: 0.9,
    });
    yPosition -= 10 + tickMarkHeight;
    yPosition = drawSignatureBlock(page, 340, yPosition, staffName, staffDesignation, approvedDate, saleDistrict);
    yPosition += 150;
    drawText(`Date: ${approvedDate}`, 72);
    yPosition -= 25;
    drawSealImage();

    const totalPages = pdfDoc.getPageCount();
    for (let i = 0; i < totalPages; i++) {
        const pg = pdfDoc.getPage(i);
        if (i !== 0) {
            drawFinalPageHeader(pg);
        }
        pg.drawText(`Page ${i + 1} of ${totalPages}`, {
            x: width - 120,
            y: 40,
            size: 10,
            font: boldFont,
            color: rgb(0, 0, 0),
        });
    }

    const pdfBytes = await pdfDoc.save();
    if (isPreview) {
        return pdfBytes;
    }
    // const formB = await savePdf(pdfBytes, "form-B", id, "", appLicenseId);
    // license.licenseData.licenseDoc = formB;
    // await updateSeedsDistrictLicense(id, license, token);
    // return formB.url;
    const pdfBBuffer = Buffer.from(pdfBytes);
    const response = await getHashXML(pdfBBuffer, '1', appLicenseId ?? '');
    console.log('response', response);
    return response;
};
