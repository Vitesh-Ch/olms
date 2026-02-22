'use server';
import { getDistrictName, getMandalName, getStyles, getVillageName } from '@/components/utils/helpers';
import puppeteer from 'puppeteer';
import { Document } from '@/sharedinterfaces/document/document.interface';
import { savePdf } from '@/components/utils/getPdf';
import {
    findPesticideCoMarketingApplicationById,
    updatePesticideCoMarketingApplication,
} from '@/actions/pesticides/state/marketing/co-marketing/pesticideCoMarketingApplication';
import { PesticideCoMarketingFormData } from '@/sharedinterfaces/pesticides/marketing/co-marketing/PesticideCoMarketingFormData.interface';
import { PesticideCoMarketingApplication } from '@/sharedinterfaces/pesticides/marketing/co-marketing/PesticideCoMarketingApplication.interface';
import { decryptAadhaar, encryptAadhaar } from '@/sharedutilities/crypto/aadhaarCrypto';
import { Qualification } from '@/sharedinterfaces/pesticides/qualification.interface';

const sectionHeadings: Record<string, string> = {
    applicantDetails: 'Applicant Details',
    applicantAddress: 'Applicant Address',
    manufactureUnitDetail: 'Manufacturing Unit Details',
    applicantQualification: 'Applicant Qualification',
    chemistQualification: 'Chemical Qualification',
    responsibleQualityPerson: 'Responsible for Quality Control',
    responsibleDayToDayPerson: 'Responsible for Day to day Administration',
    responsibleAuthorizedPerson: 'Responsible for sign on PC',
    distributors: 'Details of the Distributor',
    saleAddress: 'Sale/ Stock point address in AP',
};

const sectionOrder: (keyof PesticideCoMarketingFormData)[] = [
    'applicantDetails',
    'applicantAddress',
    'mainManufactureUnitDetails',
    'coMarketingManufactureUnitDetails',
    'chemistQualification',
    'responsibleQualityPerson',
    'responsibleDayToDayPerson',
    'responsibleAuthorizedPerson',
    'distributors',
    'saleAddress',
];

