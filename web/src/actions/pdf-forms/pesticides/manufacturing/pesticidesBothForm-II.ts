'use server'
import { PDFDocument, PDFImage, rgb, StandardFonts } from "pdf-lib"
import fs, { stat } from "fs/promises";
import { createEquipmentTable } from "../equipmentTable";
import { getSafeFilePath } from "@/actions/documents/uploadedImage";
import { FormPdfWithData } from "@/sharedinterfaces/additionalInterfaces/formPdfWithData.interface";
import { findPesticideBothApplicationById, updatePesticideBothApplication } from "@/actions/pesticides/state/manufacturing/manufactureBothApplication";
import { formatDate } from "@/components/utils/helpers";
import { decryptAadhaar, maskAadhaar } from "@/sharedutilities/crypto/aadhaarCrypto";
import {savePdf} from "@/components/utils/getPdf";

export const generatePesticidesBothFormIIPreview = async (id: string, token: string) => {
    const application = await findPesticideBothApplicationById(id, token);
    const applicantDetails = application.formData.applicantDetails;
    const applicantAddress = application.formData.applicantAddress;
    const firmDetails = application.formData.firmDetails;
    const manufacturingAddress = application.formData.manufacturingAddress;
    const storageAddress = application.formData.storageAddress;
    const applicantQualification = application.formData.applicantQualification;
    const chemistQualification = application.formData.chemistQualification;
    const responsiblePersonQualification = application.formData.responsiblePersonQualification;
    const otherStateLicense = application.formData.otherStateLicense;
    const challanDetails = application.formData.challanDetails;
    const manPowerInfra = application.formData.pesticidesFormulations.manPowerInfra;
    const machineryEquip = application.formData.pesticidesFormulations.machineryEquip;
    const qcLabEquipment = application.formData.pesticidesFormulations.qcLabEquipment;
    const packing = application.formData.pesticidesFormulations.packing;
    const AppcbConsentCapacity = application.formData.pesticidesFormulations?.appcbConsentCapacity;
    const technical = application.formData.pesticidesTechnical;
    const technicalManInfra = technical.manPowerInfra;
    const technicalMchineryEquipTech = technical.machineryEquipTech;
    const technicalqcLabEquipment = technical.qcLabEquipment;
    const technicalPacking = technical.packing;
    const technicalCibrcDetails = application.formData.cibrcDetails;

    const technicalCibrcDetailsTableData = [
        ['S.No', 'Name of the Pesticides/Insectides', 'CIB&RC Registration No.', 'Validity'],
        ...Object.entries(technicalCibrcDetails).map(([key, value], index) => [
            (index + 1).toString(),
            value.name,
            value.registrationNo,
            value.validity
                ? (() => {
                    const date = new Date(value.validity);
                    const day = String(date.getDate()).padStart(2, '0');
                    const month = String(date.getMonth() + 1).padStart(2, '0');
                    const year = date.getFullYear();
                    return `${day}-${month}-${year}`;
                })()
                : ''
        ])
    ]

    const technicalPackingTableData = [
        ['S.No', 'Equipment', 'Availability', 'Number'],
        ...Object.entries(technicalPacking).map(([key, value], index) => [
            (index + 1).toString(),
            key,
            value.isAvailable ? 'Yes' : 'No',
            value.count
        ])
    ]


    const technicalQcLabEquipmentTableData = [
        ['S.No', 'Equipment', 'Availability', 'Number'],
        ...Object.entries(technicalqcLabEquipment).map(([key, value], index) => [
            (index + 1).toString(),
            key,
            value.isAvailable ? 'Yes' : 'No',
            value.count
        ])
    ]
    const technicalMchineryEquipTechTabledata = [
        ['S.No', 'Equipment', 'Availability', 'Number'],
        ...Object.entries(technicalMchineryEquipTech).map(([key, value], index) => [
            (index + 1).toString(),
            key,
            value.isAvailable ? 'Yes' : 'No',
            value.count
        ])
    ]

    const manpowerTableData = [
        ['S.No', 'Manpower', 'Requirement', 'Availability', 'Number'],
        ...Object.entries(manPowerInfra).map(([key, value], index) => [
            (index + 1).toString(),
            value.title,
            value.isRequired ? 'Yes' : 'No',
            value.isAvailable ? 'Yes' : 'No',
            value.count
        ])
    ];
    const qcLabEquipmentTableData = [
        ['S.No', 'Equipment', 'Availability', 'Number'],
        ...Object.entries(qcLabEquipment).map(([key, value], index) => [
            (index + 1).toString(),
            value.title,
            value.isAvailable ? 'Yes' : 'No',
            value.count
        ])
    ]
    const packingTableData = [
        ['S.No', 'Equipment', 'Availability', 'Number'],
        ...Object.entries(packing).map(([key, value], index) => [
            (index + 1).toString(),
            value.title,
            value.isAvailable ? 'Yes' : 'No',
            value.count
        ])
    ]

    const technicalManInfraTableData = [
        ['S.No', 'Manpower', 'Requirement', 'Availability', 'Number'],
        ...Object.entries(technicalManInfra).map(([key, value], index) => [
            (index + 1).toString(),
            value.title,
            value.isRequired ? 'Yes' : 'No',
            value.isAvailable ? 'Yes' : 'No',
            value.count
        ])
    ]
    const pdfDoc = await PDFDocument.create()
    let page = pdfDoc.addPage([800, 842]) // A4 size
    let { width, height } = page.getSize()

    // Embed fonts
    const regularFont = await pdfDoc.embedFont(StandardFonts.TimesRoman)
    const boldFont = await pdfDoc.embedFont(StandardFonts.TimesRomanBold)

    // Load and embed the image
    const imageBytes = await fs.readFile("./public/assets/ap-logo-new.png")
    const image = await pdfDoc.embedPng(imageBytes)
    const photoUrl = applicantDetails.photo?.url ?? "";
    let photoImage: PDFImage;
    if (photoUrl) {
        const safeFilePath = applicantDetails.photo?.url
            ? await getSafeFilePath(applicantDetails.photo?.url ?? "")
            : "";
        if (safeFilePath != null) {
            await stat(safeFilePath);
        }
        // Get file extension from path
        const fileExtension = safeFilePath.split(".").pop()?.toLowerCase();
        const photoBuffer = await fs.readFile(safeFilePath);
        //const photoImage = await pdfDoc.embedPng(photoBuffer);
        if (fileExtension === "png") {
            photoImage = await pdfDoc.embedPng(photoBuffer);
        } else if (["jpg", "jpeg"].includes(fileExtension ?? "")) {
            photoImage = await pdfDoc.embedJpg(photoBuffer);
        } else {
            throw new Error(`Unsupported image format: ${fileExtension}`);
        }
    }

    const tickImageBytes = await fs.readFile("./public/assets/digital-signature.png")
    const digitalSignature = await pdfDoc.embedPng(tickImageBytes)


    let yPosition = height - 50
    const lineHeight = 25
    const marginBottom = 50

    // Function to add a new page if needed
    const addNewPage = () => {
        page = pdfDoc.addPage([800, 842])
            ; ({ width, height } = page.getSize())
        yPosition = height - 50
    }

    // Function to draw text and check for page overflow
    const drawText = (text: string, x: number, size = 12, font = regularFont, maxWidth?: number) => {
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

    // Function to draw an image at the top
    const drawImage = () => {
        if (yPosition <= marginBottom + 50) addNewPage()
        page.drawImage(image, {
            x: (width - 50) / 2,
            y: height - 50,
            width: 50,
            height: 50,
        })
        yPosition -= 20 // Increased space after image
    }

    const drawPhotoImage = () => {
        if (yPosition <= marginBottom + 50) addNewPage();
        if (photoImage) {
            drawImageBorder(500, yPosition);
            page.drawImage(photoImage, {
                x: 500,
                y: yPosition,
                width: 120,
                height: 144,
            });
            yPosition -= 20; // Increased space after image
        }
    };
    const drawImageBorder = (x: number, y: number) => {
        page.drawRectangle({
            x: x,
            y: y,
            width: 120,
            height: 144,
            borderWidth: 1,
            borderColor: rgb(0, 0, 0),
        })
    }

    const drawSignatureImage = () => {
        if (yPosition <= marginBottom) addNewPage()
        page.drawImage(digitalSignature, {
            x: 350,
            y: yPosition,
            width: 150,
            height: 50,
        })
        yPosition -= 20
    }

    const startX = 50;
    const defaultColumnWidths = [50, 250, 90, 80, 80];
    const secondTableCoulmnWidths = [50, 250, 75, 70];
    const thirdTableCoulmnWidths = [50, 180, 195, 150];

    const wrapText = (text: string, maxWidth: number, font: any, fontSize: number): string[] => {
        const cleanedText = String(text ?? "").replace(/\n/g, ' ').replace(/\r/g, '');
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
        columnWidths: number[] = defaultColumnWidths
    ) => {
        let currentY = startY;

        // Separate headers and rows
        const [headers, ...rows] = tableData;

        // Calculate row heights dynamically based on wrapped text
        const calculateRowHeight = (row: any[]) =>
            Math.max(...row.map((cell, colIndex) =>
                wrapText(cell?.toString(), columnWidths[colIndex] - 10, regularFont, 12).length
            )) * lineHeight;

        const headerHeight = calculateRowHeight(headers);
        const rowHeights = rows.map(row => calculateRowHeight(row));

        const tableWidth = columnWidths.reduce((sum, w) => sum + w, 0);

        // Helper function to draw headers
        const drawHeaders = (y: number) => {
            const availableSpace = y - marginBottom;
            if (headerHeight + 25 > availableSpace) {
                addNewPage();
                y = yPosition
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
                const wrappedLines = wrapText(header?.toString(), columnWidths[colIndex] - 10, boldFont, 12);
                let textY = y - 15;

                wrappedLines.forEach(line => {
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
                const wrappedLines = wrapText(cell?.toString(), columnWidths[colIndex] - 10, regularFont, 12);
                let textY = currentY - 15;

                wrappedLines.forEach(line => {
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

    // Draw the image at the top

    drawImage()

    // Title section
    drawText("PESTICIDE MANUFACTURING LICENCE", width / 2 - boldFont.widthOfTextAtSize("PESTICIDE MANUFACTURING LICENCE", 14) / 2, 14, boldFont)
    drawText("FORM II", width / 2 - regularFont.widthOfTextAtSize("FORM II", 10) / 2, 12)
    drawText("APPLICATION FOR", width / 2 - regularFont.widthOfTextAtSize("APPLICATION FOR", 10) / 2, 12)
    drawText("GRANT OF LICENCE TO MANUFACTURE INSECTICIDES", (width / 2 - regularFont.widthOfTextAtSize("GRANT OF LICENCE TO MANUFACTURE INSECTICIDES", 10) / 2) - 25, 12)

    drawText("(SUB RULE (1) OF RULE 9)", width / 2 - boldFont.widthOfTextAtSize("(SUB RULE (1) OF RULE 9)", 12) / 2, 12)
    yPosition -= 120
    drawPhotoImage();

    // Draw authority details
    drawText("To", 72)
        ;["The Commissioner & Director of Agriculture,", "Andhra Pradesh"].forEach((line) => drawText(line, 72))
    yPosition -= 16

    drawText("1. Name, address and email address of the Applicant:", 72)
    drawText("i. Applicant Details:", 72)
    drawText(`Name          : ${applicantDetails.fullName}`, 90)
    drawText(`Mobile Number : ${applicantDetails.mobileNumber}`, 90)
    drawText(`Email ID      : ${applicantDetails.emailID}`, 90)
    drawText(`Aadhar No:    : ${maskAadhaar(decryptAadhaar(applicantDetails.aadharNumber) ?? "")}`, 90)
    yPosition -= 16

    drawText("ii. Applicant Address:", 72)
    drawText(`House/Door No : ${applicantAddress.doorNo}`, 90)
    drawText(`Street Name   : ${applicantAddress.location}`, 90)
    drawText(`Village       : ${applicantAddress.vtc}`, 90)
    drawText(`Mandal        : ${applicantAddress.mmc}`, 90)
    drawText(`District      : ${applicantAddress.district}`, 90)
    drawText(`PIN Code      : ${applicantAddress.pinCode}`, 90)

    yPosition -= 16

    // firm details section
    drawText("Firm Details:", 72)
    drawText(`Firm Name:    : ${firmDetails.firmName}`, 90)
    drawText(`Firm Type     : ${firmDetails.firmType}`, 90)
    drawText(`ID Type       : ${firmDetails.idType}`, 90)
    drawText(`ID No         : ${firmDetails.idNumber}`, 90)
    drawText(`PAN No        : ${applicantDetails.panNumber}`, 90)
    drawText(`GST           : ${applicantDetails.gstNumber}`, 90)


    yPosition -= 16

    // Manufacturing address
    drawText("2. (a) Complete address of the manufacturing premises where the Insecticides shall be manufactured:", 72)

    drawText(`House/Door No : ${manufacturingAddress.doorNo}`, 90)
    drawText(`Street Name   : ${manufacturingAddress.location}`, 90)
    drawText(`Village       : ${manufacturingAddress.vtc}`, 90)
    drawText(`Mandal        : ${manufacturingAddress.mmc}`, 90)
    drawText(`District      : ${manufacturingAddress.district}`, 90)
    drawText(`PIN Code      : ${manufacturingAddress.pinCode}`, 90)
    yPosition -= 16

    // Storage Address.
    drawText("(b) Complete address of the premises where the Insecticides shall be stored/stocked:", 72)

    drawText(`House/Door No : ${storageAddress.doorNo}`, 90)
    drawText(`Street Name   : ${storageAddress.location}`, 90)
    drawText(`Village       : ${storageAddress.vtc}`, 90)
    drawText(`Mandal        : ${storageAddress.mmc}`, 90)
    drawText(`District      : ${storageAddress.district}`, 90)
    drawText(`PIN Code      : ${storageAddress.pinCode}`, 90)

    // Applicant Qualification
    yPosition -= 16

    drawText("3. (a) Qualification of the applicant:", 72)

    drawText(`Name of the Personnel         : ${applicantQualification.name}`, 90)
    drawText(`Designation                   : ${applicantQualification.designation}`, 90)
    drawText(`Qualification                 : ${applicantQualification.qualification}`, 90)
    drawText(`Experience(in Years and Months): ${applicantQualification.experience}`, 90)
    yPosition -= 16

    // Chemist Qualification section
    drawText("(b) Qualification of the Chemist technical Personnel under Employment of the Applicant:", 72)
    chemistQualification.forEach((chemist, index) => {
        drawText(`Chemist Detail ${index + 1}:`, 90);
        drawText(`Name of the Personnel         : ${chemist.name}`, 90);
        drawText(`Designation                   : ${chemist.designation}`, 90);
        drawText(`Qualification                 : ${chemist.qualification}`, 90);
        drawText(`Experience (Years and Months) : ${chemist.experience}`, 90);
    });

    //Person responsible for Day to Day Administration
    yPosition -= 16

    drawText(" (C) Qualification of the Person responsible for Day to Day Administration under Employment of the Applicant:", 72, 12, regularFont, width - 144)

    responsiblePersonQualification.forEach((item, index) => {
        drawText(`Responsible Person ${index + 1}:`, 90);
        drawText(`Name of the Personnel         : ${item.name}`, 90);
        drawText(`Designation                   : ${item.designation}`, 90);
        drawText(`Qualification                 : ${item.qualification}`, 90);
        drawText(`Experience(in Years and Months): ${item.experience}`, 90);
        yPosition -= 16;
    });
    // 
    drawText("4. Details of the facilities for manufacture of Insecticides including infrastructure and those mentioned in Chapter VIII of the Insecticide Rules, 1971 and the minimum infrastructure guidelines provided by the Registration Committee.", 72, 12, regularFont, width - 144)
    drawText('For Manufacturing Pesticide Formulations/ Technicals:', width / 2 - boldFont.widthOfTextAtSize('For Manufacturing Pesticide Formulations/ Technicals:', 14) / 2, 15, boldFont)
    drawText('A. For Manufacturing Pesticide Formulations:', 72, 12, regularFont, width - 144)

    // man power infra section table
    drawText(`1. The minimum infrastructure with respect to manpower`, width / 2 - boldFont.widthOfTextAtSize("The minimum infrastructure with respect to manpower", 14) / 2, 15, boldFont)
    drawTable(yPosition, manpowerTableData, regularFont, boldFont);
    yPosition -= 16
    drawText(`2. Minimum infrastructure with respect to machinery & equipment:`, width / 2 - boldFont.widthOfTextAtSize("Minimum infrastructure with respect to machinery & equipment:", 14) / 2, 15, boldFont)
    // Call createEquipmentTable and capture both page and yPosition
    const { page: equipmentPage, yPosition: newYPosition } = createEquipmentTable(
        page,
        pdfDoc,
        width,
        height,
        yPosition,
        regularFont,
        boldFont,
        machineryEquip
    );
    page = equipmentPage; // Update the page reference
    yPosition = newYPosition - 152; // Update the yPosition

    drawText(`3. Equipment for quality control laboratory`, width / 2 - boldFont.widthOfTextAtSize("Equipment for quality control laboratory", 14) / 2, 15, boldFont)
    drawTable(yPosition, qcLabEquipmentTableData, regularFont, boldFont, secondTableCoulmnWidths);
    yPosition -= 16
    drawText(`4. Packaging plant and equipment:`, width / 2 - boldFont.widthOfTextAtSize("Packaging plant and equipment:", 14) / 2, 15, boldFont)
    drawTable(yPosition, packingTableData, regularFont, boldFont, secondTableCoulmnWidths);
    yPosition -= 16
    drawText(`Any Other Relevant Information: ${application.formData.pesticidesFormulations.otherInfo}`, 72)


    drawText('B. For Manufacturing Pesticide Technicals:', 72, 12, regularFont, width - 144)


    drawText(`1. The minimum infrastructure with respect to manpower`, width / 2 - boldFont.widthOfTextAtSize("The minimum infrastructure with respect to manpower", 14) / 2, 15, boldFont)
    drawTable(yPosition, technicalManInfraTableData, regularFont, boldFont);
    yPosition -= 20

    drawText(`2. Minimum infrastructure with respect to machinery & equipment:`, width / 2 - boldFont.widthOfTextAtSize("Minimum infrastructure with respect to machinery & equipment:", 14) / 2, 15, boldFont)
    drawTable(yPosition, technicalMchineryEquipTechTabledata, regularFont, boldFont, secondTableCoulmnWidths);
    yPosition -= 20
    drawText(`3. Equipment for quality control laboratory`, width / 2 - boldFont.widthOfTextAtSize("Equipment for quality control laboratory", 14) / 2, 15, boldFont)
    drawTable(yPosition, technicalQcLabEquipmentTableData, regularFont, boldFont, secondTableCoulmnWidths);
    yPosition -= 20

    drawText(`4. Packaging plant and equipment:`, width / 2 - boldFont.widthOfTextAtSize("Packaging plant and equipment:", 14) / 2, 15, boldFont)
    drawTable(yPosition, technicalPackingTableData, regularFont, boldFont, secondTableCoulmnWidths);
    yPosition -= 20
    drawText("5. Details of the Installed Capacity and APPCB Consent Capacity (KL/MTs) in the Manufacturing Unit", 72, 12, regularFont, width - 144)
    const technicalEstablishment = AppcbConsentCapacity?.establishment;
    const technicalOperations = AppcbConsentCapacity?.operations;
    drawText('APPCB Establishment', 90, 12, boldFont);
    drawText(`Formulation Type              : ${technicalEstablishment.formulationType}`, 100)
    drawText(`Installed Capacity (KL/MTs)   : ${technicalEstablishment.capacity}`, 100)
    drawText(`APPCB Consent Capacity (KL/MTs): ${technicalEstablishment.appcbCapacity}`, 100)
    drawText(`Validity                     : ${technicalEstablishment.validity}`, 100)

    drawText('APPCB Operations', 90, 12, boldFont);
    drawText(`Formulation Type              : ${technicalOperations.formulationType}`, 100)
    drawText(`Installed Capacity (KL/MTs)   : ${technicalOperations.capacity}`, 100)
    drawText(`APPCB Consent Capacity (KL/MTs): ${technicalOperations.appcbCapacity}`, 100)
    drawText(`Validity                     : ${technicalOperations.validity}`, 100)
    yPosition -= 16

    drawText('6. CIB&RC Details:', width / 2 - boldFont.widthOfTextAtSize("6. CIB&RC Details:", 14) / 2, 15, boldFont, width - 144)
    drawTable(yPosition, technicalCibrcDetailsTableData, regularFont, boldFont, thirdTableCoulmnWidths);
    yPosition -= 16
    drawText(`Any Other Relevant Information: ${application.formData.pesticidesTechnical.otherInfo}`, 72)

    //other state licenses
    drawText("5. If the Applicant has Pesticide Manufacturing License(s) in other States?", 72)
    yPosition += 16
    if (otherStateLicense.hasLicense) {
        yPosition -= 16
        const licenses = otherStateLicense.licenses;
        licenses.forEach((license, index) => {
            drawText(`License ${index + 1}:`, 90);
            drawText(`Name of the State: ${license.state}`, 120)
            drawText(`License No: ${license.licenseNo}`, 120)
            drawText(`Full Address of the Premises: ${license.address}`, 120, 12, regularFont, 403)

        })
    }
    else {
        yPosition -= 16
        drawText("NO", 90, 14, boldFont)
    }
    yPosition -= 16

    // challan details section
    drawText("6. Challan Details:", 72)
    drawText(`Department Code: ${challanDetails.dc}`, 90)
    drawText(`Head Of Account: ${challanDetails.hoa}`, 90)
    drawText(`DDO Code: ${challanDetails.ddoCode}`, 90)
    drawText(`Service Code: ${challanDetails.serviceCode}`, 90)
    drawText(`Challan Date: ${challanDetails.challanDate}`, 90)
    drawText(`Amount: ${challanDetails.amount}`, 90)
    drawText(`Name: ${challanDetails.rn}`, 90)
    drawText(`Mobile Number: ${challanDetails.mobile}`, 90)
    drawText(`Email: ${challanDetails.email}`, 90)
    drawText(`Street/ Area/ Location: ${challanDetails.location}`, 90)
    yPosition -= 16
    const formattedDate = await formatDate(application.updatedTimeStamp ?? new Date());

    // Signature
    yPosition -= 16
    drawSignatureImage();
    yPosition += 50
    drawText(`Digitally signed By:${applicantDetails.fullName}`, 400)
    drawText(`Phone No:${applicantDetails.mobileNumber}`, 400)

    drawText(`Date: ${formattedDate}`, 400)
    drawText("Signature of the Applicant with Seal", 400)

    // Save PDF
    const pdfBytes = await pdfDoc.save()
    const doc = await savePdf(pdfBytes, "pdf", id, 'Form II');
    application.formData.pdf = doc;
    await updatePesticideBothApplication(id, application, token);
    const base64string = Buffer.from(pdfBytes).toString('base64');
    const formPdfWithData: FormPdfWithData = {
        formName: "Form A",
        pdf: pdfBytes,
        base64: base64string,
        formData: JSON.parse(JSON.stringify(application.formData))
    };

    return formPdfWithData
}
