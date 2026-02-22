'use server'
import { formatDate, getDistrictName, getMandalName, getVillageName } from "@/components/utils/helpers";
import { PDFDocument, PDFImage, rgb, StandardFonts } from 'pdf-lib';
import fs, { stat } from 'fs/promises';
import { FormPdfWithData } from "@/sharedinterfaces/additionalInterfaces/formPdfWithData.interface";
import { getFumigationApplication } from "@/actions/pesticides/state/CommercialPestControl-Fumigation/pesticideCommercialPestControlFumigationApplication";
import { getSafeFilePath } from "@/actions/documents/uploadedImage";
import imageSize from "image-size";
import sharp from "sharp";
import { savePdf } from '@/components/utils/getPdf';
import {updateFumigationApplication} from "@/actions/pesticides/state/CommercialPestControl-Fumigation/pesticideCommercialPestControlFumigationApplication";

export async function generateCommercialPco(id: string, token: string) {
    try {
        const application = await getFumigationApplication(id, token);
        const applicantDetails = application.formData.applicantDetails;
        const firmName = application.formData.fumigationFirmDetails.firmName;
        const firmStatus = application.formData.fumigationFirmDetails.firmStatus;
        const applicantAddress = application.formData.applicantAddress;
        const premisesAddress = application.formData.premisesAddress;
        const addressOfPremises = application.formData.addressOfPremises;
        const addressOfPremiseVillage = addressOfPremises.vtc ? getVillageName(addressOfPremises.district ?? "", addressOfPremises.mmc ?? "", addressOfPremises.vtc) : '';
        const addressOfPremisesMandal = addressOfPremises.mmc ? getMandalName(addressOfPremises.district ?? "", addressOfPremises.mmc) : '';
        const addressOfPremisesDistrict = addressOfPremises.district ? getDistrictName(addressOfPremises.district) : '';
        const challanDetails = application.formData.challanDetails;
        const date = await formatDate(application.updatedTimeStamp ?? new Date());
        const isTechnicalExpertise = application.formData.approvalOfTechnicalExpertise.technicalExpertiseType;
        const IsrestrictedInsecticides = application.formData.restrictedInsecticidePosssession.IsrestrictedInsecticides;
        const quantityOfRestrictedInsecticide = application.formData.restrictedInsecticidePosssession.quantityOfRestrictedInsecticide;


        const operatorTraningDetails = application.formData.operatorTrainingDetails;
        const addressOfRegisteredOffice = application.formData.addressOfRegisteredOffice;
        const zOnalVillage = addressOfRegisteredOffice.vtc ? getVillageName(addressOfRegisteredOffice.district ?? "", addressOfRegisteredOffice.mmc ?? "", addressOfRegisteredOffice.vtc) : '';
        const zonalMandal = addressOfRegisteredOffice.mmc ? getMandalName(addressOfRegisteredOffice.district ?? "", addressOfRegisteredOffice.mmc) : '';
        const zonalDistrict = addressOfRegisteredOffice.district ? getDistrictName(addressOfRegisteredOffice.district) : '';
        const approvalOfTechnicalExpertise = application.formData.approvalOfTechnicalExpertise;
        const insecticideDetails = application.formData.insecticideDetails;
        const pdfDoc = await PDFDocument.create()
        let page = pdfDoc.addPage([595, 842])
        let { width, height } = page.getSize()

        const regularFont = await pdfDoc.embedFont(StandardFonts.TimesRoman)
        const boldFont = await pdfDoc.embedFont(StandardFonts.TimesRomanBold)

        const imageBytes = await fs.readFile("./public/assets/ap-logo-new.png")
        const image = await pdfDoc.embedPng(imageBytes)

        const tickImageBytes = await fs.readFile("./public/assets/digital-signature.png")
        // const digitalSignature = await pdfDoc.embedPng(tickImageBytes)
        const safeFilePath = await getSafeFilePath(applicantDetails.photo?.url ?? "");
        const signFilePath = await getSafeFilePath(applicantDetails.signature?.url ?? "");
        const formatAddress = (applicantAddress: any) => {
            if (!applicantAddress) return "";
            return [
                applicantAddress.doorNo,
                applicantAddress.location,
                applicantAddress.vtc ? getVillageName(applicantAddress.district, applicantAddress.mmc, applicantAddress.vtc) : '',
                applicantAddress.mmc ? getMandalName(applicantAddress.district, applicantAddress.mmc) : '',
                applicantAddress.district ? getDistrictName(applicantAddress.district) : '',
                applicantAddress.state ? applicantAddress.state : 'Andhra Pradesh',
                `Pin Code: ${applicantAddress.pinCode}`
            ].filter(Boolean).join(", ");
        };
        const addressPremises = (premisesAddress: any) => {
            if (!premisesAddress) return "";
            return [
                premisesAddress.doorNo,
                premisesAddress.location,
                premisesAddress.vtc ? getVillageName(premisesAddress.district, premisesAddress.mmc, premisesAddress.vtc) : '',
                premisesAddress.mmc ? getMandalName(premisesAddress.district, premisesAddress.mmc) : '',
                premisesAddress.district ? getDistrictName(premisesAddress.district) : '',
                premisesAddress.state ? premisesAddress.state : 'Andhra Pradesh',
                `Pin Code: ${premisesAddress.pinCode}`
            ].filter(Boolean).join(", ");
        };
        const processImage = async (filePath: string): Promise<PDFImage> => {
            await stat(filePath);
            const fileExtension = filePath.split('.').pop()?.toLowerCase();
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
            page = pdfDoc.addPage([595, 842])
                ; ({ width, height } = page.getSize())
            yPosition = height - 50
        }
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
            drawImageBorder(450, yPosition)
            page.drawImage(photoImage, {
                x: 450,
                y: yPosition,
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
        const drawOperatorTrainingTableHeader = (x: number, y: number) => {
            const headers = [
                "Name of the Training/Course",
                "Duration of the Training/Course",
                "Collected awarded date",
                "Designation",
                "Qualification",
            ];
            const columnWidths = [120, 120, 100, 100, 70]; 
            const lineHeight = 12;
            let xPosition = x;
            const headerLines = headers.map((header, index) => {
                const words = header.split(" ");
                let line = "";
                const lines = [];
                words.forEach((word) => {
                    const testLine = line + word + " ";
                    const testWidth = boldFont.widthOfTextAtSize(testLine, 10);
                    if (testWidth > columnWidths[index]) {
                        lines.push(line.trim());
                        line = word + " ";
                    } else {
                        line = testLine;
                    }
                });
                if (line.trim().length > 0) {
                    lines.push(line.trim());
                }
                return lines;
            });

            const maxCellHeight = Math.max(
                ...headerLines.map((lines) => lines.length * lineHeight + 10)
            );

            headers.forEach((header, index) => {
                const lines = headerLines[index];

                // Draw the header cell
                page.drawRectangle({
                    x: xPosition,
                    y: y - maxCellHeight,
                    width: columnWidths[index],
                    height: maxCellHeight,
                    borderWidth: 1,
                    borderColor: rgb(0, 0, 0),
                    color: rgb(1, 1, 1),
                });

                let textY = y - 10; 
                lines.forEach((line) => {
                    page.drawText(line, {
                        x: xPosition + 5,
                        y: textY,
                        size: 10,
                        font: boldFont,
                        color: rgb(0, 0, 0),
                    });
                    textY -= lineHeight;
                });

                xPosition += columnWidths[index];
            });

            return y - maxCellHeight;
        };

        const drawOperatorTrainingTableRows = (data: any[], x: number, y: number) => {
            const columnWidths = [120, 120, 100, 100, 70]; 
            const rowHeight = 20; 
            const lineHeight = 12;

            data.forEach((item, index) => {
                if (y <= marginBottom + rowHeight) {
                    addNewPage();
                    y = drawOperatorTrainingTableHeader(x, height - 50);
                }

                let xPosition = x;
                const row = [
                    item.nameOfOperator || "N/A",
                    item.durationOfTraining || "N/A",
                    item.certificateAwardedDate ? new Date(item.certificateAwardedDate).toISOString().split("T")[0] : "N/A",                    
                    item.designation || "N/A",
                    item.qualification || "N/A", 
                ];

                let maxRowHeight = rowHeight;
                const wrappedTextLines = row.map((cell, cellIndex) => {
                    const words = cell.split(" ");
                    let line = "";
                    const lines = [];
                    words.forEach((word: string) => {
                        const testLine = line + word + " ";
                        const testWidth = regularFont.widthOfTextAtSize(testLine, 10);
                        if (testWidth > columnWidths[cellIndex] - 10) {
                            lines.push(line.trim());
                            line = word + " ";
                        } else {
                            line = testLine;
                        }
                    });
                    if (line.trim().length > 0) {
                        lines.push(line.trim());
                    }
                    maxRowHeight = Math.max(maxRowHeight, lines.length * lineHeight);
                    return lines;
                });

                if (y <= marginBottom + maxRowHeight) {
                    addNewPage(); 
                    y = drawOperatorTrainingTableHeader(x, height - 50);
                }

                row.forEach((cell, cellIndex) => {
                    page.drawRectangle({
                        x: xPosition,
                        y: y - maxRowHeight,
                        width: columnWidths[cellIndex],
                        height: maxRowHeight,
                        borderWidth: 1,
                        borderColor: rgb(0, 0, 0),
                    });

                    let textY = y - 15;
                    wrappedTextLines[cellIndex].forEach((line) => {
                        const lineX = xPosition + 5;
                        const lineY = textY;
                        const lineSpacing = 2;
                        page.drawText(line, {
                            x: lineX,
                            y: lineY,
                            size: 10,
                            font: regularFont,
                            color: rgb(0, 0, 0),
                        });
                        textY -= lineHeight + lineSpacing; 
                    });

                    xPosition += columnWidths[cellIndex];
                });

                y -= maxRowHeight;
            });

            return y; 
        };
        const drawApprovalOfTechnicalExpertiseTableHeader = (x: number, y: number) => {
            const headers = [
                "Fumigant",
                "Accreditation No. of Agency",
                "Accreditation No. of AFO's",
                "Date of Issue",
                "Date of Validity",
            ];
            const columnWidths = [100, 130, 150, 70, 75];

            let xPosition = x;
            headers.forEach((header, index) => {
                page.drawRectangle({
                    x: xPosition,
                    y: y - 20,
                    width: columnWidths[index],
                    height: 20,
                    borderWidth: 1,
                    borderColor: rgb(0, 0, 0),
                });
                page.drawText(header, {
                    x: xPosition + 5,
                    y: y - 15,
                    size: 10,
                    font: boldFont,
                    color: rgb(0, 0, 0),
                });
                xPosition += columnWidths[index];
            });
            return y - 20; 
        };

        const drawApprovalOfTechnicalExpertiseTableRows = (data: any, x: number, y: number) => {
            const columnWidths = [100, 130, 150, 70, 75]; 
            const rowHeight = 20;
            const lineHeight = 12;

            Object.entries(data).forEach(([key, value]: [string, any]) => {
                if (key === "isTechnicalExpertise") return; 

                if (y <= marginBottom + rowHeight) {
                    addNewPage(); 
                    y = drawApprovalOfTechnicalExpertiseTableHeader(x, height - 50); 
                }

                let xPosition = x;
                const row = [
                    key,
                    value.stateReferenceNumber || "N/A", 
                    (value.responsibleTechnicalPerson || []).join(", ") || "N/A", 
                    value.dateOfIssue ? new Date(value.dateOfIssue).toISOString().split("T")[0] : "N/A", 
                    value.dateOfValidity ? new Date(value.dateOfValidity).toISOString().split("T")[0] : "N/A", 
                ];

                let maxRowHeight = rowHeight;
                const wrappedTextLines = row.map((cell, cellIndex) => {
                    const words = cell.split(" ");
                    let line = "";
                    const lines = [];
                    words.forEach((word: string) => {
                        const testLine = line + word + " ";
                        const testWidth = regularFont.widthOfTextAtSize(testLine, 10);
                        if (testWidth > columnWidths[cellIndex]) {
                            lines.push(line.trim());
                            line = word + " ";
                        } else {
                            line = testLine;
                        }
                    });
                    if (line.trim().length > 0) {
                        lines.push(line.trim());
                    }
                    maxRowHeight = Math.max(maxRowHeight, lines.length * lineHeight);
                    return lines;
                });

                if (y <= marginBottom + maxRowHeight) {
                    addNewPage();
                    y = drawApprovalOfTechnicalExpertiseTableHeader(x, height - 50); 
                }

                row.forEach((cell, cellIndex) => {
                    page.drawRectangle({
                        x: xPosition,
                        y: y - maxRowHeight,
                        width: columnWidths[cellIndex],
                        height: maxRowHeight,
                        borderWidth: 1,
                        borderColor: rgb(0, 0, 0),
                    });

                    let textY = y - 15; 
                    wrappedTextLines[cellIndex].forEach((line) => {
                        page.drawText(line, {
                            x: xPosition + 5,
                            y: textY,
                            size: 10,
                            font: regularFont,
                            color: rgb(0, 0, 0),
                        });
                        textY -= lineHeight; 
                    });

                    xPosition += columnWidths[cellIndex];
                });

                y -= maxRowHeight; 
            });

            return y; 
        };

        const drawInsecticideDetailsTableHeader = (x: number, y: number) => {
            const headers = [
                "Sl. No.",
                "Particular of Insecticide",
                "Name of the Manufacturer/Importer",
                "Number of Certificates of Registration",
                "Detailed Principal Certificate Number/Date of Issue/Validate",
            ];
            const columnWidths = [50, 120, 120, 120, 120]; 
        
            const lineHeight = 12;
            let xPosition = x;
            const headerLines = headers.map((header, index) => {
                const words = header.split(" ");
                let line = "";
                const lines = [];
                words.forEach((word) => {
                    const testLine = line + word + " ";
                    const testWidth = boldFont.widthOfTextAtSize(testLine, 55);
                    if (testWidth > columnWidths[index]) {
                        lines.push(line.trim());
                        line = word + " ";
                    } else {
                        line = testLine;
                    }
                });
                if (line.trim().length > 0) {
                    lines.push(line.trim());
                }
                return lines;
            });

            const maxCellHeight = Math.max(
                ...headerLines.map((lines) => lines.length * lineHeight + 10) 
            );

            headers.forEach((header, index) => {
                const lines = headerLines[index];

                // Draw the header cell
                page.drawRectangle({
                    x: xPosition,
                    y: y - maxCellHeight,
                    width: columnWidths[index],
                    height: maxCellHeight,
                    borderWidth: 1,
                    borderColor: rgb(0, 0, 0),
                    color: rgb(1, 1, 1), 
                });

                let textY = y - 10; 
                lines.forEach((line) => {
                    page.drawText(line, {
                        x: xPosition + 5,
                        y: textY,
                        size: 10,
                        font: boldFont,
                        color: rgb(0, 0, 0),
                    });
                    textY -= lineHeight;
                });

                xPosition += columnWidths[index];
            });

            return y - maxCellHeight;
        };
        const drawInsecticideDetailsTableRows = (data: any, x: number, y: number) => {
            const columnWidths = [50, 120, 120, 120, 120];
            const rowHeight = 40;
            const lineHeight = 12; 
        
            let slNo = 1;
        
            Object.entries(data).forEach(([key, value]) => {
                if (!Array.isArray(value)) return;
                value.forEach((item: any) => {
                    if (y <= marginBottom + rowHeight) {
                        addNewPage();
                        y = drawInsecticideDetailsTableHeader(x, height - 50); 
                    }
        
                    let xPosition = x;
                    const row = [
                        slNo.toString(),
                        item.nameOfInsecticide || "N/A",
                        item.nameOfManufacturer || "N/A",
                        item.CIBNumber || "N/A",
                        `${item.principalCertificateNumber || "N/A"} / ${item.dateOfIssue ? new Date(item.dateOfIssue).toISOString().split("T")[0] : "N/A"} / ${item.dateOfValidity ? new Date(item.dateOfValidity).toISOString().split("T")[0] : "N/A"}`,
                    ];
        
                    let maxRowHeight = rowHeight;
                    const wrappedTextLines = row.map((cell, cellIndex) => {
                        const words = cell.split(" ");
                        let line = "";
                        const lines = [];
                        words.forEach((word: string) => {
                            const testLine = line + word + " ";
                            const testWidth = regularFont.widthOfTextAtSize(testLine, 10);
                            if (testWidth > columnWidths[cellIndex] - 10) {
                                lines.push(line.trim());
                                line = word + " ";
                            } else {
                                line = testLine;
                            }
                        });
                        if (line.trim().length > 0) {
                            lines.push(line.trim());
                        }
                        maxRowHeight = Math.max(maxRowHeight, lines.length * lineHeight);
                        return lines;
                    });
        
                    if (y <= marginBottom + maxRowHeight) {
                        addNewPage(); 
                        y = drawInsecticideDetailsTableHeader(x, height - 50); 
                    }
        
                    // Draw the row
                    row.forEach((cell, cellIndex) => {
                        page.drawRectangle({
                            x: xPosition,
                            y: y - maxRowHeight,
                            width: columnWidths[cellIndex],
                            height: maxRowHeight,
                            borderWidth: 1,
                            borderColor: rgb(0, 0, 0),
                        });
        
                        let textY = y - 15; 
                        wrappedTextLines[cellIndex].forEach((line) => {
                            page.drawText(line, {
                                x: xPosition + 5,
                                y: textY,
                                size: 10,
                                font: regularFont,
                                color: rgb(0, 0, 0),
                            });
                            textY -= lineHeight; 
                        });
        
                        xPosition += columnWidths[cellIndex];
                    });
        
                    y -= maxRowHeight; 
                    slNo++; 
                });
            });
        
            return y; 
        };

        drawImage()

        drawText("COMMERCIAL PEST CONTROL OPERATIONS", width / 2 - boldFont.widthOfTextAtSize("COMMERCIAL PEST CONTROL OPERATIONS", 14) / 2, 14, boldFont)
        drawText("FORM II", width / 2 - regularFont.widthOfTextAtSize("FORM II", 10) / 2, 12)
        drawText("APPLICATION FOR", width / 2 - regularFont.widthOfTextAtSize("APPLICATION FOR", 10) / 2, 12)
        drawText("GRANT OF LICENCE TO STOCK AND USE OF INSECTICIDES FOR COMMERCIAL", (width / 2 - regularFont.widthOfTextAtSize("GRANT OF LICENCE TO STOCK AND USE OF INSECTICIDES FOR COMMERCIAL", 10) / 2) - 25, 12)
        drawText("PEST CONTROL OPERATIONS -FUMIGATION", (width / 2 - regularFont.widthOfTextAtSize("PEST CONTROL OPERATIONS -FUMIGATION", 10) / 2) - 25, 12)

        drawText("(SUB RULE (1) OF RULE 9)", width / 2 - boldFont.widthOfTextAtSize("(SUB RULE (1) OF RULE 10)", 12) / 2, 12)
        yPosition -= 50
        drawText("To", 52)
            ;["The Licensing Authority,", "Andhra Pradesh"].forEach((line) => drawText(line, 52))
        yPosition -= 10
        drawPhotoImage();
        drawText("1. Name, address and email address of the Applicant:", 52)
        drawText("Proprietor/Partnership/Public Ltd Firm/Private Limited Firm ID Type: SSI/MSME/Certificate Of Incorporation (COC)", 52)
        drawText("Memorandum of Articles of Association (MoA)/Partneship Deed Resolution of the Board of Directors or Partners", 52)
        drawText(`Name  :   ${applicantDetails.fullName}`, 70);
        drawText(`Age   :   ${applicantDetails.age}`, 70);
        drawText(`Mobile Number    :    ${applicantDetails.mobileNumber}`, 70);
        drawText(`Email ID    :    ${applicantDetails.emailID}`, 70);
        drawText(`Aadhar No    :   ${applicantDetails.aadharNumber}`, 70);
        drawText(`PAN No    :  ${applicantDetails.panNumber}`, 70);
        drawText(`GST No    :  ${applicantDetails.gstNumber}`, 70);
        drawText(`Address   :   ${formatAddress(applicantAddress)}`, 70);
        drawText(`Firm Name    :    ${firmName}`, 70);
        drawText(`Address of the Firm   :   ${firmStatus}`, 70);

        yPosition -= 16
        drawText("2. Complete address of the premises where the Insecticides shall be stored/stocked/issued for use in case of Commercial", 52)
        drawText("Pest Control Operations - Fumigation:", 52)
        drawText(`Address: ${addressPremises(premisesAddress)}`, 70)

        yPosition -= 16
        drawText("3.", 52)
        drawText(`(a) Address of the Registered/Zonal/Branch Office:`, 60)
        drawText(`House / Door No   :   ${addressOfRegisteredOffice.doorNo}`, 70)
        drawText(`Street Name   :   ${zOnalVillage}`, 70)
        drawText(`Village   :   ${zOnalVillage}`, 70)
        drawText(`Mandal    :   ${zonalMandal}`, 70)
        drawText(`District  :   ${zonalDistrict}`, 70)
        drawText(`PIN Code  :   ${addressOfRegisteredOffice.pinCode}`, 70)

        yPosition -= 16
        drawText(`(b) Address of the premises for which the license is applied for:`, 60)
        drawText(`House / Door No   :   ${addressOfPremises.doorNo}`, 70)
        drawText(`Street Name   :   ${addressOfPremiseVillage}`, 70)
        drawText(`Village   :   ${addressOfPremiseVillage}`, 70)
        drawText(`Mandal    :   ${addressOfPremisesMandal}`, 70)
        drawText(`District  :   ${addressOfPremisesDistrict}`, 70)
        drawText(`PIN Code  :   ${addressOfPremises.pinCode}`, 70)

        yPosition -= 16
        drawText(`(c) If yes, State Reference Number of Approval, Date and Validity: `, 60)
        
        yPosition -= 16; 
        drawText("4.Operator Training details", 52)
        yPosition = drawOperatorTrainingTableHeader(52, yPosition); 
        yPosition = drawOperatorTrainingTableRows(operatorTraningDetails, 52, yPosition); 
        yPosition -= 30; 
        drawText(`5. Whether approval of technical Expertise obtained    :   ${isTechnicalExpertise ? "Yes" : "No"}`, 52)
        if(isTechnicalExpertise) {
        yPosition -= 100
        drawText("Approval of Technical Expertise:", 52); 
        yPosition = drawApprovalOfTechnicalExpertiseTableHeader(52, yPosition); 
        yPosition = drawApprovalOfTechnicalExpertiseTableRows(approvalOfTechnicalExpertise, 52, yPosition); 
        }
        yPosition -= 18;
        drawText(`6.Whether any quantity of restricted insecticide in possession as om date of application : ${IsrestrictedInsecticides ? "Yes" : "No"}`, 52)
        if (IsrestrictedInsecticides) {
            drawText(`(a) Quantity of resticted insceticides in possessions   :    ${quantityOfRestrictedInsecticide}`, 62)
        }
        yPosition -= 18;
        drawText(`7. Details  of safty equipment, antidotes all other essential   :    ATTACHED`, 52)
        yPosition -= 16; 
        drawText("Insecticide Details:", 52); 
        yPosition = drawInsecticideDetailsTableHeader(52, yPosition);
        yPosition = drawInsecticideDetailsTableRows(insecticideDetails, 52, yPosition); 


        yPosition -= 18
        drawText("8. Fee Particulars:", 52)
        drawText(`Challan No    :   ${challanDetails?.challanNo}`, 70)
        drawText(`Date  :   ${challanDetails?.challanDate}`, 70)
        drawText(`Amount    :   ${challanDetails?.amount}`, 70)
        drawText(`Bank/Treasury    :    ${challanDetails?.bank}`, 70)
        drawText(`Bank Name    :    ${challanDetails?.treasuryName}`, 70)
        drawText(`Location    :   ${challanDetails?.location}`, 70)

        yPosition -= 16
        drawText("9. Any other Relevant Information:", 52)
        yPosition -= 16


        if (yPosition <= marginBottom + 70) {
            addNewPage(); 
            yPosition = height - 140; 
        }
        drawSignImage();
        drawText("Signature of the Applicant with Seal", 400);
        drawText(`Phone No: ${applicantDetails.mobileNumber}`, 400);
        drawText(`Date:  ${date}`, 400);


        const pdfBytes = await pdfDoc.save()
      const savedPdf = await savePdf(pdfBytes, 'pcoform-II', id, 'Form II');
      application.formData.pdf = savedPdf;
      await updateFumigationApplication(id, application, token);
        const formPdfWithData: FormPdfWithData = {
            formName: "PCO",
            pdf: pdfBytes,
            formData: JSON.parse(JSON.stringify(application.formData))
        };

        return formPdfWithData

    } catch (error) {
        console.error("Error generating NOC Form B:", error);
        throw new Error(error instanceof Error ? error.message : 'Error generating NOC Form B');
    }
}