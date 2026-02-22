"use server";
import { PDFDocument, PDFPage, rgb, StandardFonts } from "pdf-lib";
import fs from "fs/promises";
import { Address } from "@/sharedinterfaces/address/address.interface";
import { DetailsOfChemist } from "@/sharedinterfaces/fertilizers/manufacturing/fertilizerManufacturingFLicenseFormData";
import { getVillageName, getMandalName, getDistrictName } from "@/components/utils/helpers";

export const generateFertilizerChemistPreview = async (
  data: DetailsOfChemist
) => {
  const pdfDoc = await PDFDocument.create();
  let page = pdfDoc.addPage([595, 842]);
  let { width, height } = page.getSize();

  const regularFont = await pdfDoc.embedFont(StandardFonts.TimesRoman);
  const boldFont = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);

  const imageBytes = await fs.readFile("./public/assets/ap-logo-new.png");
  const image = await pdfDoc.embedPng(imageBytes);

  let yPosition = height - 60;
  const lineHeight = 16;
  const marginBottom = 40;
  let startX = 40;

  const addNewPage = () => {
    page = pdfDoc.addPage([595, 842]);
    ({ width, height } = page.getSize());
    yPosition = height - 40;
  };

  const drawText = (
    text: string,
    x: number,
    size = 14,
    font = regularFont,
    maxWidth?: number,
    indent = 0
  ) => {
    text = text.replace(/\t/g, " ").trim();
    if (yPosition <= marginBottom) addNewPage();

    if (maxWidth) {
      const words = text.split(" ");
      let line = "";
      let isFirstLine = true;

      for (const word of words) {
        const testLine = line + word + " ";
        const currentX = isFirstLine ? x + indent : x;
        const currentMaxWidth = isFirstLine ? maxWidth - indent : maxWidth;

        const testWidth = font.widthOfTextAtSize(testLine, size);
        if (testWidth > currentMaxWidth) {
          page.drawText(line, { x: currentX, y: yPosition, size, font });
          yPosition -= lineHeight;
          line = word + " ";
          isFirstLine = false;
        } else {
          line = testLine;
        }
      }
      if (line.trim().length > 0) {
        const currentX = isFirstLine ? x + indent : x;
        page.drawText(line, { x: currentX, y: yPosition, size, font });
        yPosition -= lineHeight;
      }
    } else {
      page.drawText(text, { x: x + indent, y: yPosition, size, font });
      yPosition -= lineHeight;
    }
  };

  const drawImage = () => {
    if (yPosition <= marginBottom + 40) addNewPage();
    page.drawImage(image, {
      x: (width - 50) / 2,
      y: height - 60,
      width: 50,
      height: 50,
    });
    yPosition -= 20;
  };

  const formatAddress = (input: Address | Address[]): string | string[] => {
    if (!input) return "";

    const format = (address: Address): string => {
      return [
        address.doorNo,
        address.location,
        address.isOutsideAp ? address.vtc : address.vtc && address.district && address.mmc ? getVillageName(address.district, address.mmc, address.vtc) : "",
        address.isOutsideAp ? address.mmc : address.mmc && address.district ? getMandalName(address.district, address.mmc) : "",
        address.isOutsideAp ? address.district : address.district ? getDistrictName(address.district) : "",
        address.state ? address.state : "Andhra Pradesh",
        `${address.pinCode}`
      ].filter(Boolean).join(", ");
    };

    if (Array.isArray(input)) {
      return input.map(addr => format(addr));
    } else {
      return format(input);
    }
  };
  const drawJustifiedText = (
    text: string,
    x: number,
    maxWidth: number,
    size = 12,
    font = regularFont
  ) => {
    const words = text.split(' ');
    let line = '';
    let lines: string[] = [];
    for (const word of words) {
      const testLine = line ? `${line} ${word}` : word;
      const testWidth = font.widthOfTextAtSize(testLine, size);
      if (testWidth > maxWidth && line) {
        lines.push(line);
        line = word;
      } else {
        line = testLine;
      }
    }
    if (line) lines.push(line);

    const localLineHeight = Math.round(size * 1.2); // Reduced line height

    lines.forEach((lineText, idx) => {
      if (yPosition <= marginBottom + localLineHeight) addNewPage(); // Add new page if needed
      let drawX = x;
      // Only justify if not the last line and more than one word
      if (idx < lines.length - 1 && lineText.trim().includes(' ')) {
        const wordsInLine = lineText.trim().split(' ');
        const lineWidth = font.widthOfTextAtSize(lineText, size);
        const spaceCount = wordsInLine.length - 1;
        const extraSpace = (maxWidth - lineWidth) / spaceCount;
        let currentX = x;
        wordsInLine.forEach((word, i) => {
          page.drawText(word, {
            x: currentX,
            y: yPosition,
            size,
            font,
            color: rgb(0, 0, 0),
          });
          if (i < spaceCount) {
            currentX += font.widthOfTextAtSize(word + ' ', size) + extraSpace;
          }
        });
      } else {
        page.drawText(lineText, {
          x: drawX,
          y: yPosition,
          size,
          font,
          color: rgb(0, 0, 0),
        });
      }
      yPosition -= localLineHeight;
    });
  };



  const wrapText = (text: string, maxWidth: number, font: any, fontSize: number): string[] => {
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
    const [headers, ...rows] = tableData;
    const defaultRowHeightMultiplier = 1.5;
    const nameRowHeightMultiplier = 3;
    const calculateRowHeight = (row: any[]) => {
        const isNameRow = row[1] === 'NAME OF THE CHEMIST:';
        const multiplier = isNameRow ? nameRowHeightMultiplier : defaultRowHeightMultiplier;
        return (
            Math.max(
                ...row.map(
                    (cell, colIndex) => wrapText(cell?.toString() || '', columnWidths[colIndex] - 10, regularFont, 14).length
                )
            ) *
            lineHeight *
            multiplier
        );
    };

    const headerHeight = calculateRowHeight(headers);
    const rowHeights = rows.map((row) => calculateRowHeight(row));
    const tableWidth = columnWidths.reduce((sum, w) => sum + w, 0);

    // Center the table horizontally
    const tableStartX = (width - tableWidth) / 2;

    const drawHeaders = (y: number) => {
        page.drawLine({
            start: { x: tableStartX, y },
            end: { x: tableStartX + tableWidth, y },
            thickness: 0.5,
            color: rgb(0, 0, 0),
        });
        let xOffset = tableStartX;
        headers.forEach((header, colIndex) => {
            const wrappedLines = wrapText(header?.toString() || '', columnWidths[colIndex] - 10, boldFont, 14);
            let textY = y - 15;

            wrappedLines.forEach((line) => {
                page.drawText(line, {
                    x: xOffset + 5,
                    y: textY,
                    size: 14,
                    font: boldFont,
                    color: rgb(0, 0, 0),
                });
                textY -= lineHeight * defaultRowHeightMultiplier;
            });

            page.drawLine({
                start: { x: xOffset, y },
                end: { x: xOffset, y: y - headerHeight },
                thickness: 0.5,
                color: rgb(0, 0, 0),
            });

            xOffset += columnWidths[colIndex];
        });

        page.drawLine({
            start: { x: xOffset, y },
            end: { x: xOffset, y: y - headerHeight },
            thickness: 0.5,
            color: rgb(0, 0, 0),
        });

        return y - headerHeight;
    };

    currentY = drawHeaders(currentY);

    let rowIndex = 0;
    while (rowIndex < rows.length) {
        if (currentY - rowHeights[rowIndex] < marginBottom) {
            page.drawLine({
                start: { x: tableStartX, y: currentY },
                end: { x: tableStartX + tableWidth, y: currentY },
                thickness: 0.5,
                color: rgb(0, 0, 0),
            });

            addNewPage();
            currentY = drawHeaders(yPosition);
        }

        page.drawLine({
            start: { x: tableStartX, y: currentY },
            end: { x: tableStartX + tableWidth, y: currentY },
            thickness: 0.5,
            color: rgb(0, 0, 0),
        });

        let xOffset = tableStartX;
        rows[rowIndex].forEach((cell, colIndex) => {
            const wrappedLines = wrapText(
                cell?.toString() || '',
                columnWidths[colIndex] - 10,
                colIndex === 1 ? boldFont : regularFont,
                14
            );
            let textY = currentY - 15;

            wrappedLines.forEach((line) => {
                page.drawText(line, {
                    x: xOffset + 5,
                    y: textY,
                    size: 14,
                    font: colIndex === 1 ? boldFont : regularFont,
                    color: rgb(0, 0, 0),
                });
                textY -= lineHeight * (cell[1] === 'NAME OF THE CHEMIST:' ? nameRowHeightMultiplier : defaultRowHeightMultiplier);
            });

            page.drawLine({
                start: { x: xOffset, y: currentY },
                end: { x: xOffset, y: currentY - rowHeights[rowIndex] },
                thickness: 0.5,
                color: rgb(0, 0, 0),
            });

            xOffset += columnWidths[colIndex];
        });

        page.drawLine({
            start: { x: xOffset, y: currentY },
            end: { x: xOffset, y: currentY - rowHeights[rowIndex] },
            thickness: 0.5,
            color: rgb(0, 0, 0),
        });

        currentY -= rowHeights[rowIndex];
        rowIndex++;
    }

    page.drawLine({
        start: { x: tableStartX, y: currentY },
        end: { x: tableStartX + tableWidth, y: currentY },
        thickness: 0.5,
        color: rgb(0, 0, 0),
    });

    yPosition = currentY - 20;
};

  const strings = [
    'NAME OF THE CHEMIST:',
    'FATHER NAME:',
    'AGE:',
    'QUALIFICATION:',
    'DESIGNATION:',
    'PERMANENT ADDRESS:',
    'PRESENT ADDRESS:',
    'MOBILE NUMEBR:',
    'Mail ID:'
  ]
  let tableData

  if (data) {
    const details = [
      data.detailsOfChemist.name,
      data.detailsOfChemist.fatherName,
      data.detailsOfChemist.age,
      data.detailsOfChemist.qualification,
      data.detailsOfChemist.designation,
      formatAddress(data.permanentChemistAddress),
      formatAddress(data.presentChemistAddress),
      data.detailsOfChemist.mobileNumber,
      data.detailsOfChemist.email
    ]
    tableData = [
      ['S.No', 'Description', 'Details'],
      ...strings.map((string, index) => [
        (index + 1).toString(),
        string,
        details[index] ? details[index] : 'N/A']),
    ]
  }

  drawImage();

  const heading = "CHEMIST DETAILS AS PER THE FCO 1985";
  const headingFontSize = 16;
  const headingWidth = boldFont.widthOfTextAtSize(heading, headingFontSize);
  drawText(
    heading,
    (width - headingWidth) / 2,
    headingFontSize,
    boldFont
  );
  yPosition -= 20;

  // Compose the declaration with dynamic values in bold
  const declarationDaytodayAtivities = [
    "Certified that we have nominated Sri ",
    { text: data.detailsOfChemist.name ?? '', bold: true },
    "  S/o / D/o  ",
    { text: data.detailsOfChemist.fatherName ?? '', bold: true },
    " as Chemist for the compliance of the fertilizer Control Order, as required under sub clause 1 Of  clause 14 Of the FCO, 1985."
  ];

  // Helper to draw mixed-style text (bold for dynamic values) with justified alignment
