'use server';

import { PDFDocument, PDFImage, PDFPage, rgb, StandardFonts } from 'pdf-lib';
import fs from 'fs/promises';
import { Address } from '@/sharedinterfaces/address/address.interface';
import { PesticidesFormPdfWithData } from '@/sharedinterfaces/additionalInterfaces/formPdfWithData.interface';
import { formatSerialRanges, formattedDate, getDistrictName, getMandalName, getSubDivisionName, getVillageName, toUpperCaseText } from '@/components/utils/helpers';
import { Document } from '@/sharedinterfaces/document/document.interface';
import { savePdf } from '@/components/utils/getPdf';
import {
    findPesticideMarketingByOthersApplicationById,
    updatePesticideMarketingByOthersApplication,
} from '@/actions/pesticides/state/marketing/own-products-marketing-by-others/pesticideMarketingByOthersApplication';
import { Qualification } from '@/sharedinterfaces/pesticides/qualification.interface';
import { findLicenseByID, updateLicensebyLicenseId } from '@/actions/license/license';
import { ManufacturingUnitDetails } from '@/sharedinterfaces/pesticides/marketing/manufacturingUnitDetails.interface';
import { Person } from '@/sharedinterfaces/person/person.interface';
import { DistributorDetails } from '@/sharedinterfaces/additionalInterfaces/distributorDetails';

