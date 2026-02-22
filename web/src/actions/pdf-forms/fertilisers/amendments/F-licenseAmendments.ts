'use server';
import { PDFDocument, PDFFont, PDFPage, rgb, StandardFonts } from 'pdf-lib';
import fs from 'fs/promises';
import { findLicenseByID } from '@/actions/license/license';
import { formatDate, getDesignationFullForm, getDistrictName, getMandalName, getSubDivisionName, getVillageName } from '@/components/utils/helpers';
import { preAuthorizeStaff } from '@/actions/staff/authorizeStaff';
import { Address } from '@/sharedinterfaces/address/address.interface';
import { FertilizersManufacturingLicenseAmendments } from '@/sharedinterfaces/fertilizers/amendment/manufacturing/fertilizersLicenseAmendments';
import { findAllLicensesByLicenseNumbers, findApplicationByID, getApprovedAmendmentApplicationsCountByLicenseId } from '@/actions/application/application';
import { getSafeFilePath } from '@/actions/documents/uploadedImage';
import { readFile, stat } from 'fs/promises';
import { getProductTableDataMap } from '../license/F-License';
import { getHashXML } from '@/actions/utils/eSign/eSign';
import { SubCategory, Type } from '@/sharedutilities/enum/type';
import { findAllFertilizersGrades } from '@/actions/fertilizers/products/fertilizersProducts';
import { createCategoryToGradeNamesMap, createProductTableDataFromCategoryMap, extractProductDetailsFromLicense, getFirmName, SourceOfSupplyData } from '../license/A2-License';
import { findAllOtherStateA2LicensesByLicenseNumbers } from '@/actions/fertilizers/admin-changes/fertilizersFormOChanges';
import { findApplicationFormById } from '@/actions/applicationForm/applicationForm';
import { Category } from '@/sharedutilities/enum/category';
import { FormA2Details, FormFDetails, FormODetails } from '@/sharedinterfaces/fertilizers/manufacturing/FertilizersManufacturingA2LicenseFormData';
import { WholeSaleLicenseType } from '@/sharedinterfaces/fertilizers/wholesale/fertilizersWholesaleFormData.interface';

