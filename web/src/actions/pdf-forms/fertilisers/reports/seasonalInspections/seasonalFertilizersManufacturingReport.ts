"use server"

import { PDFDocument, PDFPage, StandardFonts, rgb } from "pdf-lib"
import { savePdf } from "@/components/utils/getPdf"
import type { FertilizersSeasonalInspectionReport } from "@/sharedinterfaces/fertilizers/reports/fertilizersSeasonalInspection.interface"
import type { SeasonalInspection } from "@/sharedinterfaces/seasonal/seasonalInspection.interface"
import type { Document } from "@/sharedinterfaces/document/document.interface"
import fs from "fs/promises"
import { preAuthorizeStaff } from "@/actions/staff/authorizeStaff"
import { formatDate, getLocationDetailsByCode } from "@/components/utils/helpers"
import { updateSeasonalInspectionWithInspectionDoc } from "@/actions/seasonal/seasonalInspections"
interface Result {
    pdfBytes: Uint8Array
    document: Document
}

export const generateManufacturingSeasonalInspectionPdf = async (
    seasonalInspection: SeasonalInspection, token: string
): Promise<Result> => {
    const staff = await preAuthorizeStaff(token);
    const staffName = `${staff.name} `;
    const report = seasonalInspection.inspectionData as FertilizersSeasonalInspectionReport
    if (!report) throw new Error("Invalid seasonal inspection data")

    const pdfDoc = await PDFDocument.create()
    let page = pdfDoc.addPage([595, 842]) // A4
    const { width, height } = page.getSize()

    const regularFont = await pdfDoc.embedFont(StandardFonts.TimesRoman)
    const boldFont = await pdfDoc.embedFont(StandardFonts.TimesRomanBold)

    let yPosition = height - 50
    const lineHeight = 18
    const marginBottom = 25
    const startX = 50

    const addNewPage = () => {
        page = pdfDoc.addPage([595, 842])
        yPosition = height - 50
        return page
    }

    const wrapText = (text: string, maxWidth: number, font: any, fontSize: number): string[] => {
        if (!text || typeof text !== "string") return [""]

        const segments = text.split("\n").filter((segment) => segment.trim().length > 0)
        const lines: string[] = []

        segments.forEach((segment) => {
            const cleanedSegment = segment.replace(/\r/g, "")
            const words = cleanedSegment.split(" ")
            let currentLine = ""

            words.forEach((word) => {
                const testLine = currentLine ? `${currentLine} ${word}` : word
                const textWidth = font.widthOfTextAtSize(testLine, fontSize)

                // Add buffer for cell padding
                if (textWidth < maxWidth - 10) {
                    currentLine = testLine
                } else {
                    if (currentLine) lines.push(currentLine)
                    currentLine = word
                }
            })

            if (currentLine) lines.push(currentLine)
        })

        return lines.length > 0 ? lines : [""]
    }

    const sanitizeText = (text: string, preserveNewlines = false): string => {
        if (!preserveNewlines) {
            return text.replace(/\n/g, " ")
        }
        return text
    }


    function drawTable(startY: number, tableData: any[][], regularFont: any, boldFont: any, columnWidths: number[]) {
        let currentY = startY
        const [headers, ...rows] = tableData
        const cellPadding = 5
        const minCellHeight = 20
        const lineHeight = 15 // Height for each line of text

        const calculateRowHeight = (row: any[]) => {
            const maxLines = Math.max(
                ...row.map((cell, colIndex) => {
                    const cellText = sanitizeText(cell?.toString() || "", false)
                    const fontToUse = colIndex === 1 && row !== headers ? boldFont : regularFont
                    const wrappedLines = wrapText(cellText, columnWidths[colIndex] - 10, fontToUse, 12)
                    return wrappedLines.length
                }),
            )
            const calculatedHeight = maxLines * lineHeight + cellPadding * 2 + 4
            return Math.max(calculatedHeight, minCellHeight)
        }

        const headerHeight = calculateRowHeight(headers)
        const rowHeights = rows.map((row) => calculateRowHeight(row))
        const tableWidth = columnWidths.reduce((sum, w) => sum + w, 0)

        // Draw headers
        const drawHeaders = (y: number) => {
            page.drawLine({
                start: { x: startX, y },
                end: { x: startX + tableWidth, y },
                thickness: 0.5,
                color: rgb(0, 0, 0),
            })

            let xOffset = startX
            headers.forEach((header, colIndex) => {
                const wrappedLines = wrapText(sanitizeText(header?.toString(), false), columnWidths[colIndex] - 10, boldFont, 14)
                const cellHeight = headerHeight

                const startTextY = y - cellPadding - 14 // Start from top, use font size instead of lineHeight

                wrappedLines.forEach((line, lineIndex) => {
                    const lineWidth = boldFont.widthOfTextAtSize(line, 14)
                    const centerX = xOffset + (columnWidths[colIndex] - lineWidth) / 2
                    const textY = startTextY - lineIndex * lineHeight

                    page.drawText(line, {
                        x: centerX,
                        y: textY,
                        size: 14,
                        font: boldFont,
                        color: rgb(0, 0, 0),
                    })
                })

                page.drawLine({
                    start: { x: xOffset, y },
                    end: { x: xOffset, y: y - cellHeight },
                    thickness: 0.5,
                    color: rgb(0, 0, 0),
                })

                xOffset += columnWidths[colIndex]
            })

            page.drawLine({
                start: { x: xOffset, y },
                end: { x: xOffset, y: y - headerHeight },
                thickness: 0.5,
                color: rgb(0, 0, 0),
            })

            return y - headerHeight
        }

        currentY = drawHeaders(currentY)

        // Draw rows
        let rowIndex = 0
        while (rowIndex < rows.length) {
            const rowHeight = rowHeights[rowIndex]

            // Check for pagination
            if (currentY - rowHeight - 20 < marginBottom) {
                page.drawLine({
                    start: { x: startX, y: currentY },
                    end: { x: startX + tableWidth, y: currentY },
                    thickness: 0.5,
                    color: rgb(0, 0, 0),
                })
                addNewPage()
                currentY = drawHeaders(yPosition)
            }

            page.drawLine({
                start: { x: startX, y: currentY },
                end: { x: startX + tableWidth, y: currentY },
                thickness: 0.5,
                color: rgb(0, 0, 0),
            })

            let xOffset = startX
            rows[rowIndex].forEach((cell, colIndex) => {
                const cellFont = colIndex === 1 ? boldFont : regularFont
                const cellText = sanitizeText(cell?.toString() || "", false)
                const wrappedLines = wrapText(cellText, columnWidths[colIndex] - 10, cellFont, 12)

                const startTextY = currentY - cellPadding - 12

                wrappedLines.forEach((line, lineIndex) => {
                    const textY = startTextY - lineIndex * lineHeight

                    // Ensure text stays within cell boundaries with proper margin
                    if (textY >= currentY - rowHeight + cellPadding + 2) {
                        page.drawText(line, {
                            x: xOffset + 5,
                            y: textY,
                            size: 12,
                            font: cellFont,
                            color: rgb(0, 0, 0),
                        })
                    }
                })

                page.drawLine({
                    start: { x: xOffset, y: currentY },
                    end: { x: xOffset, y: currentY - rowHeight },
                    thickness: 0.5,
                    color: rgb(0, 0, 0),
                })

                xOffset += columnWidths[colIndex]
            })

            page.drawLine({
                start: { x: xOffset, y: currentY },
                end: { x: xOffset, y: currentY - rowHeight },
                thickness: 0.5,
                color: rgb(0, 0, 0),
            })

            currentY -= rowHeight
            rowIndex++
        }

        page.drawLine({
            start: { x: startX, y: currentY },
            end: { x: startX + tableWidth, y: currentY },
            thickness: 0.5,
            color: rgb(0, 0, 0),
        })

        yPosition = currentY - 20
    }

    const bool = (v: boolean | "NA" | undefined) => (v === true ? "Yes" : v === false ? "No" : "N/A")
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
    let staffDesignation = staff?.username?.split('_').filter((part) => ['MAO', 'ADA', 'DAO'].includes(part))[0]; // Extract MAO, ADA, or DAO
    const placeSignatureBlock = async (role: string) => {
        const searchText = `Signature of ${role}`;
        let fullDesignation = '';
        console.log('staff designation efsdjhfshjdvfj', staffDesignation);
        const code = staff?.username?.split('_').pop();
        const newDate = await formatDate(new Date());
        const ress = await getLocationDetailsByCode(code)

        let sigY = yPosition-10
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
    const drawText = (text: string, x: number, size = 14, font = regularFont, maxWidth: number = width - 144) => {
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

    // === HEADER ===
    drawText("PROFORMA FOR INSPECTION OF FERTILIZER MANUFACTURING UNITS (Form F and Form A2)", 50, 14, boldFont, width - 100)
    drawText(`Date of Inspection : ${new Date().toLocaleDateString("en-GB")}`, startX, 12, boldFont)
    yPosition -= 10

    // === MAIN TABLE (1–19) ===
    const mainTableData = [
        ["S.No", "Description", "Remarks"],
        ["1", "Firm Name", seasonalInspection.firmName || "N/A"],
        ["2", "License number", seasonalInspection.licenseNumber || "N/A"],
        ["3", "Validity", "Auto Display of Nature of License BY DEFAULT"],
        ["4", "Nature of license", "Manufacturing F / Manufacturing A2 / Both"],
        [
            "5",
            "Manufacturing Premises Door number & Full Address",
            seasonalInspection.saleAddress
                ? `${seasonalInspection.saleAddress.doorNo || ""}, ${seasonalInspection.saleAddress.location || ""}, ${seasonalInspection.saleAddress.district || ""}`
                : "N/A",
        ],
        [
            "6",
            "Storage Points door number & Address",
            seasonalInspection.storageAddresses?.map((a) => `${a.doorNo || ""} ${a.location || ""}`).join(" | ") || "N/A",
        ],
        ["7", "Whether Dealer displayed License copy (Form F / Form A2)", bool(report.dealerDisplayedLicense)],
        ["8", "Is the godown suitable for fertilisers storage", bool(report.isGodownSuitableForFertilizersStorage)],
        [
            "9",
            "List of the Products Manufacturing in the Unit",
            report.listOfProductsManufacturing?.length ? "See table below" : "N/A",
        ],
        [
            "10",
            "Details of the Raw Materials Purchased and Source",
            report.rawMaterialsPurchasedDetails?.length ? "See table below" : "N/A",
        ],
        ["11", "Is the Manufacturer maintaining Raw Material Register", bool(report.isRawMaterialRegister)],
        ["12", "Is the Manufacturer maintaining Finished Goods Register", bool(report.isFinishedGoodsRegister)],
        ["13", "Is the Manufacturer maintaining Lab Analysis Register", bool(report.isLabAnalysisRegister)],
        ["14", "Is the Manufacturer maintaining Dispatch Register", bool(report.isDispatchRegister)],
        ["15", "Is the Manufacturer maintaining Stock Register in Form N", bool(report.isStockRegisterFormN)],
        ["16", "Whether ground balances tallied with stock register", bool(report.groundBalancesTallied)],
        ["17", "Did the Stock Register certified", bool(report.didStockRegisterCertified)],
        [
            "18",
            "Is the required equipment is available in the Manufacturing unit",
            bool(report.isRequiredEquipmentAvailable),
        ],
        ["19", "Samples drawn during inspection", report.samplesDrawnDuringInspection?.toString() || "0"],
    ]

    drawTable(yPosition, mainTableData, regularFont, boldFont, [50, 200, 245])

    // === 9. Products Table ===
    if (report.listOfProductsManufacturing?.length) {
        if (yPosition < 200) addNewPage()
        drawText("9. List of the Products Manufacturing in the Unit", startX, 12, boldFont)
        yPosition -= 10

        const productsHeaders = [
            "Category",
            "Grade",
            "Capacity (MTs)",
            "Prev Year Prod.",
            "Prev Year Sold AP",
            "Current Prod.",
            "Current Sold AP",
        ]
        const productsData = [
            productsHeaders,
            ...report.listOfProductsManufacturing.map((p) => [
                p.category || "N/A",
                p.grade || "N/A",
                p.productionCapacityMTs || "N/A",
                p.totalQtyProducedPreviousYearMTs || "N/A",
                p.totalQtySoldAPPreviousYearMTs || "N/A",
                p.totalQtyProducedCurrentYearMTs || "N/A",
                p.totalQtySoldAPCurrentYearMTs || "N/A",
            ]),
        ]

        drawTable(yPosition, productsData, regularFont, boldFont, [70, 60, 75, 70, 75, 70, 75])
    }

    // === 10. Raw Materials ===
    if (report.rawMaterialsPurchasedDetails?.length) {
        if (yPosition < 200) addNewPage()
        drawText("10. Details of the Raw Materials Purchased and Source", startX, 12, boldFont)
        yPosition -= 10

        const rawMaterialsHeaders = [
            "Raw Material",
            "Opening (MTs)",
            "Procured (MTs)",
            "Total (MTs)",
            "Consumed (MTs)",
            "Balance (MTs)",
        ]
        const rawMaterialsData = [
            rawMaterialsHeaders,
            ...report.rawMaterialsPurchasedDetails.map((r) => [
                r.nameOfRawMaterial || "N/A",
                r.openingBalanceAsOn01AprilMTs || "N/A",
                r.rawMaterialProcuredFrom01AprilMTs || "N/A",
                r.totalAvailabilityMTs || "N/A",
                r.rawMaterialConsumedMTs || "N/A",
                r.balanceAvailableAsOnDateMTs || "N/A",
            ]),
        ]

        drawTable(yPosition, rawMaterialsData, regularFont, boldFont, [90, 75, 75, 75, 75, 75])
    }

    // === 16. Ground Balance Table ===
    if (report.groundBalanceDetails?.length) {
        if (yPosition < 200) addNewPage()
        drawText("16. Ground Balance Details", startX, 12, boldFont)
        yPosition -= 10

        const groundBalanceHeaders = [
            "Category",
            "Grade",
            "Ground Balance (MTs)",
            "Stock Register (MTs)",
            "Difference (MTs)",
        ]
        const groundBalanceData = [
            groundBalanceHeaders,
            ...report.groundBalanceDetails.map((g) => [
                g.category || "N/A",
                g.grade || "N/A",
                g.groundBalanceMTs || "N/A",
                g.balanceAsPerStockRegisterMTs || "N/A",
                g.differenceOfStocksMTs || "N/A",
            ]),
        ]

        drawTable(yPosition, groundBalanceData, regularFont, boldFont, [95, 95, 95, 95, 95])
    }

    // === CONTRAVENTIONS ===
    const contraventions = [
        {
            title: "I. Production of Denotified NPK Granulated Mixture Fertilizers",
            section: report.productionOfDenotifiedNPK,
        },
        {
            title: "II. Production of Fertilizers which are not included in the license",
            section: report.productionOfFertilizersNotInLicense,
        },
        {
            title: "III. Other Contraventions",
            section: report.otherContraventions,
        },
    ]

    contraventions.forEach(({ title, section }) => {
        const isDenotified =
            section && "isProductionOfDenotifiedNPK" in section && section.isProductionOfDenotifiedNPK === true
        const isNotInLicense = section && "isProductionNotInLicense" in section && section.isProductionNotInLicense === true
        const isOther = section && "isOtherContraventions" in section && section.isOtherContraventions === true

        const isYes = !!(isDenotified || isNotInLicense || isOther)

        if (yPosition < 150) addNewPage()
        drawText(title, startX, 12, boldFont)
        drawText(isYes ? "Yes" : "No", startX + 20, 11)
        yPosition -= 10

        if (isYes && section?.contraventionDetails?.length) {
            const contraventionHeaders = [
                "Det/Seiz",
                "Category",
                "Grade",
                "Qty (MTs)",
                "SCN",
                "6A",
                "FIR",
                "Suspended",
                "Cancelled",
            ]
            const contraventionData = [
                contraventionHeaders,
                ...section.contraventionDetails.map((c: any) => [
                    c.detentionSeizure || "N/A",
                    c.category || "N/A",
                    c.grade || "N/A",
                    c.quantityInMTs || "N/A",
                    bool(c.whetherSCNIssued),
                    bool(c.whether6ACaseFiled),
                    bool(c.whetherFIRCaseFiled),
                    bool(c.whetherLicenseSuspended),
                    bool(c.whetherLicenseCancelled),
                ]),
            ]

            drawTable(yPosition, contraventionData, regularFont, boldFont, [60, 60, 55, 55, 45, 45, 45, 75, 75])
        }
        yPosition -= 20
    })

    // === FINAL REMARKS ===
    if (yPosition < 100) addNewPage()
    drawText("20. Remarks of Fertilizer Inspector", startX, 12, boldFont)
    drawText(report.remarksOfFertilizerInspector || "N/A", startX + 20, 11)
    yPosition -= 40
    drawText("Signature of the MAO / ADA / DAO", startX, 12, boldFont)
    // Call based on designation
    if (staffDesignation === 'MAO') {
        await placeSignatureBlock('MAO');
    } else if (staffDesignation === 'ADA'||staffDesignation === 'ADA(R)') {
        await placeSignatureBlock('ADA');
    } else if (staffDesignation === 'DAO') {
        await placeSignatureBlock('DAO');
    }
    const pdfBytes = await pdfDoc.save()

    const document = await savePdf(
        pdfBytes,
        "manufacturing-seasonal-inspection",
        seasonalInspection.id,
        `Manufacturing Seasonal Inspection - ${seasonalInspection.licenseNumber}`,
    )

      seasonalInspection.inspectionData.seasonalInpsectionDoc=document
      await updateSeasonalInspectionWithInspectionDoc(seasonalInspection.id, seasonalInspection, token)

    return { pdfBytes, document }
}
