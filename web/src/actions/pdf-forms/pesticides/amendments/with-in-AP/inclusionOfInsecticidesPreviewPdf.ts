'use server'
import { PDFDocument, rgb, StandardFonts } from "pdf-lib"
import { findPesticideMarketingOwnProductsApplicationById } from "@/actions/pesticides/state/marketing/own-products-AP/ApPesticideMarketingOwnProducts";
import { SubCategory } from "@/sharedutilities/enum/type";
import { findPesticideMarketingOwnProductsNonApApplicationById } from "@/actions/pesticides/state/marketing/own-products-non-AP/nonApPesticidesMarketing";
import { findPesticideCoMarketingApplicationById } from "@/actions/pesticides/state/marketing/co-marketing/pesticideCoMarketingApplication";
import { findPesticideMarketingByOthersApplicationById } from "@/actions/pesticides/state/marketing/own-products-marketing-by-others/pesticideMarketingByOthersApplication";
import { ApPesticideMarketingOwnProductsFormData } from "@/sharedinterfaces/pesticides/marketing/own-products-AP/ApPesticideMarketingOwnProductsFormData.interface";
import { NonApPesticidesMarketingOwnProductsFormData } from "@/sharedinterfaces/pesticides/marketing/own-products-non-AP/nonApPesticidesMarketingOwnProductsFormData.interface";
import { PesticideMarketingByOthersFormData } from "@/sharedinterfaces/pesticides/marketing/own-products-marketing-by-others/PesticideMarketingByOthersFormData.interface";
import { PesticideCoMarketingFormData } from "@/sharedinterfaces/pesticides/marketing/co-marketing/PesticideCoMarketingFormData.interface";
import { Pesticide } from "@/sharedinterfaces/pesticides/pesticide.interface";

export const amendmentPesticidesWithInAp = async (id: string, token: string, type: string) => {
    const pesticides: Pesticide[] = await getPesticides(id, token, type);
    const pdfDoc = await PDFDocument.create()
    let page = pdfDoc.addPage([595, 842]) // A4 size
    let { width, height } = page.getSize()

    // Embed fonts
    const regularFont = await pdfDoc.embedFont(StandardFonts.TimesRoman)
    const boldFont = await pdfDoc.embedFont(StandardFonts.TimesRomanBold)
    let yPosition = height - 50
    const lineHeight = 25
    const marginBottom = 50
    const startX = 110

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

    drawText("List of the Existing Insecticides/Pesticides", 100, 18, boldFont)
  const pesticidesTableData = [
  ['S.No', 'Name of the Insecticide/Pesticide'],
  ...(pesticides ?? []).map((pesticide, index) => [
    (index + 1).toString(),
    pesticide.name ?? ''
  ])
];
    yPosition -= 20

    drawTable(yPosition, pesticidesTableData, regularFont, boldFont, [50, 250])

    // Save PDF
    const pdfBytes = await pdfDoc.save()

    return pdfBytes;

}
const formHandlers = {

    [SubCategory.OWN_PRODUCTS_WITH_IN_AP]: findPesticideMarketingOwnProductsApplicationById,
    [SubCategory.OWN_PRODUCTS_OTHER_THAN_AP]: findPesticideMarketingOwnProductsNonApApplicationById,
    [SubCategory.OWN_PRODUCTS_AND_CO_MARKETING]: findPesticideCoMarketingApplicationById,
    [SubCategory.OWN_PRODUCTS_MARKETING_BY_OTHERS]: findPesticideMarketingByOthersApplicationById,

};

const fetchApplication = async (id: string, token: string, type: string) => {
    const handler = formHandlers[type as keyof typeof formHandlers];
    if (!handler) {
        throw new Error(`Unsupported form type: ${type}`);
    }

    const response = await handler(id, token);
    if (!response) {
        throw new Error('No data found');
    }

    return response;
};

const fetchPesticidesWithInAp = async (
    formData: ApPesticideMarketingOwnProductsFormData
) => {
    return formData.ownManufactureUnitDetails
        ?.flatMap(unit => unit.pesticides || []) ?? [];
};

