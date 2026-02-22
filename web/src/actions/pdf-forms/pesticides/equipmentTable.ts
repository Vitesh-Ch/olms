import { PDFPage, rgb, PDFFont, PDFDocument } from "pdf-lib";

/**
 * Creates a complex equipment table in a PDF document with integrated header
 * and dynamic horizontal dividers between types
 */
export function createEquipmentTable(
    page: PDFPage,
    pdfDoc: PDFDocument,
    width: number,
    height: number,
    yPosition: number,
    regularFont: PDFFont,
    boldFont: PDFFont,
    equipmentData: Record<string, any>
): { page: PDFPage, yPosition: number } {
    const margin = 30;
    const tableWidth = width - 2 * margin;
    const rowHeight = 25;

    // Table configuration with the full set of columns
    const columns = [
        { title: 'Sl. No.', width: 30 },
        { title: 'Equipment', width: 90 },
        { title: 'Required', width: 50 },
        { title: 'Solid (DP, WG, SP)', width: 50 },
        { title: 'Availability', width: 50 },
        { title: 'No. of units', width: 45 },
        { title: 'WG(WG/G, WG/R)', width: 40 },
        { title: 'Availability', width: 50 },
        { title: 'No. of units', width: 40 },
        { title: 'Liquid (EC, EW, SL)', width: 40 },
        { title: 'Availability', width: 50 },
        { title: 'No. of units', width: 50 }
    ];

    // Define column indices for solid, WG/G, and liquid sections
    const solidColumnStart = 2;
    const solidColumnEnd = 5;
    const liquidColumnStart = 10;
    const liquidColumnEnd = 13;

    // Calculate column positions based on defined widths
    const totalDefinedWidth = columns.reduce((sum, col) => sum + col.width, 0);
    const scaleFactor = tableWidth / totalDefinedWidth;
    const columnPositions = columns.map((_, index) =>
        index === 0 ? margin : columns.slice(0, index).reduce((sum, col) => sum + col.width * scaleFactor, margin)
    );

    // Enhanced data structure for rows
    interface RowData {
        sno: string;
        equipment: string;
        equipmentRequired: string
        solidType: string;
        solidAvail: string;
        solidQty: string;
        wgType: string;
        wgAvail: string;
        wgQty: string;
        liquidType: string;
        liquidAvail: string;
        liquidQty: string;
        isFirstRow: boolean;
        isLastRow: boolean;
        equipmentRows: number;
        hasSolidType: boolean;
        isLastSolidType: boolean;
        hasLiquidType: boolean;
        isLastLiquidType: boolean;
    }

    // Flatten equipment data into rows
    const flattenedData: RowData[] = [];
    let serialNumber = 1;
    // Define display names as an object lookup table
    const displayNameMap = {
        fChannel: 'Feeding channel / Chute',
        jCrusher: 'Jaw Crusher',
        rawMaterial: 'Raw material feed tank',
        pulveriser: 'Pulveriser',
        blender: 'Blender',
        siever: 'Siever',
        bFilter: 'Bag Filter',
        homogenizer: 'Homogenizer',
        bMill: 'Ball mill',
        wMachine: 'Weighing machine ',
        platformBalance : 'Platform balance',
        vessel: 'Vessel with stirre',
        drier: 'Drier',
        cMachine: 'Cooling machine',
        sprayer: 'Sprayer',
        waterTank: 'Water tank for liquid',
        filter: 'Filter'
    };
    const solidMap = {
        dp: 'DP',
        wg: 'WG',
        sp: 'SP'
    }
    const liquidMap = {
        ec: 'EC',
        ew: 'EW',
        sl: 'SL',
        sc: 'SC'
    }
    const wgMap = {
        wgg: 'WG/G',
        wgr: 'WG/R'
    }

    Object.entries(equipmentData ?? {}).forEach(([equipKey, equipValue]) => {
        // Access the display name using property access notation
        const displayName = displayNameMap[equipKey as keyof typeof displayNameMap] || equipKey;
        const solidTypes = 'solid' in equipValue ? Object.keys(equipValue.solid) : [];
        const liquidTypes = 'liquid' in equipValue ? Object.keys(equipValue.liquid) : [];
        const wgTypes = 'wg' in equipValue ? Object.keys(equipValue.wg) : [];
        const numRows = Math.max(solidTypes.length, liquidTypes.length, 1);
        for (let i = 0; i < numRows; i++) {
            const row: RowData = {
                sno: i === 0 ? serialNumber.toString() : '',
                equipment: i === 0 ? displayName : '',
                equipmentRequired: equipValue.isRequired ? 'Required' : 'Not Required',
                
                solidType: i < solidTypes.length ? solidMap[solidTypes[i] as keyof typeof solidMap] : '',
                solidAvail: i < solidTypes.length && 'solid' in equipValue
                    ? (equipValue.solid[solidTypes[i]]?.isAvailable ? 'Yes' : 'No')
                    : '',
                solidQty: i < solidTypes.length && 'solid' in equipValue
                    ? equipValue.solid[solidTypes[i]]?.count || ''
                    : '',
                wgType :  i < wgTypes.length ? wgMap[wgTypes[i] as keyof typeof wgMap] : '',
                wgAvail: i < wgTypes.length && 'wg' in equipValue
                    ? (equipValue.wg[wgTypes[i]]?.isAvailable ? 'Yes' : 'No')
                    : '',
                wgQty: i < wgTypes.length && 'wg' in equipValue
                    ? equipValue.wg[wgTypes[i]]?.count || ''
                    : '',
                liquidType: i < liquidTypes.length ? liquidMap[liquidTypes[i] as keyof typeof liquidMap] : '',
                liquidAvail: i < liquidTypes.length && 'liquid' in equipValue
                    ? (equipValue.liquid[liquidTypes[i]]?.isAvailable ? 'Yes' : 'No')
                    : '',
                liquidQty: i < liquidTypes.length && 'liquid' in equipValue
                    ? equipValue.liquid[liquidTypes[i]]?.count || ''
                    : '',
                isFirstRow: i === 0,
                isLastRow: i === numRows - 1,
                equipmentRows: numRows,
                hasSolidType: i < solidTypes.length,
                isLastSolidType: i === solidTypes.length - 1,
                hasLiquidType: i < liquidTypes.length,
                isLastLiquidType: i === liquidTypes.length - 1
            };
            flattenedData.push(row);
        }
        serialNumber++;
    });

    // Function to draw all vertical lines for the table section
    function drawVerticalLines(page: PDFPage, startY: number, endY: number) {
        columnPositions.forEach((x, i) => {
            page.drawLine({
                start: { x, y: startY },
                end: { x, y: endY },
                thickness: i === 0 || i === columns.length - 1 ? 0.75 : 0.5,
                color: rgb(0, 0, 0),
            });
        });

        // Draw the final right edge line
        page.drawLine({
            start: { x: margin + tableWidth, y: startY },
            end: { x: margin + tableWidth, y: endY },
            thickness: 0.75,
            color: rgb(0, 0, 0),
        });
    }

    // Function to draw horizontal line for a specific column range
    function drawPartialHorizontalLine(page: PDFPage, y: number, startColIndex: number, endColIndex: number, isDashed: boolean = false) {
        const startX = columnPositions[startColIndex];
        const endX = endColIndex < columnPositions.length
            ? columnPositions[endColIndex]
            : margin + tableWidth;

        page.drawLine({
            start: { x: startX, y },
            end: { x: endX, y },
            thickness: 0.5,
            color: rgb(0, 0, 0),
            opacity: 0.7,
            ...(isDashed && { dashArray: [3, 2] })
        });
    }

    // Function to draw horizontal line (full width or partial)
    function drawHorizontalLine(y: number, thickness: number = 0.5, startCol: number = 0, endCol: number = columns.length) {
        const startX = startCol === 0 ? margin : columnPositions[startCol];
        const endX = endCol >= columns.length ? margin + tableWidth : columnPositions[endCol];

        page.drawLine({
            start: { x: startX, y },
            end: { x: endX, y },
            thickness,
            color: rgb(0, 0, 0),
        });
    }

    // Draw table header with proper text wrapping
    const drawTableHeader = (startY: number) => {
        // First, calculate the maximum number of lines needed across all columns
        let maxLines = 1;
        const columnLines: string[][] = [];

        columns.forEach((col, index) => {
            const nextPos = index === columns.length - 1
                ? margin + tableWidth
                : columnPositions[index + 1];
            const colWidth = nextPos - columnPositions[index];

            // Text wrapping for header
            const words = col.title.split(' ');
            let lines = [''];
            let lineIndex = 0;

            words.forEach(word => {
                const testLine = (lines[lineIndex] ? lines[lineIndex] + ' ' : '') + word;
                if (boldFont.widthOfTextAtSize(testLine, 8) > colWidth - 10) {
                    lineIndex++;
                    lines[lineIndex] = '';
                }
                lines[lineIndex] = (lines[lineIndex] ? lines[lineIndex] + ' ' : '') + word;
            });

            columnLines[index] = lines;
            maxLines = Math.max(maxLines, lines.length);
        });

        // Calculate dynamic header height (minimum 20px)
        const lineHeight = 8; // Height per line of text
        const padding = 4; // Padding at top and bottom
        const headerHeight = Math.max(20, (maxLines * lineHeight) + (padding * 2));

        // Header background with dynamic height
        page.drawRectangle({
            x: margin,
            y: startY - headerHeight,
            width: tableWidth,
            height: headerHeight,
            color: rgb(0.95, 0.95, 0.95),
            borderWidth: 0
        });

        // Draw header text
        columns.forEach((col, index) => {
            const nextPos = index === columns.length - 1
                ? margin + tableWidth
                : columnPositions[index + 1];
            const colWidth = nextPos - columnPositions[index];
            const centerX = columnPositions[index] + colWidth / 2;

            // Draw each line of header text
            const lines = columnLines[index];
            lines.forEach((line, lineNum) => {
                // Position text with even spacing within the header
                const totalTextHeight = lines.length * lineHeight;
                const startTextY = startY - (headerHeight / 2) - (totalTextHeight / 2) + lineHeight;
                const lineY = startTextY + ((lines.length - 1 - lineNum) * lineHeight);

                const textWidth = boldFont.widthOfTextAtSize(line, 8);
                page.drawText(line, {
                    x: centerX - (textWidth / 2),
                    y: lineY - 5,
                    size: 9,
                    font: boldFont,
                    color: rgb(0, 0, 0),
                });
            });
        });

        // Draw header border lines
        drawHorizontalLine(startY, 0.75);
        drawHorizontalLine(startY - headerHeight, 0.75);
        drawVerticalLines(page, startY, startY - headerHeight);

        return startY - headerHeight;
    };

    // Initialize table drawing variables
    let tableTopY = yPosition;
    let currentY = drawTableHeader(tableTopY);
    let firstRowY = currentY;
    let currentPage = page;

    // Group rows by equipment for proper cell merging
    let currentEquipment = '';
    let equipmentStartY = currentY;

    // Draw data rows
    flattenedData.forEach((row, index) => {
        // Check if we need a new page
        if (currentY - rowHeight < margin + 50) {
            drawHorizontalLine(currentY, 0.5);
            drawVerticalLines(page, firstRowY, currentY);

            page = pdfDoc.addPage([width, height]);
            tableTopY = height - margin - 40;
            currentY = drawTableHeader(tableTopY);
            firstRowY = currentY;
            currentPage = page;

            currentEquipment = '';
            equipmentStartY = currentY;
        }

        // Check if this is a new equipment group
        if (row.equipment && row.equipment !== currentEquipment) {
            if (currentEquipment !== '') {
                drawHorizontalLine(currentY, 0.5);
            }

            currentEquipment = row.equipment;
            equipmentStartY = currentY;
        }

        // Extract row values with updated column mapping
        const rowValues = [
            row.sno,                    // 0: Sl. No.
            row.equipment,              // 1: Equipment
            row.equipmentRequired,
            row.solidType,              // 2: Solid (DP, WG, SP)
            row.solidAvail,             // 4: Availability
            row.solidQty,               // 5: No. of units
            row.wgType,                    // 6: WG/G
            row.wgAvail,               // 8: Availability
            row.wgQty,                 // 9: No. of units
            row.liquidType,             // 10: Liquid (EC, EW, SL)
            row.liquidAvail,            // 12: Availability
            row.liquidQty               // 13: No. of units
        ];
        let maxLinesInRow = 1;

        // Draw cell contents with text wrapping
        rowValues.forEach((value, colIndex) => {
            if (value) {
                // Calculate column width
                const nextPos = colIndex === columns.length - 1
                    ? margin + tableWidth
                    : columnPositions[colIndex + 1];
                const columnWidth = nextPos - columnPositions[colIndex];

                // Determine if column should be center-aligned

                // Text wrapping logic
                const words = value.toString().split(' ');
                let lines = [''];
                let lineIndex = 0;


                words.forEach(word => {
                    const testLine = (lines[lineIndex] ? lines[lineIndex] + ' ' : '') + word;
                    if (regularFont.widthOfTextAtSize(testLine, 9) > columnWidth - 10) {
                        lineIndex++;
                        lines[lineIndex] = '';
                    }
                    lines[lineIndex] = (lines[lineIndex] ? lines[lineIndex] + ' ' : '') + word;
                });

                // Calculate the height needed for this cell's content
                const textHeight = lines.length * 12; // Line height = 12

                // Draw each line of text
                lines.forEach((line, lineNum) => {
                    const textWidth = regularFont.widthOfTextAtSize(line, 9);

                    // Determine x position based on alignment
                    let textX = columnPositions[colIndex] + (columnWidth - textWidth) / 2;


                    // Calculate y position with proper spacing between lines
                    const cellMiddleY = currentY - (rowHeight / 2);
                    const totalTextHeight = lines.length * 12;
                    const textStartY = cellMiddleY + (totalTextHeight / 2) - 6; // Start from top of calculated text block
                    const lineY = textStartY - (lineNum * 12); // Move down for each line

                    page.drawText(line, {
                        x: textX,
                        y: lineY - 5,
                        size: 9,
                        font: boldFont,
                        color: rgb(0, 0, 0),
                    });
                });

                // Keep track of maximum lines in this row to adjust row height if needed
                if (lines.length > maxLinesInRow) {
                    maxLinesInRow = lines.length;
                }
            }
        });

        // Calculate dynamic row height based on content
        // Need to add this variable at the top of the forEach loop
        const calculatedRowHeight = Math.max(rowHeight, maxLinesInRow * 12 + 8); // 8px padding

        // Use calculatedRowHeight instead of fixed rowHeight
        const nextY = currentY - calculatedRowHeight;


        // Draw horizontal lines based on row type
        if (row.isLastRow || index === flattenedData.length - 1) {
            // Complete horizontal line for last row of an equipment
            drawHorizontalLine(nextY, 0.5);
        } else {
            // Partial horizontal lines for type separations
            if (row.hasSolidType && !row.isLastSolidType) {
                // Draw dashed separator between solid types
                drawPartialHorizontalLine(page, nextY, solidColumnStart, solidColumnEnd + 1, false);
            }

            if (row.hasLiquidType && !row.isLastLiquidType) {
                // Draw dashed separator between liquid types
                drawPartialHorizontalLine(page, nextY, liquidColumnStart, liquidColumnEnd + 1, false);
            }
        }

        // Update current Y position
        currentY = nextY;
    });

    // Complete vertical lines for the last page
    drawVerticalLines(page, firstRowY, currentY);

    return { page, yPosition: currentY };
}