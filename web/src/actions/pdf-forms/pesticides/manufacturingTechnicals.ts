"use server";
import { PDFDocument, rgb, StandardFonts } from "pdf-lib";
import fs from "fs/promises";
import { PesticidesTechnicalFormData } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesTechnicalFormData.interface";
import {
  machineryAndEquipmentFields,
  packingPlantEquipmentFields,
  QALabsEquipmentFields,
} from "@/app/(client)/applicant/pesticides/fieldNames";

export const generatePesticidesManufacturingTechnicalsPreview = async (
  formData: PesticidesTechnicalFormData
) => {
  const technicalManInfra = formData.pesticidesTechnical.manPowerInfra;
  const technicalMchineryEquipTech =
    formData.pesticidesTechnical.machineryEquipTech;
  const technicalqcLabEquipment = formData.pesticidesTechnical.qcLabEquipment;
  const technicalPacking = formData.pesticidesTechnical.packing;
  const AppcbConsentCapacity = formData.pesticidesTechnical.appcbEstablishment;

  console.log("formdata from api", JSON.stringify(technicalManInfra));

  console.log("cibrc details:&&&", JSON.stringify(formData.cibrcDetails));
  if (!Array.isArray(formData.cibrcDetails)) {
    console.error("cibrcDetails is not an array:", formData.cibrcDetails);
  } else if (formData.cibrcDetails.length === 0) {
    console.warn("cibrcDetails is an empty array");
  } else {
    console.log(
      "cibrcDetails data:",
      JSON.stringify(formData, null, 2)
    );
  }

  // const appcbEstablishmentsTableData = [
  //     [
  //         "S.No",
  //         "Pesticide Name",
  //         "Formulation Type",
  //         "Installed Capacity (KL/MTs)",
  //         "Consent Capacity (KL/MTs)",
  //         "Validity",
  //     ],
  //     ...(Array.isArray(formData.cibrcDetails)
  //         ? formData.cibrcDetails.map((cibrcDetail, index) => [
  //             (index + 1).toString(),
  //             cibrcDetail?.name || "N/A",
  //             cibrcDetail?.consentCapacity?.establishment?.formulationType || "N/A",
  //             cibrcDetail?.consentCapacity?.establishment?.capacity || "N/A",
  //             cibrcDetail?.consentCapacity?.establishment?.appcbCapacity || "N/A",
  //             cibrcDetail?.consentCapacity?.establishment?.validity
  //                 ? new Date(
  //                     cibrcDetail.consentCapacity.establishment.validity
  //                 ).toLocaleDateString()
  //                 : "N/A",
  //         ])
  //         : []),
  // ];

  // const appcbOperationsTableData = [
  //     [
  //         "S.No",
  //         "Pesticide Name",
  //         "Formulation Type",
  //         "Installed Capacity (KL/MTs)",
  //         "Consent Capacity (KL/MTs)",
  //         "Validity",
  //     ],
  //     ...(Array.isArray(formData.cibrcDetails)
  //         ? formData.cibrcDetails.map((cibrcDetail, index) => [
  //             (index + 1).toString(),
  //             cibrcDetail?.name || "N/A",
  //             cibrcDetail?.formulationType || "N/A",
  //             cibrcDetail?.consentCapacity?.operations?.capacity || "N/A",
  //             cibrcDetail?.consentCapacity?.operations?.appcbCapacity || "N/A",
  //             cibrcDetail?.consentCapacity?.operations?.validity
  //                 ? new Date(
  //                     cibrcDetail.consentCapacity.operations.validity
  //                 ).toLocaleDateString()
  //                 : "N/A",
  //         ])
  //         : []),
  // ];

  const technicalPackingTableData = [
    ["S.No", "Equipment", "Availability", "Number"],
    ...packingPlantEquipmentFields.map((item, index) => {
      const value = (technicalPacking as any)[item.key] || {};
      return [
        (index + 1).toString(),
        item.title,
        value.isAvailable ? "Yes" : "No",
        value.count ?? "",
      ];
    }),
  ];

  const technicalQcLabEquipmentTableData = [
    ["S.No", "Equipment", "Availability", "Number"],
    ...QALabsEquipmentFields.map((item, index) => {
      const value = (technicalqcLabEquipment as any)[item.key] || {};
      return [
        (index + 1).toString(),
        item.title,
        value.isAvailable ? "Yes" : "No",
        value.count ?? "",
      ];
    }),
  ];

  const technicalMchineryEquipTechTabledata = [
    ["S.No", "Equipment", "Availability", "Number"],
    ...machineryAndEquipmentFields.map((item, index) => {
      const value = (technicalMchineryEquipTech as any)[item.key] || {}; // <- bypass type checking
      return [
        (index + 1).toString(),
        item.label,
        value.isAvailable ? "Yes" : "No",
        value.count ?? "",
      ];
    }),
  ];

  const technicalManInfraTableData = [
    ["S.No", "Manpower", "Requirement", "Availability", "Number"],
    ...Object.entries(technicalManInfra).map(([key, value], index) => [
      (index + 1).toString(),
      value.title,
      value.isRequired ? "Yes" : "No",
      value.isAvailable ? "Yes" : "No",
      value.count,
    ]),
  ];
  const pdfDoc = await PDFDocument.create();
  let page = pdfDoc.addPage([595, 842]); // A4 size
  let { width, height } = page.getSize();

  // Embed fonts
  const regularFont = await pdfDoc.embedFont(StandardFonts.TimesRoman);
  const boldFont = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);

  // Load and embed the image
  const imageBytes = await fs.readFile("./public/assets/ap-logo-new.png");
  const image = await pdfDoc.embedPng(imageBytes);

  let yPosition = height - 50;
  const lineHeight = 25;
  const marginBottom = 50;

  // Function to add a new page if needed
  const addNewPage = () => {
    page = pdfDoc.addPage([595, 842]);
    ({ width, height } = page.getSize());
    yPosition = height - 50;
  };

  // Function to draw text and check for page overflow
  const drawText = (
    text: string,
    x: number,
    size = 12,
    font = regularFont,
    maxWidth?: number
  ) => {
    if (yPosition <= marginBottom) addNewPage();

    if (maxWidth) {
      const words = text.split(" ");
      let line = "";
      for (const word of words) {
        const testLine = line + word + " ";
        const testWidth = font.widthOfTextAtSize(testLine, size);
        if (testWidth > maxWidth) {
          page.drawText(line, { x, y: yPosition, size, font });
          yPosition -= lineHeight;
          line = word + " ";
        } else {
          line = testLine;
        }
      }
      if (line.trim().length > 0) {
        page.drawText(line, { x, y: yPosition, size, font });
        yPosition -= lineHeight;
      }
    } else {
      page.drawText(text, { x, y: yPosition, size, font });
      yPosition -= lineHeight;
    }
  };

  // Function to draw an image at the top
  const drawImage = () => {
    if (yPosition <= marginBottom + 50) addNewPage();
    page.drawImage(image, {
      x: (width - 50) / 2,
      y: height - 50,
      width: 50,
      height: 50,
    });
    yPosition -= 20; // Increased space after image
  };

  const startX = 50;
  const defaultColumnWidths = [50, 250, 80, 70, 70];
  const secondTableCoulmnWidths = [50, 250, 75, 70];
  const thirdTableCoulmnWidths = [50, 150, 75, 75, 75, 75];
  const wrapText = (
    text: string,
    maxWidth: number,
    font: any,
    fontSize: number
  ): string[] => {
    if (!text) return [];
    const cleanedText = text?.replace(/\n/g, ' ').replace(/\r/g, '');
    const words = cleanedText?.split(" ");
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
    columnWidths: number[] = defaultColumnWidths
  ) => {
    let currentY = startY;

    // Separate headers and rows
    const [headers, ...rows] = tableData;

    // Calculate row heights dynamically based on wrapped text
    const calculateRowHeight = (row: any[]) =>
      Math.max(
        ...row.map(
          (cell, colIndex) =>
            wrapText(
              cell?.toString(),
              columnWidths[colIndex] - 10,
              regularFont,
              12
            ).length
        )
      ) * lineHeight;

    const headerHeight = calculateRowHeight(headers);
    const rowHeights = rows.map((row) => calculateRowHeight(row));

    const tableWidth = columnWidths.reduce((sum, w) => sum + w, 0);

    // Helper function to draw headers
    const drawHeaders = (y: number) => {
      const availableSpace = y - marginBottom;
      if (headerHeight + 25 > availableSpace) {
        addNewPage();
        y = yPosition;
      }
      // Draw horizontal line at the top of the header row
      page.drawLine({
        start: { x: startX, y },
        end: { x: startX + tableWidth, y },
        thickness: 0.5,
        color: rgb(0, 0, 0),
      });
      let xOffset = startX;
      headers.forEach((header, colIndex) => {
        const wrappedLines = wrapText(
          header?.toString(),
          columnWidths[colIndex] - 10,
          boldFont,
          12
        );
        let textY = y - 15;

        wrappedLines.forEach((line) => {
          page.drawText(line, {
            x: xOffset + 5,
            y: textY,
            size: 12,
            font: boldFont,
            color: rgb(0, 0, 0),
          });
          textY -= lineHeight; // Move text position for next line
        });

        // Draw vertical line (column separator)
        page.drawLine({
          start: { x: xOffset, y },
          end: { x: xOffset, y: y - headerHeight },
          thickness: 0.5,
          color: rgb(0, 0, 0),
        });

        xOffset += columnWidths[colIndex];
      });

      // Draw the final vertical line for the last column
      page.drawLine({
        start: { x: xOffset, y },
        end: { x: xOffset, y: y - headerHeight },
        thickness: 0.5,
        color: rgb(0, 0, 0),
      });

      return y - headerHeight; // Return updated Y position
    };
    // Draw headers for the initial table
    currentY = drawHeaders(currentY);

    // Draw table row by row, ensuring proper pagination
    let rowIndex = 0;
    while (rowIndex < rows.length) {
      // If current row does not fit on the current page, add a new page and draw headers
      if (currentY - rowHeights[rowIndex] < marginBottom) {
        // Draw bottom horizontal line
        page.drawLine({
          start: { x: startX, y: currentY },
          end: { x: startX + tableWidth, y: currentY },
          thickness: 0.5,
          color: rgb(0, 0, 0),
        });

        addNewPage();
        currentY = drawHeaders(yPosition); // Draw headers on the new page
      }

      // Draw horizontal line (row separator)
      page.drawLine({
        start: { x: startX, y: currentY },
        end: { x: startX + tableWidth, y: currentY },
        thickness: 0.5,
        color: rgb(0, 0, 0),
      });

      // Draw row content
      let xOffset = startX;
      rows[rowIndex].forEach((cell, colIndex) => {
        const wrappedLines = wrapText(
          cell?.toString(),
          columnWidths[colIndex] - 10,
          regularFont,
          12
        );
        let textY = currentY - 15;

        wrappedLines.forEach((line) => {
          page.drawText(line, {
            x: xOffset + 5,
            y: textY,
            size: 12,
            font: regularFont,
            color: rgb(0, 0, 0),
          });
          textY -= lineHeight; // Move text position for next line
        });

        // Draw vertical line (column separator)
        page.drawLine({
          start: { x: xOffset, y: currentY },
          end: { x: xOffset, y: currentY - rowHeights[rowIndex] },
          thickness: 0.5,
          color: rgb(0, 0, 0),
        });

        xOffset += columnWidths[colIndex];
      });

      // Draw the final vertical line for the last column
      page.drawLine({
        start: { x: xOffset, y: currentY },
        end: { x: xOffset, y: currentY - rowHeights[rowIndex] },
        thickness: 0.5,
        color: rgb(0, 0, 0),
      });

      // Move Y position for the next row
      currentY -= rowHeights[rowIndex];
      rowIndex++;
    }

    // Draw bottom horizontal line
    page.drawLine({
      start: { x: startX, y: currentY },
      end: { x: startX + tableWidth, y: currentY },
      thickness: 0.5,
      color: rgb(0, 0, 0),
    });

    yPosition = currentY - 20;
  };

  drawImage();

  drawText(
    "Manufacturing Pesticide Technicals",
    width / 2 -
    boldFont.widthOfTextAtSize("Manufacturing Pesticide Technicals", 14) / 2,
    15,
    boldFont,
    width - 144
  );

  drawText(
    `1. The minimum infrastructure with respect to manpower`,
    72,
    15,
    boldFont,
    width - 144
  );
  yPosition += 10;
  drawTable(yPosition, technicalManInfraTableData, regularFont, boldFont);
  yPosition -= 10;

  drawText(
    `2. Minimum infrastructure with respect to machinery & equipment:`,
    72,
    15,
    boldFont,
    width - 144
  );
  yPosition += 10;
  drawTable(
    yPosition,
    technicalMchineryEquipTechTabledata,
    regularFont,
    boldFont,
    secondTableCoulmnWidths
  );
  yPosition -= 16;

  drawText(
    `3. Equipment for quality control laboratory:`,
    72,
    15,
    boldFont,
    width - 144
  );
  yPosition += 10;
  drawTable(
    yPosition,
    technicalQcLabEquipmentTableData,
    regularFont,
    boldFont,
    secondTableCoulmnWidths
  );
  yPosition -= 16;

  drawText(`4. Packaging plant and equipment:`, 72, 15, boldFont, width - 144);
  yPosition += 10;
  drawTable(
    yPosition,
    technicalPackingTableData,
    regularFont,
    boldFont,
    secondTableCoulmnWidths
  );
  yPosition -= 90;
  //   drawText(
  //     "5. Details of the Installed Capacity and APPCB Consent Capacity (KL/MTs) in the Manufacturing Unit",
  //     72,
  //     15,
  //     boldFont,
  //     width - 144
  //   );
  //   yPosition -= 20;
  //   drawText("APPCB Establishment:", 72, 15, boldFont, width - 144);
  // drawTable(yPosition, appcbEstablishmentsTableData, regularFont, boldFont, thirdTableCoulmnWidths)
  // yPosition -= 20
  // drawText('APPCB Operations:', 72, 15, boldFont, width - 144)
  // drawTable(yPosition, appcbOperationsTableData, regularFont, boldFont, thirdTableCoulmnWidths)
  // Save PDF
  const pdfBytes = await pdfDoc.save();
  return pdfBytes;
};
