'use server';

import { PDFDocument, PDFPage, rgb, StandardFonts } from 'pdf-lib';
import { formatDate, formattedDate, getDistrictName, getLocationDetailsByCode, getMandalName, getVillageName } from '@/components/utils/helpers';
import { Address } from '@/sharedinterfaces/address/address.interface';
import { savePdf } from '@/components/utils/getPdf';
import { SeasonalInspection } from '@/sharedinterfaces/seasonal/seasonalInspection.interface';
import { updateSeasonalInspectionWithInspectionDoc } from '@/actions/seasonal/seasonalInspections';
import { preAuthorizeStaff } from '@/actions/staff/authorizeStaff';
import { ApplicationStageStatus } from '@/sharedutilities/enum/applicationStageStatus';
import { InsecticideDealerInspectionReport } from '@/sharedinterfaces/pesticides/reports/InsecticideDealerInspectionReport.interface';
import fs from "fs/promises";

export const generatePesticidesDealerSeasonalInspectionReport = async (
    seasonalInspectionId: string,
    seasonalInspectionReportData: SeasonalInspection,
    token: string
) => {
    let staff = await preAuthorizeStaff(token);
    let staffDesignation = staff?.username?.split('_').filter((part) => ['MAO', 'ADA', 'DAO'].includes(part))[0]; // Extract MAO, ADA, or DAO
    const staffName = `${staff.name} `;
    if (!seasonalInspectionReportData) throw new Error('Seasonal inspection not found');

    // Cast the inspectionData to the specific interface for Pesticide Dealer
    const data = seasonalInspectionReportData.inspectionData as unknown as InsecticideDealerInspectionReport;

    if (!data) throw new Error('Inspection data missing');

    const licenseNumber = seasonalInspectionReportData.licenseNumber;

    // Title
    const title = 'PROFORMA FOR THE VISIT OF THE INSPECTING OFFICER TO\nPESTICIDE DEALER / DISTRIBUTOR';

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
        let fullDesignation = '';
        const code = staff?.username?.split('_').pop();
        const newDate = await formatDate(new Date());
        const ress = await getLocationDetailsByCode(code)

        let sigY = yPosition - 10
        addTickMarkImage(page, 350, sigY); // Adjusted X for center/right alignment

        // Ensure space
        if (sigY < bottomMargin + 80) {
            addNewPage();
            sigY = yPosition - 10;
        }

        const sigX = width - 250;

        drawText('Signature of the', sigX, 12, regularFont);
        drawText('Insecticide Inspector', sigX, 12, boldFont);

        // Draw name
        drawText(`Name: ${staffName}`, sigX, 12, regularFont);

        // Draw designation
        fullDesignation =
            role === 'MAO'
                ? 'Mandal Agricultural Officer'
                : role === 'ADA'
                    ? 'Asst Director of Agriculture'
                    : 'District Agriculture Officer';
        drawText(`Designation: ${fullDesignation}`, sigX, 12, regularFont)

        // Draw location
        drawText(`Place: ${ress?.name ?? code}`, sigX, 12, regularFont)

        // Draw date
        drawText(`Date: ${newDate}`, sigX, 12, regularFont);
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
                    const fontToUse = colIndex === 1 && !isHeader ? regularFont : isHeader ? boldFont : regularFont; // Description not necessarily bold here
                    const wrappedLines = wrapText(cellText, columnWidths[colIndex] - cellPadding * 2, fontToUse, size);
                    return wrappedLines.length;
                })
            );
            const calculatedHeight = maxLines * lineHeight + cellPadding * 2;
            return Math.max(calculatedHeight, minCellHeight);
        };

        const drawHeaders = (y: number) => {
            // Can be skipped if we don't want a header row, but usually good for S.No / Description / Particulars
            // Assuming the first row passed IS the header row.
            return y;
        };

        // Draw headers implicitly as first row logic below, but strictly speaking:
        // Let's treat the first row of tableData as special (Headers) if needed, 
        // but for this form, it's mostly key-value pairs. 
        // However, user asked for a table "similar way". The fertilizer report uses a header row.
        // We will stick to the generic loops.

        let rowIndex = 0;
        const allRows = [headers, ...rows]; // Treat all as rows effectively for uniform drawing

        // Initial Top Line
        page.drawLine({
            start: { x: startX, y: currentY },
            end: { x: startX + columnWidths.reduce((a, b) => a + b, 0), y: currentY },
            thickness: 0.5,
            color: rgb(0, 0, 0),
        });

        allRows.forEach((row) => {
            const isHeader = rowIndex === 0; // First row is header
            const rowHeight = calculateRowHeight(row, isHeader);

            // Check pagination
            if (currentY - rowHeight - lineHeight < bottomMargin) {
                addNewPage();
                currentY = yPosition;
                // Re-draw top line on new page
                page.drawLine({
                    start: { x: startX, y: currentY },
                    end: { x: startX + columnWidths.reduce((a, b) => a + b, 0), y: currentY },
                    thickness: 0.5,
                    color: rgb(0, 0, 0),
                });
            }

            let xOffset = startX;
            row.forEach((cell, colIndex) => {
                const cellFont = isHeader ? boldFont : regularFont;
                const cellText = sanitizeText(cell?.toString() || '', true);
                const wrappedLines = wrapText(cellText, columnWidths[colIndex] - cellPadding * 2, cellFont, isHeader ? headerSize : bodySize);
                const totalTextHeight = wrappedLines.length * lineHeight;
                const verticalOffset = (rowHeight - totalTextHeight) / 2;
                const startTextY = currentY - cellPadding - verticalOffset - lineHeight + lineHeight / 2;

                wrappedLines.forEach((line, lineIndex) => {
                    const textWidth = cellFont.widthOfTextAtSize(
                        line,
                        isHeader ? headerSize : bodySize
                    );

                    const textX = isHeader
                        ? xOffset + (columnWidths[colIndex] - textWidth) / 2 // CENTER
                        : xOffset + cellPadding; // body stays left aligned

                    page.drawText(line, {
                        x: textX,
                        y: startTextY - lineIndex * lineHeight,
                        size: isHeader ? headerSize : bodySize,
                        font: cellFont,
                        color: rgb(0, 0, 0),
                    });
                });


                // Vertical lines
                page.drawLine({
                    start: { x: xOffset, y: currentY },
                    end: { x: xOffset, y: currentY - rowHeight },
                    thickness: 0.5,
                    color: rgb(0, 0, 0),
                });
                xOffset += columnWidths[colIndex];
            });
            // Last vertical line
            page.drawLine({
                start: { x: xOffset, y: currentY },
                end: { x: xOffset, y: currentY - rowHeight },
                thickness: 0.5,
                color: rgb(0, 0, 0),
            });

            // Bottom line
            page.drawLine({
                start: { x: startX, y: currentY - rowHeight },
                end: { x: startX + columnWidths.reduce((a, b) => a + b, 0), y: currentY - rowHeight },
                thickness: 0.5,
                color: rgb(0, 0, 0),
            });

            currentY -= rowHeight;
            rowIndex++;
        });

        yPosition = currentY - lineHeight;
    }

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
        const lines = wrapText(txt, widthAvailable, font, size);
        lines.forEach(line => {
            const w = font.widthOfTextAtSize(line, size);
            drawText(line, leftMargin + (widthAvailable - w) / 2, size, font);
        });
    };

    const formatStorageAddresses = (addrs?: Address[]): string => {
        if (!addrs || addrs.length === 0) return 'N/A';
        return addrs.map((a, i) => `Godown ${i + 1}: ${formatAddress(a)}`).join('\n\n');
    };

    // === Header ===
    centerText(title, 14);
    yPosition -= lineHeight;

    // === Main Table ===
    // We will construct the data array based on the proforma points

    // Note: 'data' is cast to InsecticideDealerInspectionReport
    // 1. Date of Inspection
    const dateOfInspection = data.dateOfInspection ? formattedDate(data.dateOfInspection) : formattedDate(new Date());

    // Prepare storage addresses: Prefer array from seasonal object, fallback to data object
    const storageAddresses = seasonalInspectionReportData.storageAddresses && seasonalInspectionReportData.storageAddresses.length > 0 
        ? seasonalInspectionReportData.storageAddresses 
        : (data.address?.storagePoint ? [data.address.storagePoint] : []);

    const tableData = [
        ['S.No', 'Particulars', 'Details / Remarks'],
        ['1', 'Date of the Inspection', dateOfInspection],
        ['2', 'Name of the Dealer', data.nameOfDealer || seasonalInspectionReportData.firmName || 'N/A'],
        ['3', 'Licence Number\n(Selling Licnese No.)', licenseNumber || data.sellingLicenseNo || 'N/A'],
        ['4', 'Address', 
         'a) Selling Point: ' + formatAddress(data.address?.sellingPoint || seasonalInspectionReportData.saleAddress) + '\n\n' +
         'b) Storage Point: ' + formatStorageAddresses(storageAddresses)
        ],
        ['5', 'Whether sale and stock premises are the same as mentioned in the license.', bool(data.saleAndStockPremisesSame)],
        ['6', 'Stock position at the time of Inspection', data.stockPositionAtInspection || 'N/A'],
        ['7', 'Whether ground balance of stocks are tallying with reference to the Stock Register, or discrepancy if any', data.groundBalanceTallying || 'N/A'],
        ['8', 'Whether Stock Register in Appendix B, Purchase and Sales Invoices are maintained, If not, give details.', 
            bool(data.stockRegisterMaintained)
        ],
        ['9', 'Whether licence No. (Selling) is mentioned on sales invoices.', bool(data.licenseNoMentionedOnInvoices)],
        ['10', 'Whether the dealer is purchasing the stocks from approved and authorized sources or not (verify the purchase invoice)', bool(data.purchasingFromApprovedSources)],
        ['11', 'Whether the dealer has exhibited price list as per the E.C. Act.', bool(data.priceListExhibited)],
        ['12', 'Whether the bills are being issued to the consumers duly mentioning the batch No’s. and trade name of the insecticide.', bool(data.billsWithBatchAndTradeName)],
        ['13', 'Whether the stocks are stored according to the provisions of the Act and rules.', bool(data.stocksStoredAsPerAct)],
        ['14', 'Whether expired Stocks are segregated or not. If so, register of date expired pesticide in Appendix A maintained or not.', 
            // `Segregated: ${bool(data.expiredStocksSegregated)}\n\nRegister maintained: ${bool(data.expiredPesticideRegisterMaintained)}`
            bool(data.expiredStocksSegregated)
        ],
        ['15', 'Whether sending reports regularly to the Licensing Officer or not.', bool(data.reportsSentRegularly)],
        ['16', 'Whether Licensee is submitting self certificate in Form.X every year or not.', bool(data.formXSubmitted)],
        ['17', 'Whether licensee complied the requisite educational qualification (or) not.', bool(data.educationalQualificationComplied)],
        ['18', 'Details of Samples drawn', data.samplesDrawnDetails || 'N/A'],
        ['19', 'Remarks', data.remarks || 'N/A']
    ];

    const columnWidths = [40, 250, 225];

    drawTable(yPosition, tableData, regularFont, boldFont, columnWidths, 12, 11);

    // === Signature ===
    yPosition -= 50; 
    
    // Draw Signature of Dealer (Left)
    const dealerSigY = yPosition
    drawText('Signature of the Dealer or his', startX, 12, regularFont);
    drawText('Representative & Seal.', startX, 12, regularFont);

    // Draw Signature of Inspector (Right)
    // We use the helper mostly for the Inspector
    await placeSignatureBlock(staffDesignation || 'MAO');

    // === Save PDF ===
    const pdfBytes = await pdfDoc.save();
    const docLabel = 'PESTICIDE DEALER SEASONAL INSPECTION REPORT';
    
    console.log('Generated Pesticide Dealer seasonal inspection report');
    const savedDoc = await savePdf(pdfBytes, 'pesticides', seasonalInspectionId, docLabel);
    
    seasonalInspectionReportData.inspectionData.seasonalInpsectionDoc = savedDoc;
    await updateSeasonalInspectionWithInspectionDoc(seasonalInspectionReportData.id, seasonalInspectionReportData, token);

    return { response: savedDoc, isSigned: false };
};
