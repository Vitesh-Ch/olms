"use server";

import { preAuthorizeApplicant } from "@/actions/applicant/authorizeApplicant";
import { findApplicationByID } from "@/actions/application/application";
import { PDFDocument, PDFFont, PDFPage, rgb, StandardFonts } from "pdf-lib";
import fs from "fs/promises";
import { SeedsReportsApplication } from "@/sharedinterfaces/seeds/reports/SeedsReportsApplication.interface";
import { SeedsReportsData } from "@/sharedinterfaces/seeds/reports/SeedsReportsData";
import { getDistrictName, getMandalName, getVillageName } from "@/components/utils/helpers";

export const generateFormD = async (reportsData: SeedsReportsData, token: string) => {
    console.log(reportsData, "token")
    await preAuthorizeApplicant(token)
    const pdfDoc = await PDFDocument.create()
    let page = pdfDoc.addPage([595, 842])
    let { width, height } = page.getSize()

    const regularFont = await pdfDoc.embedFont(StandardFonts.TimesRoman)
    const boldFont = await pdfDoc.embedFont(StandardFonts.TimesRomanBold)

    const imageBytes = await fs.readFile("./public/assets/ap-logo-new.png")
    const image = await pdfDoc.embedPng(imageBytes)

    let yPosition = height - 50
    const lineHeight = 16
    const marginBottom = 50
    const padding = 15 // Border padding from edge
    const usableWidth = width - (2 * padding) - 4 // Account for inner border as well

    const addNewPage = () => {
        page = pdfDoc.addPage([595, 842])
            ; ({ width, height } = page.getSize())
        yPosition = height - 50
        drawBorder(page)
        return yPosition
    }

    // [Previous drawText and drawImage functions remain the same]
    const drawText = (text: string, x: number, size = 12, font = regularFont, maxWidth?: number, indent = 0) => {
        text = text.replace(/\t/g, " ").trim();
        if (yPosition <= marginBottom) addNewPage()

        if (maxWidth) {
            const words = text.split(" ")
            let line = ""
            let isFirstLine = true

            for (const word of words) {
                const testLine = line + word + " "
                const currentX = isFirstLine ? x + indent : x
                const currentMaxWidth = isFirstLine ? maxWidth - indent : maxWidth

                const testWidth = font.widthOfTextAtSize(testLine, size)
                if (testWidth > currentMaxWidth) {
                    page.drawText(line, { x: currentX, y: yPosition, size, font })
                    yPosition -= lineHeight
                    line = word + " "
                    isFirstLine = false
                } else {
                    line = testLine
                }
            }
            if (line.trim().length > 0) {
                const currentX = isFirstLine ? x + indent : x
                page.drawText(line, { x: currentX, y: yPosition, size, font })
                yPosition -= lineHeight
            }
        } else {
            page.drawText(text, { x: x + indent, y: yPosition, size, font })
            yPosition -= lineHeight
        }
    }

    const drawImage = () => {
        if (yPosition <= marginBottom + 50) addNewPage()
        page.drawImage(image, {
            x: (width - 50) / 2,
            y: height - 80,
            width: 50,
            height: 50,
        })
        yPosition -= 50
    }

    const drawBorder = (page: PDFPage) => {
        const pageWidth = page.getWidth()
        const pageHeight = page.getHeight()

        page.drawRectangle({
            x: padding,
            y: padding,
            width: pageWidth - 2 * padding,
            height: pageHeight - 2 * padding,
            borderColor: rgb(0, 0, 0),
        })

        const innerPadding = padding + 2
        page.drawRectangle({
            x: innerPadding,
            y: innerPadding,
            width: pageWidth - 2 * innerPadding,
            height: pageHeight - 2 * innerPadding,
            borderColor: rgb(0, 0, 0),
        })
    }
    drawBorder(page)

    drawImage()
    drawText("FORM 'D'", width / 2 - boldFont.widthOfTextAtSize("FORM 'A'", 14) / 2, 14, boldFont)
    drawText("(See clause 18)", width / 2 - regularFont.widthOfTextAtSize("(See clause 4)", 10) / 2, 10)

    yPosition -= 20
    const fontSize = 12;


    const drawKeyValue = (key: string, value: string, align: "left" | "right" = "left") => {
        if (yPosition <= marginBottom) yPosition = addNewPage();

        const keyWidth = boldFont.widthOfTextAtSize(key, fontSize);
        const valueWidth = regularFont.widthOfTextAtSize(value, fontSize);
        const gap = 5; // Reduced gap for tighter spacing (adjustable)

        let keyX: number;
        let valueX: number;

        if (align === "right") {
            // Right-align: Value at the right edge, key immediately to its left
            valueX = padding + usableWidth - valueWidth - 150; // Value starts at the right edge
            keyX = valueX - gap - keyWidth; // Key right next to value with minimal gap
        } else {
            // Left-align: Key at the start, value immediately follows
            keyX = padding + 25; // Starting point on the left
            valueX = keyX + keyWidth + gap; // Value follows key with minimal gap
        }

        // Draw the key and value
        page.drawText(key, { x: keyX, y: yPosition, size: fontSize, font: boldFont });
        page.drawText(value, { x: valueX, y: yPosition, size: fontSize, font: regularFont });
        yPosition -= lineHeight;
    };

    drawKeyValue("Month & Year:", `${reportsData?.month} ${reportsData.year}`);
    drawKeyValue("Name & Designation of Licensee:", `${reportsData?.licenseName} ${reportsData.licenseDesignation}`);

    yPosition -= 20

    const startX = padding + 25 // Start table inside border
    const tableHeaders = [
        "Name of the Crop",
        "Name of Variety",
        "Class of Seed",
        "Opening stock on the first day of the month",
        "Quantity purchased during the month",
        "Total Quantity imported",
        "Total",
        "Total Quantity sold",
        "Total Quantity exported",
        "Closing stock on the last day of the month",
    ];
    const columnWidths = [50, 50, 50, 60, 60, 60, 40, 50, 50, 50]
    const defaultCellHeight = 25
    const reports = reportsData.cropStockReports || []
    const tableData = [
        tableHeaders,
        ...reports.map((report) => [
            (Array.isArray(report.cropName) ? report.cropName : [report.cropName]).join(", "),
            report.variety || "",
            report.classOfSeed || "",
            report.openingStock?.toString() || "0",
            report.quantityPurchased?.toString() || "0",
            report.totalQuantityImported?.toString() || "0",
            report.totalCount?.toString() || "0",
            report.totalQuantitySold?.toString() || "0",
            report.totalQuantityExported?.toString() || "0",
            report.closingStock?.toString() || "0",
        ]),
    ]

    const numCols = tableHeaders.length
    const tableWidth = Math.min(
        columnWidths.reduce((a, b) => a + b, 0),
        usableWidth - 10 // Ensure table fits within borders
    )

    // [wrapText function remains the same]
    const wrapText = (text: string, maxWidth: number, font: PDFFont, fontSize: number) => {
        // Replace underscores with spaces for natural breaking points
        const normalizedText = text.replace(/_/g, ' ');
        const words = normalizedText.split(' ');
        const lines = [];
        let currentLine = '';

        words.forEach((word: string) => {
            const wordWidth = font.widthOfTextAtSize(word, fontSize);
            if (wordWidth > maxWidth) {
                // Handle very long words by splitting them
                let remainingWord = word;
                while (remainingWord.length > 0) {
                    let subWord = remainingWord;
                    while (font.widthOfTextAtSize(subWord, fontSize) > maxWidth && subWord.length > 1) {
                        subWord = subWord.slice(0, -1); // Trim until it fits
                    }
                    if (currentLine) {
                        lines.push(currentLine);
                        currentLine = subWord;
                    } else {
                        currentLine = subWord;
                    }
                    remainingWord = remainingWord.slice(subWord.length);
                    if (!remainingWord && currentLine) {
                        lines.push(currentLine);
                        currentLine = '';
                    }
                }
            } else {
                const testLine = currentLine ? `${currentLine} ${word}` : word;
                const testWidth = font.widthOfTextAtSize(testLine, fontSize);
                if (testWidth <= maxWidth) {
                    currentLine = testLine;
                } else {
                    if (currentLine) {
                        lines.push(currentLine);
                    }
                    currentLine = word;
                }
            }
        });
        if (currentLine) {
            lines.push(currentLine);
        }
        return lines;
    };

    const getRowHeight = (row: string[], font: PDFFont) => {
        let maxLines = 1
        row.forEach((cell, colIndex) => {
            const lines = wrapText(cell.toString(), columnWidths[colIndex], font, 12)
            maxLines = Math.max(maxLines, lines.length)
        })
        return Math.max(defaultCellHeight, maxLines * (12 + 4) + 10)
    }

    const drawTable = (data: string[][], startY: number) => {
        const headerHeight = getRowHeight(tableHeaders, boldFont)
        const rowHeights = data.map(row => getRowHeight(row, regularFont))

        let currentY = startY
        let rowsToDraw: string[][] = []
        const remainingRows = [...data]
        let isFirstPage = true
        while (remainingRows.length > 0) {
            // Always include headers
            if (isFirstPage) {
                isFirstPage = false
                currentY = startY
            } else {
                rowsToDraw = [tableHeaders]
                currentY = startY - headerHeight
            }

            // Add rows until page is full or all rows are used
            while (remainingRows.length > 0) {
                const nextRowHeight = rowHeights[data.length - remainingRows.length]
                if (currentY - nextRowHeight < marginBottom) break

                rowsToDraw.push(remainingRows[0])
                currentY -= nextRowHeight
                remainingRows.shift()
            }

            // Draw this portion
            drawTablePortion(rowsToDraw, startY)

            // If there are more rows, start new page
            if (remainingRows.length > 0) {
                currentY = addNewPage()
                startY = currentY
            } else {
                yPosition = currentY
            }
        }
    }

    const drawTablePortion = (data: string[][], startY: number) => {
        const rowHeights = data.map((row, rowIndex) =>
            getRowHeight(row, rowIndex === 0 ? boldFont : regularFont)
        )
        const tableHeight = rowHeights.reduce((sum, h) => sum + h, 0)

        // Draw grid
        let currentY = startY
        for (let i = 0; i <= data.length; i++) {
            page.drawLine({
                start: { x: startX, y: currentY },
                end: { x: startX + tableWidth, y: currentY },
                thickness: 0.5,
                color: rgb(0, 0, 0),
            })
            if (i < data.length) currentY -= rowHeights[i]
        }

        let currentX = startX
        for (let i = 0; i <= numCols; i++) {
            page.drawLine({
                start: { x: currentX, y: startY },
                end: { x: currentX, y: startY - tableHeight },
                thickness: 0.5,
                color: rgb(0, 0, 0),
            })
            if (i < numCols) currentX += columnWidths[i]
        }

        // Draw contents
        currentY = startY
        data.forEach((row, rowIndex) => {
            const font = rowIndex === 0 ? boldFont : regularFont
            currentX = startX
            const rowHeight = rowHeights[rowIndex]

            row.forEach((cell, colIndex) => {
                const lines = wrapText(cell.toString(), columnWidths[colIndex], font, 12)
                const lineHeight = 12 + 4
                lines.forEach((line, lineIndex) => {
                    const textWidth = font.widthOfTextAtSize(line, 12)
                    const xOffset = (columnWidths[colIndex] - textWidth) / 2
                    const x = currentX + xOffset
                    const y = currentY - 15 - lineIndex * lineHeight

                    page.drawText(line, {
                        x, y, size: 12, font, color: rgb(0, 0, 0),
                    })
                })
                currentX += columnWidths[colIndex]
            })
            currentY -= rowHeight
        })
    }

    drawTable(tableData, yPosition)
    yPosition -= 60
    drawText("Signature of Dealer", 400)
    yPosition -= 20
    drawKeyValue("Name:", `${reportsData.licenseName}`, "right");
    yPosition -= 20

    yPosition += 16
    drawKeyValue("Note:", "Form-Ds should be submitted by 5th of every month");

    const pdfBytes = await pdfDoc.save()
    return pdfBytes
}