export const generatePesticidesMarketingByOthersFinalPreview = async (id: string, token: string, isLegacy?: boolean) => {
    let formData;
    let application;
    let license;
    if (isLegacy === true) {
        license = await findLicenseByID(id);
        if (license) {
            formData = JSON.parse(JSON.stringify(license.licenseData));
        }
    } else {
        application = await findPesticideMarketingByOthersApplicationById(id, token);
        formData = application.formData;
    }
    if (!formData) return null;

    const lineHeight = 18;
    const marginBottom = 50;

    // Create separate PDF documents for each section
    const principalCertificatePdf = await PDFDocument.create();
    const marketingEndorsementPdf = await PDFDocument.create();
    const annexurePdf = await PDFDocument.create();

    // Embed fonts
    const regularFont = await principalCertificatePdf.embedFont(StandardFonts.TimesRoman);
    const boldFont = await principalCertificatePdf.embedFont(StandardFonts.TimesRomanBold);
    const marketRegFont = await marketingEndorsementPdf.embedFont(StandardFonts.TimesRoman);
    const marketBoldFont = await marketingEndorsementPdf.embedFont(StandardFonts.TimesRomanBold);
    const annxRegFont = await annexurePdf.embedFont(StandardFonts.TimesRoman);
    const annxBoldFont = await annexurePdf.embedFont(StandardFonts.TimesRomanBold);
    // Load and embed the image
    const imageBytes = await fs.readFile('./public/assets/ap-logo-new.png');
    const image = await principalCertificatePdf.embedPng(imageBytes);
    const meImage = await marketingEndorsementPdf.embedPng(imageBytes);

    const annexureImage = await annexurePdf.embedPng(imageBytes);

    let currentY = 750; // Starting Y position (adjust based on your PDF layout)

    // Helper function to create a page with common setup
    const createPage = async (pdfDoc: PDFDocument) => {
        const page = pdfDoc.addPage([800, 842]);
        const { width, height } = page.getSize();

        return { page, width, height, regularFont, boldFont };
    };
    const addNewPage = (pdfDoc: PDFDocument): { page: PDFPage; yPosition: number } => {
        const newPage = pdfDoc.addPage([800, 842]);
        const { height } = newPage.getSize();
        return { page: newPage, yPosition: height - 50 }; // Return both the new page and initial yPosition
    };

    // Principal Certificate PDF
    const principalCertificatePage = await createPage(principalCertificatePdf);
    let { page: pcPage, width: pcWidth, height: pcHeight } = principalCertificatePage;
    let pcYPosition = pcHeight - 50;
    // Marketing Endorsement PDF
    const marketingEndorsementPage = await createPage(marketingEndorsementPdf);
    let { page: mePage, width: meWidth, height: meHeight } = marketingEndorsementPage;
    let meYPosition = meHeight - 50;
    // Annexure PDF
    const annexurePage = await createPage(annexurePdf);
    let { page: annxPage, width: annexureWidth, height: annexureHeight } = annexurePage;
    let annxYPosition = annexureHeight - 50;
    // Reusable drawing functions (similar to original code)
    const drawImage = (image: PDFImage, page: PDFPage, height: number) => {
        const width = page.getWidth();
        page.drawImage(image, {
            x: (width - 50) / 2,
            y: height - 100,
            width: 50,
            height: 50,
        });
    };

    const drawText = (
        page: PDFPage,
        pdfDoc: PDFDocument,
        text: string,
        x: number,
        yPosition: number,
        size = 10,
        font = regularFont,
        maxWidth: number = pcWidth - 144
    ): { page: PDFPage; yPosition: number } => {
        if (yPosition <= marginBottom) {
            const { page: newPage, yPosition: newYPosition } = addNewPage(pdfDoc);
            page = newPage; // Update the page reference
            yPosition = newYPosition;
        }
        if (maxWidth) {
            const words = text.split(' ');
            let line = '';
            for (const word of words) {
                const testLine = line + word + ' ';
                const testWidth = font.widthOfTextAtSize(testLine, size);
                if (testWidth > maxWidth) {
                    if (yPosition <= marginBottom) {
                        const { page: newPage, yPosition: newYPosition } = addNewPage(pdfDoc);
                        page = newPage; // Update the page reference
                        yPosition = newYPosition;
                    }
                    page.drawText(line, { x, y: yPosition, size, font });
                    yPosition -= lineHeight;
                    line = word + ' ';
                } else {
                    line = testLine;
                }
            }
            if (line.trim().length > 0) {
                if (yPosition <= marginBottom) {
                    const { page: newPage, yPosition: newYPosition } = addNewPage(pdfDoc);
                    page = newPage; // Update the page reference
                    yPosition = newYPosition;
                }
                page.drawText(line, { x, y: yPosition, size, font });
                yPosition -= lineHeight;
            }
        } else {
            page.drawText(text, { x, y: yPosition, size, font });
            yPosition -= lineHeight;
        }
        return { page, yPosition };
    };

    const startX = 50;
    const defaultColumnWidths = [50, 250, 75, 70, 50];
    const pcTableWidths = [40, 100, 190, 80, 80, 70, 140];
    const pcTable2Widths = [40, 110, 100, 220, 150, 80];

    const wrapText = (text: string, maxWidth: number, font: any, fontSize: number): string[] => {
        if (!text || typeof text !== 'string') return [];

        // Clean text: replace all line breaks and tabs with space, collapse multiple spaces
        let cleanedText = text
            .replace(/\r\n/g, ' ')
            .replace(/\n/g, ' ')
            .replace(/\r/g, ' ')
            .replace(/\t/g, ' ')
            .replace(/\s+/g, ' ')
            .trim();

        if (cleanedText === '') return [];

        const lines: string[] = [];
        let currentLine = '';

        // Helper: add a word or segment only if it fits; otherwise push current line and start new
        const tryAddToLine = (segment: string): boolean => {
            const testLine = currentLine ? `${currentLine} ${segment}` : segment;
            if (font.widthOfTextAtSize(testLine, fontSize) <= maxWidth) {
                currentLine = testLine;
                return true;
            }
            return false;
        };

        // Helper: force split long word character by character
        const forceSplitWord = (word: string): string[] => {
            const segments: string[] = [];
            let segment = '';
            for (const char of word) {
                const testSegment = segment + char;
                if (font.widthOfTextAtSize(testSegment, fontSize) > maxWidth) {
                    if (segment) {
                        segments.push(segment);
                        segment = char;
                    } else {
                        // Single character already too wide (very rare with fontSize 10-12)
                        segments.push(char);
                        segment = '';
                    }
                } else {
                    segment = testSegment;
                }
            }
            if (segment) segments.push(segment);
            return segments;
        };

        const words = cleanedText.split(' ');

        for (const word of words) {
            if (word === '') continue;

            // If even the word alone doesn't fit → force split it
            if (font.widthOfTextAtSize(word, fontSize) > maxWidth) {
                const forcedSegments = forceSplitWord(word);

                for (const segment of forcedSegments) {
                    if (!tryAddToLine(segment)) {
                        if (currentLine) {
                            lines.push(currentLine.trim());
                            currentLine = '';
                        }
                        // Now try again with fresh line
                        if (font.widthOfTextAtSize(segment, fontSize) <= maxWidth) {
                            currentLine = segment;
                        } else {
                            // Extremely rare: single segment still too wide → just add it (will overflow slightly but unavoidable)
                            lines.push(segment);
                        }
                    }
                }
            } else {
                // Normal word: try to add to current line
                if (!tryAddToLine(word)) {
                    // Doesn't fit → push current line and start new with this word
                    if (currentLine) {
                        lines.push(currentLine.trim());
                    }
                    currentLine = word;
                }
            }
        }

        // Push remaining line
        if (currentLine.trim()) {
            lines.push(currentLine.trim());
        }

        return lines;
    };


    const drawTable = (
        page: PDFPage,
        pdfDoc: PDFDocument,
        startY: number,
        tableData: any[][],
        regularFont: any,
        boldFont: any,
        columnWidths: number[] = defaultColumnWidths,
        startX: number = 50
    ) => {
        let currentY = startY;
        const BODY_LINE_HEIGHT = 10;      // Reduced for 8pt font
        const HEADER_LINE_HEIGHT = 10;    // Same for consistency
        const VERTICAL_PADDING = 2;       // Slightly increased for breathing room

        const [headers, ...rows] = tableData;
        const tableWidth = columnWidths.reduce((a, b) => a + b, 0);

        // === Calculate Header Height ===
        const headerMaxLines = Math.max(
            ...headers.map((cell, i) => wrapText(cell?.toString() || '', columnWidths[i] - 16, boldFont, 8).length),
            1
        );
        const headerRowHeight = headerMaxLines * HEADER_LINE_HEIGHT + 2 * VERTICAL_PADDING;

        // === Body Row Height ===
        const getBodyRowHeight = (row: any[]) => {
            const maxLines = Math.max(
                ...row.map((cell, i) => wrapText(cell?.toString() || '', columnWidths[i] - 16, regularFont, 8).length),
                1
            );
            return maxLines * BODY_LINE_HEIGHT + 2 * VERTICAL_PADDING;
        };
        const rowHeights = rows.map(getBodyRowHeight);

        // === Draw Header Row ===
        const drawHeaderRow = (y: number): number => {
            if (y - headerRowHeight < marginBottom) {
                const { page: newPage, yPosition: newY } = addNewPage(pdfDoc);
                page = newPage;
                currentY = newY;
                y = currentY;
            }

            const topY = y;
            const bottomY = y - headerRowHeight;

            // Top and bottom border
            page.drawLine({ start: { x: startX, y: topY }, end: { x: startX + tableWidth, y: topY }, thickness: 1, color: rgb(0, 0, 0) });
            page.drawLine({ start: { x: startX, y: bottomY }, end: { x: startX + tableWidth, y: bottomY }, thickness: 1, color: rgb(0, 0, 0) });

            let x = startX;
            headers.forEach((header, i) => {
                const width = columnWidths[i];
                const lines = wrapText(header?.toString() || '', width - 16, boldFont, 8);

                const totalTextHeight = lines.length * HEADER_LINE_HEIGHT;
                let textY = topY - VERTICAL_PADDING - (headerRowHeight - totalTextHeight) / 2;

                lines.forEach((line) => {
                    const textWidth = boldFont.widthOfTextAtSize(line, 8);
                    const textX = x + (width - textWidth) / 2; // Centered horizontally

                    page.drawText(line, {
                        x: textX,
                        y: textY - 3, // Small tweak for visual centering at smaller size
                        size: 8,
                        font: boldFont,
                        color: rgb(0, 0, 0),
                    });
                    textY -= HEADER_LINE_HEIGHT;
                });

                // Vertical separator
                page.drawLine({ start: { x, y: topY }, end: { x, y: bottomY }, thickness: 0.5, color: rgb(0, 0, 0) });
                x += width;
            });

            // Rightmost vertical line
            page.drawLine({ start: { x, y: topY }, end: { x, y: bottomY }, thickness: 0.5, color: rgb(0, 0, 0) });

            return bottomY;
        };

        currentY = drawHeaderRow(currentY);

        // === Draw Body Rows ===
        let rowIndex = 0;
        while (rowIndex < rows.length) {
            const rowHeight = rowHeights[rowIndex];
            const nextY = currentY - rowHeight;

            if (nextY < marginBottom) {
                // Draw closing line for previous page's table
                page.drawLine({
                    start: { x: startX, y: currentY },
                    end: { x: startX + tableWidth, y: currentY },
                    thickness: 0.5,
                    color: rgb(0, 0, 0),
                });
                const { page: newPage, yPosition: newY } = addNewPage(pdfDoc);
                page = newPage;
                currentY = newY;
                currentY = drawHeaderRow(currentY); // Repeat header on new page
            }

            const topY = currentY;
            const bottomY = currentY - rowHeight;

            // Horizontal borders
            page.drawLine({ start: { x: startX, y: topY }, end: { x: startX + tableWidth, y: topY }, thickness: 0.5, color: rgb(0, 0, 0) });
            page.drawLine({ start: { x: startX, y: bottomY }, end: { x: startX + tableWidth, y: bottomY }, thickness: 0.5, color: rgb(0, 0, 0) });

            let x = startX;
            rows[rowIndex].forEach((cell, i) => {
                const width = columnWidths[i];
                const lines = wrapText(cell?.toString() || '', width - 16, regularFont, 8);

                const totalTextHeight = lines.length * BODY_LINE_HEIGHT;
                let textY = topY - VERTICAL_PADDING - (rowHeight - totalTextHeight) / 2;

                lines.forEach((line) => {
                    const textWidth = regularFont.widthOfTextAtSize(line, 8);
                    const textX = x + 8; // ~8px left padding (clean left-aligned)

                    page.drawText(line, {
                        x: textX,
                        y: textY - 3,
                        size: 8,
                        font: regularFont,
                        color: rgb(0, 0, 0),
                    });
                    textY -= BODY_LINE_HEIGHT;
                });

                // Vertical separator
                page.drawLine({ start: { x, y: topY }, end: { x, y: bottomY }, thickness: 0.5, color: rgb(0, 0, 0) });
                x += width;
            });

            // Rightmost line
            page.drawLine({ start: { x, y: topY }, end: { x, y: bottomY }, thickness: 0.5, color: rgb(0, 0, 0) });

            currentY = bottomY;
            rowIndex++;
        }

        // Final thick bottom border
        page.drawLine({
            start: { x: startX, y: currentY },
            end: { x: startX + tableWidth, y: currentY },
            thickness: 1,
            color: rgb(0, 0, 0),
        });

        return { page, currentY };
    };


    drawImage(image, pcPage, pcHeight);
    pcYPosition -= 75;
    // const manufactureUnitDetailsAplist = formData.manufacturingUnitWithinAp;
    // const manufactureUnitDetailsOtherthanAplist = formData.manufacturingUnitsOtherThanAp;
    // const coMarketingManufactureUnitDetails = formData.coMarketingbyOthersManufacturingUnit;

    // const mainManufactureUnitDetails = formData.mainManufacturingUnitWithinAp;
    const manufactureUnitDetailsAplist = (formData.manufacturingUnitWithinAp || []).filter(Boolean);
    const manufactureUnitDetailsOtherthanAplist = (formData.manufacturingUnitsOtherThanAp || []).filter(Boolean);
    const coMarketingUnits = (formData.coMarketingbyOthersManufacturingUnit || []).filter(Boolean);

    // === CRITICAL FIX: Only valid units with pesticides ===
    const allValidUnits = [
        ...manufactureUnitDetailsAplist,
        ...manufactureUnitDetailsOtherthanAplist,
        ...coMarketingUnits,
    ].filter((unit: ManufacturingUnitDetails): unit is ManufacturingUnitDetails =>
        !!unit &&
        !!unit.licenseNo &&
        Array.isArray(unit.pesticides) &&
        unit.pesticides.length > 0 &&
        unit.pesticides.some(p => p && p.name)
    );

    const responciblePersons = formData.chemistQualification;
    let responciblePersonString: string[] = [];
    responciblePersons?.forEach((responciblePerson :Person ) => {
        const response =
            ' ' + responciblePerson?.name + ', S/o ' + responciblePerson?.fatherName + ', ' + responciblePerson?.postalAddress;
        responciblePersonString.push(response);
    });
    let otherManufacturingUnitDetailsTableData: any[] = [];
    let ownManufacturingUnitDetailsTableData: any[] = [];
    // let annexureTableData: any[] = [];
    let marketingTableData: any[] = []
    let distributorsUnitsTableData: any[] = [];

    // let ownManufacturingTableData: any[] = [];
    // ownManufacturingTableData.push([
    //     'S.No',
    //     'Name of the Insecticides',
    //     'Address of the Manufacturing Premises',
    //     'License Number',
    //     'Date of Issue',
    //     'Valid upto',
    //     'Name and address of the licensing authority',
    // ]);
    marketingTableData.push([
        'Sl.No',
        'Name of the Insecticide',
        'CIB Reg & Date of Issue',
        'License Number',
        'Date of Issue',
        'Valid upto', ,
    ]);

    // Table headers
    otherManufacturingUnitDetailsTableData.push([
        'S.No',
        'Name of the Insecticide',
        'Name & Address of the Manufacturing Premises',
        'License No.',
        'Date of Issue',
        'Valid upto',
        'Name & Address of the Licensing Authority',
    ]);

    ownManufacturingUnitDetailsTableData.push([
        'S.No',
        'Name of the Insecticide',
        'Trade Name',
        ' Registration No. & Date of Issue',
        'Manufactured By',
        'Manufacturing License No. & Date of Issue',
        'Taluka & District',
    ]);

    distributorsUnitsTableData.push([
        'S.No',
        'Name of the Distributor',
        'complete address of the Distributor(s)',
        'license No.',
        'Date of Validity of the license/Valid from',
        'Complete address of the premises where the distributors in/are stocking the insectides',
    ]);

    // Build global product registry with continuous serial numbers
    const productRegistry = new Map<string, any>();
    let globalSerialNo = 1;

    const getProductKey = (p: any) => `${p.name}|||${p.tradeName || ''}`.trim();

    allValidUnits.forEach(unit => {
        (unit.pesticides ?? []).forEach((p: any) => {
            if (!p?.name) return;
            const key = getProductKey(p);
            if (!productRegistry.has(key)) {
                productRegistry.set(key, {
                    serialNo: globalSerialNo++,
                    name: p.name,
                    tradeName: p.tradeName || '-',
                    cibRegNo: p.cibrcRegistrationNo || 'N/A',
                    regDate: p.cibrcDateOfIssue || unit.dateofIssue || null,
                    manufacturedBy: new Set<string>(),
                    licenseNumbers: new Set<string>(),
                });
            }
            const entry = productRegistry.get(key)!;
            if (unit.firmName || unit.name) {
                entry.manufacturedBy.add(unit.firmName || unit.name || 'Unknown');
            }
            if (unit.licenseNo) {
                entry.licenseNumbers.add(unit.licenseNo);
            }
        });
    });

    // === Build Tables ===
    let ownManufacturingTableData: any[] = [
        ['S.No', 'Name of the Insecticides', 'Address of the Manufacturing Premises', 'License Number', 'Date of Issue', 'Valid upto', 'Name and address of the licensing authority'],
    ];

    let annexureTableData: any[] = [
        ['S.No.', 'Manufacturing licence Number.', 'Premises / address', 'Person responsible for Quality Control', 'Validity of P.C.', 'Products allowed'],
    ];

    let principalProductTable: any[] = [
        ['S.No', 'Name of the Insecticide', 'Trade Name', 'Registration No. & Date of Issue', 'Manufacturing License No. & Date of Issue', 'Taluka & District'],
    ];

    let ownManufacturingSerial = 1;
    let annexureSerial = 1;

    const getMatchingChemistsForUnit = (chemists: Qualification[], licenseNo: string): Qualification[] => {
        return chemists?.filter(c =>
            c.manufactureUnit?.includes(`(${licenseNo})`)
        ) || [];
    };

    allValidUnits.forEach(unit => {
        const productSerials = new Set<number>();
        (unit.pesticides ?? []).forEach((p: any) => {
            const key = getProductKey(p);
            const entry = productRegistry.get(key);
            if (entry) productSerials.add(entry.serialNo);
        });

        if (productSerials.size === 0) return;

        const sorted = Array.from(productSerials).sort((a, b) => a - b);
        const productsText = formatSerialRanges(sorted);

        // Own Manufacturing Table
        ownManufacturingTableData.push([
            (ownManufacturingSerial++).toString(),
            productsText,
            `${unit.firmName || unit.name || 'N/A'}, ${unit.address || ''}`.trim(),
            unit.licenseNo || 'N/A',
            formattedDate(unit.dateofIssue ?? ''),
            unit.validity === 'permanent' ? 'Permanent' : formattedDate(unit.validUpto ?? ''),
            `${unit.licenseAuthority || ''}, ${unit.licenseAuthorityAddress || ''}`.trim() || 'N/A',
        ]);

        // Annexure
        const chemists = getMatchingChemistsForUnit(formData.chemistQualification || [], unit.licenseNo ?? '');
        if (chemists.length > 0) {
            chemists.forEach(chemist => {
                annexureTableData.push([
                    (annexureSerial++).toString(),
                    unit.licenseNo,
                    `${unit.firmName || unit.name}, ${unit.address}`.trim(),
                    `${chemist.name}, S/o ${chemist.fatherName || ''}, ${chemist.postalAddress || ''}`.trim(),
                    unit.validity === 'permanent' ? 'Permanent' : formattedDate(unit.validUpto ?? ''),
                    productsText,
                ]);
            });
        } else {
            annexureTableData.push([
                (annexureSerial++).toString(),
                unit.licenseNo,
                `${unit.firmName || unit.name}, ${unit.address}`.trim(),
                'Not Provided',
                unit.validity === 'permanent' ? 'Permanent' : formattedDate(unit.validUpto ?? ''),
                productsText,
            ]);
        }
    });

    // Principal Certificate Product Table
    productRegistry.forEach(entry => {
        const manufacturers = Array.from(entry.manufacturedBy).join(' and ');
        const licenseDetails = Array.from(entry.licenseNumbers).map(ln => {
            const unit = allValidUnits.find(u => u.licenseNo === ln);
            const date = unit?.dateofIssue ? formattedDate(unit.dateofIssue) : 'N/A';
            return `${ln} (${date})`;
        }).join(', ') || 'N/A';

        const regDateStr = entry.regDate ? formattedDate(entry.regDate) : 'N/A';

        principalProductTable.push([
            entry.serialNo.toString(),
            entry.name,
            entry.tradeName === '-' ? '-' : entry.tradeName,
            `${entry.cibRegNo}, ${regDateStr}`,
            licenseDetails,
            'All Talukas and Districts in AP',
        ]);
    });

    let result = drawText(
        pcPage,
        principalCertificatePdf,
        'APPENDIX',
        pcWidth / 2 - boldFont.widthOfTextAtSize('APPENDIX', 14) / 2,
        pcYPosition,
        14,
        boldFont
    );
    pcPage = result.page; // Update the page reference
    pcYPosition = result.yPosition;
    result = drawText(
        pcPage,
        principalCertificatePdf,
        'PRINCIPAL CERTIFICATE',
        pcWidth / 2 - boldFont.widthOfTextAtSize('PRINCIPAL CERTIFICATE', 14) / 2,
        pcYPosition,
        14,
        boldFont
    );
    pcPage = result.page; // Update the page reference
    pcYPosition = result.yPosition;
    result = drawText(
        pcPage,
        principalCertificatePdf,
        'TO SELL INSECTICIDES IN THE STATE',
        pcWidth / 2 - boldFont.widthOfTextAtSize('TO SELL INSECTICIDES IN THE STATE', 14) / 2,
        pcYPosition,
        14,
        boldFont
    );
    pcPage = result.page; // Update the page reference
    pcYPosition = result.yPosition;
    result = drawText(
        pcPage,
        principalCertificatePdf,
        '(Clause (1) of Sub Rule (4A) of Rule 10',
        pcWidth / 2 - boldFont.widthOfTextAtSize('(Clause (1) of Sub Rule (4A) of Rule 10', 14) / 2,
        pcYPosition,
        14,
        boldFont
    );
    pcPage = result.page; // Update the page reference
    pcYPosition = result.yPosition;
    pcYPosition -= 20;
    const mainManufactureUnitDetails = formData.mainManufacturingUnitWithinAp;
    if(license?.licenseNumber) {
        result = drawText(
            pcPage,
            principalCertificatePdf,
            `License No: ${license?.licenseNumber}`,
            72,
            pcYPosition,
            12,
            boldFont
        );
    }
    pcYPosition -= 20;
    result = drawText(
        pcPage,
        principalCertificatePdf,
        `Name of the Firm: ${mainManufactureUnitDetails?.firmName}`,
        72,
        pcYPosition,
        12,
        boldFont
    );
    pcPage = result.page; // Update the page reference
    pcYPosition = result.yPosition;
    const addr = formData?.mainManufactureUnitDetails?.manufactureAddress;
    const fullAddress = addr
        ? `${addr.doorNo || ''}, ${addr.mmc || ''}, ${addr.vtc || ''}, ${addr.location || ''}, ${addr.subDivision || ''}, ${addr.district || ''}, ${addr.state || ''} - ${addr.pinCode || ''}`
        : '';

    if (isLegacy === true) {
        result = drawText(
            pcPage,
            principalCertificatePdf,
            `Registered Address: ${fullAddress}`,
            72,
            pcYPosition,
            12,
            boldFont
        );
    } else {
        result = drawText(
            pcPage,
            principalCertificatePdf,
            `Registered Address: ${mainManufactureUnitDetails.address || ''}`,
            72,
            pcYPosition,
            12,
            boldFont
        );
    }
    pcPage = result.page; // Update the page reference
    pcYPosition = result.yPosition;
    pcYPosition -= 20;

    result = drawText(
        pcPage,
        principalCertificatePdf,
        `1. We manufacture the following Insectides(s) as per the details given below:`,
        72,
        pcYPosition,
        12,
        boldFont
    );
    pcPage = result.page; // Update the page reference
    pcYPosition = result.yPosition;
    pcYPosition -= 20;

    if (ownManufacturingTableData) {
        let result = drawTable(
            pcPage,
            principalCertificatePdf,
            pcYPosition,
            ownManufacturingTableData,
            regularFont,
            boldFont,
            pcTableWidths
        );
        pcPage = result.page;
        pcYPosition = result.currentY;
    }
    pcYPosition -= 20;
    result = drawText(
        pcPage,
        principalCertificatePdf,
        `2. We hereby authorize M/s. ${mainManufactureUnitDetails?.firmName}  to sell, stock/exhibit for sale or distribute the following insecticides manufactured by us, in whole sale or retail in the Taluka / District / State as detailed below:`,
        72,
        pcYPosition
    );
    pcPage = result.page; // Update the page reference
    pcYPosition = result.yPosition;
    pcYPosition -= 20;

    if (principalProductTable) {
        let result = drawTable(
            pcPage,
            principalCertificatePdf,
            pcYPosition,
            principalProductTable,
            regularFont,
            boldFont,
            pcTable2Widths
        );
        pcPage = result.page;
        pcYPosition = result.currentY;
    }
    pcYPosition -= 20;
    manufactureUnitDetailsAplist.forEach((manufactureUnitDetails : ManufacturingUnitDetails) => {
        const manufactureUnitPesticides = manufactureUnitDetails.pesticides || [];

        const marketers = manufactureUnitDetails.marketerPesticidesDetails || [];
        marketers.forEach((marketer) => {
            const selectedPesticides = marketer.selectedMarketerPesticides || [];

            pcYPosition -= 16;
            if(selectedPesticides.length > 1) {

                let result = drawText(
                    pcPage,
                    principalCertificatePdf,
                    `MANUFACTURED BY ${toUpperCaseText(manufactureUnitDetails.firmName || '')} AND`,
                    pcWidth / 2 - marketBoldFont.widthOfTextAtSize(`MANUFACTURED BY ${toUpperCaseText(manufactureUnitDetails.firmName || '')} AND`, 14) / 2,
                    pcYPosition,
                    14,
                    marketBoldFont
                );
                pcPage = result.page;
                pcYPosition = result.yPosition;
                result = drawText(
                    pcPage,
                    principalCertificatePdf,
                    `MARKETED BY ${toUpperCaseText(marketer.marketerName)} , VALIDITY UPTO ${marketer.marketerValidity === 'permanent' ? 'Permanent' : formattedDate(marketer?.marketerValidUpto || '')}`,
                    pcWidth / 2 - marketBoldFont.widthOfTextAtSize(`MARKETED BY ${toUpperCaseText(marketer.marketerName)} , VALIDITY UPTO ${marketer.marketerValidity === 'permanent' ? 'Permanent' : formattedDate(marketer?.marketerValidUpto || '')}`, 14) / 2,
                    pcYPosition,
                    14,
                    marketBoldFont
                );

                pcPage = result.page;
                pcYPosition = result.yPosition;
            }
            // Add heading for manufacturing firm and marketer

            // Generate marketer table data
            const marketerTableRows: any[] = [
                ['S.No', 'Name of the Insecticides', 'CIB Reg', 'Date of Issue', 'Mfg License No. and Date of Issue']
            ];
            let marketerSerial = 1;


            selectedPesticides.forEach((selectedPesticide) => {
                // Assuming selectedPesticide.marketerPesticides is an array of pesticide names
                // Find the matching pesticide in manufactureUnitPesticides
                const matchingPesticide = manufactureUnitPesticides.find(
                    (unitPesticide: { name: any; }) => unitPesticide.name === selectedPesticide.marketerPesticides
                );


                if (matchingPesticide) {
                    marketerTableRows.push([
                        (marketerSerial++).toString(),
                        selectedPesticide.marketerPesticides,
                        matchingPesticide.cibrcRegistrationNo || 'N/A',
                        formattedDate(matchingPesticide.cibrcDateOfIssue || ''),
                        `${manufactureUnitDetails.licenseNo || 'N/A'}, ${formattedDate(manufactureUnitDetails.dateofIssue ?? '')}`,
                    ]);
                }
            });

            // Draw the marketer table
            if (marketerTableRows.length > 1) {
                let result = drawTable(
                    pcPage,
                    principalCertificatePdf,
                    pcYPosition,
                    marketerTableRows,
                    regularFont,
                    boldFont,
                    [50, 250, 120, 80, 200]
                );
                pcPage = result.page;
                pcYPosition = result.currentY;
                pcYPosition -= 16;
            }
        });
    });


    manufactureUnitDetailsOtherthanAplist.forEach((manufactureUnitDetails : ManufacturingUnitDetails) => {
        const manufactureUnitPesticides = manufactureUnitDetails.pesticides || [];
        console.log('pesticides', manufactureUnitPesticides);

        const marketers = manufactureUnitDetails.marketerPesticidesDetails || [];
        marketers.forEach((marketer) => {
            const selectedPesticides = marketer.selectedMarketerPesticides ?? [];
            // Add heading for manufacturing firm and marketer
            pcYPosition -= 16;
             if(selectedPesticides.length > 1) {

                let result = drawText(
                    pcPage,
                    principalCertificatePdf,
                    `MANUFACTURED BY ${toUpperCaseText(manufactureUnitDetails.firmName || '')} AND`,
                    pcWidth / 2 - marketBoldFont.widthOfTextAtSize(`MANUFACTURED BY ${toUpperCaseText(manufactureUnitDetails.firmName || '')} AND`, 14) / 2,
                    pcYPosition,
                    14,
                    marketBoldFont
                );
                pcPage = result.page;
                pcYPosition = result.yPosition;
                result = drawText(
                    pcPage,
                    principalCertificatePdf,
                    `MARKETED BY ${toUpperCaseText(marketer.marketerName)} , VALIDITY UPTO ${marketer.marketerValidity === 'permanent' ? 'Permanent' : formattedDate(marketer?.marketerValidUpto || '')}`,
                    pcWidth / 2 - marketBoldFont.widthOfTextAtSize(`MARKETED BY ${toUpperCaseText(marketer.marketerName)} , VALIDITY UPTO ${marketer.marketerValidity === 'permanent' ? 'Permanent' : formattedDate(marketer?.marketerValidUpto || '')}`, 14) / 2,
                    pcYPosition,
                    14,
                    marketBoldFont
                );

                pcPage = result.page;
                pcYPosition = result.yPosition;
            }

            // Generate marketer table data
            const marketerTableRows: any[] = [
                ['S.No', 'Name of the Insecticides', 'CIB Reg', 'Date of Issue', 'Mfg License No. and Date of Issue']
            ];
            let marketerSerial = 1;

            selectedPesticides.forEach((selectedPesticide) => {
                // Assuming selectedPesticide.marketerPesticides is an array of pesticide names
                // Find the matching pesticide in manufactureUnitPesticides
                const matchingPesticide = manufactureUnitPesticides.find(
                    (unitPesticide) => unitPesticide.name === selectedPesticide.marketerPesticides
                );

                if (matchingPesticide) {
                    marketerTableRows.push([
                        (marketerSerial++).toString(),
                        selectedPesticide.marketerPesticides,
                        matchingPesticide.cibrcRegistrationNo || 'N/A',
                        formattedDate(matchingPesticide.cibrcDateOfIssue || ''),
                        `${manufactureUnitDetails.licenseNo || 'N/A'}, ${formattedDate(manufactureUnitDetails.dateofIssue ?? '')}`,
                    ]);
                }
            });

            // Draw the marketer table
            if (marketerTableRows.length > 1) {
                let result = drawTable(
                    pcPage,
                    principalCertificatePdf,
                    pcYPosition,
                    marketerTableRows,
                    regularFont,
                    boldFont,
                    [50, 250, 120, 80, 200]
                );
                pcPage = result.page;
                pcYPosition = result.currentY;
                pcYPosition -= 16;
            }
        });
    });

    // Draw the existing marketing table
    if (marketingTableData.length > 1) {
        let result = drawTable(
            pcPage,
            principalCertificatePdf,
            pcYPosition,
            marketingTableData,
            regularFont,
            boldFont,
            [50, 100, 100, 100, 100, 100]
        );
        pcPage = result.page;
        pcYPosition = result.currentY;
        pcYPosition -= 25;
    }


    pcYPosition -= 25;
    currentY = pcYPosition;

    result = drawText(
        pcPage,
        principalCertificatePdf,
        '3. The above mentioned dealer shall obtain the above Detailed insecticides:',
        72,
        pcYPosition
    );
    pcPage = result.page; // Update the page reference
    pcYPosition = result.yPosition;
    const saleAddress = formData.saleAddress as Address[];
    console.log('saleAddress:::: marketed by others', JSON.stringify(saleAddress, null, 2));

    result = drawText(
        pcPage,
        principalCertificatePdf,
        `(a) Directly from us`,
        90,
        pcYPosition
    );
    pcPage = result.page;
    pcYPosition = result.yPosition;

    if (saleAddress && saleAddress.length > 0) {
        saleAddress.forEach((addr, index) => {
            const addressParts = [
                addr.doorNo,
                addr.location,
                getVillageName(addr.district || '', addr.mmc || '', addr.vtc || ''),
                getMandalName(addr.district || '', addr.mmc || ''),
                getSubDivisionName(addr.district || '', addr.subDivision || ''),
                getDistrictName(addr.district || ''),
                addr.state,
            ].filter((part) => part && part.trim() !== '');

            let fullAddress = addressParts.join(', ');
            if (addr.pinCode) {
                fullAddress += ` - ${addr.pinCode}`;
            }

            result = drawText(
                pcPage,
                principalCertificatePdf,
                `${index + 1}) ${fullAddress}`,
                110,
                pcYPosition
            );
            pcPage = result.page;
            pcYPosition = result.yPosition;
        });
    }

    // result = drawText(
    //     pcPage,
    //     principalCertificatePdf,
    //     `(a) Directly from us: M/s. ${mainManufactureUnitDetails?.firmName}, ${isLegacy? fullAddress : mainManufactureUnitDetails?.address}`,
    //     90,
    //     pcYPosition
    // );
    pcPage = result.page; // Update the page reference
    pcYPosition = result.yPosition;
    pcYPosition = result.yPosition;
    result = drawText(pcPage, principalCertificatePdf, `(b) From the following distributor(s)`, 90, pcYPosition);
    pcPage = result.page; // Update the page reference
    pcYPosition = result.yPosition;
    const distributors = formData.distributors;

    const headers = [
        'S.No',
        'Name of the Distributor',
        'complete address of the Distributor(s)',
        'license No.',
        'Date of Validity of the license/Valid from',
        'Complete address of the premises where the distributors in/are stocking the insectides',
    ];

    function generateTableData(district: string) {
        // Filter distributors supplying to this district
        const filteredDistributors = distributors?.filter((distributor: DistributorDetails) => distributor?.districtsForSupply?.includes(district));

        // Map filtered distributors to table rows
        const dataRows = filteredDistributors?.map((distributor : DistributorDetails, index: number) => [
            (index + 1).toString(),
            distributor.distributorName,
            distributor.sourceAddress,
            distributor.licenseNo,
            distributor.validity === 'permanent' ? 'Permanent' : formattedDate(distributor.validUpto ?? ''),
            distributor.addressPremises,
        ]);

        // Return table data including headers
        return [headers, ...(dataRows ?? [])];
    }
    const allDistricts = distributors?.flatMap((distributor : DistributorDetails) => distributor.districtsForSupply);
    const uniqueDistricts = [...new Set(allDistricts)].sort();

    pcYPosition -= 25;
    currentY = pcYPosition;
    for (const district of uniqueDistricts) {
        const districtName = getDistrictName(district as string || '');

        // Add district header
        pcPage.drawText(`District: ${toUpperCaseText(districtName || '')}`, {
            x: 50, // Left margin
            y: currentY,
            size: 14,
            font: boldFont,
            color: rgb(0, 0, 0),
        });
        currentY -= 25; // Move down for table

        // Generate table data for this district
        const tableData = generateTableData(district as string || '');

        // Draw the table (assuming drawTable exists and handles pagination)
        const result = drawTable(
            pcPage,
            principalCertificatePdf,
            currentY,
            tableData,
            regularFont,
            boldFont,
            [40, 120, 120, 100, 90, 235]
        ); // Adjust columnWidths
        pcPage = result.page; // Update page if drawTable adds a new one
        currentY = result.currentY - 20; // Update Y position with extra padding between districts
    }

    pcYPosition = currentY;
    result = drawText(
        pcPage,
        principalCertificatePdf,
        '4.The dealer to whom this principle certificate has been issued shall procure the above detailed insecticides from the above mentioned distributor, in the event of procuring these insecticides from any other distributor, this certificate shall become null and void.',
        72,
        pcYPosition
    );
    pcPage = result.page; // Update the page reference
    pcYPosition = result.yPosition;
    pcYPosition -= 16;
    result = drawText(
        pcPage,
        principalCertificatePdf,
        'Before issuing this certificate, we certify that, we have inspected and ensured that the above mentioned distributors and dealers have adequate space and facilities to stock above detailed insecticides, so as their quality on shelf and have obtained an undertaking to the effect that, the insecticide(s) shall be stocked accordingly to maintain their quality on shelf under any circumstances.',
        72,
        pcYPosition
    );

    pcPage = result.page; // Update the page reference
    pcYPosition = result.yPosition;
    pcYPosition -= 10;
    result = drawText(
        pcPage,
        principalCertificatePdf,
        `5.This certificate has been issued to enable the distributor/dealer obtain license to sell, stock or exhibit for sale or distribute the above detailed insecticides including those for stocking and use for commercial pest control operations and is valid upto ${mainManufactureUnitDetails?.validity}`,
        72,
        pcYPosition
    );
    pcPage = result.page; // Update the page reference
    pcYPosition = result.yPosition;
    result = drawText(
        pcPage,
        principalCertificatePdf,
        `6. In case of suspension/revocation ....................................(Date of Validity)`,
        72,
        pcYPosition
    );
    pcPage = result.page; // Update the page reference
    pcYPosition = result.yPosition;
    pcYPosition -= 20;
    result = drawText(pcPage, principalCertificatePdf, `Date:  ${formattedDate(new Date())}`, 72, pcYPosition, 12, boldFont);
    pcPage = result.page; // Update the page reference
    pcYPosition = result.yPosition;
    if (formData?.applicantAddress?.district) {
        result = drawText(pcPage, principalCertificatePdf, `Place: ${getDistrictName(formData.applicantAddress.district)}`, 72, pcYPosition, 12, boldFont)
        pcPage = result.page
        pcYPosition = result.yPosition;
        pcYPosition += 50;
    }

    result = drawText(pcPage, principalCertificatePdf, `Name: ${toUpperCaseText(formData.applicantDetails.fullName)}`, 500, pcYPosition, 12, boldFont)
    pcPage = result.page
    pcYPosition = result.yPosition;
    result = drawText(pcPage, principalCertificatePdf, `(signature with Company's seal)`, 500, pcYPosition, 12, boldFont)

    pcPage = result.page
    pcYPosition = result.yPosition;
    pcYPosition -= 50;
    result = drawText(pcPage, principalCertificatePdf, `To`, 72, pcYPosition, 12, regularFont)
    pcPage = result.page
    pcYPosition = result.yPosition;
    result = drawText(pcPage, principalCertificatePdf, `Name and Address of distributor/dealer`, 72, pcYPosition, 12, regularFont)
    pcPage = result.page
    pcYPosition = result.yPosition;
    result = drawText(pcPage, principalCertificatePdf, `copy of information To:`, 72, pcYPosition, 12, regularFont)
    pcPage = result.page
    pcYPosition = result.yPosition;
    result = drawText(pcPage, principalCertificatePdf, `(i) The Licensing Officer: `, 72, pcYPosition, 12, regularFont)
    pcPage = result.page
    pcYPosition = result.yPosition;
    // formData.distributors?.forEach((distributor: any, index: number) => {
    //     const text = `M/s. ${distributor.distributorName} and his Address: ${distributor.sourceAddress},`;
    //     result = drawText(pcPage, principalCertificatePdf, text, 72, pcYPosition - (index * 15), 12, boldFont);
    // });
    // pcPage = result.page
    // pcYPosition = result.yPosition;
    result = drawText(pcPage, principalCertificatePdf, `(ii)M/S.(the Distributor and his address), if the insecticides are to be supplied through distributors `, 72, pcYPosition, 12, regularFont)




    // pcPage = result.page; // Update the page reference
    // pcYPosition = result.yPosition;
    // result = drawText(pcPage, principalCertificatePdf, 'Signature of the Issuing Authority', 500, pcYPosition, 12, boldFont);
    // pcPage = result.page; // Update the page reference
    // pcYPosition = result.yPosition;
    // result = drawText(pcPage, principalCertificatePdf, 'Additional Director of Agriculture', 500, pcYPosition, 12, boldFont);
    // pcPage = result.page; // Update the page reference
    // pcYPosition = result.yPosition;

    //marketing endrosment section
    drawImage(meImage, mePage, meHeight);
    meYPosition -= 75;
    result = drawText(
        mePage,
        marketingEndorsementPdf,
        'MARKETING ENDORSEMENT',
        meWidth / 2 - marketBoldFont.widthOfTextAtSize('MARKETING ENDORSEMENT', 14) / 2,
        meYPosition,
        14,
        marketBoldFont
    );
    mePage = result.page;
    meYPosition = result.yPosition;

    if(isLegacy) {

        result = drawText(
            mePage,
            marketingEndorsementPdf,
            `The product(s) of M/s ${mainManufactureUnitDetails.firmName} with Address of the Manufacturing Premises at ${fullAddress} is verified for genuineness and approved with the following Pesticide Products.`,
            72,
            meYPosition,
            12,
            marketRegFont
        );
    }else{
        result = drawText(
            mePage,
            marketingEndorsementPdf,
            `The product(s) of M/s ${mainManufactureUnitDetails.firmName} having Manufacturing License No ${mainManufactureUnitDetails.licenseNo}. with Address of the Manufacturing Premises at ${mainManufactureUnitDetails.address} .is verified for genuineness and approved with the following Pesticide Products.`,
            72,
            meYPosition,
            12,
            marketRegFont
        );
    }
    mePage = result.page;
    meYPosition = result.yPosition;
    meYPosition -= 20;

    // Extract products from own manufacturing units (skip header)
    const productMap = new Map<string, { name: string; tradeName: string }>();


    allValidUnits.forEach(unit => {
        (unit.pesticides ?? []).forEach((p: any) => {
            if (!p?.name) return;
            const key = `${p.name}||${p.tradeName || ''}`;
            if (!productMap.has(key)) {
                productMap.set(key, { name: p.name, tradeName: p.tradeName || '-' });
            }
        });
    });

    const uniqueProducts = Array.from(productMap.values());

    // Build table data for Marketing Endorsement
    const productsTableData = [
        ['S.No.', 'P.C.SI.No.', 'Name of the product'],
            ...uniqueProducts.map((p, index) => [(index + 1).toString(), (index +1).toString(), p.name])
    ];

    // Draw the table
    if (productsTableData.length > 1) {
        meYPosition -= 25;
        let result = drawTable(
            mePage,
            marketingEndorsementPdf,
            meYPosition,
            productsTableData,
            regularFont,
            boldFont,
            [50, 100, 300]
        );
        mePage = result.page;
        meYPosition = result.currentY;
        meYPosition -= 25;
    }

    const daytodaypersons = formData.responsibleDayToDayPerson;
    daytodaypersons.forEach((daytodayperson: { residentialAddress: any; name: string; fatherName: string; age: any; mobileNumber: number; }, index: number) => {
        result = drawText(mePage, marketingEndorsementPdf, `Responsible Day to Day Person ${index + 1}`, 72, meYPosition);
        mePage = result.page;
        meYPosition = result.yPosition;

        const daytodaypersonAddress = daytodayperson.residentialAddress;
        result = drawText(
            mePage,
            marketingEndorsementPdf,
            `${daytodayperson.name} S/D/o ${daytodayperson.fatherName}, aged ${daytodayperson.age} years, Mobile No: ${daytodayperson.mobileNumber}, ${daytodaypersonAddress} is the person responsible for day to day administration.`,
            72,
            meYPosition
        );
        mePage = result.page;
        meYPosition = result.yPosition;
    });
    const authorizedPersons = formData.responsibleAuthorizedPerson as Person[];
    authorizedPersons.forEach((authorizedPerson, index) => {
        result = drawText(mePage, marketingEndorsementPdf, `Authorized Person ${index + 1}`, 72, meYPosition);
        mePage = result.page;
        meYPosition = result.yPosition;
        const authorizedPersonAddress = authorizedPerson.residentialAddress;

        result = drawText(
            mePage,
            marketingEndorsementPdf,
            ` ${authorizedPerson.name} S/D/o ${authorizedPerson.fatherName}, aged ${authorizedPerson.age} years, Mobile No: ${authorizedPerson.mobileNumber}, ${authorizedPersonAddress} is the person authorized to sign on Principal Certificates on behalf of the manufacturing unit. `,
            72,
            meYPosition
        );
        mePage = result.page;
        meYPosition = result.yPosition;
    });

    result = drawText(
        mePage,
        marketingEndorsementPdf,
        '3. Particulars of persons responsible for quality control and validity of the Licenses are mentioned in the Annexure. ',
        72,
        meYPosition
    );
    mePage = result.page;
    meYPosition = result.yPosition;

    meYPosition -= 25;
    result = drawText(
        mePage,
        marketingEndorsementPdf,
        'The unit principal certificate is approved with the following conditions:',
        72,
        meYPosition,
        12,
        marketBoldFont
    );
    mePage = result.page;
    meYPosition = result.yPosition;
    meYPosition -= 16;
    result = drawText(
        mePage,
        marketingEndorsementPdf,
        '1. The dealers should have posters of IPM practices displayed at the outlets along with relevant literature being made available there.',
        72,
        meYPosition,
        12,
        marketRegFont
    );
    mePage = result.page;
    meYPosition = result.yPosition;
    meYPosition -= 10;
    result = drawText(
        mePage,
        marketingEndorsementPdf,
        '2. The safety kits should be made available with proper literature to promote safe use of pesticides at all the sale points.',
        72,
        meYPosition,
        12,
        marketRegFont
    );
    mePage = result.page;
    meYPosition = result.yPosition;
    meYPosition -= 10;
    result = drawText(
        mePage,
        marketingEndorsementPdf,
        '3. To sensitize the dealers about IPM programmes, regular trainings to the dealers should be conducted by the associations and report should be furnished to this office.',
        72,
        meYPosition,
        12,
        marketRegFont
    );
    mePage = result.page;
    meYPosition = result.yPosition;
    meYPosition -= 10;
    result = drawText(
        mePage,
        marketingEndorsementPdf,
        '4. In addition to dealers’ trainings, the Pesticide Associations have to conduct frequent trainings to farmers on IPM and create awareness regarding safe use of pesticides.',
        72,
        meYPosition,
        12,
        marketRegFont
    );
    mePage = result.page;
    meYPosition = result.yPosition;
    meYPosition -= 10;
    result = drawText(
        mePage,
        marketingEndorsementPdf,
        '5. Wide publicity should be given about the use of Monocrotophos on vegetables.',
        72,
        meYPosition,
        12,
        marketRegFont
    );
    mePage = result.page;
    meYPosition = result.yPosition;
    meYPosition -= 10;
    result = drawText(
        mePage,
        marketingEndorsementPdf,
        '6. Company should undertake the responsibility to compensate the farmers for any loss suffered by farmers due to use of substandard products without prejudice to other legal actions as per Insecticides Act, 1968 and Insecticide Rules, 1971.',
        72,
        meYPosition,
        12,
        marketRegFont
    );
    mePage = result.page;
    meYPosition = result.yPosition;
    meYPosition -= 10;
    result = drawText(
        mePage,
        marketingEndorsementPdf,
        '7. The firm shall comply any changes in the Principal certificate from time to time as desired by the licensing officer as per the directions / Gazette Notifications / Circular Memos communicated by the GOI / GoAP under Insecticides Act 1968 and Insecticide Rules 1971.',
        72,
        meYPosition,
        12,
        marketRegFont
    );
    mePage = result.page;
    meYPosition = result.yPosition;
    meYPosition -= 10;
    result = drawText(
        mePage,
        marketingEndorsementPdf,
        `The DAO's should ensure that the stocks are supplied / sold through the permitted sources of supply only.`,
        72,
        meYPosition,
        12,
        marketRegFont
    );
    mePage = result.page;
    meYPosition = result.yPosition;
    meYPosition -= 25;
    result = drawText(
        mePage,
        marketingEndorsementPdf,
        'Additional Director of Agriculture',
        500,
        meYPosition,
        12,
        marketBoldFont
    );
    mePage = result.page;
    meYPosition = result.yPosition;
    result = drawText(mePage, marketingEndorsementPdf, 'To', 72, meYPosition, 12, marketRegFont);
    mePage = result.page;
    meYPosition = result.yPosition;
    // result = drawText(mePage, marketingEndorsementPdf, 'All the DAOs in the State.', 72, meYPosition, 12, marketRegFont);
    // mePage = result.page;
    // meYPosition = result.yPosition;
    result = drawText(
        mePage,
        marketingEndorsementPdf,
        `Copy to M/s. ${mainManufactureUnitDetails?.firmName}, ${isLegacy ? fullAddress :mainManufactureUnitDetails?.address}.`,
        72,
        meYPosition,
        12,
        marketRegFont
    );
    mePage = result.page;
    meYPosition = result.yPosition;
    meYPosition -= 20;

    //ANNEXURE section
    drawImage(annexureImage, annxPage, annexureHeight);
    annxYPosition -= 75;
    result = drawText(
        annxPage,
        annexurePdf,
        'ANNEXURE',
        annexureWidth / 2 - annxBoldFont.widthOfTextAtSize('ANNEXURE', 14) / 2,
        annxYPosition,
        14,
        annxBoldFont
    );
    annxPage = result.page;
    annxYPosition = result.yPosition;

    if (annexureTableData) {
        console.log('tabledata', annexureTableData);
        let result = drawTable(
            annxPage,
            annexurePdf,
            annxYPosition,
            annexureTableData,
            annxRegFont,
            annxBoldFont,
            [40, 120, 190, 200, 70, 80]
        );
        annxPage = result.page;
        annxYPosition = result.currentY;
    }
    const ensureSignatureSpace = (pdfDoc: PDFDocument, currentPage: PDFPage, currentY: number) => {
        const SIGNATURE_SPACE_NEEDED = 220; // Height needed for signature block + tick
        const BOTTOM_MARGIN = 80;

        if (currentY < BOTTOM_MARGIN + SIGNATURE_SPACE_NEEDED) {
            // Not enough space → add a new blank page for signature later (we'll handle in merge)
            // Or simply add a new page now and leave the last content page as-is
            pdfDoc.addPage([800, 842]);
        } else {
            // Enough space → do nothing, signature will fit on current page
        }
    };

    // Call it for each section at the end
    ensureSignatureSpace(principalCertificatePdf, pcPage, pcYPosition);
    ensureSignatureSpace(marketingEndorsementPdf, mePage, meYPosition);
    ensureSignatureSpace(annexurePdf, annxPage, annxYPosition);

    const principalCertificatePdfBytes = await principalCertificatePdf.save();
    const marketingEndorsementPdfBytes = await marketingEndorsementPdf.save();
    const annexurePdfBytes = await annexurePdf.save();
    // saving the pdfs in Directory.
    const annexureDoc = await savePdf(annexurePdfBytes, 'annexurePdf', id);
    const principalDoc = await savePdf(principalCertificatePdfBytes, 'principalCertificatePdf', id);
    const marketingDoc = await savePdf(marketingEndorsementPdfBytes, 'marketingEndorsementPdf', id);
    const docs: Document[] = [];
    docs.push(annexureDoc);
    docs.push(principalDoc);
    docs.push(marketingDoc);
    // converting the pdfbytes into base64.
    const pcBase64 = Buffer.from(principalCertificatePdfBytes).toString('base64');
    const meBase64 = Buffer.from(marketingEndorsementPdfBytes).toString('base64');
    const annxBase64 = Buffer.from(annexurePdfBytes).toString('base64');

    // setting the pdfs in form data
    if (application) {
        application.formData.pdfs = docs;
        // saving the changes in application.
        await updatePesticideMarketingByOthersApplication(application.id ?? '', application, token);
    } else if (isLegacy === true && license) {
        formData.pdfs = docs;
        license.licenseData = JSON.parse(JSON.stringify(formData));
        await updateLicensebyLicenseId(license);
    }
    const formPdfWithData: PesticidesFormPdfWithData = {
        formName: '',
        pdfs: [
            {
                formName: 'pc',
                pdf: principalCertificatePdfBytes,
                formData: {} as JSON,
                base64: pcBase64,
            },
            {
                formName: 'market',
                pdf: marketingEndorsementPdfBytes,
                formData: {} as JSON,
                base64: meBase64,
            },
            {
                formName: 'annexure',
                pdf: annexurePdfBytes,
                formData: {} as JSON,
                base64: annxBase64,
            },
        ],
        formData: JSON.parse(JSON.stringify(formData)),
    };

    return formPdfWithData;
};
