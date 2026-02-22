'use server';
import { formatDate, getDistrictName, getMandalName, getVillageName } from '@/components/utils/helpers';
import { PDFDocument, PDFImage, rgb, StandardFonts } from 'pdf-lib';
import fs, { stat } from 'fs/promises';
import { FormPdfWithData } from '@/sharedinterfaces/additionalInterfaces/formPdfWithData.interface';
import {
    findInsecticideApplicationById,
    updateInsecticideApplication,
} from '@/actions/pesticides/district/insecticide/insecticideApplication';
import { getSafeFilePath } from '@/actions/documents/uploadedImage';
import imageSize from 'image-size';
import sharp from 'sharp';
import { InsecticideApplication } from '@/sharedinterfaces/pesticides/insecticide/insecticideApplication.interface';
import { Document } from '@/sharedinterfaces/document/document.interface';
import { savePdf } from '@/components/utils/getPdf';
import { maskAadhaar, decryptAadhaar } from '@/sharedutilities/crypto/aadhaarCrypto';

export async function retail(id: string, token: string, isSigned: boolean = false) {
    try {
        const application = await findInsecticideApplicationById(id, token);
        const applicantDetails = application.formData.applicantDetails;
        const applicantAddress = application.formData.applicantAddress;
        const addressOfPremiseVillage = applicantAddress.vtc
            ? getVillageName(applicantAddress.district, applicantAddress.mmc, applicantAddress.vtc)
            : '';
        const addressOfPremisesMandal = applicantAddress.mmc
            ? getMandalName(applicantAddress.district, applicantAddress.mmc)
            : '';
        const addressOfPremisesDistrict = applicantAddress.district ? getDistrictName(applicantAddress.district) : '';
        const salePointAddress = application.formData.salePointAddress.address;
        const salePointAddressVillage = salePointAddress.vtc
            ? getVillageName(salePointAddress.district, salePointAddress.mmc, salePointAddress.vtc)
            : '';
        const salePointAddressMandal = salePointAddress.mmc ? getMandalName(salePointAddress.district, salePointAddress.mmc) : '';
        const salePointAddressDistrict = salePointAddress.district ? getDistrictName(salePointAddress.district) : '';
        const challanDetails = application.formData.challanDetails;
        const firmDetailsAddress = application.formData.insecticideFirmDetails.address;
        const firmDetailsAddressVillage = firmDetailsAddress?.vtc
            ? getVillageName(firmDetailsAddress?.district, firmDetailsAddress?.mmc, firmDetailsAddress?.vtc)
            : '';
        const firmDetailsAddressMandal = firmDetailsAddress?.mmc
            ? getMandalName(firmDetailsAddress?.district, firmDetailsAddress?.mmc)
            : '';
        const firmDetailsAddressDistrict = firmDetailsAddress?.district ? getDistrictName(firmDetailsAddress?.district) : '';
        const insecticideFirmDetails = application.formData.insecticideFirmDetails;

        const partnerDetails = application.formData.partnerDetails;
        const partnerDetailsAddress = partnerDetails[0]?.address;
        const partnerDetailsAddressVillage = partnerDetailsAddress?.vtc
            ? getVillageName(partnerDetailsAddress?.district, partnerDetailsAddress?.mmc, partnerDetailsAddress?.vtc)
            : '';
        const partnerDetailsAddressMandal = partnerDetailsAddress?.mmc
            ? getMandalName(partnerDetailsAddress?.district, partnerDetailsAddress?.mmc)
            : '';
        const partnerDetailsAddressDistrict = partnerDetailsAddress?.district
            ? getDistrictName(partnerDetailsAddress?.district)
            : '';

        const godownAddress = application.formData.godownAddress;
        const godownAddressVillage = godownAddress[0]?.address?.vtc
            ? getVillageName(godownAddress[0]?.address?.district, godownAddress[0]?.address?.mmc, godownAddress[0]?.address?.vtc)
            : '';
        const godownAddressMandal = godownAddress[0]?.address?.mmc
            ? getMandalName(godownAddress[0]?.address?.district, godownAddress[0]?.address?.mmc)
            : '';
        const godownAddressDistrict = godownAddress[0]?.address?.district
            ? getDistrictName(godownAddress[0]?.address?.district)
            : '';

        const personalDetails = Object.values(application.formData.insecticideResponsiblePerson || {}).map((person: any) => ({
            name: person.responsiblePerson.name,
            fatherName: person.responsiblePerson.fatherName || 'N/A', // Assuming `fatherName` is optional
            age: person.responsiblePerson.age,
            designation: person.responsiblePerson.designation,
            qualification: person.responsiblePerson.qualification,
            presentAddress: person.presentAddress,
            permanentAddress: person.permanantAddress,
        }));
        const date = await formatDate(application.updatedTimeStamp ?? new Date());

        const pdfDoc = await PDFDocument.create();
        let page = pdfDoc.addPage([595, 842]);
        let { width, height } = page.getSize();

        const regularFont = await pdfDoc.embedFont(StandardFonts.TimesRoman);
        const boldFont = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);

        const imageBytes = await fs.readFile('./public/assets/ap-logo-new.png');
        const image = await pdfDoc.embedPng(imageBytes);

        const tickImageBytes = await fs.readFile('./public/assets/digital-signature.png');
        const digitalSignature = await pdfDoc.embedPng(tickImageBytes);
        const safeFilePath = applicantDetails.photo?.url ? await getSafeFilePath(applicantDetails.photo?.url ?? '') : '';
        const signFilePath = applicantDetails.signature?.url ? await getSafeFilePath(applicantDetails.signature?.url ?? '') : '';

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
        let signImage = signFilePath ? await processImage(signFilePath) : undefined;
        let yPosition = height - 63;
        const lineHeight = 25;
        const marginBottom = 50;

        const addNewPage = () => {
            page = pdfDoc.addPage([595, 842]);
            ({ width, height } = page.getSize());
            yPosition = height - 50;
        };
        const drawText = (text: string, x: number, size = 12, font = regularFont, maxWidth: number = width - 140) => {
            if (yPosition <= marginBottom) addNewPage();

            if (maxWidth) {
                const words = text.split(' ');
                let line = '';
                for (const word of words) {
                    const testLine = line + word + ' ';
                    const testWidth = font.widthOfTextAtSize(testLine, size);
                    if (testWidth > maxWidth) {
                        page.drawText(line, { x, y: yPosition, size, font });
                        yPosition -= lineHeight;
                        line = word + ' ';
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

        const drawImage = () => {
            if (yPosition <= marginBottom + 50) addNewPage();
            page.drawImage(image, {
                x: (width - 50) / 2,
                y: height - 63,
                width: 50,
                height: 50,
            });
            yPosition -= 20;
        };

        const drawPhotoImage = () => {
            if (yPosition <= marginBottom + 50) addNewPage();
            drawImageBorder(450, yPosition);
            page.drawImage(photoImage, {
                x: 450,
                y: yPosition,
                width: 120,
                height: 144,
            });
            yPosition -= 10;
        };

        const drawSignImage = () => {
            if (yPosition <= marginBottom + 50) addNewPage();
            if (signImage) {
                page.drawImage(signImage, {
                    x: 400,
                    y: yPosition,
                    width: 120,
                    height: 144,
                });
            }
            yPosition -= 20;
        };
        const drawImageBorder = (x: number, y: number) => {
            page.drawRectangle({
                x: x,
                y: y,
                width: 120,
                height: 144,
                borderWidth: 1,
                borderColor: rgb(0, 0, 0),
            });
        };

        drawImage();
        drawText('INSECTICIDE', width / 2 - boldFont.widthOfTextAtSize('INSECTICIDE', 14) / 2, 14, boldFont);
        drawText('FORM II', width / 2 - regularFont.widthOfTextAtSize('FORM II', 10) / 2, 12);
        drawText('APPLICATION FOR', width / 2 - regularFont.widthOfTextAtSize('APPLICATION FOR', 10) / 2, 12);
        drawText(
            'GRANT OF LICENCE TO SELL, STOCK OR EXHIBIT FOR SALE OR DISTRIBUTE',
            width / 2 -
                regularFont.widthOfTextAtSize('GRANT OF LICENCE TO SELL, STOCK OR EXHIBIT FOR SALE OR DISTRIBUTE', 10) / 2 -
                25,
            12
        );
        drawText(
            'INSECTICIDES UNDER SUB RULE (1) OF RULE10',
            width / 2 - regularFont.widthOfTextAtSize('INSECTICIDES UNDER SUB RULE (1) OF RULE10', 10) / 2 - 25,
            12
        );
        yPosition -= 50;
        drawText('To', 52);
        ['The Joint Director of Agriculture,', 'Andhra Pradesh'].forEach((line) => drawText(line, 52));
        yPosition -= 10;
        drawPhotoImage();
        drawText('1. Name, address and email address of the Applicant : ', 52, 12, boldFont);
        drawText(`Name :   ${applicantDetails.fullName}`, 65);
        drawText(`Age :   ${applicantDetails.age}`, 65);
        drawText(`Mobile Number :   ${applicantDetails.mobileNumber}`, 65);
        drawText(`Email ID :    ${applicantDetails.emailID}`, 65);
        drawText(`Aadhar No :   ${maskAadhaar(decryptAadhaar(applicantDetails.aadharNumber) ?? '')}`, 65);
        drawText(`House / Door No :    ${applicantAddress.doorNo}`, 65);
        drawText(`Street Name :    ${addressOfPremiseVillage}`, 65);
        drawText(`Village :    ${addressOfPremiseVillage}`, 65);
        drawText(`Mandal :    ${addressOfPremisesMandal}`, 65);
        drawText(`District :    ${addressOfPremisesDistrict}`, 65);
        drawText(`PIN Code :    ${applicantAddress.pinCode}`, 65);
        drawText(`Firm Details :`, 52, 12, boldFont);
        drawText(`Firm Name :    ${insecticideFirmDetails.firmName}`, 65);
        drawText(`Dealer Type :    ${insecticideFirmDetails.dealerType}`, 65);
        drawText(`Concern Name :    ${insecticideFirmDetails.concernName}`, 65);
        drawText(`Concern AdharNumber :    ${insecticideFirmDetails.concernAdharNumber}`, 65);
        drawText(`House / Door No :    ${insecticideFirmDetails.address?.doorNo}`, 65);
        drawText(`Street Name :    ${firmDetailsAddressVillage}`, 65);
        drawText(`Village :    ${firmDetailsAddressVillage}`, 65);
        drawText(`Mandal :    ${firmDetailsAddressMandal}`, 65);
        drawText(`District :    ${firmDetailsAddressDistrict}`, 65);
        drawText(`PIN Code :    ${insecticideFirmDetails.address?.pinCode}`, 65);
        yPosition -= 10;
        page.drawLine({
            start: {
                x: width / 2 - boldFont.widthOfTextAtSize('THE APPLICANT HAVING PRESCRIBED QUALIFICATION', 14) / 2,
                y: yPosition - 5,
            },
            end: {
                x: width / 2 + boldFont.widthOfTextAtSize('THE APPLICANT HAVING PRESCRIBED QUALIFICATION', 14) / 2,
                y: yPosition - 5,
            },
            thickness: 1,
            color: rgb(0, 0, 0),
        });
        drawText(
            'THE APPLICANT HAVING PRESCRIBED QUALIFICATION',
            width / 2 - boldFont.widthOfTextAtSize('THE APPLICANT HAVING PRESCRIBED QUALIFICATION', 13) / 2,
            13,
            boldFont
        );
        drawText(
            `B.Sc (Ag)/B.Sc Bio Chemistry/ B.Sc Biotechnology/ B.Sc B.Z.C/ B.Sc Life Sciences/ One Year Diploma in Agriculture or Horticulture or Course content related to Plant Protection and Pesticides Management/ Certificate course of twelve week duration with one class a week in Insecticides Management from any State Agriculture University or Krishi Vigyan Kendras or National Institute of Agricultural Extension Management, Hyderabad or National Institute of Rural Development and Panchayati Raj or National Institute of Plant Health Management, Hyderabad, State Agricultural Management and Extension Training Institute, Central or State research institutes or any other Government recognized university or institute/ Any other / Exempted from Qualifications`,
            68,
            13,
            regularFont,
            width - 100
        );
        yPosition -= 10;
        page.drawLine({
            start: {
                x: width / 2 - boldFont.widthOfTextAtSize('THE APPLICANT EXEMPTED FROM PRESCRIBED QUALIFICATION', 13) / 2,
                y: yPosition - 5,
            },
            end: {
                x: width / 2 + boldFont.widthOfTextAtSize('THE APPLICANT EXEMPTED FROM PRESCRIBED QUALIFICATION', 13) / 2,
                y: yPosition - 5,
            },
            thickness: 1,
            color: rgb(0, 0, 0),
        });
        drawText(
            'THE APPLICANT EXEMPTED FROM PRESCRIBED QUALIFICATION',
            width / 2 - boldFont.widthOfTextAtSize('THE APPLICANT EXEMPTED FROM PRESCRIBED QUALIFICATION', 13) / 2,
            13,
            boldFont
        );
        partnerDetails.forEach((partner, index) => {
            drawText(`Partner ${index + 1}:`, 52, 12, boldFont); // Display Partner Number
            drawText(`Name: ${partner.name}`, 68, 12, regularFont, width - 100);
            drawText(`Mobile Number: ${partner.mobileNumber}`, 68, 12, regularFont, width - 100);
            drawText(`Email ID: ${partner.email}`, 68, 12, regularFont, width - 100);
            drawText(`Aadhar No: ${maskAadhaar(decryptAadhaar(partner.aadharNumber) ?? '')}`, 68, 12, regularFont, width - 100);
            drawText(`House / Door No: ${partner.address.doorNo}`, 68, 12, regularFont, width - 100);
            drawText(`Street Name: ${partner.address.location}`, 68, 12, regularFont, width - 100);
            drawText(`Village: ${partnerDetailsAddressVillage}`, 68, 12, regularFont, width - 100);
            drawText(`Mandal: ${partnerDetailsAddressMandal}`, 68, 12, regularFont, width - 100);
            drawText(`District: ${partnerDetailsAddressDistrict}`, 68, 12, regularFont, width - 100);
            drawText(`PIN Code: ${partner.address.pinCode}`, 68, 12, regularFont, width - 100);

            // Add spacing between partners
            yPosition -= 20;
            if (yPosition <= marginBottom) addNewPage();
        });
        yPosition -= 10;
        yPosition += 5;
        page.drawLine({
            start: { x: width / 2 - boldFont.widthOfTextAtSize('DETAILS OF THE DEALER PREMISES', 13) / 2, y: yPosition - 5 },
            end: { x: width / 2 + boldFont.widthOfTextAtSize('DETAILS OF THE DEALER PREMISES', 13) / 2, y: yPosition - 5 },
            thickness: 1,
            color: rgb(0, 0, 0),
        });
        drawText(
            'DETAILS OF THE DEALER PREMISES',
            width / 2 - boldFont.widthOfTextAtSize('DETAILS OF THE DEALER PREMISES', 13) / 2,
            13,
            boldFont
        );

        page.drawLine({
            start: { x: width / 2 - boldFont.widthOfTextAtSize('Sale Point Address', 13) / 2, y: yPosition - 5 },
            end: { x: width / 2 + boldFont.widthOfTextAtSize('Sale Point Address', 13) / 2, y: yPosition - 5 },
            thickness: 1,
            color: rgb(0, 0, 0),
        });
        drawText('Sale Point Address', width / 2 - boldFont.widthOfTextAtSize('Sale Point Address', 13) / 2, 13, boldFont);
        yPosition -= 10;
        drawText(`House / Door No : ${salePointAddress.doorNo}`, 80);
        drawText(`Street Name : ${salePointAddressVillage}`, 80);
        drawText(`Village : ${salePointAddressVillage}`, 80);
        drawText(`Mandal : ${salePointAddressMandal}`, 80);
        drawText(`District : ${salePointAddressDistrict}`, 80);
        drawText(`PIN Code : ${salePointAddress.pinCode}`, 80);

        page.drawLine({
            start: { x: width / 2 - boldFont.widthOfTextAtSize('Godown Address (Add Godown option)', 13) / 2, y: yPosition - 5 },
            end: { x: width / 2 + boldFont.widthOfTextAtSize('Godown Address (Add Godown option)', 13) / 2, y: yPosition - 5 },
            thickness: 1,
            color: rgb(0, 0, 0),
        });
        console.log(godownAddress, 'godownAddressgodownAddress');
        drawText(
            'Godown Address (Add Godown option)',
            width / 2 - boldFont.widthOfTextAtSize('Godown Address (Add Godown option)', 13) / 2,
            13,
            boldFont
        );
        yPosition;
        godownAddress.forEach((godown, index) => {
            drawText(`Godown ${index + 1}:`, 52, 12, boldFont); // Display Godown Number
            drawText(`House / Door No: ${godown.address.doorNo}`, 68, 12, regularFont, width - 100);
            drawText(`Street Name: ${godown.address.location}`, 68, 12, regularFont, width - 100);
            drawText(`Village: ${godownAddressVillage}`, 68, 12, regularFont, width - 100);
            drawText(`Mandal: ${godownAddressMandal}`, 68, 12, regularFont, width - 100);
            drawText(`District: ${godownAddressDistrict}`, 68, 12, regularFont, width - 100);
            drawText(`PIN Code: ${godown.address.pinCode}`, 68, 12, regularFont, width - 100);
            drawText(
                `Whether any of above premises is situated in residential area: ${godown.isAddressInResidentialArea === 'yes' ? 'Yes' : 'No'}`,
                68,
                12,
                regularFont,
                width - 100
            );
            drawText(
                `Whether food articles are also stored in any of the above premises: ${godown.isFoodArticalsStored === 'yes' ? 'Yes' : 'No'}`,
                68,
                12,
                regularFont,
                width - 100
            );

            // Add spacing between godowns
            yPosition -= 20;
            if (yPosition <= marginBottom) addNewPage();
        });
        yPosition -= 10;
        yPosition += 5;
        page.drawLine({
            start: { x: width / 2 - boldFont.widthOfTextAtSize('Person Responsible Details', 13) / 2, y: yPosition - 5 },
            end: { x: width / 2 + boldFont.widthOfTextAtSize('Person Responsible Details', 13) / 2, y: yPosition - 5 },
            thickness: 1,
            color: rgb(0, 0, 0),
        });
        drawText(
            'Person Responsible Details',
            width / 2 - boldFont.widthOfTextAtSize('Person Responsible Details', 13) / 2,
            13,
            boldFont
        );

        personalDetails.forEach((person, index) => {
            const presentAddress = person.presentAddress;
            const permanentAddress = person.permanentAddress;

            drawText(`Responsible Person ${index + 1}:`, 52, 12, boldFont); // Display Responsible Person Number
            drawText(`Name of the Person: ${person.name}`, 68, 12, regularFont, width - 100);
            drawText(`Father's Name: ${person.fatherName}`, 68, 12, regularFont, width - 100);
            drawText(`Age: ${person.age}`, 68, 12, regularFont, width - 100);
            drawText(`Designation: ${person.designation}`, 68, 12, regularFont, width - 100);
            drawText(`Qualification: ${person.qualification}`, 68, 12, regularFont, width - 100);

            // Present Address
            drawText(`Present Address:`, 52, 12, boldFont);
            drawText(`House / Door No: ${presentAddress.doorNo}`, 68, 12, regularFont, width - 100);
            drawText(`Street Name: ${presentAddress.location}`, 68, 12, regularFont, width - 100);
            drawText(
                `Village: ${presentAddress.vtc ? getVillageName(presentAddress.district, presentAddress.mmc, presentAddress.vtc) : ''}`,
                68,
                12,
                regularFont,
                width - 100
            );
            drawText(
                `Mandal: ${presentAddress.mmc ? getMandalName(presentAddress.district, presentAddress.mmc) : ''}`,
                68,
                12,
                regularFont,
                width - 100
            );
            drawText(
                `District: ${presentAddress.district ? getDistrictName(presentAddress.district) : ''}`,
                68,
                12,
                regularFont,
                width - 100
            );
            drawText(`PIN Code: ${presentAddress.pinCode}`, 68, 12, regularFont, width - 100);

            // Permanent Address
            drawText(`Permanent Address:`, 52, 12, boldFont);
            drawText(`House / Door No: ${permanentAddress.doorNo}`, 68, 12, regularFont, width - 100);
            drawText(`Street Name: ${permanentAddress.location}`, 68, 12, regularFont, width - 100);
            drawText(
                `Village: ${permanentAddress.vtc ? getVillageName(permanentAddress.district, permanentAddress.mmc, permanentAddress.vtc) : ''}`,
                68,
                12,
                regularFont,
                width - 100
            );
            drawText(
                `Mandal: ${permanentAddress.mmc ? getMandalName(permanentAddress.district, permanentAddress.mmc) : ''}`,
                68,
                12,
                regularFont,
                width - 100
            );
            drawText(
                `District: ${permanentAddress.district ? getDistrictName(permanentAddress.district) : ''}`,
                68,
                12,
                regularFont,
                width - 100
            );
            drawText(`PIN Code: ${permanentAddress.pinCode}`, 68, 12, regularFont, width - 100);

            // Add spacing between entries
            yPosition -= 20;
            if (yPosition <= marginBottom) addNewPage();
        });

        drawText(
            `B.Sc (Ag)/B.Sc Bio Chemistry/ B.Sc Biotechnology/ B.Sc B.Z.C/ B.Sc Life Sciences/ One Year Diploma in Agriculture or Horticulture or Course content related to Plant Protection and Pesticides Management/ Certificate course of twelve week duration with one class a week in Insecticides Management from any State Agriculture University or Krishi Vigyan Kendras or National Institute of Agricultural Extension Management, Hyderabad or National Institute of Rural Development and Panchayati Raj or National Institute of Plant Health Management, Hyderabad, State Agricultural Management and Extension Training Institute, Central or State research institutes or any other Government recognized university or institute/ Any other / Exempted from Qualifications`,
            68,
            13,
            regularFont,
            width - 100
        );
        drawText(
            `Name of the Pesticides in which the applicant desires to carry on business: Principal Certificates approved by the Commissionerate of Agriculture till date`,
            68,
            13,
            regularFont,
            width - 100
        );
        yPosition -= 20;
        page.drawLine({
            start: { x: width / 2 - boldFont.widthOfTextAtSize('Challan Details', 13) / 2 - 5, y: yPosition - 2 },
            end: { x: width / 2 + boldFont.widthOfTextAtSize('Challan Details', 13) / 2 + 5, y: yPosition - 2 },
            thickness: 1,
        });
        console.log(challanDetails, 'challanDetailschallanDetails');
        drawText('Challan Details', width / 2 - boldFont.widthOfTextAtSize('Challan Details', 13) / 2, 13, boldFont);
        yPosition -= 10;
        
        const challanDate = await formatDate(challanDetails.challanDate ?? '');

        drawText(`challan No : ${challanDetails.challanNo}`, 63);
        drawText(`Date : ${challanDate}`, 63);
        drawText(`Amount : ${challanDetails.amount}`, 63);
        drawText(`Payment Status : ${challanDetails.paymentStatus}`, 63);
        drawText(`Name of the Applicant : ${challanDetails.rn}`, 63);
        drawText(`Email : ${challanDetails.email}`, 63);
        yPosition -= 10;
        page.drawLine({
            start: { x: width / 2 - boldFont.widthOfTextAtSize('Declaration', 13) / 2, y: yPosition - 5 },
            end: { x: width / 2 + boldFont.widthOfTextAtSize('Declaration', 13) / 2, y: yPosition - 5 },
            thickness: 1,
            color: rgb(0, 0, 0),
        });
        drawText('Declaration', width / 2 - boldFont.widthOfTextAtSize('Declaration', 13) / 2, 13, boldFont);
        drawText(
            `I/We declare that the information given above is true to the best of my/our knowledge and belief and no part thereof is false or no material information has been concealed.`,
            68,
            13,
            regularFont,
            width - 100
        );
        yPosition -= 120;
        if (signImage) {
            drawSignImage();
        }
        drawText('Signature of the Applicant with Seal', 350);
        drawText(`Phone No: ${applicantDetails.mobileNumber}`, 350);
        drawText(`Date: ${date}`, 350);

        const pdfBytes = await pdfDoc.save();
        const doc = await savePdf(pdfBytes, 'pdf', id, 'Form II');
        application.formData.pdf = doc;
        await updateInsecticideApplication(id, application, token);
        await setPdfInPesticidesRetailApplication(application, doc, token);
        const base64string = Buffer.from(pdfBytes).toString('base64');

        const formPdfWithData: FormPdfWithData = {
            formName: 'Insecticide Form II',
            pdf: pdfBytes,
            base64: base64string,
            formData: JSON.parse(JSON.stringify(application.formData)),
        };

        return formPdfWithData;
    } catch (error) {
        console.error('Error generating NOC Form B:', error);
        throw new Error(error instanceof Error ? error.message : 'Error generating Retail Form II');
    }
}

export const setPdfInPesticidesRetailApplication = async (
    application: InsecticideApplication,
    document: Document,
    token: string
) => {
    const docName = document.name;
    docName === 'pdf' ? (application.formData.pdf = document) : (application.formData.snapShot = document);
    // saving the changes
    await updateInsecticideApplication(application.id ?? '', application, token);
};
