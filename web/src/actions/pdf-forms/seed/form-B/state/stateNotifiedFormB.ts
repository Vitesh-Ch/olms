'use server';
import { PDFDocument, PDFFont, PDFPage, rgb, StandardFonts } from 'pdf-lib';
import fs from 'fs/promises';
import {
    formattedDate,
    newFormatDate,
    formatingAddress,
    wrapTextHeader,
    getOldNotifiedKinds,
    getOldNonNotifiedVarieties,
    createNonNotifiedCropMap,
    createNotifiedNewMap,
    formatPurposeText,
} from '@/components/utils/helpers';
import { Address } from '@/sharedinterfaces/address/address.interface';
import { findSeedsStateNotifiedLicenseById } from '@/actions/seeds/license/state/notified/stateNotifiedSeedsLicense';
import { preAuthorizeStaff } from '@/actions/staff/authorizeStaff';
import { ResponsiblePersonType } from '@/sharedutilities/enum/responsiblePersonType';
import { generateQRCodeWithImage } from '@/components/utils/qr-code-generator';
import { getHashXML } from '@/actions/utils/eSign/eSign';
import { setSessionVariablesForSystem } from '@/actions/utils/rls/setSessionVariables';
import { findLegacyDataById } from '@/actions/applicant/myLicense';
import { findApplicationByID } from '@/actions/application/application';
import { SeedsStateNotifiedLicense } from '@/sharedinterfaces/seeds/license/seedsStateNotifiedLicense.interface';
import { SeedsStateNotifiedFormData } from '@/sharedinterfaces/seeds/state/seedsStateNotifiedFormData';
import { Type } from '@/sharedutilities/enum/type';
import { StateAmendmentType } from '@/sharedinterfaces/seeds/amendment/amendment.interface';
import { StateAmendment } from '@/sharedutilities/enum/amendments';
import { NonNotifiedVarieties } from '@/sharedinterfaces/additionalInterfaces/nonNotifiedVarieties.interface';
import { Kind } from '@/sharedinterfaces/additionalInterfaces/notifiedKind.interface';

