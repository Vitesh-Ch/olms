'use server';

import { savePdf } from '@/components/utils/getPdf';
import { getDistrictName, getMandalName, getStyles, getVillageName } from '@/components/utils/helpers';
import puppeteer from 'puppeteer';
import { Document } from '@/sharedinterfaces/document/document.interface';
import { PesticidesFumigationFormData } from '@/sharedinterfaces/pesticides/Fumigation/PesticidesFumigationFormData';
import { PesticidesFumigationApplication } from '@/sharedinterfaces/pesticides/Fumigation/PesticidesFumigationApplication';
import {
    getFumigationApplication,
    updateFumigationApplication,
} from '@/actions/pesticides/state/CommercialPestControl-Fumigation/pesticideCommercialPestControlFumigationApplication';
import { decryptAadhaar, encryptAadhaar } from '@/sharedutilities/crypto/aadhaarCrypto';

const sectionHeadings: Record<string, string> = {
    applicantDetails: 'Applicant Details',
    applicantAddress: 'Applicant Address',
    fumigationFirmDetails: 'Firm Details',
    premisesAddress: 'Manufacturing Premises Address',
    operatorTrainingDetails: 'Operator Training Details',
    addressOfRegisteredOffice: 'Registered Office Address',
    addressOfPremises: 'Premises Address',
    approvalOfTechnicalExpertise: 'Approval of Technical Expertise',
    restrictedInsecticidePosssession: 'Restricted Insecticide Possession',
    insecticideDetails: 'Insecticide(s) details in case of license to fumigation ',
    challanDetails: 'Challan Details',
};

const sectionOrder: (keyof PesticidesFumigationFormData)[] = [
    'applicantDetails',
    'applicantAddress',
    'fumigationFirmDetails',
    'premisesAddress',
    'operatorTrainingDetails',
    'addressOfRegisteredOffice',
    'addressOfPremises',
    'approvalOfTechnicalExpertise',
    'restrictedInsecticidePosssession',
    'insecticideDetails',
    'challanDetails',
];

const fieldOrder: Record<keyof PesticidesFumigationFormData, string[]> = {
    applicantDetails: [
        'fullName',
        'fatherName',
        'age',
        'mobileNumber',
        'aadharNumber',
        'companyName',
        'gstNumber',
        'landLineNumber',
        'panNumber',
        'emailID',
    ],
    applicantAddress: ['doorNo', 'location', 'vtc', 'mmc', 'district', 'state', 'pinCode'],
    restrictedInsecticidePosssession: ['IsrestrictedInsecticides', 'quantityOfRestrictedInsecticide'],
    insecticideDetails: [
        'insecticideMethylBromide',
        'insecticideAluminumPhosphine',
        'insecticidesRelevantInfo',
        'detailsOfDeclarationForm',
    ],
    challanDetails: ['insecticideAluminumPhosphine', 'insecticidesRelevantInfo', 'detailsOfDeclarationForm'],
    fumigationFirmDetails: ['firmName', 'firmStatus'],
    premisesAddress: ['doorNo', 'location', 'vtc', 'mmc', 'district', 'state', 'pinCode'],
    premisesDoc: [],
    operatorTrainingDetails: [
        'nameOfOperator',
        'nameOfTrainig',
        'durationOfTraining',
        'certificateAwardedDate',
        'designation',
        'qualification',
    ],
    addressOfRegisteredOffice: ['doorNo', 'location', 'vtc', 'mmc', 'district', 'state', 'pinCode'],
    addressOfPremises: ['doorNo', 'location', 'vtc', 'mmc', 'district', 'state', 'pinCode'],
    approvalOfTechnicalExpertise: ['isTechnicalExpertise', 'methylBromide', 'aluminumPhosphine'],
    safteyEpquipmemtDoc: [],
    requiredDocsForPesticidesFumigation: [],
    snapShot: [],
    pdf: [],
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
    premisesAddress: {
        doorNo: 'Door number',
        location: 'Location',
        vtc: 'Village/Town/City',
        mmc: 'Municipality/Mandal/Corporation',
        district: 'District',
        state: 'State',
        pinCode: 'Pin code',
    },
    addressOfRegisteredOffice: {
        doorNo: 'Door number',
        location: 'Location',
        vtc: 'Village/Town/City',
        mmc: 'Municipality/Mandal/Corporation',
        district: 'District',
        state: 'State',
        pinCode: 'Pin code',
    },
    restrictedInsecticidePosssession: {
        IsrestrictedInsecticides: 'Whether any quantity of restricted insecticide in possession as on the date of application?',
        quantityOfRestrictedInsecticide: 'Quantity of resticted insceticides in possessions',
    },
    insecticideDetails: {
        insecticideMethylBromide: 'Methyl Bromide',
        insecticideAluminumPhosphine: 'Aluminium Phosphide',
        insecticidesRelevantInfo: 'Any relevant information',
        detailsOfDeclarationForm: 'Details of declaration form',
    },
    fumigationFirmDetails: {
        firmName: 'Firm Name',
        firmStatus: 'Firm Status',
    },
    addressOfPremises: {
        doorNo: 'Door number',
        location: 'Location',
        vtc: 'Village/Town/City',
        mmc: 'Municipality/Mandal/Corporation',
        district: 'District',
        state: 'State',
        pinCode: 'Pin code',
    },
    operatorTrainingDetails: {
        nameOfOperator: 'Name of Operator',
        nameOfTrainig: 'Name of Training',
        durationOfTraining: 'Duration of Training',
        certificateAwardedDate: 'Certificate Awarded Date',
        designation: 'Designation',
        qualification: 'Qualification',
    },
    approvalOfTechnicalExpertise: {
        isTechnicalExpertise: 'Whether approval of technical Expertise obtained',
        methylBromide: 'Methyl Bromide',
        aluminumPhosphine: 'Aluminium Phosphide',
    },

    challanDetails: {
        challanNo: 'Challan No',
        challanDate: 'Challan Date',
        amount: 'Amount',
        bank: 'Bank',
        treasuryName: 'Treasury Name',
        location: 'Location',
    },
};

