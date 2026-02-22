'use server'
import { PDFDocument, PDFPage, rgb, StandardFonts } from "pdf-lib";
import { findSeedsDistrictApplicationById } from "@/actions/seeds/application/district/districtSeedsApplication";
import { FormPdfWithData } from "@/sharedinterfaces/additionalInterfaces/formPdfWithData.interface";
import { SourceCertificate } from "@/sharedinterfaces/additionalInterfaces/sourceCertificate.interface";
import fs from 'fs/promises';
import { getDistrictName, getMandalName, getVillageName } from "@/components/utils/helpers";
import { add } from "date-fns";

export const generateDistrictFormA = async (id: string, token: string) => {
    const application = await findSeedsDistrictApplicationById(id, token);
    const formData = application.formData
    const pdfDoc = await PDFDocument.create()
    const postalStateValue = formData.postalAddress.state ? formData.postalAddress.state : "Andhra Pradesh"
    const storageStateValue = formData.storageAddresses[0].state ? formData.storageAddresses[0].state : "Andhra Pradesh"
    const saleStateValue = formData.saleAddress.state ? formData.saleAddress.state : "Andhra Pradesh"
    let page = pdfDoc.addPage([595, 842]) // A4 size
    let { width, height } = page.getSize()

    // Embed fonts
    const regularFont = await pdfDoc.embedFont(StandardFonts.TimesRoman)
    const boldFont = await pdfDoc.embedFont(StandardFonts.TimesRomanBold)
    const italicsFont = await pdfDoc.embedFont(StandardFonts.TimesRomanItalic);
    const italicsBoldFont = await pdfDoc.embedFont(StandardFonts.TimesRomanBoldItalic);

    const formatString = (value: string): string => {
        if (typeof value !== 'string') {
            return String(value);  // Convert to string if possible
        }
        return value.replace(/_/g, ' '); // Replaceing all underscores with spaces
    };
    // Load and embed the image
    const imageBytes = await fs.readFile("./public/assets/ap-logo-green.png")
    const image = await pdfDoc.embedPng(imageBytes);
    let yPosition = height - 50
    const lineHeight = 20
    const marginBottom = 50
    const startX = 72;

    // Function to add a new page if needed
    const addNewPage = () => {
        page = pdfDoc.addPage([595, 842]);
        ({ width, height } = page.getSize())
        yPosition = height - 50
        return page; // Return the new page
    }

    // Function to draw text and check for page overflow
    const drawText = (
        text: string,
        x: number,
        size = 12,
        font = regularFont,
        maxWidth: number = (width - 144),
        indent = 0
    ) => {
        text = text.replace(/\t/g, " ").trim();
        if (yPosition <= marginBottom) addNewPage();

        if (maxWidth) {
            const words = text.split(" ");
            let lineWords: string[] = [];
            let lineWidths: number[] = [];
            let isFirstLine = true;

            for (let i = 0; i < words.length; i++) {
                const word = words[i];
                const wordWidth = font.widthOfTextAtSize(word, size);
                const testLine = lineWords.length > 0 ? lineWords.join(" ") + " " + word : word;
                const currentX = isFirstLine ? x + indent : x;
                const currentMaxWidth = isFirstLine ? maxWidth - indent : maxWidth;
                const testWidth = font.widthOfTextAtSize(testLine, size);

                if (testWidth > currentMaxWidth && lineWords.length > 0) {
                    // Calculate total word width and number of spaces
                    const totalWordWidth = lineWidths.reduce((sum, w) => sum + w, 0);
                    const spaceCount = lineWords.length - 1;
                    let spaceWidth = font.widthOfTextAtSize(" ", size); // Default space width

                    // Justify the line (except for the last line of the text)
                    if (i < words.length && spaceCount > 0) {
                        // Calculate extra space to distribute
                        const remainingWidth = currentMaxWidth - totalWordWidth;
                        spaceWidth = remainingWidth / spaceCount; // Distribute evenly across spaces
                    }

                    // Draw the line with justified spacing
                    let currentXPosition = currentX;
                    for (let j = 0; j < lineWords.length; j++) {
                        page.drawText(lineWords[j], { x: currentXPosition, y: yPosition, size, font });
                        currentXPosition += lineWidths[j];
                        if (j < lineWords.length - 1) {
                            currentXPosition += spaceWidth; // Add justified space
                        }
                    }

                    yPosition -= lineHeight;
                    lineWords = [word];
                    lineWidths = [wordWidth];
                    isFirstLine = false;
                } else {
                    lineWords.push(word);
                    lineWidths.push(wordWidth);
                }
            }

            // Draw the last line (left-aligned or indented)
            if (lineWords.length > 0) {
                const currentX = isFirstLine ? x + indent : x;
                const lastLine = lineWords.join(" ");
                page.drawText(lastLine, { x: currentX, y: yPosition, size, font });
                yPosition -= lineHeight;
            }
        } else {
            page.drawText(text, { x: x + indent, y: yPosition, size, font });
            yPosition -= lineHeight;
        }
    };
    const wrapText = (text: string, maxWidth: number, font: any, fontSize: number): string[] => {
        const cleanedText = text.replace(/\n/g, ' ').replace(/\r/g, '').trim();
        let lines: string[] = [];
        let currentLine = '';

        const splitLongWord = (word: string, maxWidth: number): string[] => {
            const segments: string[] = [];
            let currentSegment = '';
            for (const char of word) {
                const testSegment = currentSegment + char;
                if (font.widthOfTextAtSize(testSegment, fontSize) > maxWidth) {
                    if (currentSegment) segments.push(currentSegment);
                    currentSegment = char;
                } else {
                    currentSegment = testSegment;
                }
            }
            if (currentSegment) segments.push(currentSegment);
            return segments;
        };

        const words = cleanedText.split(' ');
        for (const word of words) {
            if (font.widthOfTextAtSize(word, fontSize) > maxWidth) {
                const segments = splitLongWord(word, maxWidth);
                for (const segment of segments) {
                    const testLine = currentLine ? `${currentLine} ${segment}` : segment;
                    if (font.widthOfTextAtSize(testLine, fontSize) > maxWidth) {
                        if (currentLine) lines.push(currentLine.trim());
                        currentLine = segment;
                    } else {
                        currentLine = testLine;
                    }
                }
            } else {
                const testLine = currentLine ? `${currentLine} ${word}` : word;
                if (font.widthOfTextAtSize(testLine, fontSize) > maxWidth) {
                    if (currentLine) lines.push(currentLine.trim());
                    currentLine = word;
                } else {
                    currentLine = testLine;
                }
            }
        }

        if (currentLine.trim()) lines.push(currentLine.trim());
        return lines;
    };


    const drawTable = (
        currentPage: PDFPage,
        startY: number,
        tableData: any[][],
        regularFont: any,
        boldFont: any,
        columnWidths: number[]
    ) => {
        let currentY = startY;
        let page = currentPage; // Use local page variable to track current page

        // Separate headers and rows
        const [headers, ...rows] = tableData;

        // Calculate row heights dynamically based on wrapped text
        const calculateRowHeight = (row: any[]) =>
            Math.max(
                ...row.map((cell, colIndex) => wrapText(cell?.toString(), columnWidths[colIndex] - 10, regularFont, 12).length)
            ) * lineHeight;

        const headerHeight = calculateRowHeight(headers);
        const rowHeights = rows.map((row) => calculateRowHeight(row));

        const tableWidth = columnWidths.reduce((sum, w) => sum + w, 0);

        // Helper function to draw headers
        const drawHeaders = (y: number, targetPage: PDFPage) => {
            // Draw horizontal line at the top of the header row
            targetPage.drawLine({
                start: { x: startX, y },
                end: { x: startX + tableWidth, y },
                thickness: 0.5,
                color: rgb(0, 0, 0),
            });
            let xOffset = startX;
            headers.forEach((header, colIndex) => {
                const wrappedLines = wrapText(header?.toString(), columnWidths[colIndex] - 10, boldFont, 12);
                let textY = y - 15;

                wrappedLines.forEach((line) => {
                    targetPage.drawText(line, {
                        x: xOffset + 5,
                        y: textY,
                        size: 12,
                        font: boldFont,
                        color: rgb(0, 0, 0),
                    });
                    textY -= lineHeight; // Move text position for next line
                });

                // Draw vertical line (column separator)
                targetPage.drawLine({
                    start: { x: xOffset, y },
                    end: { x: xOffset, y: y - headerHeight },
                    thickness: 0.5,
                    color: rgb(0, 0, 0),
                });

                xOffset += columnWidths[colIndex];
            });

            // Draw the final vertical line for the last column
            targetPage.drawLine({
                start: { x: xOffset, y },
                end: { x: xOffset, y: y - headerHeight },
                thickness: 0.5,
                color: rgb(0, 0, 0),
            });

            return y - headerHeight; // Return updated Y position
        };

        // Check if there's enough space for headers and at least one row
        const spaceNeeded = headerHeight + (rowHeights[0] || 0);
        if (currentY - spaceNeeded < marginBottom) {
            page = addNewPage();
            currentY = yPosition;
        }

        // Draw headers for the initial table
        currentY = drawHeaders(currentY, page);

        // Draw table row by row, ensuring proper pagination
        let rowIndex = 0;
        while (rowIndex < rows.length) {
            // Check if current row fits on the page
            if (currentY - rowHeights[rowIndex] < marginBottom) {
                // Draw bottom horizontal line on current page
                page.drawLine({
                    start: { x: startX, y: currentY },
                    end: { x: startX + tableWidth, y: currentY },
                    thickness: 0.5,
                    color: rgb(0, 0, 0),
                });

                // Add new page and update page reference
                page = addNewPage();
                currentY = yPosition;
                currentY = drawHeaders(currentY, page); // Draw headers on new page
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
            const numColumns = headers.length;
            for (let colIndex = 0; colIndex < numColumns; colIndex++) {
                const cell = rows[rowIndex][colIndex] || '';
                const wrappedLines = wrapText(cell.toString(), columnWidths[colIndex] - 10, regularFont, 12);
                let textY = currentY - 15;

                wrappedLines.forEach((line) => {
                    page.drawText(line, {
                        x: xOffset + 5,
                        y: textY,
                        size: 12,
                        font: regularFont,
                        color: rgb(0, 0, 0),
                    });
                    textY -= lineHeight;
                });

                page.drawLine({
                    start: { x: xOffset, y: currentY },
                    end: { x: xOffset, y: currentY - rowHeights[rowIndex] },
                    thickness: 0.5,
                    color: rgb(0, 0, 0),
                });

                xOffset += columnWidths[colIndex];
            }

            // Draw the final vertical line
            page.drawLine({
                start: { x: xOffset, y: currentY },
                end: { x: xOffset, y: currentY - rowHeights[rowIndex] },
                thickness: 0.5,
                color: rgb(0, 0, 0),
            });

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
        yPosition = currentY;
        return { page, currentY };
    };


    // Function to draw an image at the top
    const drawImage = () => {
        if (yPosition <= marginBottom + 50) addNewPage()
        page.drawImage(image, {
            x: (width - 50) / 2,
            y: height - 50,
            width: 50,
            height: 50,
        })
        yPosition -= 20
    }

    // Draw the image at the top
    drawImage()

    // Title section
    drawText("FORM 'A'", width / 2 - boldFont.widthOfTextAtSize("FORM 'A'", 14) / 2, 14, boldFont)
    drawText("(See clause 4)", width / 2 - italicsFont.widthOfTextAtSize("(See clause 4)", 10) / 2, 10, italicsFont)
    drawText(
        "FORM OF APPLICATION TO OBTAIN DEALER'S LICENCE",
        width / 2 - italicsBoldFont.widthOfTextAtSize("FORM OF APPLICATION TO OBTAIN DEALER'S LICENCE", 12) / 2,
        12,
        italicsBoldFont,
    )

    // Draw authority details
    drawText("To", 72);
    drawText("District Agriculture Officer,", 100);
    const districtName = !formData.postalAddress.isOutsideAp ? getDistrictName(formData.postalAddress.district) : formData.postalAddress.district
    const mandalName = !formData.postalAddress.isOutsideAp ? getMandalName(formData.postalAddress.district ?? "", formData.postalAddress.mmc ?? "") : formData.postalAddress.mmc
    const villageName = !formData.postalAddress.isOutsideAp ? getVillageName(formData.postalAddress.district ?? "", formData.postalAddress.mmc ?? "", formData.postalAddress.vtc ?? "") : formData.postalAddress.vtc
    const mandalNameSale = !formData.saleAddress.isOutsideAp ? getMandalName(formData.saleAddress.district ?? "", formData.saleAddress.mmc ?? "") : formData.saleAddress.mmc
    const districtNameSale = !formData.saleAddress.isOutsideAp ? getDistrictName(formData.saleAddress.district) : formData.saleAddress.district
    const villageNameSale = !formData.saleAddress.isOutsideAp ? getVillageName(formData.saleAddress.district ?? "", formData.saleAddress.mmc ?? "", formData.saleAddress.vtc ?? "") : formData.saleAddress.vtc

    drawText(`${districtNameSale}`, 100);
    drawText("State of Andhra Pradesh", 100);
    drawText("1. Full Name and Address of the Applicant:", 72)
    drawText("a. Name and Postal Address:", 90)
    drawText(
        `i. Name: ${formData.applicantDetails.fullName}` + `[${formData.firmDetails.firmName}]`,
        120, 12, boldFont
    )
    drawText("ii. Postal Address:", 120, 12, boldFont)
    yPosition += lineHeight
    const text = `D.No: ${formData.postalAddress.doorNo}, ${formData.postalAddress.location}, ${villageName}, ${mandalName}, ${districtName}, ${postalStateValue}-${formData.postalAddress.pinCode}`
    drawText(text, 212, 12, boldFont, 313);

    // Business address
    drawText("b. Place of Business:", 90, 12, regularFont)
    drawText("i. For Sale:", 120, 12, regularFont)
    yPosition += lineHeight

    const saleText = `D.No:${formData.saleAddress.doorNo}, ${formData.saleAddress.location}, ${villageNameSale}, ${mandalNameSale}, ${districtNameSale}, ${saleStateValue}, ${formData.saleAddress.pinCode}`
    drawText(saleText, 180, 12, boldFont, 343);

    drawText("ii. For Storage:", 120, 12, regularFont)
    const storageAddresses = formData.storageAddresses;
    storageAddresses.forEach((address, index) => {
        const mandalNameStorage = !address.isOutsideAp ? getMandalName(address.district ?? "", address.mmc ?? "") : address.mmc
        const districtNameStorage = !address.isOutsideAp ? getDistrictName(address.district) : address.district
        const villageNameStorage = !address.isOutsideAp ? getVillageName(address.district ?? "", address.mmc ?? "", address.vtc ?? "") : address.vtc

        drawText(`Storage Address-${index + 1}:`, 140, 12, regularFont)
        yPosition += lineHeight
        const storageText = `D.No: ${address.doorNo}, ${address.location}, ${villageNameStorage}, ${mandalNameStorage}, ${districtNameStorage}, ${storageStateValue}-${address.pinCode}`
        drawText(storageText, 235, 12, boldFont, 278);
    })

    // Business type
    drawText("2. Is it a proprietorship/ partnership/ Limited Company/ Registered Society/ Co-operative/ Federation?", 72, 12, regularFont, width - 144)

    let firmType = formatString(formData.firmDetails.firmType?.toString() ?? "");
    if (firmType === "PROPRIETORSHIP") {
        firmType = "Proprietory";
    }
    drawText(`${firmType}`, 90, 12, boldFont);

    drawText("Give the Name(s) and address(es) of Proprietor/ Partner/ Managing Director/ Manager/ Karta?", 85, 12, regularFont, width - 144)
    drawText(`i. Name: `, 120);
    yPosition += lineHeight;
    drawText(`Sri/Smt ${formData.applicantDetails.fullName}`, 170, 12, boldFont);
    drawText("ii. Postal Address:", 120,);
    yPosition += lineHeight;
    const addressText = ` D.No: ${formData.postalAddress.doorNo}, ${formData.postalAddress.location}, ${villageName}, ${mandalName}, ${districtName}, ${postalStateValue}-${formData.postalAddress.pinCode}`;
    drawText(addressText, 210, 12, boldFont, 313);

    // Capacity
    drawText("3.In what capacity this application is made:", 72)
    let firmCapacity = formatString(formData.firmDetails.firmCapacity?.toString() || '')
    if (firmCapacity.includes('ANY OTHER')) {
        firmCapacity = formatString(formData.firmDetails.otherCapacity || '');
    } else if (firmCapacity.includes('MANAGING DIRECTOR MANAGER ANY OTHER')) {
        firmCapacity = 'Managing Director';
    }
    drawText(`${firmCapacity}`, 90, 12, boldFont)

    // Paragraph style for clause explanation
    const paragraphText = `4. Was the applicant ever convicted under the Essential Commodities Act, 1955 (10 of 1955), or any order issued thereunder during the last three years preceding the date of application? If so, give details.`
    drawText(paragraphText, 72, 12, regularFont, width - 144)
    if (formData.convictedDetails.isConvicted) {
        drawText(` YES`, 90, 12, boldFont)
        drawText(`Description: ${formData.convictedDetails.convictedDescription}`, 90)
    } else {
        drawText(` NO`, 90, 12, boldFont)
    }// Seeds handled
    drawText("5. Give the details of seeds to be handled:", 72);
    const uniqueCropNames: string[] = Array.from(
        new Set(
            (Array.isArray(formData.sourceCertificateDetails) ? formData.sourceCertificateDetails : [])
                .flatMap((sc: SourceCertificate) => Array.isArray(sc.cropKind) ? sc.cropKind : [])
        )
    );
    // Create table data for the PDF
    const cropTableData: any[] = [
        ['S.No', 'Name of Seed'], // Header row
        ...uniqueCropNames.map((crop, index) => [(index + 1).toString(), formatString(crop)]) // Data rows
    ];
    drawTable(page, yPosition, cropTableData, regularFont, boldFont, [50, 400])
    yPosition -= 20
    // Declaration section
    const challanDate = await formatDate(formData.challanDetails.challanDate ?? new Date());
    const declarationText = `6. I/we have deposited the licence fee of rupees thousand(1000-/) vide challan No. ${formData.challanDetails.challanNo} dated ${challanDate} in treasury/bank.`;

    drawText(declarationText, 72, 12, regularFont, width - 144);

    drawText("7. Declaration:", 72)
    drawText("    a. I/we hereby declare that the information given above is true.", 90)
    drawText("    b. I/we agree to abide by the conditions of the licence.", 90)
    yPosition -= 30

    const formattedDate = await formatDate(application.updatedTimeStamp ?? new Date());

    drawText("Signature of Applicant", 400)
    drawText(`[${formData.firmDetails.firmName}]`, 400)

    // Footer
    drawText(`Date: ${formattedDate}`, 72);

    drawText(`Place: ${districtName}`, 72)
    yPosition -= 16
    drawText("For use in the office of Licensing Authority", 170)
    drawText("Date of receipt:", 72)
    drawText("Name and designation of officer receiving application", 250)

    // Save PDF
    const pdfBytes = await pdfDoc.save();
    const base64string = Buffer.from(pdfBytes).toString('base64');

    const formPdfWithData: FormPdfWithData = {
        formName: "Form A",
        pdf: pdfBytes,
        formData: JSON.parse(JSON.stringify(formData)),
        base64: base64string
    };

    return formPdfWithData;
}

export const formatDate = async (date: string | number | Date): Promise<string> => {
    // Convert to Date object
    const validDate = new Date(date);

    // Check if the date is valid
    if (isNaN(validDate.getTime())) {
        throw new Error("Invalid date provided to formatDate");
    }

    // Extract day, month, and year
    const day = String(validDate.getDate()).padStart(2, '0'); // Ensures 2-digit day
    const month = String(validDate.getMonth() + 1).padStart(2, '0'); // Month is zero-based
    const year = validDate.getFullYear();

    return `${day}-${month}-${year}`; // Format as DD-MM-YYYY
};