const fetchPesticidesOtherThanAp = async (
    formData: NonApPesticidesMarketingOwnProductsFormData
): Promise<Pesticide[]> => {
    let pesticides: Pesticide[] = [];

    // if (formData.mainManufactureUnitDetails?.pesticides) {
    //     pesticides.push(...formData.mainManufactureUnitDetails.pesticides);
    // }

    const manufactureUnitDetails = formData.manufactureUnitDetails || [];
    manufactureUnitDetails.forEach((manufactureUnitDetail) => {
        if (manufactureUnitDetail?.pesticides) {
            pesticides.push(...manufactureUnitDetail.pesticides);
        }
    });

    // Return the collected pesticides
    return pesticides.filter(p => p.name?.trim());
};

const fetchPesticidesCoMarketing: (arg0: PesticideCoMarketingFormData) => Pesticide[] | PromiseLike<Pesticide[]> = async (
    formData: PesticideCoMarketingFormData
): Promise<Pesticide[]> => {
    let pesticides: Pesticide[] = [];

    if (formData.mainManufactureUnitDetails?.pesticides) {
        pesticides.push(...formData.mainManufactureUnitDetails.pesticides);
    }

    const ownManufactureUnitDetails = formData.ownManufactureUnitDetails || [];
    ownManufactureUnitDetails.forEach((manufactureUnitDetail) => {
        if (manufactureUnitDetail?.pesticides) {
            pesticides.push(...manufactureUnitDetail.pesticides);
        }
    });

    const otherManufactureUnitDetails = formData.otherManufactureUnitDetails || [];
    otherManufactureUnitDetails.forEach((manufactureUnitDetail) => {
        if (manufactureUnitDetail?.pesticides) {
            pesticides.push(...manufactureUnitDetail.pesticides);
        }
    });

    const coMarketingManufactureUnitDetails = formData.coMarketingManufactureUnitDetails || [];
    coMarketingManufactureUnitDetails.forEach((manufactureUnitDetail) => {
        if (manufactureUnitDetail?.pesticides) {
            pesticides.push(...manufactureUnitDetail.pesticides);
        }
    });

    // Return the collected pesticides
    return pesticides.filter(p => p.name?.trim());

}

const fetchPesticidesMarketedByOthers = async (
    formData: PesticideMarketingByOthersFormData
): Promise<Pesticide[]> => {
    let pesticides: Pesticide[] = [];

    if (formData.mainManufacturingUnitWithinAp?.pesticides) {
        pesticides.push(...formData.mainManufacturingUnitWithinAp.pesticides);
    }

    const ownManufactureUnitDetails = formData.manufacturingUnitWithinAp || [];
    ownManufactureUnitDetails.forEach((manufactureUnitDetail) => {
        if (manufactureUnitDetail?.pesticides) {
            pesticides.push(...manufactureUnitDetail.pesticides);
        }
    });

    const otherManufactureUnitDetails = formData.manufacturingUnitsOtherThanAp || [];
    otherManufactureUnitDetails.forEach((manufactureUnitDetail) => {
        if (manufactureUnitDetail?.pesticides) {
            pesticides.push(...manufactureUnitDetail.pesticides);
        }
    });

    const coMarketingManufactureUnitDetails = formData.coMarketingbyOthersManufacturingUnit || [];
    coMarketingManufactureUnitDetails.forEach((manufactureUnitDetail) => {
        if (manufactureUnitDetail?.pesticides) {
            pesticides.push(...manufactureUnitDetail.pesticides);
        }
    });

    // Return the collected pesticides
  return pesticides.filter(p => p.name?.trim());

}

const getPesticides = async (id: string, token: string, type: string) => {
    const appication = await fetchApplication(id, token, type)
    const formData = appication.formData
    let pesticides: Pesticide[] = []
    if (type === 'OWN_PRODUCTS_WITH_IN_AP') {
        pesticides = await fetchPesticidesWithInAp(formData as ApPesticideMarketingOwnProductsFormData)
    } else if (type === 'OWN_PRODUCTS_OTHER_THAN_AP') {
        pesticides = await fetchPesticidesOtherThanAp(formData as NonApPesticidesMarketingOwnProductsFormData)

    } else if (type === 'OWN_PRODUCTS_AND_CO_MARKETING') {
        pesticides = await fetchPesticidesCoMarketing(formData as PesticideCoMarketingFormData)

    } else if (type === 'OWN_PRODUCTS_MARKETING_BY_OTHERS') {
        pesticides = await fetchPesticidesMarketedByOthers(formData as PesticideMarketingByOthersFormData)

    } else {
        throw new Error('Un supported application type');
    }
    return pesticides;
}