function getNestedValue(obj: any, path: string) {
    let value = path.split('.').reduce((acc, part) => acc && acc[part], obj);

    if (path === 'district') {
        value = getDistrictName(value);
    } else if (path === 'vtc') {
        const distPath = 'district';
        const distCode = distPath.split('.').reduce((acc, part) => acc && acc[part], obj);
        const mandalPath = 'mmc';
        const mandalCode = mandalPath.split('.').reduce((acc, part) => acc && acc[part], obj);

        value = getVillageName(distCode, mandalCode, value);
    } else if (path === 'mmc') {
        const distPath = 'district';
        const distCode = distPath.split('.').reduce((acc, part) => acc && acc[part], obj);
        value = getMandalName(distCode, value);
    }

    return value;
}

const formatDate = (date: string | number | Date): string => {
    if (!date) return '';
    const validDate = new Date(date);

    if (isNaN(validDate.getTime())) {
        ``;
        throw new Error('Invalid date provided to formatDate');
    }

    const day = String(validDate.getDate()).padStart(2, '0');
    const month = String(validDate.getMonth() + 1).padStart(2, '0');
    const year = validDate.getFullYear();

    return `${day}-${month}-${year}`;
};

const formatStringValue = (value: string): string => {
    if (value === 'PROPRIETORSHIP') return 'Proprietory';
    // Replacing all underscores(_) with space
    return value.replace(/_/g, ' ');
};

const dateLabels = ['Date of validity', 'Challan Date', 'Date of Issue', 'Validity'];

