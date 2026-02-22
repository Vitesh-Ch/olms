'use server';
import { SeedsPersonResponsible } from '@/sharedinterfaces/person/person.interface';
import { PDFDocument, PDFFont, PDFPage, StandardFonts } from 'pdf-lib';
import { Address } from '@/sharedinterfaces/address/address.interface';
import { maskAadhaar, decryptAadhaar } from '@/sharedutilities/crypto/aadhaarCrypto';
import { getDistrictName, getMandalName, getSubDivisionName, getVillageName } from '@/components/utils/helpers';

export const generateResponsiblePersonPreview = async (
    firmName: string,
    data: SeedsPersonResponsible,
    saleAddress?: Address,
    applicantName?: string
) => {
    const pdfDoc = await PDFDocument.create();
    let page = pdfDoc.addPage([595, 842]);
    let { width, height } = page.getSize();
    const residentialAddress = data.residentialAddress as Address;
    const postalAddress = data.postalAddress as Address;

    const formatAddress = (input: Address | undefined): string => {
        if (!input) return '';

        const isNumeric = (val: any): boolean => !isNaN(val) && !isNaN(parseFloat(String(val)));

        const format = (address: Address): string => {
            const parts = [
                address.doorNo?.trim(),
                address.location?.trim(),
                address.vtc
                    ? isNumeric(address.vtc) && isNumeric(address.district) && isNumeric(address.mmc)
                        ? getVillageName(address.district ?? "", address.mmc ?? "", address.vtc)?.trim()
                        : String(address.vtc).trim()
                    : null,
                address.mmc
                    ? isNumeric(address.mmc) && isNumeric(address.district)
                        ? getMandalName(address.district ?? "", address.mmc)?.trim()
                        : String(address.mmc).trim()
                    : null,
                address.subDivision
                    ? isNumeric(address.subDivision) && isNumeric(address.district)
                        ? getSubDivisionName(address.district ?? "", address.subDivision)?.trim().toLowerCase()
                        : String(address.subDivision).trim().toLowerCase()
                    : null,
                address.district
                    ? isNumeric(address.district)
                        ? getDistrictName(address.district)?.trim()
                        : String(address.district).trim()
                    : null,
                address.state ? address.state.trim() : 'Andhra Pradesh',
                address.pinCode ? String(address.pinCode).trim() : null,
            ];

            // Filter out falsy values (null, undefined, empty strings) and join with a comma and space
            return parts.filter((part) => part && part !== ' ').join(', ');
        };

        return format(input);
    };

    const regularFont = await pdfDoc.embedFont(StandardFonts.TimesRoman);
    const boldFont = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);

    let yPosition = height / 2;
    const lineHeight = 16;
    const marginBottom = 50;

    const addNewPage = () => {
        page = pdfDoc.addPage([595, 842]);
        ({ width, height } = page.getSize());
        yPosition = height - 100;
    };

    const drawText = (text: string, x: number, size = 12, font = regularFont, maxWidth: number = width - 144, indent = 0) => {
        text = text.replace(/\t/g, ' ').trim();
        if (yPosition <= marginBottom) addNewPage();

        if (maxWidth) {
            const words = text.split(' ');
            let lineWords: string[] = [];
            let lineWidths: number[] = [];
            let isFirstLine = true;

            for (let i = 0; i < words.length; i++) {
                const word = words[i];
                const wordWidth = font.widthOfTextAtSize(word, size);
                const testLine = lineWords.length > 0 ? lineWords.join(' ') + ' ' + word : word;
                const currentX = isFirstLine ? x + indent : x;
                const currentMaxWidth = isFirstLine ? maxWidth - indent : maxWidth;
                const testWidth = font.widthOfTextAtSize(testLine, size);

                if (testWidth > currentMaxWidth && lineWords.length > 0) {
                    // Calculate total word width and number of spaces
                    const totalWordWidth = lineWidths.reduce((sum, w) => sum + w, 0);
                    const spaceCount = lineWords.length - 1;
                    let spaceWidth = font.widthOfTextAtSize(' ', size); // Default space width

                    // Justify the line (except for the last line of the text)
                    if (i < words.length && spaceCount > 0) {
                        // Calculate extra space to distribute
                        const remainingWidth = currentMaxWidth - totalWordWidth;
                        spaceWidth = font.widthOfTextAtSize(' ', size); // Distribute evenly across spaces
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
                const lastLine = lineWords.join(' ');
                page.drawText(lastLine, { x: currentX, y: yPosition, size, font });
                yPosition -= lineHeight;
            }
        } else {
            page.drawText(text, { x: x + indent, y: yPosition, size, font });
            yPosition -= lineHeight;
        }
    };

    type TextChunk = {
        text: string;
        font: PDFFont;
    };

    const drawMixedText = (
        chunks: TextChunk[],
        x: number,
        fontSize: number,
        maxWidth: number = width - 144,
        justify: boolean = true
    ) => {
        if (yPosition <= marginBottom) addNewPage();

        let line = '';
        let currentX = x;
        let currentFont = chunks[0]?.font || regularFont;
        let wordsInLine: { word: string; font: PDFFont }[] = [];

        for (const chunk of chunks) {
            // Replace regular spaces with non-breaking spaces for consistent rendering
            const words = chunk.text.split(' ').map((word) => word || '\u00A0');
            for (const word of words) {
                const testLine = line + (line ? '\u00A0' : '') + word;
                const testWidth = currentFont.widthOfTextAtSize(testLine, fontSize);

                if (currentX + testWidth > x + maxWidth) {
                    // Draw the current line with justification
                    if (wordsInLine.length > 1 && justify) {
                        // Calculate natural width of the line
                        const naturalWidth = wordsInLine.reduce(
                            (width, w) => width + w.font.widthOfTextAtSize(w.word + '\u00A0', fontSize),
                            0
                        );
                        const extraSpace = maxWidth - naturalWidth;
                        const spacePerGap = extraSpace / (wordsInLine.length - 1);

                        // Draw each word with adjusted spacing
                        let wordX = x;
                        for (let i = 0; i < wordsInLine.length; i++) {
                            const { word, font } = wordsInLine[i];
                            page.drawText(word, { x: wordX, y: yPosition, size: fontSize, font });
                            wordX +=
                                font.widthOfTextAtSize(word, fontSize) + spacePerGap + font.widthOfTextAtSize('\u00A0', fontSize);
                        }
                    } else {
                        // Non-justified line (e.g., single word)
                        let wordX = x;
                        for (let i = 0; i < wordsInLine.length; i++) {
                            const { word, font } = wordsInLine[i];
                            page.drawText(word, { x: wordX, y: yPosition, size: fontSize, font });
                            wordX += font.widthOfTextAtSize(word, fontSize) + font.widthOfTextAtSize('\u00A0', fontSize);
                        }
                    }

                    yPosition -= lineHeight;
                    currentX = x;
                    line = word + '\u00A0';
                    wordsInLine = [{ word, font: chunk.font }];
                    currentFont = chunk.font;
                } else {
                    line = testLine;
                    wordsInLine.push({ word, font: chunk.font });
                    currentFont = chunk.font;
                }
            }
        }

        // Draw the final line (non-justified, preserving individual word fonts)
        if (line) {
            let wordX = x;
            for (let i = 0; i < wordsInLine.length; i++) {
                const { word, font } = wordsInLine[i];
                page.drawText(word, { x: wordX, y: yPosition, size: fontSize, font });
                wordX += font.widthOfTextAtSize(word, fontSize) + font.widthOfTextAtSize('\u00A0', fontSize);
            }
            yPosition -= lineHeight;
        }
    };

    if (data.responsibleFor === 'LEGAL_MATTERS') {
        const legalMattersTitle = 'Person Responsible For Legal Matters';
        const legalMattersTitleFontSize = 12;
        const legalMattersTitleWidth = boldFont.widthOfTextAtSize(legalMattersTitle, legalMattersTitleFontSize);
        const legalMattersCenterX = (width - legalMattersTitleWidth) / 2;
        drawText(legalMattersTitle, legalMattersCenterX, legalMattersTitleFontSize, boldFont);
        yPosition -= 20;
        const paragraphChunks: TextChunk[] = [
            {
                text: 'Certified that, I/we have nominated Sri',
                font: regularFont,
            },
            {
                text: `\u00A0${data.name}\u00A0`.trim(), // Non-breaking spaces before and after firmName
                font: boldFont,
            },
            {
                text: 'S/o',
                font: regularFont,
            },
            {
                text: `\u00A0${data.fatherName}\u00A0`.trim(), // Non-breaking spaces before and after firmName
                font: boldFont,
            },
            {
                text: 'as a person responsible for the compliance under the Seed Laws and that he will represent our organization in the event of any legal contravention against the firm M/s',
                font: regularFont,
            },
            {
                text: `\u00A0${firmName},\u00A0`.trim(), // Non-breaking spaces before and after firmName
                font: boldFont,
            },
            {
                text: 'address',
                font: regularFont,
            },
            {
                text: `\u00A0${formatAddress(saleAddress)}.\u00A0`, // Non-breaking spaces before and after firmName
                font: boldFont,
            },
            {
                text: 'In case the designated responsible person resigned or left the organization, I hereby admit that I will be responsible for any contravention.',
                font: regularFont,
            },
        ];
        drawMixedText(paragraphChunks, 70, 12);
    } else if (data.responsibleFor === 'DAY_TO_DAY_ACTIVITIES') {
        const dayToDayTitle = 'Person Responsible For Day to Day Activities';
        const dayToDayTitleFontSize = 12;
        const dayToDayTitleWidth = boldFont.widthOfTextAtSize(dayToDayTitle, dayToDayTitleFontSize);
        const dayToDayCenterX = (width - dayToDayTitleWidth) / 2;
        drawText(dayToDayTitle, dayToDayCenterX, dayToDayTitleFontSize, boldFont);
        yPosition -= 20;

        const paragraphChunks: TextChunk[] = [
            {
                text: 'Certified that, I/we have nominated Sri',
                font: regularFont,
            },
            {
                text: `\u00A0${data.name}\u00A0`.trim(), // Non-breaking spaces before and after firmName
                font: boldFont,
            },
            {
                text: 'S/o',
                font: regularFont,
            },
            {
                text: `\u00A0${data.fatherName}\u00A0`.trim(), // Non-breaking spaces before and after firmName
                font: boldFont,
            },
            {
                text: 'as a person responsible for day to day activities of the firm M/s',
                font: regularFont,
            },
            {
                text: `\u00A0${firmName},\u00A0`.trim(), // Non-breaking spaces before and after firmName
                font: boldFont,
            },
            {
                text: 'address',
                font: regularFont,
            },
            {
                text: `\u00A0${formatAddress(saleAddress)}\u00A0`.trim(), // Non-breaking spaces before and after firmName
                font: boldFont,
            },
            {
                text: 'and he will represent our organization.',
                font: regularFont,
            },
        ];
        drawMixedText(paragraphChunks, 70, 12);
    } else {
        const title = 'Person Responsible for Day-to-Day Activities and Legal Matters.';
        const titleFontSize = 12;
        const titleWidth = boldFont.widthOfTextAtSize(title, titleFontSize);
        const centerX = (width - titleWidth) / 2;
        drawText(title, centerX, titleFontSize, boldFont);
        yPosition -= 20;

        const paragraphChunks: TextChunk[] = [
            {
                text: 'Certified that, I/we have nominated Sri',
                font: regularFont,
            },
            {
                text: `\u00A0${data.name}\u00A0`, // Non-breaking spaces before and after firmName
                font: boldFont,
            },
            {
                text: 'S/o',
                font: regularFont,
            },
            {
                text: `\u00A0${data.fatherName}\u00A0`, // Non-breaking spaces before and after firmName
                font: boldFont,
            },
            {
                text: 'as a person responsible for both legal correspondance and day to day activities of the firm M/s',
                font: regularFont,
            },
            {
                text: `\u00A0${firmName},\u00A0`, // Non-breaking spaces before and after firmName
                font: boldFont,
            },
            {
                text: 'address',
                font: regularFont,
            },
            {
                text: `\u00A0${formatAddress(saleAddress)}.\u00A0`, // Non-breaking spaces before and after firmName
                font: boldFont,
            },
            {
                text: 'He will represent  our organization for compliance under the Seed Laws and in the event of any legal contravention. In case the designated responsible person resigned or left the organization, I hereby admit that I will be responsible for any contravention.',
                font: regularFont,
            },
        ];
        drawMixedText(paragraphChunks, 70, 12);
    }
    yPosition -= 20;
    drawText(`The details of the person are as follows:`, 72);
    yPosition -= 20;
    const drawKeyValue = (key: string, value: string, keyX = 72, valueX = 300, font = boldFont, size = 12) => {
        drawText(key, keyX, size, regularFont);
        page.drawText(value, { x: valueX, y: yPosition + 16, size, font });
        yPosition -= 10;
    };
    drawKeyValue(' 1.         Name of the person: ', `${data.name}`);
    drawKeyValue(' 2.         Father’s name: ', `${data.fatherName}`);
    drawKeyValue(' 3.         Age: ', `${data.age}`);
    drawKeyValue(' 4.         Designation: ', `${data.designation}`);
    drawKeyValue(' 5.         Email ID: ', `${data.emailID ?? ''}`);
    drawKeyValue(' 6.         Phone number: ', `${data.mobileNumber}`);
    drawKeyValue(' 7.         Aadhaar number: ', `${maskAadhaar(decryptAadhaar(data.aadharNumber ?? '') ?? '')}`);
    const modifiedResidentialAddres = formatAddress(residentialAddress);
    const modifiedPostalAddres = formatAddress(postalAddress);
    console.log('modifiedResidentialAddres', modifiedResidentialAddres);
    console.log('modifiedPostalAddres', modifiedPostalAddres);
    drawText(` 8.         Residential address:`, 72);
    yPosition += 16;
    drawText(`${modifiedResidentialAddres}`, 300, 12, boldFont, width - 370);
    drawText(`  9.         Postal address:`, 72);
    yPosition += 16;
    drawText(`${modifiedPostalAddres}`, 300, 12, boldFont, width - 370);
    yPosition -= 20;
    drawText(` I hereby accept the above nomination as required.`, 72, 12, boldFont);
    yPosition -= 50;
    drawText(`Signature of Person Nominated:`, 72, 12, boldFont);
    drawText(`Authorized Signatory`, 420, 12, boldFont);

    // move down for names
    yPosition += 15;

    // names on same horizontal line
    drawText(`${data.name}`, 72, 12, regularFont);
    drawText(`${applicantName}`, 420, 12, regularFont);

    yPosition -= 50;
    yPosition = marginBottom + 75;
    drawText(` Digitally verified`, 420, 12, regularFont, width - 144);
    drawText(`Ph No:- ${data.mobileNumber} `, 410, 12, regularFont, width - 144);

    const pdfBytes = await pdfDoc.save();
    return pdfBytes;
};
