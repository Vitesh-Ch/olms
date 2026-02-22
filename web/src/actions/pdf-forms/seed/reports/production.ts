'use server'
import { savePdf } from "@/components/utils/getPdf"
import { getMandalName, getVillageName, getDistrictName } from "@/components/utils/helpers"
import { Production, SeedsReportsData } from "@/sharedinterfaces/seeds/reports/SeedsReportsData"
import { promises } from "dns"
import { PDFDocument, rgb, StandardFonts } from "pdf-lib"

export const productionDoc = async (data: SeedsReportsData) => {
  const pdfDoc = await PDFDocument.create()
  let page = pdfDoc.addPage([1191, 842])
  let { width, height } = page.getSize()

  const regularFont = await pdfDoc.embedFont(StandardFonts.TimesRoman)
  const boldFont = await pdfDoc.embedFont(StandardFonts.TimesRomanBold)
  let yPosition = height - 50
  const lineHeight = 25
  const marginBottom = 50
  const startX = 15

  const addNewPage = () => {
    page = pdfDoc.addPage([1191, 842])
    ; ({ width, height } = page.getSize())
    yPosition = height - 50
  }

  const wrapText = (text: string, maxWidth: number, font: any, fontSize: number): string[] => {
    const cleanedText = text.replace(/\n/g, ' ').replace(/\r/g, '');
    const words = cleanedText.split(" ");
    let lines: string[] = []
    let currentLine = ""

    words.forEach(word => {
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

  const drawText = (text: string, x: number, size = 12, font = regularFont, maxWidth: number = width - 144) => {
    if (yPosition <= marginBottom) addNewPage()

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
  }
  const drawTable = (
    startY: number,
    tableData: any[][],
    regularFont: any,
    boldFont: any,
    columnWidths: number[]
  ) => {
    let currentY = startY;

    const [headers, ...rows] = tableData;

    const calculateRowHeight = (row: any[]) =>
      Math.max(
        ...row.map((cell, colIndex) =>
          wrapText(cell?.toString(), columnWidths[colIndex] - 10, regularFont, 10).length
        )
      ) * lineHeight;

    const headerHeight = calculateRowHeight(headers);
    const rowHeights = rows.map((row) => calculateRowHeight(row));
    const tableWidth = columnWidths.reduce((sum, w) => sum + w, 0);

    const drawHeaders = (y: number) => {
      const scalingFactor = 1.5;
      const adjustedHeaderHeight = headerHeight * scalingFactor;

      page.drawLine({
        start: { x: startX, y },
        end: { x: startX + tableWidth, y },
        thickness: 0.5,
        color: rgb(0, 0, 0),
      });

      let xOffset = startX;
      headers.forEach((header, colIndex) => {
        const wrappedLines = wrapText(header?.toString(), columnWidths[colIndex] - 10, boldFont, 10);
        let textY = y - 15;

        wrappedLines.forEach((line) => {
          const textWidth = boldFont.widthOfTextAtSize(line, 10);
          const cellWidth = columnWidths[colIndex] - 10;
          const textX = xOffset + 5 + (cellWidth - textWidth) / 2;
          page.drawText(line, {
            x: textX,
            y: textY,
            size: 10,
            font: boldFont,
            color: rgb(0, 0, 0),
          });
          textY -= lineHeight;
        });

        page.drawLine({
          start: { x: xOffset, y },
          end: { x: xOffset, y: y - adjustedHeaderHeight },
          thickness: 0.5,
          color: rgb(0, 0, 0),
        });

        xOffset += columnWidths[colIndex];
      });

      page.drawLine({
        start: { x: xOffset, y },
        end: { x: xOffset, y: y - adjustedHeaderHeight },
        thickness: 0.5,
        color: rgb(0, 0, 0),
      });

      return y - adjustedHeaderHeight;
    };

    currentY = drawHeaders(currentY);

    let rowIndex = 0;
    while (rowIndex < rows.length) {
      if (currentY - rowHeights[rowIndex] < marginBottom) {
        page.drawLine({
          start: { x: startX, y: currentY },
          end: { x: startX + tableWidth, y: currentY },
          thickness: 0.5,
          color: rgb(0, 0, 0),
        });
        addNewPage();
        currentY = drawHeaders(yPosition);
      }

      page.drawLine({
        start: { x: startX, y: currentY },
        end: { x: startX + tableWidth, y: currentY },
        thickness: 0.5,
        color: rgb(0, 0, 0),
      });

      let xOffset = startX;
      rows[rowIndex].forEach((cell, colIndex) => {
        const wrappedLines = wrapText(cell?.toString(), columnWidths[colIndex] - 10, regularFont, 10);
        let textY = currentY - 15;

        wrappedLines.forEach((line) => {
          const cellWidth = columnWidths[colIndex] - 10;
          let words = line.split(' ');
          let justifiedLine = line;
          if (words.length > 1) {
            const textWidth = regularFont.widthOfTextAtSize(line, 10);
            const spaceCount = words.length - 1;
            const extraSpace = (cellWidth - textWidth) / spaceCount;
            let x = xOffset + 5;
            words.forEach((word, i) => {
              page.drawText(word, {
                x,
                y: textY,
                size: 10,
                font: regularFont,
                color: rgb(0, 0, 0),
              });
              if (i < words.length - 1) {
                x += regularFont.widthOfTextAtSize(word, 10) + extraSpace;
              }
            });
          } else {
            page.drawText(line, {
              x: xOffset + 5,
              y: textY,
              size: 10,
              font: regularFont,
              color: rgb(0, 0, 0),
            });
          }
          textY -= lineHeight;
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
      start: { x: startX, y: currentY },
      end: { x: startX + tableWidth, y: currentY },
      thickness: 0.5,
      color: rgb(0, 0, 0),
    });

    yPosition = currentY - 20;
  };

  const production: Production[] = data.production || [];

  const tableData = [
    [
      "Sl.No",
      "Name of District",
      "Name of Farmer",
      "Father Name",
      "Name of Village",
      "Name of Mandal",
      "Sy.Number",
      "Name of the Crop",
      "Name of the Variety",
      "Area of Production",
      "Class of Seed",
      "Yield in Qtls",
      "Commercial Release Particulars (In case of transgenic crops)",
      "Whether farmer registered in the RBK concern",
    ],
    ...production.map((farmer, index) => [
      (index + 1).toString(),
      farmer.address.district ? getDistrictName(farmer.address.district) : "",
      farmer.nameOfFarmer || "",
      farmer.fatherName || "",
      farmer.address.vtc ? getVillageName(farmer.address.district, farmer.address.mmc, farmer.address.vtc) : "",
      farmer.address.mmc ? getMandalName(farmer.address.district, farmer.address.mmc) : "",
      farmer.syNumber || "",
      farmer.nameOfCrop || "",
      farmer.nameOfVariety || "",
      farmer.areaOfProduction || "",
      farmer.classOfSeed || "",
      farmer.yeildInQtls || "",
      farmer.commercialRelease || "",
      farmer.whetherFarmerRegistered || "",
    ]),
  ];

  drawText(
    "Proforma for Submission of Production Programme",
    width / 2 - boldFont.widthOfTextAtSize("Proforma for Submission of Production Programme", 14) / 2,
    14,
    boldFont
  );
  yPosition -= 10;
  drawText(`SEASON AND YEAR OF PRODUCTION: ${data.season}-${data.year}`, 50, 12, boldFont);
  yPosition -= 30;

  drawTable(yPosition, tableData, regularFont, boldFont, [
    30,
    80,
    80,
    80,
    80,
    75,
    70,
    110,
    90,
    90,
    110,
    80,
    90,
    90,
  ]);
  yPosition -= 20
  drawText("Signature of Dealer", 900)
  yPosition -= 10
  drawText(`Name: ${data.nameOfDealer}`, 850)
  drawText(`Address: ${data.address}`, 850)

  const pdfBytes = await pdfDoc.save()
  return pdfBytes
}
