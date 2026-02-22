import { PDFDocument, StandardFonts } from "pdf-lib";

export const generateOfficeAndDepotDetails = async () => {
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

    // Heading (Bold)
    drawText(
        "Addresses of office and sale depot in A.P with details of person in charges of sale depot in A.P along with Mobile No. and email ID",
        72,
        12,
        boldFont,
        width - 144
    );
    yPosition -= 20; // Extra gap after heading

    // Details Section
    drawText("Complete Address of the Office:", 72, 12, regularFont);
    yPosition -= lineHeight; // Extra gap

    drawText("Complete Address of the Sale Depot:", 72, 12, regularFont);
    yPosition -= lineHeight; // Extra gap

    drawText("Name of the Person in-charge:", 72, 12, regularFont);
    yPosition -= lineHeight; // Extra gap

    drawText("Complete Address:", 72, 12, regularFont);
    yPosition -= lineHeight; // Extra gap

    drawText("Mobile No.", 72, 12, regularFont);
    yPosition -= lineHeight; // Extra gap

    drawText("Email ID:", 72, 12, regularFont);

    // Save PDF
    const pdfBytes = await pdfDoc.save();
    return pdfBytes;
};