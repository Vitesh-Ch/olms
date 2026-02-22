'use server'
import { NextResponse } from "next/server";
import { PDFDocument, PDFFont, PDFPage, rgb, StandardFonts } from "pdf-lib";
import fs from "fs/promises";
import { getContentType, getFileByUrl } from "@/actions/documents/uploadedImage";
import { findPesticideFormulationsApplicationById } from "@/actions/pesticides/state/manufacturing/formulationsApplication";

// Mock application data
const application = {
  formData: {
    applicantDetails: {
      firstName: "rambabu",
      situatedAt: "abcsxa",
      storagePointAddress: "vijayawada",
      LicenseNumber: "123456789"
    },
      insecticideTableData: [
        {
          "sno": "1",
          "name": "Insecticide A 5%",
          "cibRcNumber": "12345",
          "dateOfIssue": "2024-01-01",
          "validity": "2026-01-01"
        },
        {
          "sno": "2",
          "name": "Insecticide B 10%",
          "cibRcNumber": "67890",
          "dateOfIssue": "2023-12-15",
          "validity": "2025-12-15"
        },
        {
          "sno": "3",
          "name": "Insecticide C 15%",
          "cibRcNumber": "54321",
          "dateOfIssue": "2024-02-10",
          "validity": "2026-02-10"
        }
      ],
        personnelTableData: [
          {
            "sno": "1",
            "name": "Rajesh Kumar",
            "designation": "Senior Agronomist",
            "qualification": "M.Sc. in Agriculture",
            "experience": "10 Years 6 Months"
          },
          {
            "sno": "2",
            "name": "Anita Sharma",
            "designation": "Entomologist",
            "qualification": "Ph.D. in Entomology",
            "experience": "8 Years 3 Months"
          },
          {
            "sno": "3",
            "name": "Vikram Patel",
            "designation": "Pesticide Analyst",
            "qualification": "B.Sc. in Chemistry",
            "experience": "5 Years 9 Months"
          },
          {
            "sno": "4",
            "name": "Sonia Mehta",
            "designation": "Quality Control Officer",
            "qualification": "M.Sc. in Biotechnology",
            "experience": "7 Years 2 Months"
          },
          {
            "sno": "5",
            "name": "Arun Verma",
            "designation": "Regulatory Affairs Manager",
            "qualification": "MBA in Agri-Business",
            "experience": "12 Years 1 Month"
          },
          {
            "sno": "6",
            "name": "Arun Verma",
            "designation": "Regulatory Affairs Manager",
            "qualification": "MBA in Agri-Business",
            "experience": "12 Years 1 Month"
          }
        ]      
  }
};

