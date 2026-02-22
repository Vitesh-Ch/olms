'use server'
import { PesticideFormulations } from "@/sharedinterfaces/pesticides/manufacturing/pesticideFormulations.interface"
import { PDFDocument, rgb, StandardFonts } from "pdf-lib"
import { createEquipmentTable } from "./equipmentTable";
import { PesticidesFormulationsFormData } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesFormulationsFormData.interface";

export async function isEmpty(obj: PesticideFormulations): Promise<boolean> {
    return Object.keys(obj).length === 0;
}
export const generatePesticidesManufacturingFormulationsPreview = async (formData: PesticidesFormulationsFormData) => {

    if (!formData.pesticidesFormulations || formData.pesticidesFormulations == undefined || await isEmpty(formData.pesticidesFormulations)) {
        throw new Error("No data found");
    }
    const manPowerInfra = formData.pesticidesFormulations.manPowerInfra;
    const machineryEquip = formData.pesticidesFormulations.machineryEquip;
    const qcLabEquipment = formData.pesticidesFormulations.qcLabEquipment;
    const packing = formData.pesticidesFormulations.packing;
    const AppcbConsentCapacity = formData?.pesticidesFormulations?.appcbConsentCapacity;

    const manpowerTableData = [
        ['S.No', 'Manpower', 'Requirement', 'Availability', 'Number'],
        ...Object.entries(manPowerInfra ?? {}).map(([key, value], index) => [
            (index + 1).toString(),
            value.title,
            value.isRequired ? 'Yes' : 'No',
            value.isAvailable ? 'Yes' : 'No',
            value.count
        ])
    ];
    const qcLabEquipmentTableData = [
        ['S.No', 'Equipment', 'Availability', 'Number'],
        ...Object.entries(qcLabEquipment ?? {}).map(([key, value], index) => [
            (index + 1).toString(),
            value.title,
            value.isAvailability ? 'Yes' : 'No',
            value.count
        ])
    ]
    const packingTableData = [
        ['S.No', 'Equipment', 'Availability', 'Number'],
        ...Object.entries(packing ?? {}).map(([key, value], index) => [
            (index + 1).toString(),
            value.title,
            value.isAvailability ? 'Yes' : 'No',
            value.count
        ])
    ]

    const pdfDoc = await PDFDocument.create()
    let page = pdfDoc.addPage([800, 842])
    let { width, height } = page.getSize()

    // Embed fonts
    const regularFont = await pdfDoc.embedFont(StandardFonts.TimesRoman)
    const boldFont = await pdfDoc.embedFont(StandardFonts.TimesRomanBold)

    let yPosition = height - 50
    const lineHeight = 25
    const marginBottom = 50

    // Function to add a new page if needed
    const addNewPage = () => {
        page = pdfDoc.addPage([800, 842])
            ; ({ width, height } = page.getSize())
        yPosition = height - 100
    }

    // Function to draw text and check for page overflow
    const drawText = (text: string, x: number, size = 12, font = regularFont, maxWidth?: number) => {
        if (yPosition <= marginBottom) addNewPage()

        if (maxWidth) {
            const words = text.split(" ")
            let line = ""
            for (const word of words) {
                const testLine = line + word + " "
                const testWidth = font.widthOfTextAtSize(testLine, size)
                if (testWidth > maxWidth) {
                    page.drawText(line, { x, y: yPosition, size, font })
                    yPosition -= lineHeight
                    line = word + " "
                } else {
                    line = testLine
                }
            }
            if (line.trim().length > 0) {
                page.drawText(line, { x, y: yPosition, size, font })
                yPosition -= lineHeight
            }
        } else {
            page.drawText(text, { x, y: yPosition, size, font })
            yPosition -= lineHeight
        }
    }

    const startX = 50;
    const defaultColumnWidths = [50, 250, 90, 80, 80];
    const secondTableCoulmnWidths = [50, 250, 75, 70];
    const thirdTableCoulmnWidths = [50, 180, 195, 75];

    const wrapText = (text: string, maxWidth: number, font: any, fontSize: number): string[] => {
       if (!text) return [];
        const cleanedText = text?.replace(/\n/g, ' ').replace(/\r/g, '');
        const words = cleanedText?.split(" ");
        let lines: string[] = [];
        let currentLine = "";

        words?.forEach((word) => {
            const testLine = currentLine ? `${currentLine} ${word}` : word;
            const textWidth = font.widthOfTextAtSize(testLine, fontSize);

            if (textWidth < maxWidth) {
                currentLine = testLine;
            } else {
                lines.push(currentLine);
                currentLine = word;
            }
        });

        if (currentLine) lines.push(currentLine);
        return lines;
    };


    const drawTable = (
        startY: number,
        tableData: any[][],
        regularFont: any,
        boldFont: any,
        columnWidths: number[] = defaultColumnWidths
    ) => {
        let currentY = startY;

        // Separate headers and rows
        const [headers, ...rows] = tableData;

        // Calculate row heights dynamically based on wrapped text
        const calculateRowHeight = (row: any[]) =>
            Math.max(...row.map((cell, colIndex) =>
                wrapText(cell?.toString(), columnWidths[colIndex] - 10, regularFont, 12).length
            )) * lineHeight;

        const headerHeight = calculateRowHeight(headers);
        const rowHeights = rows.map(row => calculateRowHeight(row));

        const tableWidth = columnWidths.reduce((sum, w) => sum + w, 0);

        // Helper function to draw headers
        const drawHeaders = (y: number) => {
            const availableSpace = y - marginBottom;
            if (headerHeight + 25 > availableSpace) {
                addNewPage();
                y = yPosition
            }
            // Draw horizontal line at the top of the header row
            page.drawLine({
                start: { x: startX, y },
                end: { x: startX + tableWidth, y },
                thickness: 0.5,
                color: rgb(0, 0, 0),
            });
            let xOffset = startX;
            headers.forEach((header, colIndex) => {
                const wrappedLines = wrapText(header?.toString(), columnWidths[colIndex] - 10, boldFont, 12);
                let textY = y - 15;

                wrappedLines.forEach(line => {
                    page.drawText(line, {
                        x: xOffset + 5,
                        y: textY,
                        size: 12,
                        font: boldFont,
                        color: rgb(0, 0, 0),
                    });
                    textY -= lineHeight; // Move text position for next line
                });

                // Draw vertical line (column separator)
                page.drawLine({
                    start: { x: xOffset, y },
                    end: { x: xOffset, y: y - headerHeight },
                    thickness: 0.5,
                    color: rgb(0, 0, 0),
                });

                xOffset += columnWidths[colIndex];
            });

            // Draw the final vertical line for the last column
            page.drawLine({
                start: { x: xOffset, y },
                end: { x: xOffset, y: y - headerHeight },
                thickness: 0.5,
                color: rgb(0, 0, 0),
            });

            return y - headerHeight; // Return updated Y position
        };
        // Draw headers for the initial table
        currentY = drawHeaders(currentY);

        // Draw table row by row, ensuring proper pagination
        let rowIndex = 0;
        while (rowIndex < rows.length) {
            // If current row does not fit on the current page, add a new page and draw headers
            if (currentY - rowHeights[rowIndex] < marginBottom) {
                // Draw bottom horizontal line
                page.drawLine({
                    start: { x: startX, y: currentY },
                    end: { x: startX + tableWidth, y: currentY },
                    thickness: 0.5,
                    color: rgb(0, 0, 0),
                });

                addNewPage();
                currentY = drawHeaders(yPosition); // Draw headers on the new page
            }

            // Draw horizontal line (row separator)
            page.drawLine({
                start: { x: startX, y: currentY },
                end: { x: startX + tableWidth, y: currentY },
                thickness: 0.5,
                color: rgb(0, 0, 0),
            });

            // Draw row content
            let xOffset = startX;
            rows[rowIndex].forEach((cell, colIndex) => {
                const wrappedLines = wrapText(cell?.toString(), columnWidths[colIndex] - 10, regularFont, 12);
                let textY = currentY - 15;

                wrappedLines.forEach(line => {
                    page.drawText(line, {
                        x: xOffset + 5,
                        y: textY,
                        size: 12,
                        font: regularFont,
                        color: rgb(0, 0, 0),
                    });
                    textY -= lineHeight; // Move text position for next line
                });

                // Draw vertical line (column separator)
                page.drawLine({
                    start: { x: xOffset, y: currentY },
                    end: { x: xOffset, y: currentY - rowHeights[rowIndex] },
                    thickness: 0.5,
                    color: rgb(0, 0, 0),
                });

                xOffset += columnWidths[colIndex];
            });

            // Draw the final vertical line for the last column
            page.drawLine({
                start: { x: xOffset, y: currentY },
                end: { x: xOffset, y: currentY - rowHeights[rowIndex] },
                thickness: 0.5,
                color: rgb(0, 0, 0),
            });

            // Move Y position for the next row
            currentY -= rowHeights[rowIndex];
            rowIndex++;
        }

        // Draw bottom horizontal line
        page.drawLine({
            start: { x: startX, y: currentY },
            end: { x: startX + tableWidth, y: currentY },
            thickness: 0.5,
            color: rgb(0, 0, 0),
        });

        yPosition = currentY - 20;
    };

    // man power infra section table
    drawText(`1. The minimum infrastructure with respect to manpower`, width / 2 - boldFont.widthOfTextAtSize("The minimum infrastructure with respect to manpower", 14) / 2, 15, boldFont)
    drawTable(yPosition, manpowerTableData, regularFont, boldFont);
    yPosition -= 16
    drawText(`2. Minimum infrastructure with respect to machinery & equipment:`, width / 2 - boldFont.widthOfTextAtSize("Minimum infrastructure with respect to machinery & equipment:", 14) / 2, 15, boldFont)
    // Call createEquipmentTable and capture both page and yPosition
    const { page: equipmentPage, yPosition: newYPosition } = createEquipmentTable(
        page,
        pdfDoc,
        width,
        height,
        yPosition,
        regularFont,
        boldFont,
        machineryEquip
    );
    page = equipmentPage; // Update the page reference
    yPosition = newYPosition - 32; // Update the yPosition

    drawText(`3. Equipment for quality control laboratory`, width / 2 - boldFont.widthOfTextAtSize("Equipment for quality control laboratory", 14) / 2, 15, boldFont)
    drawTable(yPosition, qcLabEquipmentTableData, regularFont, boldFont, secondTableCoulmnWidths);
    yPosition -= 16
    drawText(`4. Packaging plant and equipment:`, width / 2 - boldFont.widthOfTextAtSize("Packaging plant and equipment:", 14) / 2, 15, boldFont)
    drawTable(yPosition, packingTableData, regularFont, boldFont, secondTableCoulmnWidths);
    yPosition -= 16
    drawText("Details of the Installed Capacity and APPCB Consent Capacity (KL/MTs) in the Manufacturing Unit", 72, 12, regularFont, width - 144)
    const establishment = AppcbConsentCapacity?.establishment;
    const operations = AppcbConsentCapacity?.operations;

    drawText('APPCB Establishment', 90, 12, boldFont);
    drawText(`Formulation Type              : ${establishment.formulationType}`, 100)
    drawText(`Installed Capacity (KL/MTs)   : ${establishment.capacity}`, 100)
    drawText(`APPCB Consent Capacity (KL/MTs): ${establishment.appcbCapacity}`, 100)
    drawText(`Validity                     : ${establishment.validity}`, 100)

    drawText('APPCB Operations', 90, 12, boldFont);
    drawText(`Formulation Type              : ${operations.formulationType}`, 100)
    drawText(`Installed Capacity (KL/MTs)   : ${operations.capacity}`, 100)
    drawText(`APPCB Consent Capacity (KL/MTs): ${operations.appcbCapacity}`, 100)
    drawText(`Validity                     : ${operations.validity}`, 100)
    yPosition -= 16

    // Save PDF
    const pdfBytes = await pdfDoc.save()

    return pdfBytes
}
