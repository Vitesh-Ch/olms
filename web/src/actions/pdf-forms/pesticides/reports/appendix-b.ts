'use server'
import { PDFDocument, PDFFont, rgb, StandardFonts } from 'pdf-lib';
import fs from 'fs/promises';
import { FormPdfWithData } from "@/sharedinterfaces/additionalInterfaces/formPdfWithData.interface";
import { preAuthorizeApplicant } from '@/actions/applicant/authorizeApplicant';
import { PesticidesReportsData } from '@/sharedinterfaces/pesticides/reports/pesticidesReportApplication.interface';

export async function appendixB(requestBody: PesticidesReportsData, token: string) {
    try {
        await preAuthorizeApplicant(token);

        const pdfDoc = await PDFDocument.create();
        let page = pdfDoc.addPage([1191, 842]);
        let { width, height } = page.getSize();
        const regularFont = await pdfDoc.embedFont(StandardFonts.TimesRoman);
        const boldFont = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);
        const imageBytes = await fs.readFile("./public/assets/ap-logo-new.png");
        const image = await pdfDoc.embedPng(imageBytes);
        let yPosition = height - 50;
        const lineHeight = 22;
        const marginBottom = 50;

        const addNewPage = () => {
            page = pdfDoc.addPage([1191, 842]);
            ({ width, height } = page.getSize());
            yPosition = height - 50;
        };

        const drawText = (text: string, x: number, size = 12, font = regularFont, maxWidth: number = width - 140) => {
            if (yPosition <= marginBottom) addNewPage();
            if (maxWidth) {
                const words = String(text ?? "").split(" ");
                let line = "";
                for (const word of words) {
                    const testLine = line + word + " ";
                    const testWidth = font.widthOfTextAtSize(testLine, size);
                    if (testWidth > maxWidth) {
                        page.drawText(line, { x, y: yPosition, size, font });
                        yPosition -= lineHeight;
                        line = word + " ";
                    } else {
                        line = testLine;
                    }
                }
                if (line.trim().length > 0) {
                    page.drawText(line, { x, y: yPosition, size, font });
                    yPosition -= lineHeight;
                }
            } else {
                page.drawText(String(text ?? ""), { x, y: yPosition, size, font });
                yPosition -= lineHeight;
            }
        };

        const drawImage = () => {
            if (yPosition <= marginBottom + 50) addNewPage();
            page.drawImage(image, {
                x: (width - 50) / 2,
                y: height - 60,
                width: 50,
                height: 50,
            });
            yPosition -= 20;
        };

        const drawTable = (x: number, y: number, page: any, regularFont: PDFFont, boldFont: PDFFont, font: PDFFont, PesticidesReportsData: any[]) => {
            const columnWidths = [75, 65, 65, 80, 105, 65, 75, 75, 75, 55, 55, 55, 55, 85, 87, 85];
            const headers = [
                "Name of the\nInsecticide",
                "Month &\nYear",
                "Date of\nReceipt",
                "Name of the\nManufacturer",
                "Name of the Supplier/\nDistributor",
                "Batch\nNo.",
                "Date of\nManufacture",
                "Date of\nExpiry",
                "Invoice No.,\nDate & Qty",
                "Previous\nBalance",
                "Received",
                "Sold",
                "Balance",
                "Bill No.,\nDate & Qty",
                "Name & Address\nof Purchaser",
                "Remarks",
            ];
            // Helper function to format date as mm-dd-yyyy
            const formatDate = (dateStr: string) => {
                if (!dateStr) return "";
                const date = new Date(dateStr);
                if (isNaN(date.getTime())) return dateStr;
                const mm = String(date.getMonth() + 1).padStart(2, '0');
                const dd = String(date.getDate()).padStart(2, '0');
                const yyyy = date.getFullYear();
                return `${mm}-${dd}-${yyyy}`;
            };

            const tableData = PesticidesReportsData.map((detail) => [
                detail.nameOfInsecticide || "",
                `${detail.month || ""} ${detail.year || ""}`,
                formatDate(detail.dateOfReceipt),
                detail.nameOfManufacturer || "",
                detail.nameOfSupplier || "",
                detail.batchNumber || "",
                formatDate(detail.dateOfManufacture),
                formatDate(detail.dateOfExpiry),
                `${detail.invoiceNumber || ""}, ${detail.quantity?.[0]?.received || ""}`,
                detail.quantity?.[0]?.previousBalance || "",
                detail.quantity?.[0]?.received || "",
                detail.quantity?.[0]?.sold || "",
                detail.quantity?.[0]?.balance || "",
                `${detail.billNumber || ""}, ${formatDate(detail.billDate)}`,
                `${detail.purchaseName || ""}, ${detail.purchaseAddress || ""}`,
                detail.remarks || "",
            ]);
            const baseRowHeight = 25;
            const lineHeight = 12;
            const fontSize = 11;
            if (headers.length !== columnWidths.length) {
                throw new Error("Headers and column widths length mismatch");
            }
            const headerHeights = headers.map((header) => {
                const words = String(header ?? "").split("\n");
                return words.length * lineHeight;
            });
            const maxHeaderHeight = Math.max(...headerHeights);
            const headerRowHeight = Math.max(baseRowHeight, maxHeaderHeight + 10);
            let xPosition = x;
            headers.forEach((header, index) => {
                if (index >= columnWidths.length) {
                    throw new Error(`Column width not defined for header: ${header}`);
                }
                page.drawRectangle({
                    x: xPosition,
                    y: y - headerRowHeight,
                    width: columnWidths[index],
                    height: headerRowHeight,
                    borderWidth: 1,
                    borderColor: rgb(0, 0, 0),
                });
                const lines = String(header ?? "").split("\n");
                let textY = y - 10;
                lines.forEach((line) => {
                    page.drawText(line.trim(), {
                        x: xPosition + 5,
                        y: textY,
                        size: fontSize,
                        font: boldFont,
                        color: rgb(0, 0, 0),
                    });
                    textY -= lineHeight;
                });
                xPosition += columnWidths[index];
            });
            y -= headerRowHeight;
            tableData.forEach((row) => {
                xPosition = x;
                const rowHeights = row.map((cell, index) => {
                    const words = String(cell ?? "").split(" ");
                    let line = "";
                    let lines = 1;
                    words.forEach((word: string) => {
                        const testLine = line + word + " ";
                        const testWidth = font.widthOfTextAtSize(testLine, fontSize);
                        if (testWidth > columnWidths[index] - 10) {
                            lines++;
                            line = word + " ";
                        } else {
                            line = testLine;
                        }
                    });
                    return lines * lineHeight;
                });
                const maxRowHeight = Math.max(...rowHeights);
                const rowHeight = Math.max(baseRowHeight, maxRowHeight);
                row.forEach((cell, index) => {
                    if (index >= columnWidths.length) {
                        throw new Error(`Column width not defined for cell: ${cell}`);
                    }
                    page.drawRectangle({
                        x: xPosition,
                        y: y - rowHeight,
                        width: columnWidths[index],
                        height: rowHeight,
                        borderWidth: 1,
                        borderColor: rgb(0, 0, 0),
                    });
                    const words = String(cell ?? "").split(" ");
                    let line = "";
                    let textY = y - 10;
                    words.forEach((word: string) => {
                        const testLine = line + word + " ";
                        const testWidth = font.widthOfTextAtSize(testLine, fontSize);
                        if (testWidth > columnWidths[index] - 10) {
                            page.drawText(line.trim(), {
                                x: xPosition + 5,
                                y: textY,
                                size: fontSize,
                                font: regularFont,
                                color: rgb(0, 0, 0),
                            });
                            textY -= lineHeight;
                            line = word + " ";
                        } else {
                            line = testLine;
                        }
                    });
                    if (line.trim().length > 0) {
                        page.drawText(line.trim(), {
                            x: xPosition + 5,
                            y: textY,
                            size: fontSize,
                            font: regularFont,
                            color: rgb(0, 0, 0),
                        });
                    }
                    xPosition += columnWidths[index];
                });
                y -= rowHeight;
            });
            return y;
        };

        drawImage();
        drawText("GOVERNMENT OF ANDHRA PRADESH", width / 2 - boldFont.widthOfTextAtSize("GOVERNMENT OF ANDHRA PRADESH", 15) / 2, 15, boldFont);
        drawText("DEPARTMENT OF AGRICULTURE", width / 2 - boldFont.widthOfTextAtSize("DEPARTMENT OF AGRICULTURE", 15) / 2, 15, boldFont);
        yPosition -= 10;
        drawText("APPENDIX B", width / 2 - boldFont.widthOfTextAtSize("APPENDIX B", 15) / 2, 15, boldFont);
        drawText("REGISTER FOR SALE/DISTRIBUTION OF INSECTICIDES (TECHNICAL AND FORMULATIONS) BY THE", width / 2 - boldFont.widthOfTextAtSize("REGISTER FOR SALE/DISTRIBUTION OF INSECTICIDES (TECHNICAL AND FORMULATIONS) BY THE", 15) / 2, 15, boldFont);
        drawText("PESTICIDE MANUFACTURER/RETAILER/DISTRIBUTOR/STOCKIEST/PEST CONTROL OPERATORS", width / 2 - boldFont.widthOfTextAtSize("PESTICIDE MANUFACTURER/RETAILER/DISTRIBUTOR/STOCKIEST/PEST CONTROL OPERATORS", 15) / 2, 15, boldFont);
        drawText("(Sub Rule (2) of Rule 15)", width / 2 - boldFont.widthOfTextAtSize("(Sub Rule (2) of Rule 15)", 15) / 2, 15, boldFont);
        yPosition -= 20;

        const insecticideDetails = requestBody.insecticideDetails;
        if (!Array.isArray(insecticideDetails)) {
            throw new Error("Request body must be an array of objects under 'insecticideDetails'");
        }

        yPosition = drawTable(20, yPosition, page, regularFont, boldFont, regularFont, insecticideDetails);
        yPosition -= 30;
        drawText(`Date : `, 100);
        yPosition -= 50;
        drawText("Signature of the Retailer/Distributor/Company", 800);
        drawText("Verified with the record and found that the above information is correct.", 100);
        yPosition -= 50;
        drawText("Signature with Date and seal of the Insecticide Inspector ", 800);

        const pdfBytes = await pdfDoc.save();
        return pdfBytes;
    } catch (error) {
        console.error("Error generating NOC Form B:", error);
        throw new Error(error instanceof Error ? error.message : "Error generating NOC Form B");
    }
}