export async function getPesticidesForm3Preview() {
//   const application = await findPesticideFormulationsApplicationById(id, token);
  const pdfDoc = await PDFDocument.create();
  let page = pdfDoc.addPage([595, 842]); // A4 size
  let { width, height } = page.getSize();
  const rowHeight = 20; 
  // Embed fonts
  const regularFont = await pdfDoc.embedFont(StandardFonts.TimesRoman);
  const boldFont = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);


  // Load and embed the image
  const imageBytes = await fs.readFile("./public/aplogo.png");
  const image = await pdfDoc.embedPng(imageBytes);

  let yPosition = height - 50;
  const lineHeight = 16;
  const marginBottom = 80; // Keeps some margin at the bottom

  // Function to add a new page if needed
  const addNewPage = () => {
    page = pdfDoc.addPage([595, 842]);
    ({ width, height } = page.getSize());
    yPosition = height - 50;
  };

  // Function to draw text and check for page overflow
  const drawText = (
    text: string,
    size: number = 12,
    font: PDFFont = regularFont,
    maxWidth?: number
  ) => {
    text = text.replace(/\t/g, " ").trim();
    if (yPosition <= marginBottom) addNewPage();

    const textWidth = font.widthOfTextAtSize(text, size);
    const x = (width - textWidth) / 2; // Center align text

    if (maxWidth && textWidth > maxWidth) {
      const words = text.split(" ");
      let line = "";
      for (const word of words) {
        const testLine = line + word + " ";
        if (font.widthOfTextAtSize(testLine, size) > maxWidth) {
          page.drawText(line, {
            x: (width - font.widthOfTextAtSize(line, size)) / 2,
            y: yPosition,
            size,
            font,
          });
          yPosition -= lineHeight;
          line = word + " ";
        } else {
          line = testLine;
        }
      }
      if (line.trim().length > 0) {
        page.drawText(line, {
          x: (width - font.widthOfTextAtSize(line, size)) / 2,
          y: yPosition,
          size,
          font,
        });
        yPosition -= lineHeight;
      }
    } else {
      page.drawText(text, { x, y: yPosition, size, font });
      yPosition -= lineHeight;
    }
  };

  // Draw text first
  drawText("GOVERNMENT OF ANDHRA PRADESH");
  drawText("DEPARTMENT OF AGRICULTURE");
  drawText("O/o. JOINT DIRECTOR OF AGRICULTURE, ………………….(District)");

  // Function to draw an image just below the text
  const drawImage = () => {
    yPosition -= 50; // Minimal gap before image
    if (yPosition <= 50) addNewPage(); // Ensure space for the image

    // Right-aligned image positioning
    const imageWidth = 100;
    const xPosition = (width - imageWidth) / 2;

    page.drawImage(image, {
      x: xPosition,
      y: yPosition - 100, // Position below text
      width: imageWidth,
      height: 100,
    });

    yPosition -= 110; // Space after image
  };

  // Draw the image immediately after the text
  drawImage();
  
  // Draw the Form III text
  drawText("FORM III")
  drawText("LICENCE TO MANUFACTURE INSECTICIDES")
  drawText("(SUB RULE (3) OF RULE 9)")

  yPosition -= 30;
  // Load applicant photo
  const apImage = "pdf.jpg";
  const imageResponse = await getFileByUrl(apImage);
  if (!imageResponse) {
    return new Response("Error fetching image", { status: 500 });
  }

  let photoByte;
  try {
    photoByte = await imageResponse.arrayBuffer();
  } catch (error) {
    console.error("Error reading image response:", error);
    return new Response("Error processing image", { status: 500 });
  }
  const contentType = getContentType(apImage);
  
  // Embed the fetched image (if available)
  let fetchImage;
  if (contentType === "image/png") {
    fetchImage = await pdfDoc.embedPng(photoByte);
  } else if (contentType === "image/jpeg") {
    fetchImage = await pdfDoc.embedJpg(photoByte);
  } else {
    return new Response("Unsupported image format", { status: 400 });
  }

  const photoWidth = 120;
  const photoHeight = 120;
  
  // Position the photo on the right side of the page
  const photoX = width - photoWidth - 72; // 50 points from right edge
  const photoY = yPosition; // Use current yPosition
  
  // Draw the border for the box
  page.drawRectangle({
    x: photoX,
    y: photoY - photoHeight,
    width: photoWidth,
    height: photoHeight,
    borderColor: rgb(0, 0, 0),
    borderWidth: 1,
  });

  // Draw the image inside the box (if available)
  if (fetchImage) {
    page.drawImage(fetchImage, {
      x: photoX + 2,
      y: photoY - photoHeight + 2,
      width: photoWidth - 4,
      height: photoHeight - 4,
    });
  }
  
  // INCREASED SPACE: Add more space after the photo (increased from 20 to 50 points)
  const additionalSpace = 50;
  yPosition = photoY - photoHeight - additionalSpace;

  
// Filling in the blanks with actual data
const paragraph = `1. License No: ....................... License to manufacture
Insecticides in the premises situated at .......................
and...................(Stock/Storage Point Address) is granted to
M/s.......................(Applicant Name, Address, Contact No. and email)
as specified hereunder`;
  
  // Ensure text is left-aligned and wrapped properly
  drawParagraph(paragraph, yPosition, 550, 14, width, page, regularFont);
  
  yPosition -= 80;
await generateTable(
  pdfDoc,
  page,
  yPosition,
  ["sno", "name", "cibRcNumber", "dateOfIssue", "validity"],
  application.formData.insecticideTableData
);

yPosition-=150;
const length =  application.formData.personnelTableData.length;
const paragraph2 = `2. The said Insecticide(s) shall be manufactured/stored/stocked under
 the supervision of the following Expert Staff.`;
drawParagraph(paragraph2, yPosition, 550, 14,width,page, regularFont);
yPosition-= 80;

if (yPosition - length * rowHeight < 50) {
  addNewPage();
  yPosition = height - 50;
}
await generateTable(
  pdfDoc,
  page,
  yPosition,
  ["sno", "name", "designation", "qualification", "experience"],
  application.formData.personnelTableData
);

yPosition -= 280;
const paragraph3 = `3. The License is subject to such conditions as may be specified in the rules 
for the time being in force under the Insecticides Act, 1968 as well as the 
conditions on the Certificate of Registration and others as stated below.`;

// Ensure text is wrapped properly without centering the last line
drawParagraph(paragraph3, yPosition, 550, 14, width, page, regularFont);

yPosition -= 60; // Adjust spacing after paragraph


yPosition -=80;
const signatureText = [
  "Signature of the State Licensing Officer",
  "Commissioner & Director of Agriculture",
  "Andhra Pradesh, Guntur"
];

const signatureFontSize = 12;
const textWidth = Math.max(
  ...signatureText.map((line) => font.widthOfTextAtSize(line, signatureFontSize))
);
const signatureX = page.getWidth() - textWidth - 40; // Align to right
const signatureY = 380; // Position at the bottom

// Draw Signature Text
signatureText.forEach((line, index) => {
  page.drawText(line, {
    x: signatureX,
    y: signatureY - index * (signatureFontSize + 5),
    size: signatureFontSize,
    font,
  });
});
  // Save PDF
  const pdfBytes = await pdfDoc.save();

  return new NextResponse(pdfBytes, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": "attachment; filename=form_C.pdf",
    },
  });
}