async function renderHtml(formData: PesticidesFumigationFormData) {
    // Define styles for the PDF
    const styles = getStyles();
    // Generate the sections HTML
    const sectionsHtml = renderSections(formData);

    // Complete HTML document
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
                            Commercial PCO - Fumigation License
                        </div>
                    </div>
                    ${sectionsHtml}
                </div>
            </body>
        </html>
    `;
}

// Function to render sections using tables instead of div grid
function renderSections(formData: PesticidesFumigationFormData) {
    return sectionOrder
        .map((sectionKey) => {
            const sectionValue = formData[sectionKey];
            if (!sectionValue || typeof sectionValue !== 'object') return '';

            const sectionHeading = sectionHeadings[sectionKey] || sectionKey;
            if (sectionKey === 'requiredDocsForPesticidesFumigation') return ''; // Skip documents section

            // Process array of objects (e.g., multiple qualifications)
            if (Array.isArray(sectionValue)) {
                return sectionValue
                    .map((item, index) => {
                        // Group fields in pairs for array items too, just like for single objects
                        const fields = fieldOrder[sectionKey];
                        let fieldsHtml = '';

                        for (let i = 0; i < fields.length; i += 2) {
                            const fieldKey1 = fields[i];
                            const fieldKey2 = i + 1 < fields.length ? fields[i + 1] : null;
                            let value1 = getNestedValue(item, fieldKey1);
                            const label1 = labelMap[sectionKey]?.[fieldKey1] || fieldKey1;

                            // Apply formatting
                            if (['Firm type', 'Id'].includes(label1)) {
                                value1 = formatStringValue(value1);
                            }
                            if (dateLabels.includes(label1)) {
                                value1 = formatDate(value1);
                            }
                            if (['State'].includes(label1)) {
                                value1 = 'Andhra Pradesh';
                            }

                            // Format the first value
                            const formattedValue1 =
                                value1 === false ? 'NO' : value1 === true ? 'YES' : value1 ? value1.toString() : 'N/A';

                            // Create row opening
                            fieldsHtml += `<tr>`;

                            // Add first cell
                            fieldsHtml += `
                                <td>
                                    <div class="label">${label1}</div>
                                    <div class="value">${formattedValue1}</div>
                                </td>
                            `;

                            // Add second cell if it exists
                            if (fieldKey2) {
                                let value2 = getNestedValue(item, fieldKey2);
                                const label2 = labelMap[sectionKey]?.[fieldKey2] || fieldKey2;

                                // Apply formatting to second value
                                if (['Firm type', 'Id'].includes(label2)) {
                                    value2 = formatStringValue(value2);
                                }
                                if (dateLabels.includes(label2)) {
                                    value2 = formatDate(value2);
                                }
                                if (['State'].includes(label2)) {
                                    value2 = 'Andhra Pradesh';
                                }

                                // Format the second value
                                const formattedValue2 =
                                    value2 === false ? 'NO' : value2 === true ? 'YES' : value2 ? value2.toString() : 'N/A';

                                fieldsHtml += `
                                    <td>
                                        <div class="label">${label2}</div>
                                        <div class="value">${formattedValue2}</div>
                                    </td>
                                `;
                            } else {
                                // Empty cell for alignment
                                fieldsHtml += `<td></td>`;
                            }

                            // Close the row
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

            // Process single object (main sections)
            // Group fields in pairs for two-column layout
            let fieldsHtml = '';
            const fields = fieldOrder[sectionKey];

            for (let i = 0; i < fields.length; i += 2) {
                const fieldKey1 = fields[i];
                const fieldKey2 = i + 1 < fields.length ? fields[i + 1] : null;

                let value1 = getNestedValue(sectionValue, fieldKey1);
                const label1 = labelMap[sectionKey]?.[fieldKey1] || fieldKey1;

                // Apply formatting
                if (['Firm type', 'Responsible for'].includes(label1)) {
                    value1 = formatStringValue(value1);
                }
                if (dateLabels.includes(label1)) {
                    value1 = formatDate(value1);
                }
                if (['State'].includes(label1)) {
                    value1 = 'Andhra Pradesh';
                }

                // Format the first value
                const formattedValue1 = value1 === false ? 'NO' : value1 === true ? 'YES' : value1 ? value1.toString() : 'N/A';

                // Create row opening
                fieldsHtml += `<tr>`;

                // Add first cell
                fieldsHtml += `
                    <td>
                        <div class="label">${label1}</div>
                        <div class="value">${formattedValue1}</div>
                    </td>
                `;

                // Add second cell if it exists
                if (fieldKey2) {
                    let value2 = getNestedValue(sectionValue, fieldKey2);
                    const label2 = labelMap[sectionKey]?.[fieldKey2] || fieldKey2;

                    // Apply formatting to second value
                    if (['Firm type', 'Responsible for'].includes(label2)) {
                        value2 = formatStringValue(value2);
                    }
                    if (dateLabels.includes(label2)) {
                        value2 = formatDate(value2);
                    }
                    if (['State'].includes(label2)) {
                        value2 = 'Andhra Pradesh';
                    }

                    // Format the second value
                    const formattedValue2 =
                        value2 === false ? 'NO' : value2 === true ? 'YES' : value2 ? value2.toString() : 'N/A';

                    fieldsHtml += `
                        <td>
                            <div class="label">${label2}</div>
                            <div class="value">${formattedValue2}</div>
                        </td>
                    `;
                } else {
                    // Empty cell for alignment
                    fieldsHtml += `<td></td>`;
                }

                // Close the row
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
    application: PesticidesFumigationApplication,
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
    await setPdfInPesticidesPcoApplication(application, document, token);
    return Buffer.from(pdfBuffer);
}

export const pesticidesPcoPdfSnapshot: (id: string, token: string) => Promise<Buffer> = async (
    id: string,
    token: string
): Promise<Buffer> => {
    try {
        // Step 1: Fetch application data
        const application = await getFumigationApplication(id, token);
        const formData = application.formData;
        formData.applicantDetails.aadharNumber = decryptAadhaar(formData.applicantDetails.aadharNumber) ?? "";
        
        // Step 2: Render HTML
        const htmlContent = await renderHtml(formData);

        // Step 3: Generate a PDF using Puppeteer
        const pdfBuffer = await generatePdf(id, application, htmlContent, token);

        return pdfBuffer;
    } catch (error) {
        console.error('Error generating PDF snapShot:', error);
        throw new Error('Failed to generate PDF snapShot');
    }
};
export const setPdfInPesticidesPcoApplication = async (
    application: PesticidesFumigationApplication,
    document: Document,
    token: string
) => {
    document.name === 'snapShot' ? (application.formData.snapShot = document) : (application.formData.pdf = document);
    if(application.formData?.applicantDetails?.aadharNumber){
        application.formData.applicantDetails.aadharNumber = 
        encryptAadhaar(application.formData.applicantDetails.aadharNumber) ?? '';
    }
    // saving the changes
    await updateFumigationApplication(application.id ?? '', application, token);
};
