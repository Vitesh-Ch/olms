import { PDFDocument, StandardFonts } from "pdf-lib";

export const generateAffidavit = async () => {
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
        "Affidavit from the person responsible for quality control (Chemist), as recorded in the manufacturing license unit wise on N.J.S worth of Rs.20/-",
        72,
        12,
        boldFont,
        width - 144
    );
    yPosition -= 20; // Extra gap after heading

    // Introduction (all on the same starting line)
    drawText(
        "I ………………………………….S/o……………………….R/o……………………………..working as Quality Control Chemist in M/s……………………………..do hereby solemnly affirm and declare as under,",
        72,
        12,
        regularFont,
        width - 144
    );
    yPosition -= 20; // Extra gap before numbered list

    // Numbered List with Gaps
    drawText(
        "1. That I am working as Quality Controller of M/s…………………………………",
        72,
        12,
        regularFont,
        width - 144
    );
    yPosition -= lineHeight; // Extra gap

    drawText(
        "2. That the said firm is manufacturing / marketing Insecticides, Fungicides, Weedicides etc.",
        72,
        12,
        regularFont,
        width - 144
    );
    yPosition -= lineHeight; // Extra gap

    drawText(
        "3. That I am the Country Head for the Quality Control for the Company’s Factory at …………………………………………………………………………………………………………….person Responsible for the control of quality of the above said Company under Section 33 of Insecticides Act, 1968 and I shall be responsible for all the acts and omissions of M/s………………………………………………..pertaining to Quality Control and Manufacturing of Pesticides.",
        72,
        12,
        regularFont,
        width - 144
    );
    yPosition -= 20; // Extra gap before footer

    // Footer
    drawText("Date:", 72);
    drawText("Place:", 72);
    yPosition -= 20; // Extra gap before signature

    // Signature
    drawText("Deponent", width - 150, 12, regularFont);

    // Save PDF
    const pdfBytes = await pdfDoc.save();
    return pdfBytes;
};