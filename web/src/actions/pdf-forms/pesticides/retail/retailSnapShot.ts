'use server';

import {
    findInsecticideApplicationById,
    updateInsecticideApplication,
} from '@/actions/pesticides/district/insecticide/insecticideApplication';
import { savePdf } from '@/components/utils/getPdf';
import { InsecticideApplication } from '@/sharedinterfaces/pesticides/insecticide/insecticideApplication.interface';
import puppeteer from 'puppeteer';
import { Document } from '@/sharedinterfaces/document/document.interface';
import { getDistrictName, getMandalName, getStyles, getVillageName } from '@/components/utils/helpers';
import { InsecticideFormData } from '@/sharedinterfaces/pesticides/insecticide/insecticideFormData.interface';
import { decryptAadhaar, encryptAadhaar } from '@/sharedutilities/crypto/aadhaarCrypto';

const sectionHeadings: Record<string, string> = {
    applicantDetails: 'Applicant Details',
    applicantAddress: 'Applicant Address',
    insecticideFirmDetails: 'Insecticide Firm Details',
    stockedAddress: 'Stocked Address',
    insecticideApplicantQualification: 'Insecticide Applicant Qualification',
    partnerDetails: 'Partner Details',
    insecticideResponsiblePerson: 'Insecticide Responsible Person Details',
    salePointAddress: 'Sale Point Address',
    godownAddress: 'Go down Address',
    challanDetails: 'Challan Details',
};

const sectionOrder: (keyof InsecticideFormData)[] = [
    'applicantDetails',
    'applicantAddress',
    'insecticideFirmDetails',
    'stockedAddress',
    'partnerDetails',
    'salePointAddress',
    'challanDetails',
];

const fieldOrder: Record<keyof InsecticideFormData, string[]> = {
    applicantDetails: [
        'fullName',
        'fatherName',
        'age',
        'mobileNumber',
        'aadharNumber',
        'companyName',
        'gstNumber',
        'panNumber',
        'emailID',
    ],
    applicantAddress: ['doorNo', 'location', 'vtc', 'mmc', 'district', 'state', 'pinCode'],
    insecticideFirmDetails: [
        'firmName',
        'concernName',
        'dealerType',
        'concernAdharNumber',
        'address.doorNo',
        'address.location',
        'address.vtc',
        'address.mmc',
        'address.district',
        'address.pinCode',
    ],
    stockedAddress: ['address.doorNo', 'address.location', 'address.vtc', 'address.mmc', 'address.district', 'address.state', 'address.pinCode'],
    partnerDetails: ['name', 'mobileNumber', 'email', 'aadharNumber', 'address'],
    challanDetails: ['challanNo', 'challanDate', 'amount','mobile','paymentStatus' ],
    salePointAddress: ['address.doorNo', 'address.location', 'address.vtc', 'address.mmc', 'address.district', 'address.state', 'address.pinCode'],
    godownAddress: [],
    insecticideApplicantQualification: [],
    insecticideRequiredDocs: [],
    pdf: [],
    snapShot: [],
    insecticideResponsiblePerson: [],
};

const labelMap: Record<string, Record<string, string>> = {
    applicantDetails: {
        fullName: 'Full name of the applicant',
        fatherName: "Father's name",
        age: 'Age',
        mobileNumber: 'Mobile number',
        aadharNumber: 'Aadhar number',
        companyName: 'Company name',
        gstNumber: 'GST number',
        landLineNumber: 'Landline number',
        panNumber: 'PAN number',
        emailID: 'Email ID',
        photo: 'Photo',
    },
    applicantAddress: {
        doorNo: 'Door number',
        location: 'Location',
        vtc: 'Village/Town/City',
        mmc: 'Municipality/Mandal/Corporation',
        district: 'District',
        state: 'State',
        pinCode: 'Pin code',
    },
    insecticideFirmDetails: {
        firmName: 'Firm Name',
        concernName: 'Concern Name',
        dealerType: 'Dealer Type',
        concernAdharNumber: 'Concern AdharNumber',
        'address.doorNo': 'Door Number',
        'address.location': 'Location',
        'address.vtc': 'Village/Town/City',
        'address.mmc': 'Municipality/Mandal/Corporation',
        'address.district': 'District',
        'address.pinCode': 'Pin code',
        'address.state': 'State',
    },
    stockedAddress: {
        'address.doorNo': 'Door number',
        'address.location': 'Location',
        'address.vtc': 'Village/Town/City',
        'address.mmc': 'Municipality/Mandal/Corporation',
        'address.district': 'District',
        'address.state': 'State',
        'address.pinCode': 'Pin code',
    },
    salePointAddress: {
        'address.doorNo': 'Door number',
        'address.location': 'Location',
        'address.vtc': 'Village/Town/City',
        'address.mmc': 'Municipality/Mandal/Corporation',
        'address.district': 'District',
        'address.state': 'State',
        'address.pinCode': 'Pin code',
    },
    challanDetails: {
        challanNo: 'Challan No',
        challanDate: 'Challan Date',
        amount: 'Amount',
        // bank: 'Bank',
        // treasuryName: 'Treasury Name',
        // location: 'Location',
        mobile:'Mobile',
        paymentStatus:"Payment Status"
    },
};