const drawMixedJustifiedText = (
    parts: (string | { text: string; bold?: boolean })[],
    x: number,
    maxWidth: number,
    size = 14,
    font = regularFont
) => {
    // Flatten parts into a single string for wrapping and keep mapping of char indices to part
    let plainText = '';
    let charMap: { start: number; end: number; part: string | { text: string; bold?: boolean } }[] = [];
    let idx = 0;
    for (const part of parts) {
        const text = typeof part === 'string' ? part : part.text;
        charMap.push({ start: idx, end: idx + text.length, part });
        plainText += text;
        idx += text.length;
    }
    const lines = wrapText(plainText, maxWidth, font, size);

    let charIndex = 0;
    lines.forEach((line, lineIdx) => {
        if (yPosition <= marginBottom + size * 1.2) addNewPage();
        let drawX = x;

      // For justification: calculate extra space between words (except last line)
        let words = line.trim().split(' ');
        let isLastLine = lineIdx === lines.length - 1;
        let spaceCount = words.length - 1;
      // Calculate lineWidth using the correct font for each word
        let lineWidth = 0;
        let localCharIdx = 0;
        for (let w = 0; w < words.length; w++) {
            let word = words[w];
            let absCharIdx = charIndex + localCharIdx;
            let partFont = font;
            for (const map of charMap) {
                if (absCharIdx >= map.start && absCharIdx < map.end) {
            partFont = typeof map.part === "string" ? font : (map.part.bold ? boldFont : font);
                    break;
                }
            }
            lineWidth += partFont.widthOfTextAtSize(word, size);
            if (w < words.length - 1) {
          lineWidth += partFont.widthOfTextAtSize(' ', size);
            }
            localCharIdx += word.length + 1;
        }
        let extraSpace = !isLastLine && spaceCount > 0 ? (maxWidth - lineWidth) / spaceCount : 0;

        localCharIdx = 0;
        for (let w = 0; w < words.length; w++) {
            let word = words[w];
            let absCharIdx = charIndex + localCharIdx;
            let partFont = font;
            for (const map of charMap) {
                if (absCharIdx >= map.start && absCharIdx < map.end) {
            partFont = typeof map.part === "string" ? font : (map.part.bold ? boldFont : font);
                    break;
                }
            }
            page.drawText(word, {
                x: drawX,
                y: yPosition,
                size,
                font: partFont,
                color: rgb(0, 0, 0),
            });
            let wordWidth = partFont.widthOfTextAtSize(word, size);
            drawX += wordWidth;
            if (w < words.length - 1) {
                let spaceWidth = partFont.widthOfTextAtSize(' ', size) + extraSpace; // Ensure space is preserved
                drawX += spaceWidth;
            }
            localCharIdx += word.length + 1;
        }
        yPosition -= Math.round(size * 1.2);
        charIndex += line.length;
    });
};

  drawMixedJustifiedText(declarationDaytodayAtivities, 40, width - 100, 12, regularFont);
  yPosition -= 20;

  // drawJustifiedText(declarationDaytodayAtivities, 40, width - 100, 14, regularFont);
  // yPosition -= 20;

  drawJustifiedText(`DETAILS OF CHEMIST ARE AS FOLLOWS:`, 90, width - 100, 12, boldFont);
  if (tableData) {
    drawTable(yPosition, tableData, regularFont, boldFont, [40, 180, 200])
    yPosition -= 20
  }
  drawJustifiedText(
    `I HEREBY ACCEPT THE ABOVE NOMINATION AS REQUIRED UNDER FCO 1985`,
    40,
    width - 100,
    12,
    boldFont
  );
  yPosition -= 20;
  drawJustifiedText(`Signature of the Chemist:`, 40, width - 100, 12, boldFont);
  yPosition -= 60;
  drawJustifiedText(`Signature of the Authorized Signatory along with Address:`, 40, width - 100, 12, boldFont);

  const pdfBytes = await pdfDoc.save();
  return pdfBytes;
};
