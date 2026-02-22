'use server'
import { PDFDocument, rgb, StandardFonts } from "pdf-lib"
import fs from "fs/promises";
import { savePdf } from "@/components/utils/getPdf"
import { ChallanDetails } from "@/sharedinterfaces/additionalInterfaces/challanDetails.interface";
import { findApplicationByID, updateApplication } from "@/actions/application/application";
import { Application } from "@/sharedinterfaces/application/Application.interface";

export const generatePaymentReceiptPdf = async (id: string, data: ChallanDetails) => {
    if (!data) {
        throw new Error('No data found');
    }
    console.log(data, "PDF RECEIPT")
    const application: Application = JSON.parse(JSON.stringify(await findApplicationByID(id)));
    const formData = application.formData
    const pdfDoc = await PDFDocument.create()
    let page = pdfDoc.addPage([595, 842]) // A4 size
    let { width, height } = page.getSize()

    // Embed fonts
    const regularFont = await pdfDoc.embedFont(StandardFonts.TimesRoman)
    const boldFont = await pdfDoc.embedFont(StandardFonts.TimesRomanBold)
    let yPosition = height - 50
    const lineHeight = 25
    const marginBottom = 50
    const startX = 75
    // Load and embed the image
    const imageBytes = await fs.readFile("./public/assets/ap-logo-new.png");
    const image = await pdfDoc.embedPng(imageBytes);
    const drawImage = () => {
        if (yPosition <= marginBottom + 50) addNewPage();
        page.drawImage(image, {
            x: (width - 100) / 2,
            y: height - 125,
            width: 100,
            height: 100,
        });
        yPosition -= 20; // Increased space after image
    };
    const drawDoubleLineBorder = () => {
        page.drawRectangle({
            x: 20,
            y: 20,
            width: width - 40,
            height: height - 40,
            borderWidth: 2,
            borderColor: rgb(0, 0, 0),

        });

        page.drawRectangle({
            x: 25,
            y: 25,
            width: width - 50,
            height: height - 50,
            borderWidth: 1,
            borderColor: rgb(0, 0, 0),
        });
    };


    // Function to add a new page if needed
    const addNewPage = () => {
        page = pdfDoc.addPage([595, 842])
            ; ({ width, height } = page.getSize())
        yPosition = height - 50
        drawDoubleLineBorder();
    }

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
    const wrapText = (text: string, maxWidth: number, font: any, fontSize: number): string[] => {
        // Remove or normalize problematic characters like line breaks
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
        const [...rows] = tableData;

        // Calculate row heights dynamically based on wrapped text
        const calculateRowHeight = (row: any[]) =>
            Math.max(...row.map((cell, colIndex) =>
                wrapText(cell?.toString(), columnWidths[colIndex] - 10, regularFont, 14).length
            )) * lineHeight;

        // const headerHeight = calculateRowHeight(headers);
        const rowHeights = rows.map(row => calculateRowHeight(row));

        const tableWidth = columnWidths.reduce((sum, w) => sum + w, 0);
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
                // currentY = drawHeaders(yPosition); // Draw headers on the new page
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
                const font = colIndex === 0 ? boldFont : regularFont;
                const wrappedLines = wrapText(cell?.toString(), columnWidths[colIndex] - 10, font, 14);
                let textY = currentY - 15;

                wrappedLines.forEach(line => {
                    page.drawText(line, {
                        x: xOffset + 5,
                        y: textY,
                        size: 14,
                        font: font,
                        color: rgb(0, 0, 0),
                    });
                    textY -= lineHeight;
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
    const strings = [
        'Challan Number:',
        'Name of the Applicant:',
        'Email ID:',
        'Mobile Number:',
        'Payment Status:',
        'Payment Date:',
        'Transaction ID:',
        'Payment Mode:',
        'Paid Amount:'

    ]
    const samplevalues = [
        data.challanNo,
        data.rn,
        data.email,
        data.mobile,
        data.paymentStatus,
        data.challanDate,
        data.dtId,
        'ONLINE',
        `Rs. ${data.amount}/-`
    ]
    const tableData = [
        ...strings.map((string, index) => [
            string,
            samplevalues[index] ? samplevalues[index].toString() : 'N/A'
        ]),
    ]
    drawDoubleLineBorder();
    drawImage();
    yPosition -= 70;
    drawText("GOVERNMENT OF ANDHRA PRADESH", width / 2 - boldFont.widthOfTextAtSize("GOVERNMENT OF ANDHRA PRADESH", 16) / 2, 16, boldFont);
    yPosition += 20;
    page.drawLine({
        start: { x: 150, y: yPosition },
        end: { x: width - 150, y: yPosition },
        thickness: 1,
        color: rgb(0, 0, 0),
    })
    yPosition -= 20;
    drawText("PAYMENT RECEIPT", width / 2 - boldFont.widthOfTextAtSize("PAYMENT RECEIPT", 14) / 2, 14, boldFont);
    yPosition += 20;
    page.drawLine({
        start: { x: 230, y: yPosition },
        end: { x: width - 230, y: yPosition },
        thickness: 1,
        color: rgb(0, 0, 0),
    })
    yPosition -= 20
    drawTable(yPosition, tableData, regularFont, boldFont, [150, 300]);
    const pdfBytes = await pdfDoc.save()
    const document = await savePdf(pdfBytes, 'payment-receipt', id, 'Challan Receipt');
    // if ('challanDetails' in application.formData && application.formData.challanDetails) {
    //     application.formData.challanDetails.uploadChallanFile = document;
    //     await updateApplication(id, JSON.parse(JSON.stringify(application)));
    // }
     if( application.formData.challanDetails &&  application?.applicationForm?.type  === 'NEW'  &&  application.formData){
        application.formData.challanDetails.uploadChallanFile = document;
    }
     if(application?.amendmentData?.challanDetails &&  application?.applicationForm?.type  === 'AMENDMENT'  &&  application.amendmentData){
        application.amendmentData.challanDetails.uploadChallanFile = document;

    }
     if(application?.renewalData?.challanDetails &&  application?.applicationForm?.type  === 'RENEWAL'  &&  application.renewalData){
        application.renewalData.challanDetails.uploadChallanFile = document;
        
    }
    await updateApplication(id, JSON.parse(JSON.stringify(application)));

    return pdfBytes

}
