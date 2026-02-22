'use server'
import { savePdf } from "@/components/utils/getPdf"
import { getDistrictName } from "@/components/utils/helpers"
import { SeedsReportsData } from "@/sharedinterfaces/seeds/reports/SeedsReportsData"
import { Crop } from "@/sharedutilities/enum/crop"
import { PDFDocument, rgb, StandardFonts } from "pdf-lib"

export const seedsMarketPlanPreview = async (data: SeedsReportsData) => {
    const pdfDoc = await PDFDocument.create()
    let page = pdfDoc.addPage([595, 842]) // A4 size
    let { width, height } = page.getSize()

    // Embed fonts
    const regularFont = await pdfDoc.embedFont(StandardFonts.TimesRoman)
    const boldFont = await pdfDoc.embedFont(StandardFonts.TimesRomanBold)
    let yPosition = height - 50
    const lineHeight = 25
    const marginBottom = 50
    const startX = 50

    // Function to add a new page if needed
    const addNewPage = () => {
        page = pdfDoc.addPage([595, 842])
            ; ({ width, height } = page.getSize())
        yPosition = height - 50
    }

    const wrapText = (text: string, maxWidth: number, font: any, fontSize: number): string[] => {
        const cleanedText = text.replace(/\n/g, ' ').replace(/\r/g, '');
        const words = cleanedText.split(" ");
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
        columnWidths: number[]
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

    // Function to draw text and check for page overflow
    const drawText = (text: string, x: number, size = 12, font = regularFont, maxWidth: number = width - 144) => {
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

    const refactorCrops = (data: Crop | undefined): string => {
        if (!data) return '';
        let result: string = '';
        result = data.toString().replace(/_/g, ' ');
        return result;
    };


    const marketDetails = data.marketDetails
    const tableData = [
        ['SL No.', 'Name of the District', 'Name of the Crop', 'Name of the Variety',
            'Maximum Sale Price/ Retail Price of the Unit(Rs.)',
            'Quantity to be Marketed in Qtls',
            'Commercial Release particulars in case of transgenic Crops'],
        ...Object.entries(marketDetails ?? {}).map(([, value], index) => [
            (index + 1).toString(),
            getDistrictName(value.nameOfDistrict),
            refactorCrops(value.nameOfCrop),
            value.nameOfVariety,
            value.maxSalePrice,
            value.quantityToBeMarketed,
            value.commercialRelease
        ])
    ]
    drawText("Proforma For Submission of Market Plan", width / 2 - boldFont.widthOfTextAtSize("Proforma For Submission of Market Plan", 14) / 2, 14, boldFont)
    yPosition -= 10
    drawText(`SEASON  AND YEAR OF MARKETING: ${data.season} / ${data.year}`, 72)
    yPosition -= 10

    drawTable(yPosition, tableData, regularFont, boldFont, [40, 75, 100, 73, 75, 75, 75])
    yPosition -= 20
    drawText('Signature of Dealer', 400)
    yPosition -= 10
    drawText(`Name: ${data.nameOfDealer}`, 350)
    drawText(`Address: ${data.address}`, 350)

    // Save PDF
    const pdfBytes = await pdfDoc.save()
    return pdfBytes;

}