function getNestedValue(obj: any, path: string) {
    let value = path.split('.').reduce((acc, part) => acc && acc[part], obj);

    if (path.includes('district')) {
        value = getDistrictName(value) || value;
    } else if (path.includes('vtc')) {
        const distPath = path.split('.').slice(0, -1).join('.') + '.district';
        const distCode = distPath.split('.').reduce((acc, part) => acc && acc[part], obj) || obj.district;
        const mandalPath = path.split('.').slice(0, -1).join('.') + '.mmc';
        const mandalCode = mandalPath.split('.').reduce((acc, part) => acc && acc[part], obj) || obj.mmc;
        value = getVillageName(distCode, mandalCode, value) || value;
    } else if (path.includes('mmc')) {
        const distPath = path.split('.').slice(0, -1).join('.') + '.district';
        const distCode = distPath.split('.').reduce((acc, part) => acc && acc[part], obj) || obj.district;
        value = getMandalName(distCode, value) || value;
    }

    return value || 'N/A';
}

const formatDate = (date: string | number | Date): string => {
    if (!date) return 'N/A';
    const validDate = new Date(date);

    if (isNaN(validDate.getTime())) {
        throw new Error('Invalid date provided to formatDate');
    }

    const day = String(validDate.getDate()).padStart(2, '0');
    const month = String(validDate.getMonth() + 1).padStart(2, '0');
    const year = validDate.getFullYear();

    return `${day}-${month}-${year}`;
};

const dateLabels = ['Date of validity', 'Challan Date', 'Date of Issue', 'Validity'];
const formatStringValue = (value: string): string => {
    if (value === 'PROPRIETORSHIP') return 'Proprietory';
    return value.replace(/_/g, ' ');
};

async function renderHtml(formData: InsecticideFormData) {
    const styles = getStyles();
    const sectionsHtml = renderSections(formData);

    return `
        <!DOCTYPE html>
        <html>
            <head>
                <meta charset="UTF-8">
                ${styles}
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <div class="title">
                           Insecticide Licence Application Form
                        </div>
                    </div>
                    ${sectionsHtml}
                </div>
            </body>
        </html>
    `;
}

function renderSections(formData: InsecticideFormData) {
    return sectionOrder
        .map((sectionKey) => {
            const sectionValue = formData[sectionKey];
            if (!sectionValue || typeof sectionValue !== 'object') return '';

            const sectionHeading = sectionHeadings[sectionKey] || sectionKey;
            if (sectionKey === 'insecticideRequiredDocs') return '';

            if (Array.isArray(sectionValue)) {
                return sectionValue
                    .map((item, index) => {
                        const fields = fieldOrder[sectionKey];
                        let fieldsHtml = '';

                        for (let i = 0; i < fields.length; i += 2) {
                            const fieldKey1 = fields[i];
                            const fieldKey2 = i + 1 < fields.length ? fields[i + 1] : null;
                            let value1 = getNestedValue(item, fieldKey1);
                            const label1 = labelMap[sectionKey]?.[fieldKey1] || fieldKey1;

                            if (['Firm type', 'Id'].includes(label1)) {
                                value1 = formatStringValue(value1);
                            }
                            if (dateLabels.includes(label1)) {
                                value1 = formatDate(value1);
                            }
                            if (['State'].includes(label1)) {
                                value1 = 'Andhra Pradesh';
                            }

                            const formattedValue1 = value1 === false ? 'NO' : value1 === true ? 'YES' : value1;

                            fieldsHtml += `<tr>`;

                            fieldsHtml += `
                                <td>
                                    <div class="label">${label1}</div>
                                    <div class="value">${formattedValue1 || 'N/A'}</div>
                                </td>
                            `;

                            if (fieldKey2) {
                                let value2 = getNestedValue(item, fieldKey2);
                                const label2 = labelMap[sectionKey]?.[fieldKey2] || fieldKey2;

                                if (['Firm type', 'Id'].includes(label2)) {
                                    value2 = formatStringValue(value2);
                                }
                                if (dateLabels.includes(label2)) {
                                    value2 = formatDate(value2);
                                }
                                if (['State'].includes(label2)) {
                                    value2 = 'Andhra Pradesh';
                                }

                                const formattedValue2 = value2 === false ? 'NO' : value2 === true ? 'YES' : value2;

                                fieldsHtml += `
                                    <td>
                                        <div class="label">${label2}</div>
                                        <div class="value">${formattedValue2 || 'N/A'}</div>
                                    </td>
                                `;
                            } else {
                                fieldsHtml += `<td></td>`;
                            }

                            fieldsHtml += `</tr>`;
                        }

                        return `
                            <div>
                                <h4>${sectionHeading} ${index + 1}</h4>
                                <table>
                                    ${fieldsHtml}
                                </table>
                            </div>
                        `;
                    })
                    .join('');
            }

            let fieldsHtml = '';
            const fields = fieldOrder[sectionKey];

            for (let i = 0; i < fields.length; i += 2) {
                const fieldKey1 = fields[i];
                const fieldKey2 = i + 1 < fields.length ? fields[i + 1] : null;

                let value1 = getNestedValue(sectionValue, fieldKey1);
                const label1 = labelMap[sectionKey]?.[fieldKey1] || fieldKey1;

                if (['Firm type', 'Responsible for'].includes(label1)) {
                    value1 = formatStringValue(value1);
                }
                if (dateLabels.includes(label1)) {
                    value1 = formatDate(value1);
                }
                if (['State'].includes(label1)) {
                    value1 = 'Andhra Pradesh';
                }

                const formattedValue1 = value1 === false ? 'NO' : value1 === true ? 'YES' : value1;

                fieldsHtml += `<tr>`;

                fieldsHtml += `
                    <td>
                        <div class="label">${label1}</div>
                        <div class="value">${formattedValue1 || 'N/A'}</div>
                    </td>
                `;

                if (fieldKey2) {
                    let value2 = getNestedValue(sectionValue, fieldKey2);
                    const label2 = labelMap[sectionKey]?.[fieldKey2] || fieldKey2;

                    if (['Firm type', 'Responsible for'].includes(label2)) {
                        value2 = formatStringValue(value2);
                    }
                    if (dateLabels.includes(label2)) {
                        value2 = formatDate(value2);
                    }
                    if (['State'].includes(label2)) {
                        value2 = 'Andhra Pradesh';
                    }

                    const formattedValue2 = value2 === false ? 'NO' : value2 === true ? 'YES' : value2;

                    fieldsHtml += `
                        <td>
                            <div class="label">${label2}</div>
                            <div class="value">${formattedValue2 || 'N/A'}</div>
                        </td>
                    `;
                } else {
                    fieldsHtml += `<td></td>`;
                }
                fieldsHtml += `</tr>`;
            }

            return `
                <div>
                    <h3>${sectionHeading}</h3>
                    <table>
                        ${fieldsHtml}
                    </table>
                </div>
            `;
        })
        .join('');
}

