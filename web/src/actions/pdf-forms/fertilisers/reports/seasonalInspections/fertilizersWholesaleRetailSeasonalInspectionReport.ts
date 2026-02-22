'use server';

import { PDFDocument, PDFPage, rgb, StandardFonts } from 'pdf-lib';
import { formatDate, formattedDate, getDistrictName, getLocationDetailsByCode, getMandalName, getVillageName } from '@/components/utils/helpers';
import { Address } from '@/sharedinterfaces/address/address.interface';
import { savePdf } from '@/components/utils/getPdf';
import {
    WholesaleRetailSeasonalInspectionReport,
    DiversionDetails,
} from '@/sharedinterfaces/fertilizers/reports/wholesaleRetailSeasonalInspection.interface';
import { SeasonalInspection } from '@/sharedinterfaces/seasonal/seasonalInspection.interface';
import { updateSeasonalInspectionWithInspectionDoc } from '@/actions/seasonal/seasonalInspections';
import { preAuthorizeStaff } from '@/actions/staff/authorizeStaff';
import { ApplicationStageStatus } from '@/sharedutilities/enum/applicationStageStatus';
import fs from "fs/promises"

export const generateFertilizersWholesaleRetailSeasonalInspectionReport = async (
    seasonalInspectionId: string,
    // token: string,
    seasonalInspectionReportData: SeasonalInspection,
    token: string
) => {
    let staff = await preAuthorizeStaff(token);
    let staffDesignation = staff?.username?.split('_').filter((part) => ['MAO', 'ADA', 'DAO'].includes(part))[0]; // Extract MAO, ADA, or DAO
    const staffName = `${staff.name} `;
    if (!seasonalInspectionReportData) throw new Error('Seasonal inspection not found');

    const data = seasonalInspectionReportData.inspectionData as WholesaleRetailSeasonalInspectionReport;
    if (!data) throw new Error('Inspection data missing');

    // Prevent regenerating if already signed
    if (data.seasonalInpsectionDoc || data.inspectionStatus === ApplicationStageStatus.COMPLETED) {
        return { response: null, isSigned: true };
    }

    // const license = await findLicenseByID(seasonalInspection.licenseId!)
    const licenseNumber = seasonalInspectionReportData.licenseNumber;
    const validity = seasonalInspectionReportData.dateOfValidity
        ? formattedDate(seasonalInspectionReportData.dateOfValidity)
        : 'N/A';
    const firmName = seasonalInspectionReportData.firmName || seasonalInspectionReportData.firmName || 'N/A';

    const isRetail = (seasonalInspectionReportData?.subCategory ?? '').includes('Retail');
    const title = isRetail
        ? 'PROFROMA FOR INSPECTION OF RETAIL FERTILIZER OUTLETS'
        : 'PROFROMA FOR INSPECTION OF WHOLESALE FERTILIZER OUTLETS';

    const pdfDoc = await PDFDocument.create();
    let page = pdfDoc.addPage([595, 842]); // A4 Portrait
    let { width, height } = page.getSize();

    const regularFont = await pdfDoc.embedFont(StandardFonts.TimesRoman);
    const boldFont = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);
    const tickMark = await fs.readFile('./public/assets/Check-2.png');
    const tickMarkBytes = await pdfDoc.embedPng(tickMark);

    const addTickMarkImage = async (page: PDFPage, containerX: number, containerY: number) => {
        const tickMarkWidth = 45;
        const tickMarkHeight = 45;
        page.drawImage(tickMarkBytes, {
            x: containerX + 15,
            y: (containerY + 60) - tickMarkHeight,
            width: tickMarkWidth,
            height: tickMarkHeight,
            opacity: 1,
        });

    }
    const leftMargin = 40;
    const rightMargin = 40;
    const topMargin = 50;
    const bottomMargin = 50;
    const widthAvailable = width - leftMargin - rightMargin;

    let yPosition = height - topMargin;
    const lineHeight = 14;
    const startX = leftMargin;

    const addNewPage = () => {
        page = pdfDoc.addPage([595, 842]);
        ({ width, height } = page.getSize());
        yPosition = height - topMargin;
    };

    const wrapText = (text: string, maxWidth: number, font: any, fontSize: number): string[] => {
        if (!text || typeof text !== 'string') return [''];
        const segments = text.split('\n').filter((segment) => segment.trim().length > 0);
        const lines: string[] = [];
        segments.forEach((segment) => {
            const cleanedSegment = segment.replace(/\r/g, '');
            const words = cleanedSegment.split(' ');
            let currentLine = '';
            words.forEach((word) => {
                const testLine = currentLine ? `${currentLine} ${word}` : word;
                const textWidth = font.widthOfTextAtSize(testLine, fontSize);
                if (textWidth < maxWidth) {
                    currentLine = testLine;
                } else {
                    if (currentLine) lines.push(currentLine);
                    currentLine = word;
                }
            });
            if (currentLine) lines.push(currentLine);
        });
        return lines.length > 0 ? lines : [''];
    };

    const sanitizeText = (text: string, preserveNewlines = false): string => {
        if (!preserveNewlines) {
            return text.replace(/\n/g, ' ');
        }
        return text;
    };
    const placeSignatureBlock = async (role: string) => {
        const searchText = `Signature of ${role}`;
        let fullDesignation = '';
        console.log('staff designation efsdjhfshjdvfj', staffDesignation);
        const code = staff?.username?.split('_').pop();
        const newDate = await formatDate(new Date());
        const ress = await getLocationDetailsByCode(code)

        let sigY = yPosition - 10
        addTickMarkImage(page, 70, sigY);
        drawText('Digitally signed By', 50, 14, regularFont)


        // Draw name and adjust for wrapping
        drawText(`${staffName}`, 50, 14, regularFont);

        // Draw designation and adjust for wrapping
        fullDesignation =
            role === 'MAO'
                ? 'Mandal Agricultural Officer'
                : role === 'ADA'
                    ? 'Asst Director of Agriculture'
                    : 'District Agriculture Officer';
        drawText(fullDesignation, 50, 14, regularFont)

        // Draw location
        drawText(`${ress?.name ?? code}`, 50, 14, regularFont)

        // Draw date
        drawText(newDate, 50, 14, regularFont);

    };
    function drawTable(
        startY: number,
        tableData: any[][],
        regularFont: any,
        boldFont: any,
        columnWidths: number[],
        headerSize = 12,
        bodySize = 11
    ) {
        let currentY = startY;
        const [headers, ...rows] = tableData;
        const cellPadding = 5;
        const minCellHeight = 20;
        const calculateRowHeight = (row: any[], isHeader: boolean) => {
            const size = isHeader ? headerSize : bodySize;
            const maxLines = Math.max(
                ...row.map((cell, colIndex) => {
                    const cellText = sanitizeText(cell?.toString() || '', true);
                    const fontToUse = colIndex === 1 && !isHeader ? boldFont : isHeader ? boldFont : regularFont;
                    const wrappedLines = wrapText(cellText, columnWidths[colIndex] - cellPadding * 2, fontToUse, size);
                    return wrappedLines.length;
                })
            );
            const calculatedHeight = maxLines * lineHeight + cellPadding * 2;
            return Math.max(calculatedHeight, minCellHeight);
        };
        const headerHeight = calculateRowHeight(headers, true);
        const rowHeights = rows.map((row) => calculateRowHeight(row, false));
        const tableWidth = columnWidths.reduce((sum, w) => sum + w, 0);
        // Draw headers
        const drawHeaders = (y: number) => {
            page.drawLine({
                start: { x: startX, y },
                end: { x: startX + tableWidth, y },
                thickness: 0.5,
                color: rgb(0, 0, 0),
            });
            let xOffset = startX;
            headers.forEach((header, colIndex) => {
                const wrappedLines = wrapText(
                    sanitizeText(header?.toString(), true),
                    columnWidths[colIndex] - cellPadding * 2,
                    boldFont,
                    headerSize
                );
                const totalTextHeight = wrappedLines.length * lineHeight;
                const verticalOffset = (headerHeight - totalTextHeight) / 2;
                const startTextY = y - cellPadding - verticalOffset - lineHeight + lineHeight / 2;
                wrappedLines.forEach((line, lineIndex) => {
                    const lineWidth = boldFont.widthOfTextAtSize(line, headerSize);
                    const centerX = xOffset + (columnWidths[colIndex] - lineWidth) / 2;
                    page.drawText(line, {
                        x: centerX,
                        y: startTextY - lineIndex * lineHeight,
                        size: headerSize,
                        font: boldFont,
                        color: rgb(0, 0, 0),
                    });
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
        currentY = drawHeaders(currentY);
        // Draw rows
        let rowIndex = 0;
        while (rowIndex < rows.length) {
            const rowHeight = rowHeights[rowIndex];
            // Check for pagination
            if (currentY - rowHeight - lineHeight < bottomMargin) {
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
                const cellFont = colIndex === 1 ? boldFont : regularFont;
                const cellText = sanitizeText(cell?.toString() || '', true);
                const wrappedLines = wrapText(cellText, columnWidths[colIndex] - cellPadding * 2, cellFont, bodySize);
                const totalTextHeight = wrappedLines.length * lineHeight;
                const verticalOffset = (rowHeight - totalTextHeight) / 2;
                const startTextY = currentY - cellPadding - verticalOffset - lineHeight + lineHeight / 2;
                wrappedLines.forEach((line, lineIndex) => {
                    const textY = startTextY - lineIndex * lineHeight;
                    if (textY >= currentY - rowHeight + cellPadding) {
                        page.drawText(line, {
                            x: xOffset + cellPadding,
                            y: textY,
                            size: bodySize,
                            font: cellFont,
                            color: rgb(0, 0, 0),
                        });
                    }
                });
                page.drawLine({
                    start: { x: xOffset, y: currentY },
                    end: { x: xOffset, y: currentY - rowHeight },
                    thickness: 0.5,
                    color: rgb(0, 0, 0),
                });
                xOffset += columnWidths[colIndex];
            });
            page.drawLine({
                start: { x: xOffset, y: currentY },
                end: { x: xOffset, y: currentY - rowHeight },
                thickness: 0.5,
                color: rgb(0, 0, 0),
            });
            currentY -= rowHeight;
            rowIndex++;
        }
        page.drawLine({
            start: { x: startX, y: currentY },
            end: { x: startX + tableWidth, y: currentY },
            thickness: 0.5,
            color: rgb(0, 0, 0),
        });
        yPosition = currentY - lineHeight;
    }

    const bool = (v: boolean | 'NA' | undefined) => (v === true ? 'Yes' : v === false ? 'No' : 'N/A');

    const drawText = (text: string, x: number = startX, size = 12, font = regularFont, maxWidth: number = widthAvailable) => {
        if (yPosition <= bottomMargin) addNewPage();
        const lines = wrapText(text, maxWidth, font, size);
        lines.forEach((line) => {
            page.drawText(line, { x, y: yPosition, size, font, color: rgb(0, 0, 0) });
            yPosition -= lineHeight;
        });
    };

    const centerText = (txt: string, size = 12, font = boldFont) => {
        const w = font.widthOfTextAtSize(txt, size);
        drawText(txt, leftMargin + (widthAvailable - w) / 2, size, font);
    };

    const formatAddress = (addr?: Address): string => {
        if (!addr) return 'N/A';
        return [
            addr.doorNo,
            addr.location,
            addr.vtc ? getVillageName(addr.district ?? '', addr.mmc ?? '', addr.vtc) : '',
            addr.mmc ? getMandalName(addr.district ?? '', addr.mmc) : '',
            addr.district ? getDistrictName(addr.district) : '',
            addr.state || 'Andhra Pradesh',
            addr.pinCode ? `Pin: ${addr.pinCode}` : '',
        ]
            .filter(Boolean)
            .join(', ');
    };

    const formatStorageAddresses = (addrs?: Address[]): string => {
        if (!addrs || addrs.length === 0) return 'N/A';
        return addrs.map((a, i) => `Godown ${i + 1}: ${formatAddress(a)}`).join('\n');
    };

    // === Header ===
    centerText(title, 14);
    drawText(`Date of Inspection: ${new Date().toLocaleDateString('en-GB')}`, startX, 12, boldFont);
    yPosition -= lineHeight;

    // === Main Table ===
    const tableData = [
        ['S.No', 'Description', 'Remarks'],
        ['1', 'Firm Name', firmName],
        ['2', 'License number', licenseNumber],
        ['3', 'Validity', validity],
        ['4', 'Nature of license', 'Retail / Wholesale'],
        ['5', 'Sale Premises Door number & Full Address', formatAddress(seasonalInspectionReportData.saleAddress)],
        [
            '6',
            'Storage Points door number & Address',
            formatStorageAddresses(seasonalInspectionReportData.storageAddresses) +
            (seasonalInspectionReportData.storageAddresses && seasonalInspectionReportData.storageAddresses.length > 1
                ? '\nEnclose details if more number of storage points'
                : ''),
        ],
        ['7', 'Whether Dealer displayed License copy (Form A2)', bool(data.dealerDisplayedLicenseCopy)],
        ['8', 'Is the godown suitable for fertilisers storage', bool(data.isGodownSuitableForFertilizersStorage)],
        [
            '9',
            'Check stock registers maintained by the dealer',
            bool(data.checkStockRegistersMaintainedInFormN) +
            (data.checkStockRegistersMaintainedInFormN === false ? '\nIf No, enclose details' : ''),
        ],
        ['10', 'Is the dealer issuing invoice in Form "M"', bool(data.isDealerIssuingInvoiceInFormM)],
        ['11', 'Is the Form "M" contains License Number', bool(data.isFormMContainsLicenseNumber)],
        ['12', 'Are the stocks updated as on date', bool(data.areStocksUpdatedAsOnDate)],
        [
            '13',
            'Whether ground balances tallied with stock register and ePOS',
            data.whetherGroundBalancesTalliedWithStockRegisterAndEPos || 'N/A',
        ],
        [
            '14',
            'Are the stocks are maintained grade wise , company wise in the Stock Regsiter',
            bool(data.areStocksMaintainedGradeWiseCompanyWise),
        ],
        [
            '15',
            'Is the dealer entering source and invoice number in Stock Register',
            bool(data.isDealerEnteringSourceAndInvoiceNumber),
        ],
        ['16', 'Did the Stock Register certified', bool(data.didStockRegisterCertified)],
        ['17', 'Samples drawn during inspection', (data.samplesDrawnDuringInspection || 0).toString()],
    ];

    const columnWidths = [40, 250, 225];

    drawTable(yPosition, tableData, regularFont, boldFont, columnWidths, 12, 11);

    // === Contraventions Sections ===
    const contraventionHeaders = [
        'Sl.No',
        'Detention/Seizure',
        'Category of fertilizers',
        'Grade',
        'Quantity in MTs',
        'Value in Lakhs',
        'Whether SCN issued',
        'Whether 6A case filed',
        'Whether FIR case filed',
        'Whether License Suspended',
        'Whether License Cancelled',
        'Remarks',
    ];
    const leftColumnWidths = [30, 80, 120, 70, 100, 115];
    const rightColumnWidths = [30, 70, 70, 70, 75, 75, 125];

    const getActionYesNo = (val: boolean | 'NA' | undefined) => (val === true ? 'Yes' : val === false ? 'No' : 'N/A');

    const buildContraventionRows = (details: DiversionDetails[] | undefined): string[][] => {
        if (!details || details.length === 0) return [];
        return details.map((d, i) => {
            const extraRemarks = [
                d.whetherSCNIssued?.briefDetails,
                d.whether6ACaseFiled?.briefDetails,
                d.whetherFIRCaseFiled?.briefDetails,
                d.whetherLicenseSuspended?.briefDetails,
                d.whetherLicenseCancelled?.briefDetails,
            ]
                .filter(Boolean)
                .join('\n');
            return [
                (i + 1).toString(),
                d.detentionSeizure || 'N/A',
                d.category || 'N/A',
                d.grade || 'N/A',
                d.quantityInMTs || 'N/A',
                d.valueInLakhs || 'N/A',
                getActionYesNo(d.whetherSCNIssued?.isRequired),
                getActionYesNo(d.whether6ACaseFiled?.isRequired),
                getActionYesNo(d.whetherFIRCaseFiled?.isRequired),
                getActionYesNo(d.whetherLicenseSuspended?.isRequired),
                getActionYesNo(d.whetherLicenseCancelled?.isRequired),
                (d.remarks || '') + (extraRemarks ? `\n${extraRemarks}` : ''),
            ];
        });
    };

    const addContraventionSection = (title: string, details: DiversionDetails[] | undefined, isSub = false) => {
        if (!details || details.length === 0) return;

        drawText(title, startX + (isSub ? 10 : 0), 12 - (isSub ? 1 : 0), boldFont);
        yPosition -= 5;

        const rows = buildContraventionRows(details);
        if (rows.length > 0) {
            // Left part: columns 0-5
            const leftHeaders = contraventionHeaders.slice(0, 6);
            const leftRows = rows.map((r) => r.slice(0, 6));
            const leftTable = [leftHeaders, ...leftRows];
            drawTable(yPosition, leftTable, regularFont, boldFont, leftColumnWidths, 10, 10);

            // Right part: Sl.No + columns 6-11
            const rightHeaders = [contraventionHeaders[0], ...contraventionHeaders.slice(6)];
            const rightRows = rows.map((r) => [r[0], ...r.slice(6)]);
            const rightTable = [rightHeaders, ...rightRows];
            drawTable(yPosition, rightTable, regularFont, boldFont, rightColumnWidths, 10, 10);
        } else {
            drawText('No such contravention noticed', startX + 20);
            yPosition -= lineHeight;
        }

        yPosition -= lineHeight;
    };

    // Diversion sections (special handling)
    const diversion = data.diversion;
    const isDiversion = diversion?.isRequired === true;
    if (yPosition < topMargin + 100) addNewPage();
    drawText('I Diversion:', startX, 12, boldFont);
    drawText(isDiversion ? 'YES' : 'NO', startX + 20, 11);
    yPosition -= 5;
    if (isDiversion) {
        if (diversion.diversionToOtherStates && diversion.diversionToOtherStates.length > 0) {
            addContraventionSection('A Diversion to Other States', diversion.diversionToOtherStates, true);
        }
        if (diversion.diversionToNonAgriculturalPurpose && diversion.diversionToNonAgriculturalPurpose.length > 0) {
            addContraventionSection('B Diversion to non-Agricultural purpose', diversion.diversionToNonAgriculturalPurpose, true);
        }
    } else {
        yPosition -= lineHeight;
    }

    // Excess MRP / Black Marketing
    const excess = data.excessMRPBlackMarketing;
    const isExcess = excess?.isRequired === true;
    if (yPosition < topMargin + 100) addNewPage();
    drawText('II Excess MRP/ Black Marketing:', startX, 12, boldFont);
    drawText(isExcess ? 'YES' : 'NO', startX + 20, 11);
    yPosition -= 5;
    if (isExcess) {
        addContraventionSection('', excess.detentionSeizureDetails);
    } else {
        yPosition -= lineHeight;
    }

    // Hoarding
    const hoarding = data.hoarding;
    const isHoarding = hoarding?.isRequired === true;
    if (yPosition < topMargin + 100) addNewPage();
    drawText('III Hoarding:', startX, 12, boldFont);
    drawText(isHoarding ? 'YES' : 'NO', startX + 20, 11);
    yPosition -= 5;
    if (isHoarding) {
        addContraventionSection('', hoarding.detentionSeizureDetails);
    } else {
        yPosition -= lineHeight;
    }

    // Tagging
    const tagging = data.tagging;
    const isTagging = tagging?.isRequired === true;
    if (yPosition < topMargin + 100) addNewPage();
    drawText('Tagging:', startX, 12, boldFont);
    drawText(isTagging ? 'YES' : 'NO', startX + 20, 11);
    yPosition -= 5;
    if (isTagging) {
        addContraventionSection('', tagging.detentionSeizureDetails);
    } else {
        yPosition -= lineHeight;
    }

    // Spurious Fertilizers
    const spurious = data.spuriousFertilizers;
    const isSpurious = spurious?.isRequired === true;
    if (yPosition < topMargin + 100) addNewPage();
    drawText('Spurious Fertilizers:', startX, 12, boldFont);
    drawText(isSpurious ? 'YES' : 'NO', startX + 20, 11);
    yPosition -= 5;
    if (isSpurious) {
        addContraventionSection('', spurious.detentionSeizureDetails);
    } else {
        yPosition -= lineHeight;
    }

    // Other Contraventions
    const other = data.otherContraventions;
    const isOther = other?.isOtherContraventions === true;
    if (yPosition < topMargin + 100) addNewPage();
    drawText('Other Contraventions:', startX, 12, boldFont);
    drawText(isOther ? 'YES' : 'NO', startX + 20, 11);
    yPosition -= 5;
    if (isOther) {
        drawText(other.anyOtherContraventionNoticed || 'N/A', startX + 20, 11, regularFont);
        yPosition -= 5;
        addContraventionSection('', other.contraventionDetails);
    } else {
        yPosition -= lineHeight;
    }

    // === Remarks ===
    if (yPosition < topMargin + 80) addNewPage();
    drawText('Remarks of Fertilizer Inspector:', startX, 12, boldFont);
    drawText(data.remarksOfFertilizerInspector || 'N/A', startX + 20, 11, regularFont);
    yPosition -= 30;

    // === Signature ===
    yPosition -= 30;
    if (staffDesignation === 'MAO') {
        drawText('Signature of the MAO with Date and Seal:', startX, 12, boldFont);
        await placeSignatureBlock('MAO');
    } else if (staffDesignation === 'ADA' || staffDesignation === 'ADA(R)') {
        drawText('Signature of the ADA with Date and Seal:', startX, 12, boldFont);
        await placeSignatureBlock('ADA');
    }
    // === Save PDF ===
    const pdfBytes = await pdfDoc.save();
    const docLabel = isRetail
        ? 'FERTILIZER RETAIL SEASONAL INSPECTION REPORT'
        : 'FERTILIZER WHOLESALE SEASONAL INSPECTION REPORT';
    console.log('Generated seasonal inspection report PDF bytes:', isRetail);
    const savedDoc = await savePdf(pdfBytes, 'fertilizers', seasonalInspectionId, docLabel);
    console.log('Saved seasonal inspection report PDF document:', savedDoc);
    seasonalInspectionReportData.inspectionData.seasonalInpsectionDoc = savedDoc
    await updateSeasonalInspectionWithInspectionDoc(seasonalInspectionReportData.id, seasonalInspectionReportData, token)

    return { response: savedDoc, isSigned: false };
    // Update record
    seasonalInspectionReportData.inspectionData.seasonalInpsectionDoc = savedDoc;
    (seasonalInspectionReportData.inspectionData as WholesaleRetailSeasonalInspectionReport).inspectionStatus = ApplicationStageStatus.COMPLETED;

    return await updateSeasonalInspectionWithInspectionDoc(seasonalInspectionId, seasonalInspectionReportData, 'token' as string);
};
