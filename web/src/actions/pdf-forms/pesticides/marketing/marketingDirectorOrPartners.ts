import { PDFDocument, StandardFonts } from "pdf-lib";

export const generateDirectorsOrPartners = async () => {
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
        "Copy of resolution of the Board of Directors or Partners as the case may be in case of limited company or Partnership authorizing a person to represent on the behalf of firm",
        72,
        12,
        boldFont,
        width - 144
    );
    yPosition -= 20; // Extra gap after heading

    // Resolution Title (Centered, Bold)
    drawText("RESOLUTION", width / 2 - boldFont.widthOfTextAtSize("RESOLUTION", 12) / 2, 12, boldFont);
    yPosition -= 20; // Extra gap before resolution text

    // Resolution Text
    drawText(
        "Resolved that Sri…………………………………….S/o……………………………………..working as Quality Controller of M/s…………………………………………….be and is responsible for all the Acts and omissions pertaining to the Quality Control of Manufactured Insecticide Products to be sold in any State and is also empowered to take all such steps as may necessary or expedient to prevent the omission of any offences under the said Act and Rules & allied Laws relating to Manufacture of Insecticides",
        72,
        12,
        regularFont,
        width - 144
    );
    yPosition -= 20; // Extra gap before signature section

    // Signature Section
    drawText("Signature of Sri………………………..", 72);
    yPosition -= 10; // Small gap
    drawText("Is hereby attested", 72);
    yPosition -= 10; // Small gap
    drawText("For M/s………………………….", 72);
    yPosition -= 20; // Extra gap before director's signature
    drawText("Signature of the Director", 72);
    yPosition -= 20; // Extra gap before date
    drawText("Date:", 72);

    // Save PDF
    const pdfBytes = await pdfDoc.save();
    return pdfBytes;
};