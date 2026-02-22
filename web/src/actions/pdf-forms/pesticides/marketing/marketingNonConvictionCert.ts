import { PDFDocument, StandardFonts } from "pdf-lib";

export const generateNonConvictionCertificate = async () => {
    const pdfDoc = await PDFDocument.create();
    let page = pdfDoc.addPage([595, 842]); // A4 size in points
    let { width, height } = page.getSize();

    // Embed fonts
    const regularFont = await pdfDoc.embedFont(StandardFonts.TimesRoman);
    const boldFont = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);

    let yPosition = height - 50;
    const lineHeight = 14;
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

    // Heading (Centered, Bold)
    drawText(
        "NON CONVICTION CERTIFICATE",
        width / 2 - boldFont.widthOfTextAtSize("NON CONVICTION CERTIFICATE", 12) / 2,
        12,
        boldFont
    );
    yPosition -= 20; // Extra gap after heading

    // Certificate Text
    drawText(
        "It is to certify that M/s……………………………………having premises at …………………………………………………..and having valid Pesticide Manufacturing License No.………………………………………….that the firm has",
        72,
        12,
        regularFont,
        width - 144
    );
    drawText(
        "not committed any offence anywhere in the country during the last three years under the Insecticide Act 1968 / Rules 1971,",
        72,
        12,
        regularFont,
        width - 144
    );
    yPosition -= 20; // Extra gap before declaration

    drawText(
        "I/We, declare that, the above information is true and correct to the best of my/our knowledge and belief and nothing has been concealed therein.",
        72,
        12,
        regularFont,
        width - 144
    );
    yPosition -= 40; // Extra gap before signature

    // Signature
    drawText("Signature of the Authorized Signatory", 72, 12, regularFont);

    // Save PDF
    const pdfBytes = await pdfDoc.save();
    return pdfBytes;
};