async function generatePdf(
    applicationId: string,
    application: InsecticideApplication,
    htmlContent: string,
    token: string
): Promise<Buffer> {
    const browser = await puppeteer.launch();
    const page = await browser.newPage();
    await page.setContent(htmlContent, { waitUntil: 'networkidle0' });
    const pdfBuffer = await page.pdf({ format: 'A4' });
    await browser.close();
    const document = await savePdf(pdfBuffer, 'snapShot', applicationId);
    application.formData.snapShot = document;
    await setPdfInRetailApplication(application, document, token);
    return Buffer.from(pdfBuffer);
}

export const retailSnapshot: (id: string, token: string) => Promise<Buffer> = async (
    id: string,
    token: string
): Promise<Buffer> => {
    try {
        const application = await findInsecticideApplicationById(id, token);
        const formData = application.formData;
        formData.applicantDetails.aadharNumber = decryptAadhaar(formData.applicantDetails.aadharNumber) ?? '';
        formData.insecticideFirmDetails.concernAdharNumber = decryptAadhaar(formData.insecticideFirmDetails.concernAdharNumber) ?? '';
        formData.partnerDetails.forEach((partner) => {
            if (partner.aadharNumber) {
                partner.aadharNumber = decryptAadhaar(partner.aadharNumber) ?? '';
            }
        });
        const htmlContent = await renderHtml(formData);
        const pdfBuffer = await generatePdf(id, application, htmlContent, token);
        return pdfBuffer;
    } catch (error) {
        console.error('Error generating PDF snapShot:', error);
        throw new Error('Failed to generate PDF snapShot');
    }
};

export const setPdfInRetailApplication = async (application: InsecticideApplication, document: Document, token: string) => {
    document.name === 'snapShot' ? (application.formData.snapShot = document) : (application.formData.pdf = document);
    if(application.formData?.applicantDetails?.aadharNumber){
        application.formData.applicantDetails.aadharNumber = 
        encryptAadhaar(application.formData.applicantDetails.aadharNumber) ?? '';
    }
    if(application.formData?.insecticideFirmDetails?.concernAdharNumber){
        application.formData.insecticideFirmDetails.concernAdharNumber = 
        encryptAadhaar(application.formData.insecticideFirmDetails.concernAdharNumber) ?? '';
    }
    application.formData.partnerDetails.forEach((partner) => {
        if (partner.aadharNumber) {
            partner.aadharNumber = encryptAadhaar(partner.aadharNumber) ?? '';
        }   
    });
    // saving the changes
    await updateInsecticideApplication(application.id ?? '', application, token);
};