export async function generateFLicenseAmendtments(id: string, appLicenseId: string, token: string, isPreview: boolean = false) {
    try {
        const staff = await preAuthorizeStaff(token);
        let amendmentData: FertilizersManufacturingLicenseAmendments;
        const application = await findApplicationByID(appLicenseId, token);
        console.log('application **************************', application);
        const applicationForm = await findApplicationFormById(application.applicationFormId);
        amendmentData = JSON.parse(JSON.stringify(application.amendmentData));
        const amendmentsList = amendmentData.firmType;
        console.log('amendmentsListamendmentsList', amendmentsList);
        const license = await findLicenseByID(id);
        let licenseData = typeof license.licenseData === 'string' ? JSON.parse(license.licenseData) : license.licenseData;
        const premisesAddress = licenseData.premisesAddress || licenseData.addressOfManufacturingUnit || licenseData.saleAddress
        const districtName = getDistrictName(premisesAddress.district as string) || ''
        let placeToDisplay = ''
        if (applicationForm.category === Category.MANUFACTURING || (applicationForm.category === Category.WHOLESALE && licenseData.wholesaleLicenseType === WholeSaleLicenseType.WHOLESALE_STATE)) {
            placeToDisplay = 'Guntur'
        } else {
            placeToDisplay = districtName
        }

        const licenseNumber = license.licenseNumber;
        console.log(premisesAddress, "premisesAddresspremisesAddresspremisesAddress");
        const dateOfIssueDate = license ? new Date(license.createdTimeStamp) : new Date();
        const formattedDateOfIssue = `${('0' + dateOfIssueDate.getDate()).slice(-2)}.${('0' + (dateOfIssueDate.getMonth() + 1)).slice(-2)}.${dateOfIssueDate.getFullYear()}`;
        const capitalizeFirstLetter = (str: string | null | undefined): string => {
            if (!str) return "N/A";

            return str
                .split(/[_\s]+/)               // split by _, space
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

        // Main logic

        const companyName = licenseData.firmName || licenseData.firmDetails?.firmName || licenseData.businessDetails?.nameOfConcern;
        const dateOfIssue = license.createdTimeStamp;
        console.log("Fertilize amendment called")
        console.log("license validity", license.validity)
        const isFLicense = applicationForm.subCategory === SubCategory.MANUFACTURING_F_LICENSE;
        const durationYears = isFLicense ? 3 : 5;
        let validUptoDate: Date;
        if (license.validity) {
            validUptoDate = new Date(license.validity);
        } else {
            validUptoDate = new Date(dateOfIssue);
            validUptoDate.setFullYear(validUptoDate.getFullYear() + durationYears);
            validUptoDate.setDate(validUptoDate.getDate() - 1);
        }
        const formattedValidUpto = await formatDate(validUptoDate);
        const pdfDoc = await PDFDocument.create();
        let filePath = '';
        let fileExists = false;
        try {
            if (licenseData && licenseData.licenseDoc) {
                // console.log("Generating verified inspection report:", { id, fileName });
                filePath = await getSafeFilePath(licenseData?.licenseDoc?.url);
                await stat(filePath); // Ensure file exists
                fileExists = true;
            }
        } catch (error) {
            console.error(`File not found or inaccessible: ${filePath}, proceeding to generate amendment only.`);
            // throw new Error(`File not found: ${licenseData?.licenseDoc?.url}`);
        }

        // Load the existing PDF
        if (fileExists) {
            const existingPdfBytes = await readFile(filePath);
            const existingPdfDoc = await PDFDocument.load(existingPdfBytes);

            // Copy existing pages to the new PDF document
            const copiedPages = await pdfDoc.copyPages(existingPdfDoc, existingPdfDoc.getPageIndices());
            copiedPages.forEach((page) => pdfDoc.addPage(page));
        }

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
        const imageBytes = await fs.readFile('./public/assets/ap-logo-new.png');
        const stampImageBytes = await fs.readFile('./public/assets/StampA2.png');
        const image = await pdfDoc.embedPng(imageBytes);
        const stampImage = await pdfDoc.embedPng(stampImageBytes);

        const lineHeight = 12;
        const marginBottom = 190;
        const startX = 40;
        type TextChunk = {
            text: string;
            font: PDFFont;
            xPosition: number;
        };

        const drawMixedText = (
            section: { page: any; width: number; height: number; yPosition: number },
            chunks: TextChunk[],
            fontSize: number,
            maxWidth: number = section.width - 100,
            lineHeight: number = 16,
            marginBottom: number = 190
        ): { page: any; yPosition: number } => {
            if (!chunks || chunks.length === 0) {
                return { page: section.page, yPosition: section.yPosition };
            }

            // --- helper to wrap text for each chunk ---
            const wrapChunk = (chunk: TextChunk, availWidth: number): string[] => {
                const inputText = (chunk.text ?? '').replace(/\s+/g, ' ').trim();
                if (!inputText) return [''];

                const words = inputText.split(' ').map(w => (w || '\u00A0'));
                const lines: string[] = [];
                let current = '';

                const w = (s: string) => chunk.font.widthOfTextAtSize(s, fontSize);

                for (const word of words) {
                    const test = current ? current + '\u00A0' + word : word;

                    if (w(test) <= availWidth) {
                        current = test;
                    } else {
                        if (current) lines.push(current);
                        current = word;
                    }
                }

                if (current) lines.push(current);
                return lines.length ? lines : [''];
            };

            // --- Wrap lines per chunk ---
            const wrappedPerChunk: string[][] = chunks.map((chunk) => {
                const avail = Math.max(50, section.width - chunk.xPosition - 20);
                return wrapChunk(chunk, avail);
            });

            // --- Tallest chunk determines row count ---
            const maxLines = Math.max(...wrappedPerChunk.map(lines => lines.length));

            // --- Pagination before writing ---
            if (section.yPosition - (maxLines * lineHeight) <= marginBottom) {
                const newPg = addNewPage();
                section.page = newPg.page;
                section.width = newPg.width;
                section.height = newPg.height;
                section.yPosition = newPg.yPosition;
            }

            // --- Draw all lines aligned on same y baseline ---
            for (let lineIndex = 0; lineIndex < maxLines; lineIndex++) {
                for (let c = 0; c < chunks.length; c++) {
                    const chunk = chunks[c];
                    const lines = wrappedPerChunk[c] || [''];
                    const lineText = lines[lineIndex] ?? '';

                    section.page.drawText(lineText, {
                        x: chunk.xPosition,
                        y: section.yPosition - lineIndex * lineHeight,
                        size: fontSize,
                        font: chunk.font,
                    });
                }
            }

            // --- update yPosition after full block ---
            const newY = section.yPosition - (maxLines * lineHeight);

            return { page: section.page, yPosition: newY };
        };


        const sanitizeText = (text: string): string => {
            if (typeof text !== 'string') {
                return String(text || '')
                    .replace(/[\n\r\t]+/g, ' ')
                    .replace(/[^\x20-\x7E]/g, '');
            }
            return text.replace(/[\n\r\t]+/g, ' ').replace(/[^\x20-\x7E]/g, '');
        };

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
            const footerHeight = 100;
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
        const drawHeader = (
            page: PDFPage,
            width: number,
            height: number,
            licNumber: string,
            issueDate: string,
            validDate: string,
        ) => {
            const headerHeight = 120;
            const formTypeText = application.applicationForm.subCategory === SubCategory.MANUFACTURING_F_LICENSE ? "FORM 'F'" : "FORM 'A2'"
            page.drawText(formTypeText, { x: width / 2 - boldFont.widthOfTextAtSize(formTypeText, 14) / 2, y: height - 125, size: 14, font: boldFont });
            const clauseText = '[See Clause 15(2) and 18(2)]';
            page.drawText(clauseText, { x: width / 2 - boldFont.widthOfTextAtSize(clauseText, 14) / 2, y: height - 145, size: 14, font: boldFont });
            const typeText = 'AMENDMENT';
            const typeWidth = boldFont.widthOfTextAtSize(typeText, 13);
            const typeX = width - 45 - typeWidth;
            page.drawText(typeText, { x: typeX, y: height - 160, size: 13, font: boldFont });
            const titleText = `Authorization Letter Number: ${licNumber}`;
            const titleWidth = boldFont.widthOfTextAtSize(titleText, 12);
            page.drawText(titleText, { x: width - 45 - titleWidth, y: height - 175, size: 12, font: boldFont });
            const firmnametext = `${companyName}`;
            const firmnametextWidth = boldFont.widthOfTextAtSize(firmnametext, 12);
            page.drawText(firmnametext, { x: width - 45 - firmnametextWidth, y: height - 190, size: 12, font: boldFont });
            const issueText = `Date of issue : ${issueDate}`;
            const issueWidth = boldFont.widthOfTextAtSize(issueText, 12);
            page.drawText(issueText, { x: width - 45 - issueWidth, y: height - 205, size: 12, font: boldFont });
            const validText = `Valid up to : ${validDate}`;
            const validWidth = boldFont.widthOfTextAtSize(validText, 12);
            page.drawText(validText, { x: width - 45 - validWidth, y: height - 220, size: 12, font: boldFont });
            page.drawImage(image, {
                x: (width - 70) / 2,
                y: height - headerHeight + 10,
                width: 70,
                height: 70,
            });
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
            drawHeader(page, width, height, licenseNumber, formattedDateOfIssue, formattedValidUpto);
            drawFooter(
                page,
                width,
                height,
                staffName,
                getDesignationFullForm(staffDesignation),
                formattedDateOfIssue,
                placeToDisplay
            );
            const headerHeight = 250;
            return { page, width, height, yPosition: height - headerHeight };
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

        const drawTextWithOverflow = (
            section: { page: PDFPage; width: number; height: number; yPosition: number },
            text: string,
            x: number,
            size = 12,
            font = regularFont,
            maxWidth = section.width - 100
        ): number => {
            const wrappedLines = wrapText(text, maxWidth, font, size);
            let currentY = section.yPosition;

            wrappedLines.forEach((line, lineIndex) => {
                if (currentY - size <= marginBottom) {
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
                    const totalWordWidth = words.reduce((sum, word) => sum + font.widthOfTextAtSize(word, size), 0);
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
        // New method to draw centered text with overflow handling
        const drawCenteredTextWithOverflow = (
            section: { page: PDFPage; width: number; height: number; yPosition: number },
            text: string,
            x: number, // Left margin (e.g., 50 for A4 with 50-point margins)
            size = 12,
            font: PDFFont,
            maxWidth = section.width - 100, // 595 - 50 - 50 = 495 points
            marginBottom = 180
        ): number => {
            const wrappedLines = wrapText(text, maxWidth, font, size);
            let currentY = section.yPosition;

            wrappedLines.forEach((line) => {
                // Check if we need a new page
                if (currentY - size <= marginBottom) {
                    const newPage = addNewPage();
                    section.page = newPage.page;
                    section.width = newPage.width;
                    section.height = newPage.height;
                    currentY = newPage.yPosition;
                }

                // Calculate the width of the line to center it
                const lineWidth = font.widthOfTextAtSize(line, size);
                const centerX = x + (maxWidth - lineWidth) / 2; // Center within maxWidth

                // Draw the line
                section.page.drawText(line, {
                    x: centerX,
                    y: currentY,
                    size,
                    font,
                    color: rgb(0, 0, 0),
                });

                // Update y-position (line height = font size + 2-point gap)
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
                    let textY = y - 15;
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

        const drawPersonResponsibleTable = (
            page: PDFPage,
            yPosition: number,
            personResponsible: any[]
        ): { page: PDFPage; yPosition: number } => {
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
                Math.max(
                    ...row.map(
                        (cell, colIndex) => wrapText(cell?.toString(), columnWidths[colIndex] - 10, regularFont, 10).length
                    )
                ) *
                lineHeight +
                10;

            const drawHeaders = (y: number, page: PDFPage) => {
                page.drawRectangle({
                    x: tableStartX,
                    y: y - (calculateRowHeight(headers) + 10),
                    width: tableWidth,
                    height: calculateRowHeight(headers) + 10,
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
                        textY -= lineHeight - 5;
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

            if (currentY - calculateRowHeight(headers) <= marginBottom) {
                const newPage = addNewPage();
                page = newPage.page;
                currentY = newPage.yPosition;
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
                if (currentY - rowHeight <= marginBottom) {
                    page.drawLine({
                        start: { x: tableStartX, y: currentY },
                        end: { x: tableStartX + tableWidth, y: currentY },
                        thickness: 1,
                        color: rgb(0, 0, 0),
                    });

                    const newPage = addNewPage();
                    page = newPage.page;
                    currentY = drawHeaders(newPage.yPosition, page);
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
                    wrappedLines.forEach((line) => {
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

            return { page, yPosition: currentY };
        };


        const drawSourceOfSupplyTable = async (
            page: PDFPage,
            yPosition: number,
            formODetails: FormODetails[],
            formFDetails: FormFDetails[],
            formA2Details: FormA2Details[]
        ): Promise<{ page: PDFPage; yPosition: number }> => {
            let licenseNumbers = formODetails?.flatMap((acc) => acc.formOIssuerLicenseNumber)
            licenseNumbers = licenseNumbers
                ? [...licenseNumbers, ...formFDetails?.flatMap((acc) => acc.licensenumber)]
                : formFDetails?.flatMap((acc) => acc.licensenumber)
            const allLicenses = await findAllLicensesByLicenseNumbers(licenseNumbers, token as string)
            const sourceOfSupplyDataList: SourceOfSupplyData[] = []

            if (allLicenses) {
                // Helper to extract firm name safely
                const getFirmName = (licenseData: any): string => {
                    return (
                        licenseData?.businessDetails?.nameOfConcern ??
                        licenseData?.firmDetails?.firmName ??
                        licenseData?.firmName ??
                        "N/A"
                    )
                }

                // Helper to extract district name safely
                const getDistrict = (licenseData: any): string => {
                    const districtCode =
                        licenseData?.addressOfManufacturingUnit?.district ??
                        licenseData?.premisesAddress?.district ??
                        licenseData?.saleAddress?.district ??
                        null

                    return districtCode ? (getDistrictName(districtCode) ?? "N/A") : "N/A"
                }

                // Now your loop is clean and readable
                for (const r of allLicenses) {
                    const licenseData = r?.licenseData
                    console.log("license data in source of supply", JSON.stringify(r, null, 2))
                    sourceOfSupplyDataList.push({
                        firmName: getFirmName(licenseData),
                        district: getDistrict(licenseData),
                        licenseNumber: r.licenseNumber || "N/A",
                        validity: `${await formatDate(r.validity)}` || "N/A",
                    })
                }
            }

            // Array to store multiple source of supply entries
            const sourceOfSupplyData: SourceOfSupplyData[] = []
            sourceOfSupplyData.push(...sourceOfSupplyDataList)

            const sourceTableData: any[] = []
            // Add each record as a single column with comma-separated values
            sourceOfSupplyData?.forEach((item) => {
                const recordData = `M/s. ${capitalizeFirstLetter(item.firmName)}, ${capitalizeFirstLetter(
                    item?.district,
                )} (Dist.), License Number: ${item?.licenseNumber}, Valid up to: ${item?.validity}`
                sourceTableData.push([recordData])
            })

            if (formA2Details) {
                for (const item of formA2Details) {
                    const recordData = `M/s. ${capitalizeFirstLetter(item.firmName)}, ${capitalizeFirstLetter(
                        item?.selectState,
                    )}, License Number: ${item?.formA2License}, Valid up to: ${await formatDate(item?.dateOfValidity)}`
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
            sourceTableData.forEach((row, index) => {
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

            return { page, yPosition: currentY - 20 } // Return with some spacing after table
        }
        const formatAddress = (applicantAddress: any) => {
            if (!applicantAddress) return '';
            const formattedAddress = [
                applicantAddress.doorNo,
                applicantAddress.location,
                applicantAddress.vtc ? getVillageName(applicantAddress?.district, applicantAddress.mmc, applicantAddress.vtc) : '',
                applicantAddress.mmc ? getMandalName(applicantAddress?.district, applicantAddress.mmc) : '',
                applicantAddress?.district ? getDistrictName(applicantAddress?.district) : '',
                applicantAddress.state ? applicantAddress.state : 'Andhra Pradesh',
                applicantAddress.pinCode,
            ]
                .filter(Boolean)
                .join(', ');
            return formattedAddress;
        };

        const staffName = staff?.name ?? 'Unknown Staff';
        let staffDesignation = staff?.username?.split('_')[0] ?? 'Unknown Designation';
        if (staffDesignation === 'CDA') {
            staffDesignation = 'Director of Agriculture';
        }
        // const date = await formatDate(new Date());

        // Page 1
        let page1 = addNewPage();
        // drawImage(page1.page, page1.width, page1.height, page1.yPosition);
        // page1.yPosition -= 40;
        let amendmentNo = await getApprovedAmendmentApplicationsCountByLicenseId(id, token);
        page1.yPosition = drawTextWithOverflow(page1, `Amendment No: ${amendmentNo + 1}`, 50, 13, boldFont);
        // page1.yPosition = drawProductDetailsTableHeader(page1.page, page1.yPosition);
        // page1.yPosition = drawTextWithOverflow(
        //     page1,
        //     // "FORM 'F'",
        //     application.applicationForm.subCategory === SubCategory.MANUFACTURING_F_LICENSE ? "FORM 'F'" : "FORM 'A2'",
        //     page1.width / 2 - boldFont.widthOfTextAtSize(application.applicationForm.subCategory === SubCategory.MANUFACTURING_F_LICENSE ? "FORM 'F'" : "FORM 'A2'", 14) / 2,
        //     14,
        //     boldFont
        // );
        // page1.yPosition = drawTextWithOverflow(
        //     page1,
        //     '[See Clause 15(2) and 18(2)]',
        //     page1.width / 2 - boldFont.widthOfTextAtSize('[See Clause 15(2) and 18(2)]', 14) / 2,
        //     14,
        //     boldFont
        // );
        page1.yPosition -= 20
        // ChangeInNameOfManufacturingUnit amendment part
        //
        const isManufacturing = applicationForm.category === Category.MANUFACTURING && (applicationForm.subCategory === SubCategory.MANUFACTURING_F_LICENSE || applicationForm.subCategory === SubCategory.MANUFACTURING_A2_LICENSE)
        if (amendmentsList.includes('Change in Name of Manufacturing Unit') || amendmentsList.includes('Change of Sale Unit Name')) {
            const newManufacturingUnitName = amendmentData.changeInNameOfManufacturingUnit.proposedName;
            console.log('newManufacturingUnitNamenewManufacturingUnitName', newManufacturingUnitName)
            page1.yPosition = drawTextWithOverflow(page1, `Amendment in Change of ${isManufacturing ? 'Manufacturing' : 'Sale'} Unit Name:`, 50, 13, boldFont);
            page1.yPosition -= 20;
            page1.yPosition = drawTextWithOverflow(
                page1,
                `New ${isManufacturing ? 'Manufacturing' : 'Sale'} Unit Name`,
                page1.width / 2 - boldFont.widthOfTextAtSize(`New ${isManufacturing ? 'Manufacturing' : 'Sale'} Unit Name`, 13) / 2,
                13,
                boldFont
            );
            page1.yPosition = drawTextWithOverflow(
                page1,
                `M/S ${newManufacturingUnitName}`,
                page1.width / 2 - boldFont.widthOfTextAtSize(`M/S ${newManufacturingUnitName}`, 13) / 2,
                13,
                boldFont
            );
        }

        /*
        ChangeInAddressOfManufacturingDetails amendment part
        
        */
        if (amendmentsList.includes('Change in Address of Manufacturing Details') || amendmentsList.includes('Change in Address of Sale Unit Details')) {
            page1.yPosition -= 20;
            page1.yPosition = drawTextWithOverflow(page1, `Amendment in ${isManufacturing ? 'Manufacturing' : 'Sale'} Unit Address:`, 50, 13, boldFont);
            page1.yPosition = drawTextWithOverflow(
                page1,
                `New ${isManufacturing ? 'Manufacturing' : 'Sale'} Unit Address`,
                page1.width / 2 - boldFont.widthOfTextAtSize(`New ${isManufacturing ? 'Manufacturing' : 'Sale'} Unit Address`, 13) / 2,
                13,
                boldFont
            );
            const manufacturingUniteAddress = amendmentData.changeInAddressOfManufacturingDetails.proposedManufaturingAddress;
            const village = capitalizeFirstLetter(
                manufacturingUniteAddress?.district && manufacturingUniteAddress.mmc && manufacturingUniteAddress.vtc
                    ? getVillageName(
                        manufacturingUniteAddress?.district,
                        manufacturingUniteAddress.mmc,
                        manufacturingUniteAddress.vtc
                    )
                    : null
            );
            const mandal = capitalizeFirstLetter(
                manufacturingUniteAddress?.district && manufacturingUniteAddress.mmc
                    ? getMandalName(manufacturingUniteAddress?.district, manufacturingUniteAddress.mmc)
                    : null
            );
            const subdivision = capitalizeFirstLetter(
                manufacturingUniteAddress?.district && manufacturingUniteAddress.subDivision
                    ? getSubDivisionName(manufacturingUniteAddress?.district, manufacturingUniteAddress.subDivision)
                    : null
            );
            const district = capitalizeFirstLetter(getDistrictName(manufacturingUniteAddress?.district));
            const doorNoChunks: TextChunk[] = [
                { text: 'House No', font: boldFont, xPosition: 100 },
                { text: ':', font: boldFont, xPosition: 190 },
                { text: ` ${capitalizeFirstLetter(manufacturingUniteAddress.doorNo)}`, font: regularFont, xPosition: 210 },
            ];
            const streetChunks: TextChunk[] = [
                { text: 'Street Name', font: boldFont, xPosition: 100 },
                { text: ':', font: boldFont, xPosition: 190 },
                { text: ` ${capitalizeFirstLetter(manufacturingUniteAddress.location)}`, font: regularFont, xPosition: 210 },
            ];
            const villageChunks: TextChunk[] = [
                { text: 'Village', font: boldFont, xPosition: 100 },
                { text: ':', font: boldFont, xPosition: 190 },
                { text: ` ${village || 'Not Avilable'}`, font: regularFont, xPosition: 210 },
            ];
            const mandalChunks: TextChunk[] = [
                { text: 'Mandal', font: boldFont, xPosition: 100 },
                { text: ':', font: boldFont, xPosition: 190 },
                { text: ` ${mandal || 'Not Avilable'}`, font: regularFont, xPosition: 210 },
            ];
            const subDivisionChunks: TextChunk[] = [
                { text: 'Sub Division', font: boldFont, xPosition: 100 },
                { text: ':', font: boldFont, xPosition: 190 },
                { text: ` ${subdivision || 'Not Avilable'}`, font: regularFont, xPosition: 210 },
            ];

            const districtChunks: TextChunk[] = [
                { text: 'District', font: boldFont, xPosition: 100 },
                { text: ':', font: boldFont, xPosition: 190 },
                { text: ` ${district || 'Not Avilable'}`, font: regularFont, xPosition: 210 },
            ];
            let res = drawMixedText(page1, doorNoChunks, 13);
            page1.yPosition = res.yPosition;
            page1.page = res.page;
            res = drawMixedText(page1, streetChunks, 13);
            page1.yPosition = res.yPosition;
            page1.page = res.page;
            res = drawMixedText(page1, villageChunks, 13);
            page1.yPosition = res.yPosition;
            page1.page = res.page;
            res = drawMixedText(page1, mandalChunks, 13);
            page1.yPosition = res.yPosition;
            page1.page = res.page;
            res = drawMixedText(page1, subDivisionChunks, 13);
            page1.yPosition = res.yPosition;
            page1.page = res.page;
            res = drawMixedText(page1, districtChunks, 13);
            page1.yPosition = res.yPosition;
            page1.page = res.page;
        }
        /*
        ChangeInResponsiblePerson amendment part
        */
        if (amendmentsList.includes('Change in Responsible Person')) {
            console.log('inside change in responsible person');
            page1.yPosition -= 20;
            page1.yPosition = drawTextWithOverflow(page1, `Amendment in Person Responsible:`, 50, 13, boldFont);
            page1.yPosition = drawTextWithOverflow(
                page1,
                'New Person Responsible Details:',
                page1.width / 2 - boldFont.widthOfTextAtSize('New Person Responsible Details:', 13) / 2,
                13,
                boldFont
            );
            const personResponsible = amendmentData.changeInResponsiblePerson?.newPerson || [];

            let res = drawPersonResponsibleTable(page1.page, page1.yPosition, personResponsible);
            page1.yPosition = res.yPosition;
            page1.page = res.page;
        }

        /*
        ChangeInChemistDetails amendment part
        
        */
        if (amendmentsList.includes('Change in Chemist Details')) {
            const chemistDetails = amendmentData.changeInChemistDetails?.newChemist || [];

            page1.yPosition -= 20;
            page1.yPosition = drawTextWithOverflow(page1, `Amendment in Change of Chemist:`, 50, 13, boldFont);
            page1.yPosition = drawTextWithOverflow(
                page1,
                'New Chemist Details:',
                page1.width / 2 - boldFont.widthOfTextAtSize('New Chemist Details:', 13) / 2,
                13,
                boldFont
            );
            let res = drawPersonResponsibleTable(page1.page, page1.yPosition, chemistDetails);
            page1.yPosition = res.yPosition;
            page1.page = res.page;
        }

        /*
        AdditionOfStorageUnit amendment part
        */
        if (amendmentsList.includes('Addition of Storage Unit')) {
            const storageAddress: Address[] = amendmentData.additionOfStorageUnit?.storageAddress || [];
            console.log('storageAddressstorageAddress', storageAddress);
            const storageAddressTableData = generateStorageAddressTableData(storageAddress);
            console.log('storageAddressTableDatastorageAddressTableData', storageAddressTableData);
            page1.yPosition -= 20;
            page1.yPosition = drawTextWithOverflow(page1, `Additional Godown Addresses:`, 50, 13, boldFont);

            page1 = drawTable(page1, page1.yPosition, storageAddressTableData, regularFont, boldFont, [95, 100, 80, 80, 80, 80]);
        }
        /*
        AdditionOfFertilizer amendment part
        */

        if (amendmentsList.includes('Addition of Fertilizers') && applicationForm.subCategory === SubCategory.MANUFACTURING_F_LICENSE) {
            const productWithOtherThanAP = amendmentData.additionOfFertilizers?.productWithOtherThanAP || [];
            const productWithInAPStore = amendmentData.additionOfFertilizers?.productWithInAPStore || [];
            const unitVillage = capitalizeFirstLetter(
                premisesAddress?.district && premisesAddress.mmc && premisesAddress.vtc
                    ? getVillageName(premisesAddress?.district, premisesAddress.mmc, premisesAddress.vtc)
                    : null
            );
            const unitMandal = capitalizeFirstLetter(
                premisesAddress?.district && premisesAddress.mmc
                    ? getMandalName(premisesAddress?.district, premisesAddress.mmc)
                    : null
            );
            const unitDistrict = capitalizeFirstLetter(getDistrictName(premisesAddress?.district));
            const firmName = `${companyName}, ${unitVillage}(V), ${unitMandal}(M), ${unitDistrict}(DIST)`;
            page1.yPosition = drawCenteredTextWithOverflow(page1, `List of Products of M/S ${firmName}`, 50, 13, boldFont);
            page1.yPosition -= 20;

            if (productWithInAPStore.length > 0) {
                page1.yPosition = drawTextWithOverflow(
                    page1,
                    'Andhra Pradesh Fertilizer Grades',
                    page1.width / 2 - boldFont.widthOfTextAtSize('Andhra Pradesh Fertilizer Grades', 14) / 2,
                    14,
                    boldFont
                );
                page1.yPosition -= 10;
                const apTableMap = await getProductTableDataMap(productWithInAPStore);
                for (const [key, value] of apTableMap) {
                    if (page1.yPosition - 50 <= marginBottom) {
                        page1 = addNewPage();
                    }
                    page1.yPosition = drawTextWithOverflow(
                        page1,
                        key,
                        page1.width / 2 - boldFont.widthOfTextAtSize(key, 14) / 2,
                        14,
                        boldFont
                    );
                    page1 = drawTable(page1, page1.yPosition, value, regularFont, boldFont, [50, 200, 265]);
                    page1.yPosition -= 20;
                }
                page1.yPosition -= 20;
            }

            if (productWithOtherThanAP.length > 0) {
                if (page1.yPosition - 50 <= marginBottom) {
                    page1 = addNewPage();
                }
                page1.yPosition = drawTextWithOverflow(
                    page1,
                    'Other State Fertilizer Grades',
                    page1.width / 2 - boldFont.widthOfTextAtSize('Other State Fertilizer Grades', 14) / 2,
                    14,
                    boldFont
                );
                const productsTableMap = await getProductTableDataMap(productWithOtherThanAP);
                for (const [key, value] of productsTableMap) {
                    if (page1.yPosition - 50 <= marginBottom) {
                        page1 = addNewPage();
                    }
                    page1.yPosition = drawTextWithOverflow(
                        page1,
                        key,
                        page1.width / 2 - boldFont.widthOfTextAtSize(key, 14) / 2,
                        14,
                        boldFont
                    );
                    page1 = drawTable(page1, page1.yPosition, value, regularFont, boldFont, [50, 200, 250]);
                    page1.yPosition -= 20;
                }
                page1.yPosition -= 30;
            }
        }

        /*
        additionOfA2Products amendment part
        */const allGrades = await findAllFertilizersGrades(true);
        const idToName: Record<string, string> = {};
        allGrades?.forEach((grade) => {
            idToName[grade.id] = grade.name; // Map grade ID to grade name
        });

        if (amendmentsList.includes('Addition of Fertilizers (Products)')) {
            const additionOfA2Products = amendmentData.additionOfA2Products?.productDetails || [];

            console.log('inside additionOfA2Products');
            const productToGradesMap: Record<string, string[]> = {};
            if (additionOfA2Products && Array.isArray(additionOfA2Products)) {
                additionOfA2Products?.forEach((product) => {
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
            const unitVillage = capitalizeFirstLetter(
                premisesAddress?.district && premisesAddress?.mmc && premisesAddress?.vtc
                    ? getVillageName(premisesAddress?.district, premisesAddress?.mmc, premisesAddress?.vtc)
                    : null
            );
            const unitMandal = capitalizeFirstLetter(
                premisesAddress?.district && premisesAddress?.mmc
                    ? getMandalName(premisesAddress?.district, premisesAddress?.mmc)
                    : null
            );
            const unitDistrict = capitalizeFirstLetter(getDistrictName(premisesAddress?.district));
            console.log(unitDistrict, "unitDistrictunitDistrict", unitMandal, unitVillage);
            const firmName = `${companyName}, ${unitVillage}(V), ${unitMandal}(M), ${unitDistrict}(DIST)`;
            page1.yPosition -= 10;
            page1.yPosition = drawCenteredTextWithOverflow(page1, `List of Products of M/S ${firmName}`, 50, 13, boldFont);
            page1.yPosition -= 20;
            console.log(firmName, "firmNamefirmNamefirmName");
            console.log(additionOfA2Products, "additionOfA2ProductsadditionOfA2Products", additionOfA2Products.length);
            if (additionOfA2Products.length > 0) {
                let res = drawGroupedProductTable(
                    page1.page,
                    page1.yPosition,
                    productTableData,
                    ['Product Name', 'Specification', 'Source Type'],
                    boldFont,
                    regularFont,
                    addNewPage,
                    marginBottom,
                    8
                )
                page1.page = res.page;
                page1.yPosition = res.yPosition;
                page1.yPosition -= 20;
            }
        }


        if (
            amendmentsList.includes('Addition of Fertilizers Based on Forms') ||
            (
                amendmentsList.includes('Addition of Fertilizers') &&
                applicationForm.type === Type.AMMENDMENT &&
                (
                    (
                        applicationForm.category === Category.WHOLESALE &&
                        [
                            SubCategory.WHOLESALE_STATE,

                        ].includes(applicationForm.subCategory)
                    )
                )
            )
        ) {
            console.log('inside additionOfFertilizersBasedOnForms');
            const formFDetails = amendmentData.additionOfFertilizersBasedOnForms?.formFDetails || [];
            const importedProducts = amendmentData.additionOfFertilizersBasedOnForms?.importedProducts || [];
            const formA2Details = amendmentData.additionOfFertilizersBasedOnForms?.formA2Details || [];
            const formODetails = amendmentData.additionOfFertilizersBasedOnForms?.formODetails || [];
            let licenseNumbers = formODetails?.flatMap((acc) => acc.formOIssuerLicenseNumber);
            licenseNumbers = licenseNumbers
                ? [...licenseNumbers, ...formFDetails?.flatMap((acc) => acc.licensenumber)]
                : formFDetails?.flatMap((acc) => acc.licensenumber);
            let allLicenses = await findAllLicensesByLicenseNumbers(licenseNumbers, token as string);

            if (formFDetails.length > 0) {
                for (const formFDetail of formFDetails) {
                    const license = allLicenses.find((license) => license.licenseNumber === formFDetail.licensenumber);
                    console.log('license', license);
                    if (license) {
                        let firmName = await getFirmName(license.licenseData);
                        let distName = getDistrictName(license?.licenseData?.addressOfManufacturingUnit?.district) ||
                            getDistrictName(license?.licenseData?.premisesAddress?.district) ||
                            'N/A'
                        let validity = license.validity ?? 'N/A';
                        const categoryAndGrades = await extractProductDetailsFromLicense(license.licenseData);
                        if (categoryAndGrades) {

                            const categoryToGradeNames = await createCategoryToGradeNamesMap(categoryAndGrades, idToName);
                            const formFDetailsTableData = await createProductTableDataFromCategoryMap(categoryToGradeNames);
                            drawCenteredTextWithOverflow(
                                page1,
                                `LIST OF PRODUCTS BY M/S.${firmName ? firmName?.toLocaleUpperCase() : ''}, ${distName?.toLocaleUpperCase()} (Dist.), License Number: ${formFDetail.licensenumber?.toLocaleUpperCase()}, Valid up to: ${await formatDate(validity)}`,
                                50,
                                12,
                                boldFont
                            );
                            let res = drawGroupedProductTable(
                                page1.page,
                                page1.yPosition,
                                formFDetailsTableData,
                                ['Product Name', 'Specification', 'Source Type'],
                                boldFont,
                                regularFont,
                                addNewPage,
                                marginBottom,
                                8
                            );
                            page1.page = res.page;
                            page1.yPosition = res.yPosition;
                            page1.yPosition -= 25;
                        }
                    }
                }
                page1.yPosition -= 20;
            }

            if (importedProducts.length > 0) {
                if (page1.yPosition - 50 <= marginBottom) {
                    page1 = addNewPage();
                }
                // This ensures consistent table structure and rendering
                const importedProductsTableData: Array<{ productName: string; gradeName: string; sourceType: string }> = [];
                if (importedProducts && Array.isArray(importedProducts)) {
                    importedProducts?.forEach((importedProduct) => {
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
                page1.yPosition = drawTextWithOverflow(
                    page1,
                    'The Following Imported Products are included in the A.L :',
                    page1.width / 2 - boldFont.widthOfTextAtSize('The Following Imported Products are included in the A.L :', 14) / 2,
                    14,
                    boldFont
                );
                let res = drawGroupedProductTable(
                    page1.page,
                    page1.yPosition,
                    importedProductsTableData,
                    ['Product Name', 'Specification', 'Source Type'],
                    boldFont,
                    regularFont,
                    addNewPage,
                    marginBottom,
                    8
                );
                page1.page = res.page;
                page1.yPosition = res.yPosition;
                page1.yPosition -= 30;
            }
            if (formODetails.length > 0) {
                for (const formODetail of formODetails) {
                    const license = allLicenses.find((license) => license.licenseNumber === formODetail.formOIssuerLicenseNumber);
                    if (license) {
                        let firmName = await getFirmName(license.licenseData);
                        let distName = getDistrictName(license?.licenseData?.addressOfManufacturingUnit?.district) ||
                            getDistrictName(license?.licenseData?.premisesAddress?.district) ||
                            'N/A'

                        let validity = license.validity ?? 'N/A';
                        const categoryAndGrades = await extractProductDetailsFromLicense(license.licenseData);
                        if (categoryAndGrades) {
                            const categoryToGradeNames = await createCategoryToGradeNamesMap(categoryAndGrades, idToName);
                            const formODetailsTableData = await createProductTableDataFromCategoryMap(categoryToGradeNames);
                            drawCenteredTextWithOverflow(
                                page1,
                                `LIST OF PRODUCTS BY M/S.${firmName?.toLocaleUpperCase()}, ${distName?.toLocaleUpperCase()}, License Number: ${formODetail.formOIssuerLicenseNumber?.toLocaleUpperCase()}, Valid up to: ${await formatDate(validity)}`,
                                50,
                                12,
                                boldFont
                            );
                            let res = drawGroupedProductTable(
                                page1.page,
                                page1.yPosition,
                                formODetailsTableData,
                                ['Product Name', 'Specification', 'Source Type'],
                                boldFont,
                                regularFont,
                                addNewPage,
                                marginBottom,
                                8
                            );
                            page1.page = res.page;
                            page1.yPosition = res.yPosition;
                            page1.yPosition -= 25;
                        }
                    }
                }
            }
            if (formA2Details.length > 0) {
                if (page1.yPosition - 50 <= marginBottom) {
                    page1 = addNewPage();
                }
                // page1.yPosition = drawTextWithOverflow(
                //     page1,
                //     'Form-A2 Fertilizer Grades (Other State)',
                //     page1.width / 2 - boldFont.widthOfTextAtSize('Form-A2 Fertilizer Grades (Other State)', 14) / 2,
                //     14,
                //     boldFont
                // );
                const allALicenseNumbers = formA2Details.map((item) => item.formA2License);
                const allFormALicenses = await findAllOtherStateA2LicensesByLicenseNumbers(allALicenseNumbers);

                for (const formA2Detail of formA2Details) {
                    const license = allFormALicenses?.find(license => license.licenseNumber === formA2Detail.formA2License)
                    if (license) {
                        let firmName = license.firmName ?? 'N/A'
                        let district = license.manufacturingUnitAddress?.district ?? 'N/A'
                        let distName = ''
                        if (district) {
                            distName = getDistrictName(district) as string || district || 'N/A'
                        }
                        let validity = license.licenseValidity ?? 'N/A'
                        drawCenteredTextWithOverflow(
                            page1,
                            `LIST OF PRODUCTS BY  M/S.${firmName?.toLocaleUpperCase()}, ${distName?.toLocaleUpperCase()}, License Number: ${formA2Detail.formA2License?.toLocaleUpperCase()}, Valid up to: ${await formatDate(validity)}`, 50,
                            12,
                            boldFont
                        )
                        const categoryAndGrades = await extractProductDetailsFromLicense(license)
                        if (categoryAndGrades) {
                            const categoryToGradeNames = await createCategoryToGradeNamesMap(categoryAndGrades, idToName)
                            const formA2DetailsTableData = await createProductTableDataFromCategoryMap(categoryToGradeNames)

                            let res = drawGroupedProductTable(
                                page1.page,
                                page1.yPosition,
                                formA2DetailsTableData,
                                ['Product Name', 'Specification', 'Source Type'],
                                boldFont,
                                regularFont,
                                addNewPage,
                                marginBottom,
                                8
                            );
                            page1.page = res.page;
                            page1.yPosition = res.yPosition;
                            page1.yPosition -= 25;;
                        }
                    }
                }
            }
        }


        const isWholesaleDistOrDiv = applicationForm.category === Category.WHOLESALE &&
            (
                applicationForm.subCategory === SubCategory.WHOLESALE_DISTRICT ||
                applicationForm.subCategory === SubCategory.WHOLESALE_DIVISIONAL
            )

        if (
            amendmentsList.includes('Addition of Fertilizers') &&
            (isWholesaleDistOrDiv || applicationForm.category === Category.RETAIL)

        ) {
            console.log('inside additionOfFertilizersBasedOnForms');
            const formFDetails = amendmentData.additionOfFertilizersBasedOnForms?.formFDetails || [];
            const importedProducts = amendmentData.additionOfFertilizersBasedOnForms?.importedProducts || [];
            const formA2Details = amendmentData.additionOfFertilizersBasedOnForms?.formA2Details || [];
            const formODetails = amendmentData.additionOfFertilizersBasedOnForms?.formODetails || [];
            page1.yPosition -= 20
            page1.yPosition = drawTextWithOverflow(page1, `Type of Fertilizers : `, 50, 14, boldFont);

            let res = await drawSourceOfSupplyTable(page1.page, page1.yPosition, formODetails, formFDetails, formA2Details)
            page1.page = res.page;
            page1.yPosition = res.yPosition;
            if (importedProducts.length > 0) {
                if (page1.yPosition - 50 <= marginBottom) {
                    page1 = addNewPage();
                }
                // This ensures consistent table structure and rendering
                const importedProductsTableData: Array<{ productName: string; gradeName: string; sourceType: string }> = [];
                if (importedProducts && Array.isArray(importedProducts)) {
                    importedProducts?.forEach((importedProduct) => {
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
                page1.yPosition -= 20
                page1.yPosition = drawTextWithOverflow(
                    page1,
                    'The Following Imported Products are included in the A.L :',
                    page1.width / 2 - boldFont.widthOfTextAtSize('The Following Imported Products are included in the A.L :', 14) / 2,
                    14,
                    boldFont
                );
                let res = drawGroupedProductTable(
                    page1.page,
                    page1.yPosition,
                    importedProductsTableData,
                    ['Product Name', 'Specification', 'Source Type'],
                    boldFont,
                    regularFont,
                    addNewPage,
                    marginBottom,
                    8
                );
                page1.page = res.page;
                page1.yPosition = res.yPosition;
                page1.yPosition -= 30;
            }
        }
        /*
        DELETION_OF_STORAGE_UNIT amendment part
        */
        if (amendmentsList.includes('Deletion of Storage Unit')) {
            const deletedStorageAddress: Address[] = amendmentData.deletionOfStorageUnit?.choosedStorageAddress || [];

            page1.yPosition -= 20;
            page1.yPosition = drawTextWithOverflow(page1, `Deleted Godown Addresses:`, 50, 13, boldFont);
            const deletedStorageAddressTableData = generateStorageAddressTableData(deletedStorageAddress);

            page1 = drawTable(
                page1,
                page1.yPosition,
                deletedStorageAddressTableData,
                regularFont,
                boldFont,
                [95, 100, 80, 80, 80, 80]
            );
        }
        const pdfBytes = await pdfDoc.save();
        if (isPreview) {
            return pdfBytes
        }
        const pdfBBuffer = Buffer.from(pdfBytes);
        const response = await getHashXML(pdfBBuffer, '1', appLicenseId);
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