export const generateStateNotifiedFormB = async (
    id?: string,
    token?: string,
    appLicenseId?: string,
    isPreview = false,
    applicationId?: string
) => {
    if (!token) throw new Error('Required valid token to generate form-B');

    const staff = await preAuthorizeStaff(token);
    const { qrCodeUrl } = await generateQRCodeWithImage(id ?? '');

    let license: SeedsStateNotifiedLicense = {} as SeedsStateNotifiedLicense;
    let isAmendment = false;
    let amendmentData: StateAmendmentType | undefined = undefined;
    let oldNotified: Kind[] = [];
    let oldNonNotified: NonNotifiedVarieties[] = [];
    let application;
    if (applicationId) {
        application = await findApplicationByID(applicationId ?? '', token);
    } else if (appLicenseId) {
        application = await findApplicationByID(appLicenseId ?? '', token);
    }
    isAmendment = application?.applicationForm.type === Type.AMMENDMENT;
    amendmentData = application?.amendmentData as unknown as StateAmendmentType;
    oldNotified = getOldNotifiedKinds(amendmentData);
    oldNonNotified = getOldNonNotifiedVarieties(amendmentData);

    if (isPreview) {
        const application = await findApplicationByID(applicationId ?? '', token);
        license.licenseData = JSON.parse(JSON.stringify(application.formData));
        license.licenseData.legacyId = (JSON.parse(JSON.stringify(application.formData)) as SeedsStateNotifiedFormData).legacyId;
        if (application.applicationForm.type === Type.AMMENDMENT) {
            const existingLicense: SeedsStateNotifiedLicense = await findSeedsStateNotifiedLicenseById(id ?? '', token);
            license.licenseNumber = existingLicense.licenseNumber;
            license.createdTimeStamp = existingLicense.createdTimeStamp;
            if(license.licenseData.saleAddress.status === 'REJECTED') {
               license.licenseData.saleAddress = existingLicense.licenseData.saleAddress;
            }
            if (
                (application.amendmentData as unknown as StateAmendmentType).firmType ===
                StateAmendment.INCLUSION_OF_PROCESSING_UNIT
            ) {
                const existingAddresses = existingLicense.licenseData.processingAddresses || [];
                const newAddresses = (application.amendmentData as unknown as StateAmendmentType).inclusionOfProcessingUnit.addresses || [];

                const uniqueNewAddresses = newAddresses.filter(newAddr =>
                    !existingAddresses.some(existingAddr =>
                        existingAddr.address?.doorNo === newAddr.address?.doorNo &&
                        existingAddr.address?.location === newAddr.address?.location &&
                        existingAddr.address?.district === newAddr.address?.district &&
                        existingAddr.address?.pinCode === newAddr.address?.pinCode &&
                        existingAddr.address?.mmc === newAddr.address?.mmc &&
                        existingAddr.address?.vtc === newAddr.address?.vtc
                    )
                );

                license.licenseData.processingAddresses = [
                    ...existingAddresses,
                    ...uniqueNewAddresses,
                ];
            }
        }
    } else {
        license = await findSeedsStateNotifiedLicenseById(id ?? '', token);
    }
    const legacyId = (license.licenseData as unknown as SeedsStateNotifiedFormData)?.legacyId;
    let oldLicenseNumber: string | undefined;
    let legacy;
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
    const sealImageBytes = await fs.readFile('./public/assets/stateSealSeeds.png');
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
    const qrCodeBuffer = Buffer.from(qrCodeUrl.replace(/^data:image\/png;base64,/, ''), 'base64');
    const qrCodeImage = await pdfDoc.embedPng(qrCodeBuffer);

    let yPosition = height - 50;
    const lineHeight = 20;
    const marginBottom = 50;

    const firmNameH = license.licenseData.firmDetails.firmName ?? '';
    const saleAddressFormatted = formatingAddress(license.licenseData.saleAddress);
    const issueDateStr = legacy
        ? await newFormatDate(legacy.dateOfLicenseIssue as Date)
        : await newFormatDate(license.createdTimeStamp ?? new Date());
    const validityDateStr = await newFormatDate(license?.validity ?? '');
    const licenseNo = license.licenseNumber ?? 'N/A';

    const addNewPage = (): void => {
        page = pdfDoc.addPage([595, 842]);
        ({ width, height } = page.getSize());
        yPosition = height - 150;
        drawBGImage(page, width, height);
        drawBorderImage();
        drawWatermarkImage();
    };

    const drawFinalPageHeader = (page: PDFPage) => {
        const { width, height } = page.getSize();

        const rightColumnWidth = 280;
        const rightColumnStartX = width + 20 - rightColumnWidth;
        const maxContentWidth = 140;

        let headerY = height - 50;

        page.drawText(`License No: ${licenseNo}`, {
            x: rightColumnStartX - 260,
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

        headerY = height - 50;
        const blockStartX = rightColumnStartX - 5 + 20;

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

        headerY -= firmNameLines.length * 12;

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
        if (yPosition <= marginBottom + 15) addNewPage();
        drawText(`Seal:`, 72);
        yPosition -= 20;
        page.drawImage(sealImage, {
            x: 100,
            y: yPosition,
            width: 75,
            height: 75,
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

    const drawQRCodePage = () => {
        if (yPosition <= marginBottom + 50) {
            addNewPage();
            yPosition -= 50;
        }

        page.drawImage(qrCodeImage, {
            x: 72,
            y: yPosition,
            width: 100,
            height: 100,
        });
        yPosition -= 20;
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
    const formatString = (value: string | undefined): string => {
        if (!value) return '';
        if (typeof value !== 'string') {
            return String(value); // Convert to string if possible
        }
        return value.replace(/_/g, ' '); // Replaceing all underscores with spaces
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

    const startX = 50;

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

    const drawTable = (
        startY: number,
        tableData: any[][],
        regularFont: PDFFont,
        boldFont: PDFFont,
        columnWidths: number[],
        tableType: 'notified' | 'nonNotified' = 'notified',
        notifiedIsNewMap?: Map<number, boolean>,
        nonNotifiedCropMap?: Map<string, { varieties: Set<string>, hasNew: boolean }>
    ) => {
        let currentY = startY;
        const [headers, ...rows] = tableData;
        const cellPadding = 4; // Reduced for tighter tables (your preference)
        const lineHeight = 14; // Book-readable size (your past request)
        const startXLocal = 50;

        // Calculate row heights
        const effectiveWidth = (w: number) => w - 2 * cellPadding;
        const calculateRowHeight = (row: any[], font: PDFFont) =>
            Math.max(
                ...row.map((cell, colIdx) =>
                    wrapText(cell?.toString() ?? '', effectiveWidth(columnWidths[colIdx]), font, 11).length
                )
            ) * lineHeight + 2 * cellPadding;

        const headerHeight = calculateRowHeight(headers, boldFont);
        const rowHeights = rows.map((row) => calculateRowHeight(row, regularFont));
        const tableWidth = columnWidths.reduce((sum, w) => sum + w, 0);

        // Page break check
        if (currentY - (headerHeight + (rows.length > 0 ? rowHeights[0] : 0) + 40) < marginBottom + 50) {
            addNewPage();
            currentY = yPosition;
        }

        // ────────────────────────────── HEADER DRAWING ──────────────────────────────
        const drawHeaders = (yPos: number): number => {
            // Green header background
            page.drawRectangle({
                x: startXLocal,
                y: yPos - headerHeight,
                width: tableWidth,
                height: headerHeight,
                color: rgb(0.22, 0.69, 0.43), // AP Seeds green
                opacity: 0.95,
            });

            // Header top line
            page.drawLine({
                start: { x: startXLocal, y: yPos },
                end: { x: startXLocal + tableWidth, y: yPos },
                thickness: 1,
                color: rgb(0, 0, 0),
            });

            let xOffset = startXLocal;
            headers.forEach((header, colIndex) => {
                const wrappedLines = wrapText(header?.toString() ?? '', effectiveWidth(columnWidths[colIndex]), boldFont, 11);
                let textY = yPos - cellPadding - 9;

                wrappedLines.forEach((line) => {
                    const textWidth = boldFont.widthOfTextAtSize(line, 11);
                    const xCentered = xOffset + cellPadding + (effectiveWidth(columnWidths[colIndex]) - textWidth) / 2;

                    page.drawText(line, {
                        x: xCentered,
                        y: textY,
                        size: 11,
                        font: boldFont,
                        color: rgb(1, 1, 1), // White text on green
                    });
                    textY -= lineHeight;
                });

                // Vertical lines
                page.drawLine({
                    start: { x: xOffset, y: yPos },
                    end: { x: xOffset, y: yPos - headerHeight },
                    thickness: 0.8,
                    color: rgb(0, 0, 0),
                });

                xOffset += columnWidths[colIndex];
            });

            // Final vertical line
            page.drawLine({
                start: { x: xOffset, y: yPos },
                end: { x: xOffset, y: yPos - headerHeight },
                thickness: 0.8,
                color: rgb(0, 0, 0),
            });

            return yPos - headerHeight;
        };

        currentY = drawHeaders(currentY);

        // ────────────────────────────── ROWS DRAWING (with NEW badges) ──────────────────────────────
        let rowIndex = 0;
        while (rowIndex < rows.length) {
            const rowHeight = rowHeights[rowIndex];

            // Page break check
            if (currentY - rowHeight < marginBottom + 50) {
                page.drawLine({
                    start: { x: startXLocal, y: currentY },
                    end: { x: startXLocal + tableWidth, y: currentY },
                    thickness: 0.5,
                    color: rgb(0, 0, 0),
                });
                addNewPage();
                currentY = drawHeaders(yPosition);
            }

            // Top horizontal line
            page.drawLine({
                start: { x: startXLocal, y: currentY },
                end: { x: startXLocal + tableWidth, y: currentY },
                thickness: 0.5,
                color: rgb(0, 0, 0),
            });

            let xOffset = startXLocal;

            rows[rowIndex].forEach((cell, colIndex) => {
                const cellText = cell?.toString() ?? '';
                const wrappedLines = wrapText(cellText, effectiveWidth(columnWidths[colIndex]), regularFont, 11);
                let textY = currentY - cellPadding - 9;
                let textXOffset = 0; // For badge positioning

                // ────────────────────────── NEW BADGE LOGIC ──────────────────────────
                const showNotifiedBadges = isAmendment && (
                    amendmentData?.firmType === StateAmendment.INCLUSION_OF_NOTIFIED_VARIETIES ||
                    amendmentData?.firmType === StateAmendment.INCLUSION_OF_BOTH_NOTIFIED_AND_NON_NOTIFIED_VARIETIES
                );

                const showNonNotifiedBadges = isAmendment && (
                    amendmentData?.firmType === StateAmendment.INCLUSION_OF_NON_NOTIFIED_VARIETIES ||
                    amendmentData?.firmType === StateAmendment.INCLUSION_OF_BOTH_NOTIFIED_AND_NON_NOTIFIED_VARIETIES ||
                    amendmentData?.firmType === StateAmendment.INCLUSION_OF_NEWLY_IMPORTED_VARIETIES_FOR_SALE
                );

                // Then inside drawTable rows loop:

                if (
                    (tableType === 'notified' && showNotifiedBadges && colIndex === 1 && notifiedIsNewMap) ||
                    (tableType === 'nonNotified' && showNonNotifiedBadges && colIndex === 1 && nonNotifiedCropMap)
                ) {
                    let shouldShowBadge = false;
                    let badgeXPosition = 0;

                    if (tableType === 'notified') {
                        const isNewVariety = notifiedIsNewMap?.get(rowIndex) ?? false;
                        if (isNewVariety) {
                            shouldShowBadge = true;
                            badgeXPosition = xOffset + columnWidths[colIndex] - 45;
                        }
                    }
                    else if (tableType === 'nonNotified') {
                        const cropName = rows[rowIndex][1]?.toString() ?? '';
                        const cropHasNew = nonNotifiedCropMap?.get(cropName)?.hasNew ?? false;
                        if (cropHasNew) {
                            shouldShowBadge = true;
                            badgeXPosition = xOffset + columnWidths[colIndex] - 45;
                        }
                    }

                    if (shouldShowBadge) {
                        drawNewBadgeRightAligned(badgeXPosition, currentY, rowHeight, regularFont, boldFont, page);
                    }
                }

                // Draw cell text (LEFT ALIGNED - your preference)
                wrappedLines.forEach((line, lineIdx) => {
                    const textWidth = regularFont.widthOfTextAtSize(line, 11);
                    const xLeft = xOffset + cellPadding + textXOffset; // Left align with offset

                    page.drawText(line, {
                        x: xLeft, // LEFT ALIGN (not centered)
                        y: textY,
                        size: 11, // Book-readable size
                        font: regularFont,
                        color: rgb(0, 0, 0),
                    });
                    textY -= lineHeight;
                });

                // Vertical line
                page.drawLine({
                    start: { x: xOffset, y: currentY },
                    end: { x: xOffset, y: currentY - rowHeight },
                    thickness: 0.5,
                    color: rgb(0, 0, 0),
                });

                xOffset += columnWidths[colIndex];
            });

            // Final vertical line
            page.drawLine({
                start: { x: xOffset, y: currentY },
                end: { x: xOffset, y: currentY - rowHeight },
                thickness: 0.5,
                color: rgb(0, 0, 0),
            });

            currentY -= rowHeight;
            rowIndex++;
        }

        // Bottom line
        page.drawLine({
            start: { x: startXLocal, y: currentY },
            end: { x: startXLocal + tableWidth, y: currentY },
            thickness: 1,
            color: rgb(0, 0, 0),
        });

        yPosition = currentY - 25;
    };

    const drawNewBadgeRightAligned = (
        cellRightX: number,
        cellTopY: number,
        rowHeight: number,
        regularFont: PDFFont,
        boldFont: PDFFont,
        page: PDFPage
    ) => {
        const badgeText = 'New';
        const badgeFontSize = 7;
        const paddingX = 4;
        const paddingY = 2;
        const badgeWidth = boldFont.widthOfTextAtSize(badgeText, badgeFontSize) + paddingX * 2 + 2;
        const badgeHeight = 10;
        const radius = badgeHeight / 2; // full pill shape (perfect half-circles)

        // Position
        const badgeX = cellRightX - badgeWidth - 10; // 4px margin from right
        const badgeY = cellTopY - rowHeight / 2 - badgeHeight / 2 + 2; // centered vertically

        const color = rgb(0.22, 0.69, 0.43); // AP Seeds green

        // ── Draw pill-shaped badge (rectangle + two full circles) ───────────────

        // Middle rectangle
        page.drawRectangle({
            x: badgeX + radius,
            y: badgeY,
            width: badgeWidth - radius * 2,
            height: badgeHeight,
            color,
            opacity: 0.95,
            borderWidth: 0.9,
            borderColor: color,
        });

        // Left half-circle
        page.drawCircle({
            x: badgeX + radius,
            y: badgeY + badgeHeight / 2,
            size: radius,
            color,
            opacity: 0.95,
            borderWidth: 0.9,
            borderColor: color,
        });

        // Right half-circle
        page.drawCircle({
            x: badgeX + badgeWidth - radius,
            y: badgeY + badgeHeight / 2,
            size: radius,
            color,
            opacity: 0.95,
            borderWidth: 0.9,
            borderColor: color,
        });

        // Text (centered vertically)
        page.drawText(badgeText, {
            x: badgeX + paddingX,
            y: badgeY + paddingY + 1, // slight adjustment for baseline
            size: badgeFontSize,
            font: boldFont,
            color: rgb(1, 1, 1),
        });
    };

    type TextChunk = {
        text: string;
        font: PDFFont;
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

        drawLine('Licensing Authority', true);
        drawLine('State of Andhra Pradesh', true);
        drawLine('Digitally Signed By');
        drawLine(`${staffName}, ${staffDesignation}`);
        drawLine(date);
        drawLine('Approved');

        return curY;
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
            const text = chunk.text ?? "";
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
    // Call the function to draw the border
    drawBGImage(page, width, height);
    drawBorderImage();
    drawWatermarkImage();
    // Draw the image at the top
    drawImage();
    yPosition -= 80;
    // Title section
    drawText("FORM 'B'", width / 2 - boldFont.widthOfTextAtSize("FORM 'B'", 14) / 2, 14, boldFont);
    drawText('(See clause 5)', width / 2 - italicFont.widthOfTextAtSize('(See clause 5)', 10) / 2, 10, italicFont);
    drawText(
        'LICENCE TO CARRY ON THE BUSINESS OF A DEALER IN SEEDS',
        width / 2 - italicsBoldFont.widthOfTextAtSize(' LICENCE TO CARRY ON THE BUSINESS OF A DEALER IN SEEDS', 12) / 2,
        12,
        italicsBoldFont
    );
    yPosition -= 16;
    const currDate = license.createdTimeStamp ?? new Date();
    const createdDate = await formatDate(currDate);
    drawText(`Date: ${createdDate}`, 400, 12, boldFont);
    yPosition += 20;
    drawMixedText(
        [
            { text: 'New License No: ', font: regularFont },
            { text: isPreview ? '' : license.licenseNumber ?? "N/A", font: boldFont },
        ],
        72,
        12,
        width - 144
    );
    if (legacyId) {
        drawMixedText(
            [
                { text: 'Old License No: ', font: regularFont },
                { text: oldLicenseNumber ?? 'N/A', font: boldFont },
            ],
            72,
            12,
            width - 144
        );
    }

    yPosition -= 15;
    const firmName = license.licenseData.firmDetails.firmName ?? '';
    yPosition -= 16;

    const paragraphChunks: TextChunk[] = [
        {
            text: 'Subject to the provisions of the Seeds (Control) Order, 1983 and to the terms and conditions of this Licence Shri /M/s ',
            font: regularFont,
        },
        {
            text: `\u00A0 ${firmName}\u00A0`,
            font: boldFont,
        },
        {
            text: '\u00A0 \u00A0is hereby granted licence to sell, export/ import (e-market) and store for the said purposes of seeds.',
            font: regularFont,
        },
    ];

    drawMixedText(paragraphChunks, 70, 12);
    yPosition -= 16;
    drawText('2. The licensee shall carry on the aforesaid business at:', 100);

    // Format the sale address
    const saleAddr = license.licenseData.saleAddress;
    const formattedSaleAddress = (saleAddr.status !== 'REJECTED' && (!saleAddr.status || saleAddr.status === 'APPROVED' || isPreview)) ? formatingAddress(saleAddr) : 'N/A';

    // Format the storage addresses
    const storageList = license.licenseData.storageAddresses
        .filter(addr => addr.status !== 'REJECTED' && (!addr.status || addr.status === 'APPROVED' || isPreview));
    const formattedStorageAddresses = storageList.length > 0
        ? storageList.map((addr) => formatingAddress(addr)).join('\n')
        : 'N/A';
    // Define custom column widths
    const columnWidths = [250, 250];
    const secondColumnWidths = [50, 445];
    const tableData = [
        ['Place for Sale', 'Place for Storage'],
        [formattedSaleAddress, formattedStorageAddresses],
    ];
    
    // Filter processing addresses
    const validProcessingAddresses = Object.entries(license.licenseData.processingAddresses || {})
        .filter(([, value]) => {
            const addr = value.address || value as Address;
            return addr.status !== 'REJECTED' && (!addr.status || addr.status === 'APPROVED' || isPreview);
        });

    const processingTableData = [
        ['Sl.No', 'Address'],
        ...validProcessingAddresses.map(([, value], index) => [
            (index + 1).toString(),
            value.address?.isOutsideAp
                ? 'Outside AP'
                : legacyId && value.address
                    ? formatingAddress(value.address) :
                    value.address ? formatingAddress(value.address as Address)
                        : formatingAddress(value as Address),
        ]),
    ];

    drawTable(yPosition, tableData, regularFont, boldFont, columnWidths);
    yPosition -= 20;
    const date = await formatDate(license.updatedTimeStamp ?? new Date());
    const qrDate = legacyId ? license.createdTimeStamp : (license.updatedTimeStamp ?? new Date());
    const formateQRDate = await formatDate(qrDate ?? '');
    const approvedDate = await newFormatDate(new Date());
    const currentDate = await formatDate(new Date());

    // Signature
    yPosition += 20;
    if (yPosition <= 180) addNewPage();

    const tickMarkWidth = 45;
    const tickMarkHeight = 45;
    const marginTop = 40;

    page.drawImage(tickMarkBytes, {
        x: 350 + 50 - tickMarkWidth / 2, // Center above signature block
        y: yPosition - marginTop,
        width: tickMarkWidth,
        height: tickMarkHeight,
        opacity: 0.9,
    });
    yPosition -= 10 + tickMarkHeight; // Adjust yPosition after tick mark
    const staffName = staff?.name;
    const staffDesignation = staff?.username?.split('_')[0] || '';
    yPosition = drawSignatureBlock(page, 350, yPosition, staffName, staffDesignation, currentDate);
    yPosition += 120 - marginTop;
    drawQRCodePage();
    drawText(`Date: ${currentDate}`, 72);
    yPosition -= 20;
    drawSealImage();
    yPosition -= 20;
    if (yPosition <= 110) addNewPage();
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
    const licenseFormatDate = formattedDate(license.validity ?? new Date());
    const iiiChunks: TextChunk[] = [
        {
            text: 'iii. This licence comes into force with immediate effect and shall be valid upto ',
            font: regularFont,
        },
        {
            text: `\u00A0 ${licenseFormatDate ?? ''}\u00A0 `,
            font: boldFont,
        },
        {
            text: 'if previously cancelled or suspended.',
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
    // Annexure section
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
    yPosition -= 8;
    if (license.licenseData.processingAddresses) {
        drawText(`Place of Processing & Packing:`, 72);
        drawTable(yPosition, processingTableData, regularFont, boldFont, secondColumnWidths);
        yPosition -= 16;
    }
    const address = formatingAddress(license.licenseData.postalAddress) ?? 'N/A';
    const name = license.licenseData.applicantDetails.fullName ?? 'N/A';
    const email = license.licenseData.applicantDetails.emailID ?? 'N/A';
    const phone = license.licenseData.applicantDetails.mobileNumber ?? 'N/A';
    const fathersName = license.licenseData.applicantDetails.fatherName ?? 'N/A';
    const addressTableData = [
        ['Name', 'phone no', 'email id', 'Address'],
        [`Sri/Smt ${name}, S/o ${fathersName}`, phone, email, address],
    ];
    const thirdColumnWidths = [130, 100, 100, 170]; //495

    drawText('Details of the Proprietor/Partner/Manager/Karta:', 72);
    const firmcapcityname = license.licenseData.firmDetails.firmCapacity;
    yPosition += 20;
    drawText(`${formatString(firmcapcityname)}`, 310, 12, boldFont);

    drawTable(yPosition, addressTableData, regularFont, boldFont, thirdColumnWidths);
    yPosition -= 16;
    drawText('Details of the Person(s) responsible:', 72);
    const responsiblePersons = license.licenseData.responsiblePersons;
    const responciblePersonsTableColumnWidths = [40, 100, 75, 70, 130, 85];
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
            'Sri/Smt ' + value.name ? value.name : 'N/A' + ',' + ' S/o ' + value.fatherName ? value.fatherName : 'N/A',
            value.emailID ?? 'N/A',
            value.mobileNumber ?? 'N/A',
            formatingAddress(value.postalAddress) ?? 'N/A',
            getResponsibilityText(value.responsibleFor) || 'N/A',
        ]),
    ];

    drawTable(yPosition, responciblePersonTableData, regularFont, boldFont, responciblePersonsTableColumnWidths);
    yPosition -= 16;
    const notifiedTitle = `Details of Notified Kind or Varieties  to be handled :`;
    const notifiedSeeds = (Array.isArray(license.licenseData.notifiedKinds) ? license.licenseData.notifiedKinds : [])
        .filter((seed: Kind) => seed.status !== 'REJECTED' && (isPreview || !seed.status || seed.status === 'APPROVED'));
    const notifiedIsNewMap = isAmendment
        ? createNotifiedNewMap(notifiedSeeds, oldNotified)
        : new Map<number, boolean>();
    const notifiedTableData = [
        ['S.No', 'Name of Seed', 'Variety', 'Permitted upto'],
        ...notifiedSeeds.map((seed, index) => {
            const isNew = isAmendment &&
                !oldNotified.some(old =>
                    old.crop?.trim().toLowerCase() === seed.crop?.trim().toLowerCase() &&
                    old.variety?.trim().toLowerCase() === seed.variety?.trim().toLowerCase()
                );

            // Most likely typo: you probably wanted to mark the *variety* as new, not crop
            const varietyDisplay = isNew ? `${formatPurposeText(seed.crop ?? '')}` : formatPurposeText(seed.crop ?? '');

            // Return the row array!
            return [
                (index + 1).toString(),
                varietyDisplay || '—',
                seed.variety,
                formattedDate(seed.permittedForSaleUpTo ?? '') || '—',
            ];
        }),
    ];

    drawText(notifiedTitle, 72);
    drawTable(
        yPosition,
        notifiedTableData,
        regularFont,
        boldFont,
        [50, 150, 150, 150],                    // ← your column widths
        'notified',                             // ← important!
        notifiedIsNewMap,                       // ← pass the map
        undefined                               // no need for cropMap here
    );

    yPosition -= 20;
    const notifiedKindTableColumnWidths = [50, 240, 210];
    const nonNotifiedKinds = license.licenseData.nonNotifiedVarieties
        ?.filter((seed: NonNotifiedVarieties) => seed.status !== 'REJECTED' && (isPreview || !seed.status || seed.status === 'APPROVED'));
    const nonNotifiedCropMap = isAmendment && nonNotifiedKinds?.length
        ? createNonNotifiedCropMap(nonNotifiedKinds, oldNonNotified)
        : new Map();
    let nonNotifiedTableData;

    if (nonNotifiedKinds && nonNotifiedKinds.length > 0) {
        nonNotifiedTableData = [
            ['S.No', 'Name of Seed', 'Variety'],
            ...(nonNotifiedKinds ?? []).map((seed, index) => {
                const isNew = isAmendment &&
                    !oldNonNotified.some(old =>
                        old.NameOfCrop?.trim().toLowerCase() === seed.NameOfCrop?.trim().toLowerCase() &&
                        old.nameOfVariety?.trim().toLowerCase() === seed.nameOfVariety?.trim().toLowerCase()
                    );

                // Most likely typo: you probably wanted to mark the *variety* as new, not crop
                const varietyDisplay = isNew ? `${seed.NameOfCrop}` : seed.NameOfCrop;

                // Return the row array!
                return [
                    (index + 1).toString(),
                    varietyDisplay || '—',
                    seed.nameOfVariety,
                ];
            }),
        ];
        if (nonNotifiedTableData.length > 0) {
            drawText('Details of Other than NON Notified Kind or Varieties to be handled:', 72);

            drawTable(
                yPosition,
                nonNotifiedTableData,
                regularFont,
                boldFont,
                notifiedKindTableColumnWidths,   // column widths
                'nonNotified',                   // table type
                undefined,                       // no notified row map needed
                nonNotifiedCropMap
            )             // ← crop map goes here (last parameter)
        }
    }
    let topY = yPosition;
    if (topY <= marginBottom + 120) {
        addNewPage();
        yPosition = height - 130;
        topY = yPosition;
    }
    page.drawImage(tickMarkBytes, {
        x: 350 + 50 - tickMarkWidth / 2, // Center above signature block
        y: yPosition - marginTop,
        width: tickMarkWidth,
        height: tickMarkHeight,
        opacity: 0.9,
    });
    yPosition -= 5 + tickMarkHeight; // Adjust yPosition after tick mark
    yPosition = drawSignatureBlock(page, 350, yPosition, staffName, staffDesignation, currentDate);
    yPosition += 150;
    drawText(`Date: ${currentDate}`, 72);
    yPosition -= 25;
    drawSealImage();
    const totalPages = pdfDoc.getPageCount();

    for (let i = 1; i < totalPages; i++) {
        const pg = pdfDoc.getPage(i);
        drawFinalPageHeader(pg);

        pg.drawText(`Page ${i + 1} of ${totalPages}`, {
            x: width - 120,
            y: 35,
            size: 10,
            font: boldFont,
            color: rgb(0, 0, 0),
        });
    }
    // Save PDF
    const pdfBytes = await pdfDoc.save();
    if (isPreview) {
        return pdfBytes;
    }
    // const formB = await savePdf(pdfBytes, 'form-B', id, '', appLicenseId);
    // license.licenseData.licenseDoc = formB;
    // await updateSeedsStateNotifiedLicense(id, license, token);
    // return formB.url;
    const pdfBBuffer = Buffer.from(pdfBytes);
    const response = await getHashXML(pdfBBuffer, '1', appLicenseId ?? '');
    console.log('response', response);
    return response;
};

const formatDate = (date: string | number | Date): string => {
    if (!date) return '';
    // Convert to Date object
    const validDate = new Date(date);

    // Check if the date is valid
    if (isNaN(validDate.getTime())) {
        throw new Error('Invalid date provided to formatDate');
    }

    // Extract day, month, and year
    const day = String(validDate.getDate()).padStart(2, '0');
    const month = String(validDate.getMonth() + 1).padStart(2, '0');
    const year = validDate.getFullYear();

    return `${day}-${month}-${year}`;
};
