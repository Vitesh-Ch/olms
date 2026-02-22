'use server'

import { findPesticideLeaveLicenseApplicationById, updatePesticideLeaveLicenseApplication } from "@/actions/pesticides/state/manufacturing/leaveLicenseApplication";
import { PDFDocument, PDFImage, rgb, StandardFonts } from "pdf-lib"
import fs, { stat } from "fs/promises";
import { getSafeFilePath } from "@/actions/documents/uploadedImage";
import { FormPdfWithData } from "@/sharedinterfaces/additionalInterfaces/formPdfWithData.interface";
import { formatDate } from "@/components/utils/helpers";
import { imageSize } from 'image-size';
import sharp from 'sharp';
import { savePdf } from "@/components/utils/getPdf";
import { setPdfInPesticidesLeaveLicenseApplication } from "./leaveLicenseSnapshot";
import { maskAadhaar, decryptAadhaar } from "@/sharedutilities/crypto/aadhaarCrypto";


export const generateLeaveLicensePreview = async (id: string, token: string) => {
    const application = await findPesticideLeaveLicenseApplicationById(id, token);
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
    const technicalCibrcDetails = application.formData.cibrcDetails;


    const technicalCibrcDetailsTableData = [
        ['S.No', 'Name of the Pesticides/Insectides', 'CIB&RC Registration No.', 'Validity'],
        ...Object.entries(technicalCibrcDetails).map(([key, value], index) => [
            (index + 1).toString(),
            value.name,
            value.registrationNo,
            (value.validity)
        ])
    ]


    const pdfDoc = await PDFDocument.create()
    let page = pdfDoc.addPage([800, 842]) // A4 size
    let { width, height } = page.getSize()

    const regularFont = await pdfDoc.embedFont(StandardFonts.TimesRoman)
    const boldFont = await pdfDoc.embedFont(StandardFonts.TimesRomanBold)

    const imageBytes = await fs.readFile("./public/assets/ap-logo-new.png")
    const image = await pdfDoc.embedPng(imageBytes)

    const tickImageBytes = await fs.readFile("./public/assets/digital-signature.png")
    const digitalSignature = await pdfDoc.embedPng(tickImageBytes)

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

    const signUrl = applicantDetails.signature?.url ?? "";
    let digitalSignatureImage: PDFImage;
    if (signUrl) {
        const safeFilePath = await getSafeFilePath(signUrl);
        if (safeFilePath != null) {
            await stat(safeFilePath);
        }
        // Get file extension from path
        const fileExtension = safeFilePath.split(".").pop()?.toLowerCase();
        const signatureBuffer = await fs.readFile(safeFilePath);
        if (fileExtension === "png") {
            digitalSignatureImage = await pdfDoc.embedPng(signatureBuffer);
        } else if (["jpg", "jpeg"].includes(fileExtension ?? "")) {
            digitalSignatureImage = await pdfDoc.embedJpg(signatureBuffer);
        } else {
            throw new Error(`Unsupported image format: ${fileExtension}`);
        }
    }

    let yPosition = height - 50
    const lineHeight = 25
    const marginBottom = 50

    const addNewPage = () => {
        page = pdfDoc.addPage([800, 842])
            ; ({ width, height } = page.getSize())
        yPosition = height - 50
    }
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

    const drawSignImage = () => {
        if (yPosition <= marginBottom + 50) addNewPage();
        if (digitalSignatureImage) {
            page.drawImage(digitalSignatureImage, {
                x: 500,
                y: yPosition,
                width: 150,
                height: 50,
            });
            yPosition -= 20; // Increased space after image
        }
    }

    const drawSignatureImage = () => {
        if (yPosition <= marginBottom) addNewPage()
        page.drawImage(digitalSignature, {
            x: 450,
            y: yPosition,
            width: 150,
            height: 50,
        })
        yPosition -= 20
    }

    const startX = 50;
    const defaultColumnWidths = [50, 250, 75, 70, 50];
    const secondTableCoulmnWidths = [50, 250, 75, 70];
    const thirdTableCoulmnWidths = [50, 180, 195, 75];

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
        columnWidths: number[] = defaultColumnWidths
    ) => {
        let currentY = startY;

        const [headers, ...rows] = tableData;

        const calculateRowHeight = (row: any[]) =>
            Math.max(...row.map((cell, colIndex) =>
                wrapText(cell?.toString(), columnWidths[colIndex] - 10, regularFont, 12).length
            )) * lineHeight;

        const headerHeight = calculateRowHeight(headers);
        const rowHeights = rows.map(row => calculateRowHeight(row));

        const tableWidth = columnWidths.reduce((sum, w) => sum + w, 0);

        const drawHeaders = (y: number) => {
            const availableSpace = y - marginBottom;
            if (headerHeight + 25 > availableSpace) {
                addNewPage();
                y = yPosition
            }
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
                    textY -= lineHeight;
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

    drawImage()

    drawText("PESTICIDE MANUFACTURING LICENCE", width / 2 - boldFont.widthOfTextAtSize("PESTICIDE MANUFACTURING LICENCE", 14) / 2, 14, boldFont)
    drawText("FORM II", width / 2 - regularFont.widthOfTextAtSize("FORM II", 10) / 2, 12)
    drawText("APPLICATION FOR", width / 2 - regularFont.widthOfTextAtSize("APPLICATION FOR", 10) / 2, 12)
    drawText("GRANT OF LICENCE TO MANUFACTURE INSECTICIDES", (width / 2 - regularFont.widthOfTextAtSize("GRANT OF LICENCE TO MANUFACTURE INSECTICIDES", 10) / 2) - 25, 12)

    drawText("(SUB RULE (1) OF RULE 9)", width / 2 - boldFont.widthOfTextAtSize("(SUB RULE (1) OF RULE 9)", 12) / 2, 12)
    yPosition -= 50
    drawText("To", 72)
        ;["The Licensing Authority,", "Andhra Pradesh"].forEach((line) => drawText(line, 72))
    yPosition -= 10
    drawPhotoImage();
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

    drawText("Firm Details:", 72)
    drawText(`Firm Name:    : ${firmDetails.firmName}`, 90)
    drawText(`Firm Type     : ${firmDetails.firmType}`, 90)
    drawText(`ID Type       : ${firmDetails.idType}`, 90)
    drawText(`ID No         : ${firmDetails.idNumber}`, 90)
    drawText(`PAN No        : ${applicantDetails.panNumber}`, 90)
    drawText(`GST           : ${applicantDetails.gstNumber}`, 90)


    yPosition -= 16

    drawText("2. (a) Complete address of the manufacturing premises where the Insecticides shall be manufactured:", 72)

    drawText(`House/Door No : ${manufacturingAddress.doorNo}`, 90)
    drawText(`Street Name   : ${manufacturingAddress.location}`, 90)
    drawText(`Village       : ${manufacturingAddress.vtc}`, 90)
    drawText(`Mandal        : ${manufacturingAddress.mmc}`, 90)
    drawText(`District      : ${manufacturingAddress.district}`, 90)
    drawText(`PIN Code      : ${manufacturingAddress.pinCode}`, 90)
    yPosition -= 16

    drawText("(b) Complete address of the premises where the Insecticides shall be stored/stocked:", 72)

    drawText(`House/Door No : ${storageAddress.doorNo}`, 90)
    drawText(`Street Name   : ${storageAddress.location}`, 90)
    drawText(`Village       : ${storageAddress.vtc}`, 90)
    drawText(`Mandal        : ${storageAddress.mmc}`, 90)
    drawText(`District      : ${storageAddress.district}`, 90)
    drawText(`PIN Code      : ${storageAddress.pinCode}`, 90)

    yPosition -= 16

    drawText("3. (a) Qualification of the applicant:", 72)

    drawText(`Name of the Personnel         : ${applicantQualification.name}`, 90)
    drawText(`Designation                   : ${applicantQualification.designation}`, 90)
    drawText(`Qualification                 : ${applicantQualification.qualification}`, 90)
    drawText(`Experience(in Years and Months): ${applicantQualification.experience}`, 90)
    yPosition -= 16

    drawText("(b) Qualification of the Chemist technical Personnel under Employment of the Applicant:", 72)
    chemistQualification.forEach((chemist, index) => {
        drawText(`Chemist Detail ${index + 1}:`, 90);
        drawText(`Name of the Personnel         : ${chemist.name}`, 90);
        drawText(`Designation                   : ${chemist.designation}`, 90);
        drawText(`Qualification                 : ${chemist.qualification}`, 90);
        drawText(`Experience (Years and Months) : ${chemist.experience}`, 90);
    });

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



    drawText("4. If the Applicant has Pesticide Manufacturing License(s) in other States?", 72)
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

    drawText("5. Challan Details:", 72)
    drawText(`Department Code: ${challanDetails.dc}`, 90)
    drawText(`Head Of Account: ${challanDetails.hoa}`, 90)
    drawText(`DDO Code: ${challanDetails.ddoCode}`, 90)
    drawText(`Service Code: ${challanDetails.serviceCode}`, 90)
    drawText(`Challan Date: ${challanDetails.challanDate}`, 90)
    drawText(`Amount: ${challanDetails.amount}`, 90)
    drawText(`Name: ${challanDetails.rn}`, 90)
    drawText(`Mobile: ${challanDetails.mobile}`, 90)
    drawText(`Email: ${challanDetails.email}`, 90)
    drawText(`Location: ${challanDetails.location}`, 90)
    yPosition -= 16
    const formattedDate = await formatDate(application.updatedTimeStamp ?? new Date());
    yPosition -= 16
    drawSignImage();
    yPosition -= 16
    drawSignatureImage();
    yPosition += 50
    drawText(`Digitally signed By:${applicantDetails.fullName}`, 500)
    drawText(`Phone No:${applicantDetails.mobileNumber}`, 500)

    drawText(`Date: ${formattedDate}`, 500)
    drawText("Signature of the Applicant with Seal", 500)

    const pdfBytes = await pdfDoc.save()
    const doc = await savePdf(pdfBytes, 'pdf', id, 'Leave-License-Form-II');
    application.formData.pdf = doc;
    await updatePesticideLeaveLicenseApplication(application.id ?? '', application, token);
    const base64string = Buffer.from(pdfBytes).toString('base64');
    await setPdfInPesticidesLeaveLicenseApplication(application, doc, token);
    const formPdfWithData: FormPdfWithData = {
        formName: "Leave License",
        pdf: pdfBytes,
        formData: JSON.parse(JSON.stringify(application.formData)),
        base64: base64string,
    };

    return formPdfWithData

}