const generateTable = async (
  pdfDoc: PDFDocument,
  page: PDFPage,
  startY: number,
  columns: string[],
  data: any[]
) => {
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const pageWidth = page.getWidth();
  const margin = 40;
  const tableWidth = pageWidth - 2 * margin;
  const columnWidth = tableWidth / columns.length;
  const padding = 5; // Padding inside cells

  let startX = margin;

  // ** Draw table header **
  let currentX = startX;
  let rowHeight = 30; // Default header height

  columns.forEach((column) => {
    page.drawRectangle({
      x: currentX,
      y: startY - rowHeight,
      width: columnWidth,
      height: rowHeight,
      borderColor: rgb(0, 0, 0),
      borderWidth: 1,
    });

    page.drawText(column, {
      x: currentX + padding,
      y: startY - rowHeight / 2 + 5, // Center text properly
      size: 10,
      font,
    });

    currentX += columnWidth;
  });

  startY -= rowHeight; // Move to next row

  // ** Draw table rows **
  data.forEach((row) => {
    let maxRowHeight = rowHeight;
    let cellTextLines: { x: number; y: number; lines: string[] }[] = [];

    let currentX = startX;
    columns.forEach((colKey) => {
      const cellValue = row[colKey] ? row[colKey].toString() : "";
      const wrappedLines = wrapText(cellValue, columnWidth - 10, font, 10); // Wrap text with padding

      cellTextLines.push({
        x: currentX,
        y: startY,
        lines: wrappedLines,
      });

      // Adjust row height based on text lines
      const calculatedHeight = wrappedLines.length * 12 + 10; // Adjusted line height
      if (calculatedHeight > maxRowHeight) {
        maxRowHeight = calculatedHeight;
      }

      currentX += columnWidth;
    });

    // ** Draw row border **
    currentX = startX;
    columns.forEach(() => {
      page.drawRectangle({
        x: currentX,
        y: startY - maxRowHeight,
        width: columnWidth,
        height: maxRowHeight,
        borderColor: rgb(0, 0, 0),
        borderWidth: 1,
      });
      currentX += columnWidth;
    });

    // ** Draw text inside each cell with proper spacing **
    cellTextLines.forEach(({ x, y, lines }) => {
      let textY = y - padding - 10; // Adjust text positioning
      lines.forEach((line) => {
        page.drawText(line, { x: x + padding, y: textY, size: 10, font });
        textY -= 12; // Space between lines
      });
    });

    startY -= maxRowHeight; // Move to next row
  });

  return startY; // Return new Y position for further elements
};


// Function to draw paragraph text with word wrapping, centered, and handle new lines
const drawParagraph = (text: string, y: number, maxWidth: number, size: number = 12, width: number, page: PDFPage, font: PDFFont) => {
  const lines = text.split("\n").map(line => line.trim()); // Maintain intended new lines
  for (const lineText of lines) {
    let words = lineText.split(/\s+/); // Preserve space integrity
    let line = "";

    for (const word of words) {
      const testLine = line.length > 0 ? line + " " + word : word;
      if (font.widthOfTextAtSize(testLine, size) > maxWidth) {
        // Center the line
        const lineWidth = font.widthOfTextAtSize(line, size);
        const x = (width - lineWidth) / 2;
        page.drawText(line, { x, y, size, font });
        y -= 15; // Move to next line
        line = word;
      } else {
        line = testLine;
      }
    }

    if (line.length > 0) {
      // Draw last remaining part of line
      const lineWidth = font.widthOfTextAtSize(line, size);
      const x = (width - lineWidth) / 2;
      page.drawText(line, { x, y, size, font });
      y -= 15;
    }
  }
};

  const wrapText = (text: string, maxWidth: number, font: PDFFont, fontSize: number) => {
    // Replace underscores with spaces for natural breaking points
    const normalizedText = text.replace(/_/g, ' ');
    const words = normalizedText.split(' ');
    const lines = [];
    let currentLine = '';

    words.forEach((word: string) => {
        const wordWidth = font.widthOfTextAtSize(word, fontSize);
        if (wordWidth > maxWidth) {
            // Handle very long words by splitting them
            let remainingWord = word;
            while (remainingWord.length > 0) {
                let subWord = remainingWord;
                while (font.widthOfTextAtSize(subWord, fontSize) > maxWidth && subWord.length > 1) {
                    subWord = subWord.slice(0, -1); // Trim until it fits
                }
                if (currentLine) {
                    lines.push(currentLine);
                    currentLine = subWord;
                } else {
                    currentLine = subWord;
                }
                remainingWord = remainingWord.slice(subWord.length);
                if (!remainingWord && currentLine) {
                    lines.push(currentLine);
                    currentLine = '';
                }
            }
        } else {
            const testLine = currentLine ? `${currentLine} ${word}` : word;
            const testWidth = font.widthOfTextAtSize(testLine, fontSize);
            if (testWidth <= maxWidth) {
                currentLine = testLine;
            } else {
                if (currentLine) {
                    lines.push(currentLine);
                }
                currentLine = word;
            }
        }
    });
    if (currentLine) {
        lines.push(currentLine);
    }
    return lines;
  };