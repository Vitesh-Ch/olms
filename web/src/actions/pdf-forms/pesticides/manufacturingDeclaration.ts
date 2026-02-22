'use server'
import { PDFDocument, StandardFonts } from "pdf-lib"
import { DeclarationDetails } from "@/sharedinterfaces/pesticides/manufacturing/declarationDetails.interface";

export const generatePesticidesManufacturingDeclarationPreview = async (details: DeclarationDetails[], filename: string = 'Applicant') => {
    const pdfDoc = await PDFDocument.create()
    let page = pdfDoc.addPage([595, 842]) // A4 size
    let { width, height } = page.getSize()
    // Embed fonts
    const regularFont = await pdfDoc.embedFont(StandardFonts.TimesRoman)
    const boldFont = await pdfDoc.embedFont(StandardFonts.TimesRomanBold)

    let yPosition = height - 75
    const lineHeight = 16
    const marginBottom = 50

    // Function to add a new page if needed
    const addNewPage = () => {
        page = pdfDoc.addPage([595, 842])
            ; ({ width, height } = page.getSize())
        yPosition = height - 75
    }

    // Function to draw text and check for page overflow
    const drawText = (text: string, x: number, size = 14, font = regularFont, maxWidth?: number) => {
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
    details?.forEach((data, index) => {

        // Title section
        drawText(`Declaration of the ${filename}`, width / 2 - boldFont.widthOfTextAtSize("Declaration of the Applicant / Firm", 14) / 2, 14, boldFont)
        yPosition -= 35
        const paragraphText = `a) I ${data.name} Son of/D/o ${data.fatherName} do hereby solemnly verify that the information given in the application and the annexures and statements accompanying it is correct and complete to the best of my knowledge and belief and that nothing has been concealed. I clearly understand that this license is liable to be cancelled, if any information, or part thereof, is found to be wrong, fake or false at any stage or any condition of license is violated.`
        drawText(paragraphText, 72, 12, regularFont, width - 144)
        yPosition -= 16
        const b = `b) I declare that we have adequate space and facilities to stock insecticides, so as to maintain their quality on shelf.`
        drawText(b, 72, 12, regularFont, width - 144)
        yPosition -= 16
        const c = `c) I shall not supply Insecticide(s) to any distributor or dealer or person who does not have adequate space and facilities to stock them so as to maintain their quality on shelf under every circumstances.`
        drawText(c, 72, 12, regularFont, width - 144)
        yPosition -= 16

        const d = `(d) I also declare that I shall not take possession of any stock without satisfying myself with the quality thereof.`
        drawText(d, 72, 12, regularFont, width - 144)
        yPosition -= 16

        const e = `e) I undertake that we shall forthwith inform any change in the responsible person.`
        drawText(e, 72, 12, regularFont, width - 144)
        yPosition -= 16

        const f = `f) I further declare that I am making this application in my capacity as ${data.capacity ? data.capacity : "_______________________________________________"
            } and that I am competent to make this application and verify it by virtue of ${data?.attestedBy ? data.attestedBy : "_______________________________________________"
            }, an attested copy of which is enclosed herewith. I further declare that I shall abide by the conditions laid down in the license and failure to do so shall render the license liable to cancellation.`;

        drawText(f, 72, 12, regularFont, width - 144);

        yPosition -= 36
        // Signature
        drawText("Signature of the applicant with seal", 350)
        yPosition += 16

        // Footer
        drawText(`Date: `, 72)
        drawText(`Place:`, 72)
        if (index !== details.length - 1) {

            addNewPage()
        }
    })

    // Save PDF
    const pdfBytes = await pdfDoc.save()
    return pdfBytes;
}