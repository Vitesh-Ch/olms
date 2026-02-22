import { PDFDocument, StandardFonts } from "pdf-lib";

export const generateMarketingRequestLetter = async () => {
    const pdfDoc = await PDFDocument.create();
    let page = pdfDoc.addPage([595, 842]); // A4 size in points
    let { width, height } = page.getSize();

    // Embed fonts
    const regularFont = await pdfDoc.embedFont(StandardFonts.TimesRoman);
    const boldFont = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);

    let yPosition = height - 50;
    const lineHeight = 16;
    const marginBottom = 50;

    // Function to add a new page if needed
    const addNewPage = () => {
        page = pdfDoc.addPage([595, 842]);
        ({ width, height } = page.getSize());
        yPosition = height - 50;
    };

    // Function to sanitize text (remove unsupported characters like newlines)
    const sanitizeText = (text: string) => {
        return text.replace(/\n/g, " "); // Replace newlines with spaces
    };

    // Function to draw text and check for page overflow
    const drawText = (text: string, x: number, size = 12, font = regularFont, maxWidth?: number) => {
        if (yPosition <= marginBottom) addNewPage();

        const cleanText = sanitizeText(text);

        if (maxWidth) {
            const words = cleanText.split(" ");
            let line = "";
            for (const word of words) {
                const testLine = line + word + " ";
                const testWidth = font.widthOfTextAtSize(testLine, size);
                if (testWidth > maxWidth) {
                    page.drawText(line.trim(), { x, y: yPosition, size, font });
                    yPosition -= lineHeight;
                    line = word + " ";
                } else {
                    line = testLine;
                }
            }
            if (line.trim().length > 0) {
                page.drawText(line.trim(), { x, y: yPosition, size, font });
                yPosition -= lineHeight;
            }
        } else {
            page.drawText(cleanText, { x, y: yPosition, size, font });
            yPosition -= lineHeight;
        }
    };

    // Header Section
    drawText("To,", 72);
    drawText("The Commissioner of Agriculture,", 72);
    drawText("Andhra Pradesh, Guntur", 72);
    yPosition -= 10;

    drawText(
        "Sub: Issue of New Marketing Permission to M/s………………………………… – Submission of documents – Approval – Requested - Regarding",
        72,
        12,
        boldFont,
        width - 144
    );
    drawText("***", 72);
    yPosition -= 10;

    // Salutation
    drawText("Sir,", 72);
    yPosition -= 10;

    // Introduction
    drawText(
        "We are M/s………………………………………………having our Factory at ……………………………………with Registered Office at ………………………………………. Submitting an application along with relevant documents as per the checklist to market our Pesticide Products in the State of Andhra Pradesh through our marketing partner namely M/s…………………………………….",
        72,
        12,
        regularFont,
        width - 144
    );
    yPosition -= 20;

    drawText("We are submitting the following documents for kind perusal.", 72);
    yPosition -= 20;

    // Numbered List with Gaps
    drawText("1. Copy of manufacturing license in Form-III", 72, 12, regularFont, width - 144);
    yPosition -= lineHeight; // Extra gap

    drawText(
        "2. Affidavit from the person responsible for quality control (Chemist), as recorded in the manufacturing license unit wise on N.J.S worth of Rs.20/-",
        72,
        12,
        regularFont,
        width - 144
    );
    yPosition -= lineHeight; // Extra gap

    drawText(
        "3. Copy of resolution of the Board of Directors or Partners as the case may be in case of limited company or Partnership authorizing a person to represent on the behalf of firm",
        72,
        12,
        regularFont,
        width - 144
    );
    yPosition -= lineHeight; // Extra gap

    drawText(
        "4. Name and address of the person responsible for day-to-day administration in A.P along with Mobile No. and email ID",
        72,
        12,
        regularFont,
        width - 144
    );
    yPosition -= lineHeight; // Extra gap

    drawText(
        "5. Name and address of the person authorized to sign on principal certificates duly attested by M.D / Director etc., along with name, father’s name, age and designation and specimen signature",
        72,
        12,
        regularFont,
        width - 144
    );
    yPosition -= lineHeight; // Extra gap

    drawText("6. Monthly Sales and Stock particulars", 72, 12, regularFont, width - 144);
    yPosition -= lineHeight; // Extra gap

    drawText(
        "7. Letter stating that they have not committed any offence under the Insecticide Act 1968 / Rules 1971, anywhere in the country during the last three years",
        72,
        12,
        regularFont,
        width - 144
    );
    yPosition -= lineHeight; // Extra gap

    drawText("8. Copy of Marketing Agreement", 72, 12, regularFont, width - 144);
    yPosition -= lineHeight; // Extra gap

    drawText("9. Quality Performance Certificate for the last three years", 72, 12, regularFont, width - 144);
    yPosition -= lineHeight; // Extra gap

    drawText(
        "10. Attested copies of Registration Certificates issued by CIB &RC in full shape",
        72,
        12,
        regularFont,
        width - 144
    );
    yPosition -= lineHeight; // Extra gap

    drawText("11. Printed labels / leaflets", 72, 12, regularFont, width - 144);
    yPosition -= lineHeight; // Extra gap

    drawText(
        "12. Addresses of office and sale depot in A.P with details of person in charges of sale depot",
        72,
        12,
        regularFont,
        width - 144
    );
    yPosition -= lineHeight; // Extra gap

    drawText(
        "13. (2) Copies of P.Cs to each district indicating the source of supply in the District",
        72,
        12,
        regularFont,
        width - 144
    );
    yPosition -= lineHeight; // Extra gap

    yPosition -= 10;

    // Closing
    drawText(
        "Kindly acknowledge the same and issue marketing permission at the earliest.",
        72,
        12,
        regularFont,
        width - 144
    );
    yPosition -= 60;

    // Signature
    drawText("Authorized Signatory", width - 200, 12, regularFont);

    // Save PDF
    const pdfBytes = await pdfDoc.save();
    return pdfBytes;
};