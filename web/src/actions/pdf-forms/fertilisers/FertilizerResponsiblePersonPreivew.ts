"use server"
import { PDFDocument, rgb, StandardFonts } from "pdf-lib"
import fs from "fs/promises"
import type { Address } from "@/sharedinterfaces/address/address.interface"
import type { PersonResponsibleDetails } from "@/sharedinterfaces/fertilizers/manufacturing/fertilizerManufacturingFLicenseFormData"
import { getVillageName, getMandalName, getDistrictName } from "@/components/utils/helpers"

export const generateFertilizerResponsiblePersonPreview = async (data: PersonResponsibleDetails) => {
  const pdfDoc = await PDFDocument.create()
  let page = pdfDoc.addPage([595, 842])
  let { width, height } = page.getSize()

  const regularFont = await pdfDoc.embedFont(StandardFonts.TimesRoman)
  const boldFont = await pdfDoc.embedFont(StandardFonts.TimesRomanBold)
  const imageBytes = await fs.readFile("./public/assets/ap-logo-new.png")
  const image = await pdfDoc.embedPng(imageBytes)

  let yPosition = height - 50
  const lineHeight = 16
  const marginBottom = 50
  const startX = 50
  const addNewPage = () => {
    page = pdfDoc.addPage([595, 842])
      ; ({ width, height } = page.getSize())
    yPosition = height - 50
  }

  const drawText = (text: string, x: number, size = 12, font = regularFont, maxWidth?: number, indent = 0) => {
    text = text.replace(/\t/g, " ").trim()
    if (yPosition <= marginBottom) addNewPage()

    if (maxWidth) {
      const words = text.split(" ")
      let line = ""
      let isFirstLine = true

      for (const word of words) {
        const testLine = line + word + " "
        const currentX = isFirstLine ? x + indent : x
        const currentMaxWidth = isFirstLine ? maxWidth - indent : maxWidth

        const testWidth = font.widthOfTextAtSize(testLine, size)
        if (testWidth > currentMaxWidth) {
          page.drawText(line, { x: currentX, y: yPosition, size, font })
          yPosition -= lineHeight
          line = word + " "
          isFirstLine = false
        } else {
          line = testLine
        }
      }
      if (line.trim().length > 0) {
        const currentX = isFirstLine ? x + indent : x
        page.drawText(line, { x: currentX, y: yPosition, size, font })
        yPosition -= lineHeight
      }
    } else {
      page.drawText(text, { x: x + indent, y: yPosition, size, font })
      yPosition -= lineHeight
    }
  }

  const formatAddress = (input: Address | Address[]): string | string[] => {
    if (!input) return ""

    const format = (address: Address): string => {
      return [
        address.doorNo,
        address.location,
        address.isOutsideAp ? address.vtc : address.vtc && address.district && address.mmc ? getVillageName(address.district, address.mmc, address.vtc) : "",
        address.isOutsideAp ? address.mmc : address.mmc && address.district ? getMandalName(address.district, address.mmc) : "",
        address.isOutsideAp ? address.district : address.district ? getDistrictName(address.district) : "",
        address.state ? address.state : "Andhra Pradesh",
        `Pin Code: ${address.pinCode}`,
      ]
        .filter(Boolean)
        .join(", ")
    }

    if (Array.isArray(input)) {
      return input.map((addr) => format(addr))
    } else {
      return format(input)
    }
  }

  const drawJustifiedText = (text: string, x: number, maxWidth: number, size = 12, font = regularFont) => {
    const words = text.split(" ")
    let line = ""
    const lines: string[] = []
    for (const word of words) {
      const testLine = line ? `${line} ${word}` : word
      const testWidth = font.widthOfTextAtSize(testLine, size)
      if (testWidth > maxWidth && line) {
        lines.push(line)
        line = word
      } else {
        line = testLine
      }
    }
    if (line) lines.push(line)

    const localLineHeight = Math.round(size * 1.2)

    lines.forEach((lineText, idx) => {
      if (yPosition <= marginBottom + localLineHeight) addNewPage()
      const drawX = x
      if (idx < lines.length - 1 && lineText.trim().includes(" ")) {
        const wordsInLine = lineText.trim().split(" ")
        const lineWidth = font.widthOfTextAtSize(lineText, size)
        const spaceCount = wordsInLine.length - 1
        const extraSpace = (maxWidth - lineWidth) / spaceCount
        let currentX = x
        wordsInLine.forEach((word, i) => {
          page.drawText(word, {
            x: currentX,
            y: yPosition,
            size,
            font,
            color: rgb(0, 0, 0),
          })
          if (i < spaceCount) {
            currentX += font.widthOfTextAtSize(word + " ", size) + extraSpace
          }
        })
      } else {
        page.drawText(lineText, {
          x: drawX,
          y: yPosition,
          size,
          font,
          color: rgb(0, 0, 0),
        })
      }
      yPosition -= localLineHeight
    })
  }

  const wrapText = (text: string, maxWidth: number, font: any, fontSize: number): string[] => {
    const cleanedText = text.replace(/\n/g, " ").replace(/\r/g, "")
    const words = cleanedText.split(" ")
    const lines: string[] = []
    let currentLine = ""

    words?.forEach((word) => {
      const testLine = currentLine ? `${currentLine} ${word}` : word
      const textWidth = font.widthOfTextAtSize(testLine, fontSize)

      if (textWidth < maxWidth) {
        currentLine = testLine
      } else {
        lines.push(currentLine)
        currentLine = word
      }
    })

    if (currentLine) lines.push(currentLine)
    return lines
  }

const drawTable = (startY: number, tableData: any[][], regularFont: any, boldFont: any, columnWidths: number[]) => {
    let currentY = startY;

    const [headers, ...rows] = tableData;
    const rowHeightMultiplier = 1.5;
    const calculateRowHeight = (row: any[]) =>
      Math.max(
        ...row.map((cell, colIndex) => wrapText(cell?.toString(), columnWidths[colIndex] - 10, regularFont, 14).length),
      ) * lineHeight * rowHeightMultiplier;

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
        const wrappedLines = wrapText(header?.toString(), columnWidths[colIndex] - 10, boldFont, 14);
        let textY = y - 15;

        wrappedLines.forEach((line) => {
          page.drawText(line, {
            x: xOffset + 5,
            y: textY,
            size: 14,
            font: boldFont,
            color: rgb(0, 0, 0),
          });
          textY -= lineHeight * rowHeightMultiplier;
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
          cell?.toString(),
          columnWidths[colIndex] - 10,
          colIndex === 1 ? boldFont : regularFont,
          14,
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
          textY -= lineHeight * rowHeightMultiplier;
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
    "NAME OF THE PERSON:",
    "FATHER’S NAME:",
    "AGE:",
    "QUALIFICATION:",
    "DESIGNATION:",
    "PERMANENT ADDRESS:",
    "PRESENT ADDRESS:",
    "MOBILE NUMEBR:",
    "Mail ID:",
  ]
  let tableData

  if (data) {
    const details = [
      data.personResponsibleDetails.name,
      data.personResponsibleDetails.fatherName,
      data.personResponsibleDetails.age,
      data.personResponsibleDetails.qualification,
      data.personResponsibleDetails.designation,
      formatAddress(data.permanentAddressOfresponsiblePersons),
      formatAddress(data.presentAddressOfResponsiblePerson),
      data.personResponsibleDetails.mobileNumber,
      data.personResponsibleDetails.email,
    ]
    tableData = [
      ["S.No", "Description", "Details"],
      ...strings.map((string, index) => [(index + 1).toString(), string, details[index] ? details[index] : "N/A"]),
    ]
  }
  const drawImage = () => {
    if (yPosition <= marginBottom + 50) addNewPage()
    page.drawImage(image, {
      x: (width - 50) / 2,
      y: height - 60,
      width: 50,
      height: 50,
    })
    yPosition -= 30
  }

  drawImage()
  drawText(
    "PERSON RESPONSIBLE AS PER THE FCO 1985",
    width / 2 - boldFont.widthOfTextAtSize("PERSON RESPONSIBLE AS PER THE FCO 1985", 16) / 2,
    16,
    boldFont,
  )
  yPosition -= 20

  // Helper to draw mixed bold/regular text with justification
  const drawJustifiedMixedText = (
    content: (string | { text: string; bold?: boolean })[],
    x: number,
    maxWidth: number,
    size = 14,
    regularFont: any,
    boldFont: any,
  ) => {
    // Flatten content into array of { text, bold }
    const parts: { text: string; bold: boolean }[] = []
    content.forEach((part) => {
      if (typeof part === "string") {
        parts.push({ text: part, bold: false })
      } else {
        parts.push({ text: part.text, bold: !!part.bold })
      }
    })

    // Split into words, keeping bold info
    const words: { text: string; bold: boolean }[] = []
    parts.forEach((part) => {
      part.text.split(/(\s+)/).forEach((w) => {
        if (w) words.push({ text: w, bold: part.bold })
      })
    })

    // Build lines with wrapping
    const lines: { words: { text: string; bold: boolean }[] }[] = []
    let currentLine: { text: string; bold: boolean }[] = []
    let currentWidth = 0

    for (let i = 0; i < words.length; i++) {
      const word = words[i]
      const font = word.bold ? boldFont : regularFont
      const wordWidth = font.widthOfTextAtSize(word.text, size)

      if (currentLine.length > 0 && currentWidth + wordWidth > maxWidth && word.text.trim() !== "") {
        lines.push({ words: currentLine })
        currentLine = []
        currentWidth = 0
      }
      currentLine.push(word)
      currentWidth += wordWidth
    }
    if (currentLine.length > 0) lines.push({ words: currentLine })

    const localLineHeight = Math.round(size * 1.2)

    lines.forEach((line, idx) => {
      if (yPosition <= marginBottom + localLineHeight) addNewPage()

      // Calculate total width of words (excluding spaces)
      let totalWordsWidth = 0
      let spaceCount = 0
      line.words.forEach((w, i) => {
        const font = w.bold ? boldFont : regularFont
        totalWordsWidth += font.widthOfTextAtSize(w.text, size)
        if (w.text.trim() === "") spaceCount++
      })

      // Calculate extra space for justification
      let extraSpace = 0
      if (idx < lines.length - 1 && spaceCount > 0) {
        extraSpace = (maxWidth - totalWordsWidth) / spaceCount
      }

      let cursorX = x
      line.words.forEach((w, i) => {
        const font = w.bold ? boldFont : regularFont
        page.drawText(w.text, {
          x: cursorX,
          y: yPosition,
          size,
          font,
          color: rgb(0, 0, 0),
        })
        const wordWidth = font.widthOfTextAtSize(w.text, size)
        if (w.text.trim() === "" && idx < lines.length - 1) {
          cursorX += wordWidth + extraSpace
        } else {
          cursorX += wordWidth
        }
      })

      yPosition -= localLineHeight
    })
  }

  const declarationDaytodayAtivities = [
    `Certified that we have nominated Sri `,
    { text: data.personResponsibleDetails.name ?? "", bold: true },
    `  S/o / D/o `,
    { text: data.personResponsibleDetails.fatherName ?? "", bold: true },
    ` as an Officer Responsible for the compliance of the fertilizer Control Order as required under clause 24 Of the FCO,1985 and that he will represent our organization in the event of any legal Affair against our organization. In case the designated Responsible Person resigned or left the organization, I hereby admit that I will be responsible for any contravention of FCO 1985.`,
  ]

  drawJustifiedMixedText(declarationDaytodayAtivities, 50, width - 100, 12, regularFont, boldFont)
  yPosition -= 20

  // drawJustifiedText(declarationDaytodayAtivities, 40, width - 100, 14, regularFont);
  // yPosition -= 20;

  drawJustifiedText(`DETAILS OF PERSON RESPONSIBLE ARE AS FOLLOWS:`, 95, width - 104, 12, boldFont)
  if (tableData) {
    drawTable(yPosition, tableData, regularFont, boldFont, [50, 150, 200])
    yPosition -= 20
  }
  drawJustifiedText(`I HEREBY ACCEPT THE ABOVE NOMINATION AS REQUIRED UNDER FCO 1985`, 50, width - 104, 12, boldFont)
  yPosition -= 20
  drawJustifiedText(`Signature of the Person Responsible:`, 50, width - 104, 12, boldFont)
  yPosition -= 60
  drawJustifiedText(`Signature of the Authorized Signatory along with Address:`, 50, width - 104, 12, boldFont)

  const pdfBytes = await pdfDoc.save()
  return pdfBytes
}
