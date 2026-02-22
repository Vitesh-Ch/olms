'use server'
import { PDFDocument, PDFPage, rgb, StandardFonts } from "pdf-lib";
import { FormPdfWithData } from "@/sharedinterfaces/additionalInterfaces/formPdfWithData.interface";
import { findSeedsStateBothApplicationById } from "@/actions/seeds/application/state/both/stateSeedsBothApplication";
import fs from 'fs/promises';
import { getDistrictName, getMandalName, getVillageName } from "@/components/utils/helpers";
import { Address } from "@/sharedinterfaces/address/address.interface";

export const generateStateBothFormA = async (id: string, token: string) => {
    const application = await findSeedsStateBothApplicationById(id, token);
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

    // Load and embed the image
    const imageBytes = await fs.readFile("./public/assets/ap-logo-green.png")
    const image = await pdfDoc.embedPng(imageBytes);

    let yPosition = height - 50
    const lineHeight = 20
    const marginBottom = 50

    // Function to add a new page if needed
    const addNewPage = () => {
        page = pdfDoc.addPage([595, 842]);
        ({ width, height } = page.getSize())
        yPosition = height - 50
        return page; // Return the new page
    }
    const formatString = (value: string): string => {
        if (typeof value !== 'string') {
            return String(value);  // Convert to string if possible
        }
        return value.replace(/_/g, ' '); // Replaceing all underscores with spaces
    };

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
    const formatAddress = (input: Address | Address[] | undefined): string | string[] => {
        if (!input) return "";

        const format = (address: Address): string => {
            return [
                `D.No:-${address.doorNo}`,
                address.location,
                address.vtc ? getVillageName(address.district ?? "", address.mmc ?? "", address.vtc) : '',
                address.mmc ? getMandalName(address.district ?? "", address.mmc) : '',
                address.district ? getDistrictName(address.district) : '',
                address.state ? address.state : 'Andhra Pradesh',
                `Pin Code: ${address.pinCode}`
            ].filter(Boolean).join(", ");
        };

        if (Array.isArray(input)) {
            return input.map(addr => format(addr));
        } else {
            return format(input);
        }
    };

    const wrapText = (text: string, maxWidth: number, font: any, fontSize: number): string[] => {
        // Remove or normalize problematic characters like line breaks
        const cleanedText = text.replace(/\n/g, ' ').replace(/\r/g, '');
        const words = cleanedText.split(' ');
        let lines: string[] = [];
        let currentLine = '';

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

    const startX = 50;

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
    const districtName = !formData.postalAddress.isOutsideAp ? getDistrictName(formData.postalAddress.district) : formData.postalAddress.district
    const mandalName = !formData.postalAddress.isOutsideAp ? getMandalName(formData.postalAddress.district ?? "", formData.postalAddress.mmc ?? "") : formData.postalAddress.mmc
    const villageName = !formData.postalAddress.isOutsideAp ? getVillageName(formData.postalAddress.district ?? "", formData.postalAddress.mmc ?? "", formData.postalAddress.vtc ?? "") : formData.postalAddress.vtc
    drawText("To", 72)
        ;["Additional Director of Agriculture,",
            `O/o Commissioner & Director of Agriculture,`,
            "Andhra Pradesh, Guntur"].forEach((line) => drawText(line, 100))

    drawText("1. Full name and address of the applicant:", 72)
    drawText("a. Name and postal address:", 90)
    drawText(
        `i. Name:`,
        120
    )
    yPosition += lineHeight;
    drawText(`Sri/Smt ${formData.applicantDetails.fullName} [${formData.firmDetails.firmName}]`, 170, 12, boldFont);
    drawText("ii. Postal Address:", 120,)
    yPosition += lineHeight
    const text = `D.No: ${formData.postalAddress.doorNo}, ${formData.postalAddress.location}, ${villageName}, ${mandalName}, ${districtName}, ${postalStateValue}-${formData.postalAddress.pinCode}`
    drawText(text, 210, 12, boldFont, 313);

    // Business address
    drawText("b. Place of business:", 90,)
    drawText("i. for Sale:", 120,)
    yPosition += lineHeight

    const mandalNameSale = !formData.saleAddress.isOutsideAp ? getMandalName(formData.saleAddress.district ?? "", formData.saleAddress.mmc ?? "") : formData.saleAddress.mmc
    const districtNameSale = !formData.saleAddress.isOutsideAp ? getDistrictName(formData.saleAddress.district) : formData.saleAddress.district
    const villageNameSale = !formData.saleAddress.isOutsideAp ? getVillageName(formData.saleAddress.district ?? "", formData.saleAddress.mmc ?? "", formData.saleAddress.vtc ?? "") : formData.saleAddress.vtc
    const saleText = `D.No:${formData.saleAddress.doorNo}, ${formData.saleAddress.location}, ${villageNameSale}, ${mandalNameSale}, ${districtNameSale}, ${saleStateValue}, ${formData.saleAddress.pinCode}`
    drawText(saleText, 180, 12, boldFont, 343);

    drawText("ii. for Storage:", 120,)
    const storageAddresses = formData.storageAddresses;
    storageAddresses.forEach((address, index) => {
        const mandalNameStorage = !address.isOutsideAp ? getMandalName(address.district ?? "", address.mmc ?? "") : address.mmc
        const districtNameStorage = !address.isOutsideAp ? getDistrictName(address.district) : address.district
        const villageNameStorage = !address.isOutsideAp ? getVillageName(address.district ?? "", address.mmc ?? "", address.vtc ?? "") : address.vtc

        drawText(`Storage Address-${index + 1}:`, 140)
        yPosition += lineHeight
        const storageText = `D.No: ${address.doorNo}, ${address.location}, ${villageNameStorage}, ${mandalNameStorage}, ${districtNameStorage}, ${storageStateValue}-${address.pinCode}`
        drawText(storageText, 235, 12, boldFont, 278);
    })

    const ProcessingAddresses = formData.processingAddresses;
    if (ProcessingAddresses.length > 0) {
        drawText("iii. for Processing & Packing:", 120,);
        ProcessingAddresses.forEach((address, index) => {

            drawText(`processing Address-${index + 1}: `, 140,);
            yPosition += lineHeight;
            if (address.address.isOutsideAp) {
                drawText('Outside AP', 250, 12, boldFont, 278);
            } else {
                const processingText = formatAddress(address.address);
                drawText(processingText as string, 250, 12, boldFont, 278);
            }
        });
    }

    // Business type
    drawText("2. Is it a proprietorship/ partnership/ Limited Company/ Registered Society/ Co-operative/ Federation?", 72, 12, regularFont, width - 144)

    let firmType = formatString(formData.firmDetails.firmType?.toString() ?? "");
    if (firmType === "PROPRIETORSHIP") {
        firmType = "Proprietory";
    }
    drawText(`${firmType}`, 90, 12, boldFont);

    drawText("Give the Name(s) and address(es) of Proprietor/Partner/Managing Director/Manager/Karta?", 85, 12, regularFont, width - 144)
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
    }

    // Seeds handled
    drawText("5. Give the details of seeds to be handled:", 72)
    // Draw the first table for notified kinds
    const notifiedTitle = `a. Details of Notified Kind or Varieties of Seeds to be Handled:`;
    const notifiedSeeds = Array.isArray(formData.notifiedKinds) ? formData.notifiedKinds : [];
    let notifiedTableData;

    if (notifiedSeeds?.length) {
        const cropMap = new Map<string, Set<string>>();

        notifiedSeeds.forEach(kind => {
            const cropName = kind.crop ?? 'N/A';
            const variety = kind.variety ?? 'N/A';

            if (!cropMap.has(cropName)) {
                cropMap.set(cropName, new Set([variety]));
            } else {
                cropMap.get(cropName)!.add(variety);
            }

        });

        notifiedTableData = [
            ['SL.No', 'Name of Crop', 'Variety'],
            ...Array.from(cropMap.entries()).map(([cropName, varietiesSet], index) => [
                (index + 1).toString(),
                formatString(cropName),
                Array.from(varietiesSet).join(', ')
            ]),
        ];
    }
    drawText(notifiedTitle, 90, 12, regularFont, width - 144)
    if (notifiedTableData) {
        drawTable(page, yPosition, notifiedTableData, regularFont, boldFont, [50, 200, 250])
    }
    yPosition -= 20;
    // Draw the second table for non-notified kinds
    const nonNotifiedTitle = `b. Details of Non-notified Kind or Varieties of Seeds to be Handled:`;
    const nonNotifiedSeeds = Array.isArray(formData.nonNotifiedVarieties) ? formData.nonNotifiedVarieties : [];
    let nonNotifiedTableData;

    if (nonNotifiedSeeds?.length) {
        const cropMap = new Map<string, Set<string>>();

        nonNotifiedSeeds.forEach(item => {
            const cropName = item.NameOfCrop ?? 'N/A';
            const variety = item.nameOfVariety ?? 'N/A';

            if (!cropMap.has(cropName)) {
                cropMap.set(cropName, new Set([variety]));
            } else {
                cropMap.get(cropName)!.add(variety);
            }
        });

        nonNotifiedTableData = [
            ["S.No", "Name of Crop", "Variety"],
            ...Array.from(cropMap.entries()).map(([cropName, varietiesSet], index) => [
                (index + 1).toString(),
                formatString(cropName),
                Array.from(varietiesSet).join(', ')
            ]),
        ];
    }

    drawText(nonNotifiedTitle, 90, 12, regularFont, width - 144)
    if (nonNotifiedTableData) {
        drawTable(page, yPosition, nonNotifiedTableData, regularFont, boldFont, [50, 200, 250])
    }
    yPosition -= 20
    // Declaration section
    const challanDate = await formatDate(formData.challanDetails.challanDate ?? new Date());
    const challanText = `6. I/we have deposited the licence fee of rupees thousand(1000-/) vide challan No. ${formData.challanDetails.challanNo} dated ${challanDate} in treasury/bank.`
    drawText(challanText, 72, 12, regularFont, width - 144)

    drawText("7. Declaration:", 72)
    drawText("a. I/we hereby declare that the information given above is true.", 90)
    drawText("b. I/we agree to abide by the conditions of the licence.", 90)
    yPosition -= 30

    const formattedDate = await formatDate(application.updatedTimeStamp ?? new Date());

    // Signature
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
    const pdfBytes = await pdfDoc.save()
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