const fieldOrder: Record<keyof PesticideCoMarketingFormData, string[]> = {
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
    ownManufactureUnitDetails: [
        'firmName',
        'firmStatus',
        'name',
        'address',
        'licenseNo',
        'dateofIssue',
        'validity',
        'licenseAuthority',
        'licenseAuthorityAddress',
    ],
    chemistQualification: ['name', 'designation', 'qualification', 'experience', 'aadhaar'],
    responsibleDayToDayPerson: [
        'name',
        'age',
        'fatherName',
        'designation',
        'residentialAddress',
        'postalAddress',
        'mobileNumber',
        'aadharNumber',
        'qualification',
    ],
    responsibleAuthorizedPerson: [
        'name',
        'age',
        'fatherName',
        'designation',
        'residentialAddress',
        'postalAddress',
        'mobileNumber',
        'aadharNumber',
        'qualification',
    ],
    saleAddress: ['doorNo', 'location', 'vtc', 'mmc', 'district', 'state', 'pinCode'],
    distributors: [
        'distributorName',
        'sourceAddress',
        'licenseNo',
        'validity',
        'validUpto',
        'addressPremises',
        'districtsForSupply',
    ],
    // termsConditions: [],
    mainManufactureUnitDetails: [
        'firmName',
        'firmStatus',
        'name',
        'address',
        'licenseNo',
        'dateofIssue',
        'validity',
        'licenseAuthority',
        'licenseAuthorityAddress',
    ],
    otherManufactureUnitDetails: [],
    coMarketingManufactureUnitDetails: [],
    marketerDetails: [],
    coMarketingApRequiredDocs: [],
    pdfs: [],
    snapShot: [],
    isCoMarketing: [],
    isDristubutorExists: [],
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
    ownManufactureUnitDetails: {
        firmName: 'Firm name',
        firmStatus: 'Firm status',
        name: 'Manufacturer Name',
        address: 'Address',
        licenseNo: 'License Number',
        dateofIssue: 'Date of Issue',
        validity: 'Validity',
        licenseAuthority: 'License Authority',
        licenseAuthorityAddress: 'License Authority Address',
    },
    mainManufactureUnitDetails: {
        firmName: 'Firm name',
        firmStatus: 'Firm status',
        name: 'Manufacturer Name',
        address: 'Address',
        licenseNo: 'License Number',
        dateofIssue: 'Date of Issue',
        validity: 'Validity',
        licenseAuthority: 'License Authority',
        licenseAuthorityAddress: 'License Authority Address',
    },
    chemistQualification: {
        name: 'Applicant name',
        fatherName: 'Father name',
        experience: 'Experience',
        mobileNumber: 'Mobile number',
        designation: 'Designation',
        qualification: 'Qualification',
        aadhaar: 'Aadhaar Number',
        postalAddress: 'Postal Address',
    },
    responsibleDayToDayPerson: {
        name: 'Name',
        age: 'Age',
        fatherName: 'Father Name',
        designation: 'Designation',
        residentialAddress: 'Residential Address',
        postalAddress: 'Postal Address',
        mobileNumber: 'Mobile Number',
        aadharNumber: 'Aadhaar Number',
        qualification: 'Qualification',
    },
    responsibleAuthorizedPerson: {
        name: 'Name',
        age: 'Age',
        fatherName: 'Father Name',
        designation: 'Designation',
        residentialAddress: 'Residential Address',
        postalAddress: 'Postal Address',
        mobileNumber: 'Mobile Number',
        aadharNumber: 'Aadhaar Number',
        qualification: 'Qualification',
    },
    saleAddress: {
        doorNo: 'Door number',
        location: 'Location',
        vtc: 'Village/Town/City',
        mmc: 'Municipality/Mandal/Corporation',
        district: 'District',
        state: 'State',
        pinCode: 'Pin code',
    },
    distributors: {
        distributorName: 'Name of the distributor',
        sourceAddress: 'Detailed Address for the Sources',
        licenseNo: 'License Number',
        validUpto: 'Valid upto',
        districtsForSupply: 'Name(s) of the Districts to which supplies shall be made',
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
    if (typeof date === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(date)) {
        const [dateString] = date.split('T');
        const [year, month, day] = dateString.split('-');
        return `${day}-${month}-${year}`;
    }
    if (typeof date === 'number') {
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
    }
    return typeof date === 'string' ? date : date.toISOString();
};

const formatStringValue = (value: string): string => {
    if (value === 'PROPRIETORSHIP') return 'Proprietory';
    // Replacing all underscores(_) with space
    return value.replace(/_/g, ' ');
};

const dateLabels = ['Date of validity', 'Challan Date', 'Date of Issue', 'Validity'];
async function renderHtml(formData: PesticideCoMarketingFormData) {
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
                            Pesticide Marketing (Own and Co-Marketing) Licence Application Form
                        </div>
                    </div>
                    ${sectionsHtml}
                </div>
            </body>
        </html>
    `;
}

function renderSections(formData: PesticideCoMarketingFormData) {
    return sectionOrder
        .map((sectionKey) => {
            const sectionValue = formData[sectionKey];
            if (!sectionValue || typeof sectionValue !== 'object') return '';

            const sectionHeading = sectionHeadings[sectionKey] || sectionKey;
            if (sectionKey === 'coMarketingApRequiredDocs') return ''; // Skip documents section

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
                            // Apply formatting for the first value
                            if (fieldKey1 === 'districtsForSupply') {
                                // Handle case where districtsForSupply is an array of district codes
                                if (Array.isArray(value1)) {
                                    value1 = value1.map((code: string) => getDistrictName(code)).join(', ');
                                } else {
                                    value1 = getDistrictName(value1);
                                }
                            } else if (['Firm type', 'Id'].includes(label1)) {
                                value1 = formatStringValue(value1);
                            } else if (dateLabels.includes(label1)) {
                                value1 = formatDate(value1);
                            } else if (['State'].includes(label1)) {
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

                                // Apply formatting for the second value
                                if (fieldKey2 === 'districtsForSupply') {
                                    // Handle case where districtsForSupply is an array of district codes
                                    if (Array.isArray(value2)) {
                                        value2 = value2.map((code: string) => getDistrictName(code)).join(', ');
                                    } else {
                                        value2 = getDistrictName(value2);
                                    }
                                } else if (['Firm type', 'Id'].includes(label2)) {
                                    value2 = formatStringValue(value2);
                                } else if (dateLabels.includes(label2)) {
                                    value2 = formatDate(value2);
                                } else if (['State'].includes(label2)) {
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

            // Group fields in pairs for two-column layout
            let fieldsHtml = '';
            const fields = fieldOrder[sectionKey];

            for (let i = 0; i < fields.length; i += 2) {
                const fieldKey1 = fields[i];
                const fieldKey2 = i + 1 < fields.length ? fields[i + 1] : null;

                let value1 = getNestedValue(sectionValue, fieldKey1);
                const label1 = labelMap[sectionKey]?.[fieldKey1] || fieldKey1;

                // Apply formatting
                // Apply formatting for the first value
                if (fieldKey1 === 'districtsForSupply') {
                    if (Array.isArray(value1)) {
                        value1 = value1.map((code: string) => getDistrictName(code)).join(', ');
                    } else {
                        value1 = getDistrictName(value1);
                    }
                } else if (['Firm type', 'Responsible for'].includes(label1)) {
                    value1 = formatStringValue(value1);
                } else if (dateLabels.includes(label1)) {
                    value1 = formatDate(value1);
                } else if (['State'].includes(label1)) {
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
                    if (fieldKey2 === 'districtsForSupply') {
                        if (Array.isArray(value2)) {
                            value2 = value2.map((code: string) => getDistrictName(code)).join(', ');
                        } else {
                            value2 = getDistrictName(value2);
                        }
                    }
                    if (['Firm type', 'Responsible for'].includes(label2)) {
                        value2 = formatStringValue(value2);
                    }
                    if (dateLabels.includes(label2)) {
                        value2 = formatDate(value2);
                    }
                    if (['State'].includes(label2)) {
                        value2 = 'Andhra Pradesh';
                    }

                    const formattedValue2 =
                        value2 === false ? 'NO' : value2 === true ? 'YES' : value2 ? value2.toString() : 'N/A';

                    fieldsHtml += `
                        <td>
                            <div class="label">${label2}</div>
                            <div class="value">${formattedValue2}</div>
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
    application: PesticideCoMarketingApplication,
    htmlContent: string,
    token: string
): Promise<Buffer> {
    const browser = await puppeteer.launch();
    const page = await browser.newPage();
    await page.setContent(htmlContent, { waitUntil: 'networkidle0' });
    const pdfBuffer = await page.pdf({ format: 'A4' });
    await browser.close();
    const document = await savePdf(pdfBuffer, 'snapShot', applicationId);
    if (application.formData.snapShot) {
        application.formData.snapShot = document;
    }
    if(application.formData?.applicantDetails?.aadharNumber){
        application.formData.applicantDetails.aadharNumber = 
        encryptAadhaar(application.formData.applicantDetails.aadharNumber) ?? '';
    }
        const applicationData = application.formData;
        applicationData.applicantDetails.aadharNumber = encryptAadhaar(applicationData.applicantDetails.aadharNumber) ?? '';
        applicationData.chemistQualification.forEach((chemist: Qualification) => {
            if (chemist.aadhaar) {
                chemist.aadhaar = encryptAadhaar(chemist.aadhaar);
            }
        });
        const personFields = ['responsibleAuthorizedPerson', 'responsibleDayToDayPerson', 'responsibleQualityPerson'] as const;
        personFields.forEach((field) => {
            const persons = applicationData[field];
            if (Array.isArray(persons)) {
                persons.forEach((person) => {
                    if (person.aadharNumber) {
                        person.aadharNumber = encryptAadhaar(person.aadharNumber);
                    }
                });
            }
        });
    
    updatePesticideCoMarketingApplication(applicationId, application, token);
    return Buffer.from(pdfBuffer);
}
export const coMarketingPdfSnapshot = async (id: string, token: string): Promise<Buffer> => {
    try {
        const application = await findPesticideCoMarketingApplicationById(id, token);
        const formData = application.formData;
        formData.applicantDetails.aadharNumber = decryptAadhaar(formData.applicantDetails.aadharNumber) ?? '';
        formData.chemistQualification.forEach((chemist) => {
              if (chemist.aadhaar) {
                  chemist.aadhaar = decryptAadhaar(chemist.aadhaar);
              }
          });
        const personFields = ['responsibleAuthorizedPerson', 'responsibleDayToDayPerson', 'responsibleQualityPerson'] as const;

        personFields.forEach((field) => {
            const persons = formData[field];
            if (Array.isArray(persons)) {
                persons.forEach((person) => {
                    if (person.aadharNumber) {
                        person.aadharNumber = decryptAadhaar(person.aadharNumber);
                    }
                });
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
