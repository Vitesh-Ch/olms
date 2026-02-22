'use server'
import { PDFDocument, PDFImage, rgb, StandardFonts } from 'pdf-lib';
import fs, { stat } from 'fs/promises';
import { FormPdfWithData } from "@/sharedinterfaces/additionalInterfaces/formPdfWithData.interface";
import { getSafeFilePath } from "@/actions/documents/uploadedImage";
import imageSize from "image-size";
import sharp from "sharp";
import { savePdf } from "@/components/utils/getPdf";
import { findNonFumigationApplicationById, updateNonFumigationApplication } from "@/actions/pesticides/district/nonFumigation/nonFumigationApplication";
import { generateQRCodeWithImage } from "@/components/utils/qr-code-generator";
import { getDistrictName, getMandalByCode, getVillageName } from '@/components/utils/helpers';
import { decryptAadhaar } from '@/sharedutilities/crypto/aadhaarCrypto';

export async function generatePesticidesHouseholdFinalPreview(id: string, token: string) {
    try {

        const { qrCodeUrl } = await generateQRCodeWithImage(id);

        const application = await findNonFumigationApplicationById(id, token);
        const formData = application.formData;
        const applicantDetails = formData.applicantDetails;
        const pdfDoc = await PDFDocument.create()
        let page = pdfDoc.addPage([595, 842])
        let { width, height } = page.getSize()

        const regularFont = await pdfDoc.embedFont(StandardFonts.TimesRoman)
        const boldFont = await pdfDoc.embedFont(StandardFonts.TimesRomanBold)

        const imageBytes = await fs.readFile("./public/assets/ap-logo-new.png")
        const image = await pdfDoc.embedPng(imageBytes)

        const safeFilePath = await getSafeFilePath(applicantDetails.photo?.url ?? "");
        const signFilePath = await getSafeFilePath(applicantDetails.signature?.url ?? "");

        // Convert QR code data URL to buffer and embed
        const qrCodeBuffer = Buffer.from(
            qrCodeUrl.replace(/^data:image\/png;base64,/, ""),
            "base64"
        );
        const qrCodeImage = await pdfDoc.embedPng(qrCodeBuffer);


        const processImage = async (filePath: string): Promise<PDFImage> => {
            await stat(filePath);
            const buffer = await fs.readFile(filePath);
            const dimensions = imageSize(buffer);
            if (!dimensions.type || !['png', 'jpg', 'jpeg'].includes(dimensions.type)) {
                const convertedBuffer = await sharp(buffer).png().toBuffer();
                return await pdfDoc.embedPng(convertedBuffer);
            } else if (dimensions.type === 'png') {
                return await pdfDoc.embedPng(buffer);
            } else if (['jpg', 'jpeg'].includes(dimensions.type)) {
                return await pdfDoc.embedJpg(buffer);
            } else {
                throw new Error(`Unsupported image format: ${dimensions.type}`);
            }
        };

        let photoImage = await processImage(safeFilePath);
        let signImage = await processImage(signFilePath);
        let yPosition = height - 60
        const lineHeight = 25
        const marginBottom = 50

        const addNewPage = () => {
            page = pdfDoc.addPage([595, 842]);
            ({ width, height } = page.getSize());
            yPosition = height - 90;
        };
        const drawText = (text: string, x: number, size = 12, font = regularFont, maxWidth: number = width - 140) => {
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
                y: height - 60,
                width: 50,
                height: 50,
            })
            yPosition -= 20
        }

        const drawPhotoImage = () => {
            if (yPosition <= marginBottom + 50) addNewPage()
            drawImageBorder(450, yPosition - 150)
            page.drawImage(photoImage, {
                x: 450,
                y: yPosition - 150,
                width: 120,
                height: 144,
            })
            yPosition -= 20
        }

        const drawSignImage = () => {
            if (yPosition <= marginBottom + 50) addNewPage()
            page.drawImage(signImage, {
                x: 400,
                y: yPosition,
                width: 120,
                height: 144,
            })
            yPosition -= 20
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

        const startX = 50;
        const defaultColumnWidths = [30, 90, 90, 80, 110, 60, 60];

        const wrapText = (
            text: string,
            maxWidth: number,
            font: any,
            fontSize: number
        ): string[] => {
            const cleanedText = text.replace(/\n/g, ' ').replace(/\r/g, '');
            const words = cleanedText.split(" ");
            let lines: string[] = [];
            let currentLine = "";

            words?.forEach((word) => {
                const testLine = currentLine ? `${currentLine} ${word}` : word;
                const textWidth = font.widthOfTextAtSize(testLine, fontSize);

                if (textWidth <= maxWidth) {
                    currentLine = testLine;
                } else {
                    if (currentLine) {
                        lines.push(currentLine);
                    }

                    let remainingWord = word;
                    while (font.widthOfTextAtSize(remainingWord, fontSize) > maxWidth) {
                        let splitIndex = 0;
                        let low = 1;
                        let high = remainingWord.length;
                        while (low <= high) {
                            let mid = Math.floor((low + high) / 2);
                            if (font.widthOfTextAtSize(remainingWord.slice(0, mid), fontSize) <= maxWidth) {
                                splitIndex = mid;
                                low = mid + 1;
                            } else {
                                high = mid - 1;
                            }
                        }
                        if (splitIndex === 0) splitIndex = 1;
                        lines.push(remainingWord.slice(0, splitIndex));
                        remainingWord = remainingWord.slice(splitIndex);
                    }
                    currentLine = remainingWord;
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



        drawImage()

        // Title section
        drawText("FORM II", width / 2 - regularFont.widthOfTextAtSize("FORM II", 10) / 2, 12)
        drawText("APPLICATION FOR", width / 2 - regularFont.widthOfTextAtSize("APPLICATION FOR", 10) / 2, 12)
        drawText("GRANT OF LICENCE TO STOCK AND USE OF INSECTICIDES FOR COMMERCIAL", (width / 2 - regularFont.widthOfTextAtSize("GRANT OF LICENCE TO STOCK AND USE OF INSECTICIDES FOR COMMERCIAL", 10) / 2) - 25, 12)
        drawText("PEST CONTROL OPERATIONS – OTHER THAN FUMIGATION", (width / 2 - regularFont.widthOfTextAtSize("PEST CONTROL OPERATIONS – OTHER THAN FUMIGATION", 10) / 2) - 25, 12)

        drawText("(Sub Rule (1) of Rule 10)", width / 2 - boldFont.widthOfTextAtSize("(Sub Rule (1) of Rule 10)", 12) / 2, 12)
        yPosition -= 16

        // Draw applicant photo
        drawPhotoImage();

        // Draw authority details
        drawText("To", 72)
            ;["The licensing Authority,", "Andhra Pradesh"].forEach((line) => drawText(line, 72))
        yPosition -= 16
        drawText("1. Name, address and email address of the Applicant:", 72)
        drawText("i. Applicant Details:", 72)
        drawText(`Name          : ${applicantDetails.fullName}`, 90)
        drawText(`Mobile Number : ${applicantDetails.mobileNumber}`, 90)
        drawText(`Email ID      : ${applicantDetails.emailID}`, 90)
        drawText(`Aadhar No:    : ${decryptAadhaar(applicantDetails.aadharNumber)}`, 90)
        yPosition -= 16
        const applicantAddress = formData.applicantAddress
        drawText("ii. Applicant Address:", 72)
        drawText(`House/Door No : ${applicantAddress.doorNo}`, 90)
        drawText(`Street Name   : ${applicantAddress.location}`, 90)
        drawText(`Village       : ${getVillageName(applicantAddress.district ?? "",applicantAddress.mmc ?? "", applicantAddress.vtc ?? "")}`, 90)
        drawText(`Mandal        : ${getMandalByCode(applicantAddress.mmc)}`, 90)
        drawText(`District      : ${getDistrictName(applicantAddress.district)}`, 90)
        drawText(`PIN Code      : ${applicantAddress.pinCode}`, 90)
        yPosition -= 16
        const firmDetails = formData.nonFumigationFirmDetails
        // firm details section
        drawText("Firm Details:", 72)
        drawText(`Firm Name:    : ${firmDetails.firmName}`, 90)
        drawText(`Firm Type     : ${firmDetails.firmType}`, 90)
        drawText(`ID Type       : ${firmDetails.idType}`, 90)
        drawText(`ID No         : ${firmDetails.idNumber}`, 90)
        drawText(`PAN No        : ${applicantDetails.panNumber || "N/A"}`, 90)
        drawText(`GST           : ${applicantDetails.gstNumber || "N/A"}`, 90)
        yPosition -= 16
        drawText("2. Address of the Firm", 72,)
        const premisesAddress = formData.premisesAddress
        drawText(`House/Door No : ${premisesAddress.doorNo}`, 90)
        drawText(`Street Name   : ${premisesAddress.location}`, 90)
        drawText(`Village       : ${getVillageName(premisesAddress.district ?? "", premisesAddress.mmc ?? "", premisesAddress.vtc ?? "")}`, 90)
        drawText(`Mandal        : ${getMandalByCode(premisesAddress.mmc ?? "")}`, 90)
        drawText(`District      : ${getDistrictName(premisesAddress.district)}`, 90)
        drawText(`PIN Code      : ${premisesAddress.pinCode}`, 90)
        yPosition -= 16

        drawText('3. Operator Training Details :', 72)
        const householdoperatorTraningDetails = formData.nonFumigationoperatorTraningDetails
        householdoperatorTraningDetails.forEach((householdoperatorTraningDetails, index) => {
            drawText(`Trainer ${index + 1}`, 90)
            drawText(`Name of the Trained Personnel       : ${householdoperatorTraningDetails.nameOfOperator}`, 90)
            drawText(`Name of the Training / Course:        : ${householdoperatorTraningDetails.nameOfTrainig}`, 90)
            drawText(`Duration of the Training / Course:      : ${householdoperatorTraningDetails.durationOfTraining}`, 90)
            const certificateDate = householdoperatorTraningDetails.certificateAwardedDate
                ? new Date(householdoperatorTraningDetails.certificateAwardedDate)
                : null;
            const formattedCertificateDate = certificateDate
                ? `${String(certificateDate.getMonth() + 1).padStart(2, '0')}-${String(certificateDate.getDate()).padStart(2, '0')}-${certificateDate.getFullYear()}`
                : '';
            drawText(`Certificate Awarded Date:  ${formattedCertificateDate}`, 90)
            yPosition -= 20
        })
        drawText('4. Details of Application:', 72)
        drawText('(a) Address of the sale point for which the license is applied for:', 72)
        const householdAddressOfPremises = formData.salePointAddress?.address
        drawText(`House/Door No : ${householdAddressOfPremises?.doorNo ?? ""}`, 90)
        drawText(`Street Name   : ${householdAddressOfPremises?.location ?? ""}`, 90)
        drawText(`Village       : ${getVillageName(householdAddressOfPremises?.district ?? "", householdAddressOfPremises?.mmc ?? "", householdAddressOfPremises?.vtc ?? "")}`, 90)
        drawText(`Mandal        : ${getMandalByCode(householdAddressOfPremises?.mmc)}`, 90)
        drawText(`District      : ${getDistrictName(householdAddressOfPremises?.district)}`, 90)
        drawText(`PIN Code      : ${householdAddressOfPremises?.pinCode}`, 90)
        yPosition -= 16
        drawText('(b) Address of the godown for which the license is applied for:', 72)
        formData.godownAddress.map(x => {
            drawText(`House/Door No : ${x.address?.doorNo ?? ""}`, 90)
            drawText(`Street Name   : ${x.address?.location ?? ""}`, 90)
            drawText(`Village       : ${getVillageName(x.address?.district ?? "", x.address?.mmc ?? "", x.address?.vtc ?? "")}`, 90)
            drawText(`Mandal        : ${getMandalByCode(x.address?.mmc)}`, 90)
            drawText(`District      : ${getDistrictName(x.address?.district)}`, 90)
            drawText(`PIN Code      : ${x.address?.pinCode}`, 90)
            yPosition -= 16
        })

        drawText('(c) Name(s) of the Responsible Person(s) for Day to Day Administration & Legal Matters:', 72)
        const responsiblePersons = formData.responsiblePerson

        drawText(`Responsible Person`, 90)
        drawText(`Name of the Responsible Person       : ${responsiblePersons.nameOfPerson}`, 90)
        drawText(`Designation:        : ${responsiblePersons.designation}`, 90)
        drawText(`Qualification:      : ${responsiblePersons.qualification}`, 90)
        yPosition -= 20

        drawText('5. Name of the Insecticide(s) and its/their Manufacturer/Importer which the Applicant intends to deal in Status of the Principal Certificate(s):', 72)
        yPosition -= 16
        const householdInsecticideDetailsTableData = [
            ['S.No', 'Name of the Insecticides', 'Name of the Manufacturer/ Importer', 'License No',
                'Endorsement No of the Principal Certificate', 'Date of Issue', 'Validity'],
            ...Object.entries(formData.nonFumigationInsecticideDetails).map(([, value], index) => [
                (index + 1).toString(),
                value.nameOfInsecticide,
                value.nameOfManufacturer,
                value.licenseNumber || 'N/A',
                value.EndorsementCertificate,
                new Date(value.dateOfIssue ? value.dateOfIssue : "").toLocaleDateString(),
                new Date(value.dateOfValidity ? value.dateOfValidity : "").toLocaleDateString()
            ])
        ]
        drawTable(yPosition, householdInsecticideDetailsTableData, regularFont, boldFont)
        yPosition -= 25
        drawText('6. Fee Particulars', 72)
        const householdChallanDetails = formData.challanDetails
        drawText(`Department Code: ${householdChallanDetails.dc}`, 90)
        drawText(`Head Of Account: ${householdChallanDetails.hoa}`, 90)
        drawText(`DDO Code: ${householdChallanDetails.ddoCode}`, 90)
        drawText(`Service Code: ${householdChallanDetails.serviceCode}`, 90)
        drawText(`Challan Date: ${householdChallanDetails.challanDate}`, 90)
        drawText(`Amount: ${householdChallanDetails.amount}`, 90)
        drawText(`Name: ${householdChallanDetails.rn}`, 90)
        drawText(`Mobile Number: ${householdChallanDetails.mobile}`, 90)
        drawText(`Email: ${householdChallanDetails.email}`, 90)
        drawText(`Street/ Area/ Location: ${householdChallanDetails.location}`, 90)
        yPosition -= 25

        drawSignImage();
        yPosition -= 10
        drawText(`Signature of the Applicant with Seal`, 375)
        drawText(`Name:- ${applicantDetails.fullName}`, 380)
        drawText(`Ph.No:- ${applicantDetails.mobileNumber}`, 380)
        yPosition -= 16

        const drawQRCodePage = () => {
            const qrPage = pdfDoc.addPage([595, 842]);
            const qrSize = 200;

            qrPage.drawText("Scan to visit page:", {
                x: (595 - boldFont.widthOfTextAtSize("Scan to visit page:", 14)) / 2,
                y: 650,
                size: 14,
                font: boldFont,
                color: rgb(0, 0, 0),
            });

            qrPage.drawImage(qrCodeImage, {
                x: (595 - qrSize) / 2,
                y: 400,
                width: qrSize,
                height: qrSize,
            });
        };

        drawQRCodePage();

        const pdfBytes = await pdfDoc.save()
        // saving the pdf in directory and updating in the application aswell.
        const savedPdf = await savePdf(pdfBytes, 'formII', id, 'Form II');
        application.formData.pdf = savedPdf
        await updateNonFumigationApplication(id, application, token)
        const base64string = Buffer.from(pdfBytes).toString('base64');
        const formPdfWithData: FormPdfWithData = {
            formName: "PCO",
            pdf: pdfBytes,
            formData: JSON.parse(JSON.stringify(application.formData)),
            base64: base64string
        };

        return formPdfWithData

    } catch (error) {
        console.error("Error generating NOC Form B:", error);
        throw new Error(error instanceof Error ? error.message : 'Error generating NOC Form B');
    }
}