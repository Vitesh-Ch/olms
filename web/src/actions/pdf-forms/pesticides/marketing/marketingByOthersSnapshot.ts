'use server'

import { savePdf } from "@/components/utils/getPdf";
import { getDistrictName, getMandalName, getStyles, getVillageName } from "@/components/utils/helpers";
import puppeteer from "puppeteer";
import { PesticideMarketingByOthersFormData } from "@/sharedinterfaces/pesticides/marketing/own-products-marketing-by-others/PesticideMarketingByOthersFormData.interface";
import { PesticideMarketingByOthersApplication } from "@/sharedinterfaces/pesticides/marketing/own-products-marketing-by-others/PesticideMarketingByOthersApplication.interface";
import { findPesticideMarketingByOthersApplicationById, updatePesticideMarketingByOthersApplication } from "@/actions/pesticides/state/marketing/own-products-marketing-by-others/pesticideMarketingByOthersApplication";
import { decryptAadhaar, encryptAadhaar } from "@/sharedutilities/crypto/aadhaarCrypto";
import { Qualification } from "@/sharedinterfaces/pesticides/qualification.interface";


const sectionHeadings: Record<string, string> = {
    applicantDetails: "Applicant Details",
    applicantAddress: "Address of Applicant",
    chemistQualification: "Chemist technical Personnel qualification",
    responsibleDayToDayPerson: 'Responsible Pesron for Day to Day Administration',
    responsibleAuthorizedPerson: "Responsible Pesron to sign on PC",
    mainManufacturingUnitWithinAp: 'Main manufacturing unit details',
    manufacturingUnitWithinAp: 'Self Manufacturing unit address in AP',
    manufacturingUnitsOtherThanAp: 'Self Manufacturing unit address in other thanAP',
    coMarketingbyOthersManufacturingUnit: 'Other Manufacturing unit address (Co-Marketing)',
    saleAddress: 'Sale / Stock Point address in AP ',
    distributors: 'Details of the Distributor',
    marketerDetails: 'Details of the Marketer'
};

const sectionOrder: (keyof PesticideMarketingByOthersFormData)[] = [
    'applicantDetails',
    'applicantAddress',
    'chemistQualification',
    'responsibleDayToDayPerson',
    'responsibleAuthorizedPerson',
    'mainManufacturingUnitWithinAp',
    'manufacturingUnitWithinAp',
    'manufacturingUnitsOtherThanAp',
    'coMarketingbyOthersManufacturingUnit',
    'saleAddress',
    'distributors',
    'marketerDetails'
];

const fieldOrder: Record<keyof PesticideMarketingByOthersFormData, string[]> = {
    applicantDetails: [
        'fullName', 'fatherName', 'age', 'mobileNumber', 'aadharNumber',
        'companyName', 'gstNumber', 'landLineNumber', 'panNumber', 'emailID'
    ],
    applicantAddress: [
        'doorNo', 'location', 'vtc', 'mmc', 'district', 'state', 'pinCode'
    ],
    mainManufacturingUnitWithinAp: [
        'firmName', 'firmStatus', 'name', 'address', 'licenseNo', 'dateofIssue', 'validity', 'validUpto', 'licenseAuthority', 'licenseAuthorityAddress'
    ],
    manufacturingUnitWithinAp: [
        'firmName', 'firmStatus', 'name', 'address', 'licenseNo', 'dateofIssue', 'validity', 'validUpto', 'licenseAuthority', 'licenseAuthorityAddress'
    ],
    manufacturingUnitsOtherThanAp: [
        'firmName', 'firmStatus', 'name', 'licenseNo', 'licenseNo', 'dateofIssue', 'validity', 'validUpto', 'licenseAuthority', 'licenseAuthorityAddress'
    ],
    coMarketingbyOthersManufacturingUnit: [
        'firmName', 'firmStatus', 'name', 'licenseNo', 'licenseNo', 'dateofIssue', 'validity', 'licenseAuthority', 'licenseAuthorityAddress'
    ],
    distributors: [
         'distributorName', 'sourceAddress',  'licenseNo', 'validity', 'validUpto', 'addressPremises', 'districtsForSupply'
    ],
    chemistQualification: [
        'name', 'designation', 'qualification', 'experience', 'aadhaar'
    ],
    responsibleDayToDayPerson: [
        'name', 'age', 'fatherName', 'designation', 'residentialAddress', 'postalAddress', 'mobileNumber', 'aadharNumber'
    ],
    responsibleAuthorizedPerson: [
        'name', 'age', 'fatherName', 'designation', 'residentialAddress', 'postalAddress', 'mobileNumber', 'aadharNumber'
    ],
    marketingByOthersRequiredDocs: [
        'requestLetter', 'formIII', 'affidavit', 'undertackingDocs', 'resolutionCopy', 'responciblePersonDocs', 'authorizedPersonDocs', 'monthlySalesReport',
        'nonOffenceCertificate', 'qualityPerformanceCertificate', 'cibrcDocs', 'leaflets', 'addressOfOffice', 'declaration', 'copiesOfPCs', 'districtLicense', 'otherDocs'
    ],
    snapShot: [],
    saleAddress: ['doorNo', 'location', 'vtc', 'mmc', 'district', 'state', 'pinCode'],
    marketerDetails: ['isCoMarketing', 'marketerDetails'],
    pdfs: [],
    isDristubutorExists: [],
    isCoMarketing: []
};

const labelMap: Record<string, Record<string, string>> = {
    applicantDetails: {
        fullName: "Full name of the applicant",
        fatherName: "Father's name",
        age: "Age",
        mobileNumber: "Mobile number",
        aadharNumber: "Aadhar number",
        companyName: "Company name",
        gstNumber: "GST number",
        landLineNumber: "Landline number",
        panNumber: "PAN number",
        emailID: "Email ID",
        photo: "Photo",
    },
    applicantAddress: {
        doorNo: "Door number",
        location: "Location",
        vtc: "Village/Town/City",
        mmc: "Municipality/Mandal/Corporation",
        district: "District",
        state: "State",
        pinCode: "Pin code",
    },
    mainManufacturingUnitWithinAp: {
        firmName: 'Name of the firm',
        FirmStatus: "Firm status",
        name: 'Name of the Manufacturer',
        address: 'Name of the Manufacturer',
        licenseNo: 'License Number',
        dateofIssue: 'Date of Issue',
        validity: 'Valid Upto',
        validUpto: 'Valid Upto',
        licenseAuthority: 'Name of the Licensing Authority',
        licenseAuthorityAddress: 'Address of the Licensing Authority'

    },
    manufacturingUnitWithinAp: {
        firmName: 'Name of the firm',
        FirmStatus: "Firm status",
        name: 'Name of the Manufacturer',
        address: 'Name of the Manufacturer',
        licenseNo: 'License Number',
        dateofIssue: 'Date of Issue',
        validity: 'Valid Upto',
        validUpto: 'Valid Upto',
        licenseAuthority: 'Name of the Licensing Authority',
        licenseAuthorityAddress: 'Address of the Licensing Authority'

    },
    manufacturingUnitsOtherThanAp: {
        firmName: 'Name of the firm',
        FirmStatus: "Firm status",
        name: 'Name of the Manufacturer',
        address: 'Name of the Manufacturer',
        licenseNo: 'License Number',
        dateofIssue: 'Date of Issue',
        validity: 'Valid Upto',
        validUpto: 'Valid Upto',
        licenseAuthority: 'Name of the Licensing Authority',
        licenseAuthorityAddress: 'Address of the Licensing Authority'
    },
    coMarketingbyOthersManufacturingUnit: {
        firmName: 'Name of the firm',
        FirmStatus: "Firm status",
        name: 'Name of the Manufacturer',
        address: 'Name of the Manufacturer',
        licenseNo: 'License Number',
        dateofIssue: 'Date of Issue',
        validity: 'Valid Upto',
        validUpto: 'Valid Upto',
        licenseAuthority: 'Name of the Licensing Authority',
        licenseAuthorityAddress: 'Address of the Licensing Authority'
    },
    distributors: {
        distributorName: 'Name of the distributor',
        sourceAddress: 'Detailed Address for the Sources',
        licenseNo: 'License Number',
        validUpto: 'Valid upto',
        districtsForSupply: 'Name(s) of the Districts to which supplies shall be made'
    },
    chemistQualification:{
        name: 'Name of the Personnel',
        fatherName: 'Father Name',
        designation: 'Designation',
        qualification: 'Qualification',
        experience: 'Experience (in Years and Months)',
        aadhaar: "Aadhaar Number",
        postalAddress: 'Postal Address',
    },
    responsibleDayToDayPerson:{
        name:'Name of the person',
        age:'Age',
        fatherName:'Person father’s name',
        designation:'Designation',
        residentialAddress:'Residential address',
        postalAddress:'Postal address',
        mobileNumber:'Phone number',
        aadharNumber:'Aadhaar number',
    },
    responsibleAuthorizedPerson:{
        name:'Name of the person',
        age:'Age',
        fatherName:'Person father’s name',
        designation:'Designation',
        residentialAddress:'Residential address',
        postalAddress:'Postal address',
        mobileNumber:'Phone number',
        aadharNumber:'Aadhaar number',
    },


    saleAddress: {
        doorNo: "Door number",
        location: "Location",
        vtc: "Village/Town/City",
        mmc: "Municipality/Mandal/Corporation",
        district: "District",
        state: "State",
        pinCode: "Pin code",
    },

}


function getNestedValue(obj: any, path: string) {

    let value = path.split('.').reduce((acc, part) => acc && acc[part], obj);

    if (path === 'district') {
        value = getDistrictName(value);

    }
    else if (path === 'vtc') {
        const distPath = 'district'
        const distCode = distPath.split('.').reduce((acc, part) => acc && acc[part], obj);
        const mandalPath = 'mmc'
        const mandalCode = mandalPath.split('.').reduce((acc, part) => acc && acc[part], obj);

        value = getVillageName(distCode, mandalCode, value);
    }
    else if (path === 'mmc') {
        const distPath = 'district'
        const distCode = distPath.split('.').reduce((acc, part) => acc && acc[part], obj);
        value = getMandalName(distCode, value)
    }

    return value;
}

const formatDate = (date: string | number | Date): string => {
    if (!date) return '';
    const validDate = new Date(date);

    if (isNaN(validDate.getTime())) {
        ``
        throw new Error("Invalid date provided to formatDate");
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

const dateLabels = ['Date of validity', 'Challan Date', 'Date of Issue', 'Validity']

async function renderHtml(formData: PesticideMarketingByOthersFormData) {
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
                            Pesticide Marketed By Others Licence Application Form
                        </div>
                    </div>
                    ${sectionsHtml}
                </div>
            </body>
        </html>
    `;
}

// Function to render sections using tables instead of div grid
function renderSections(formData: PesticideMarketingByOthersFormData) {
    return sectionOrder
        .map((sectionKey) => {
            const sectionValue = formData[sectionKey];
            if (!sectionValue || typeof sectionValue !== "object") return "";

            const sectionHeading = sectionHeadings[sectionKey] || sectionKey;
            if (sectionKey === "marketingByOthersRequiredDocs") return ""; // Skip documents section

            // Process array of objects (e.g., distributors, chemist qualifications)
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

                            // Apply formatting for the first value
                            if (fieldKey1 === 'districtsForSupply') {
                                // Handle case where districtsForSupply is an array of district codes
                                if (Array.isArray(value1)) {
                                    value1 = value1.map((code: string) => getDistrictName(code)).join(", ");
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

                            const formattedValue1 =
                                value1 === false ? "NO" :
                                    value1 === true ? "YES" :
                                        value1 ? value1.toString() : "N/A";

                            fieldsHtml += `<tr>`;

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
                                        value2 = value2.map((code: string) => getDistrictName(code)).join(", ");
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

                                const formattedValue2 =
                                    value2 === false ? "NO" :
                                        value2 === true ? "YES" :
                                            value2 ? value2.toString() : "N/A";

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
                                <h4>${sectionHeading} ${index + 1}</h4>
                                <table>
                                    ${fieldsHtml}
                                </table>
                            </div>
                        `;
                    })
                    .join("");
            }

            // Process single object (main sections)
            let fieldsHtml = '';
            const fields = fieldOrder[sectionKey];

            for (let i = 0; i < fields.length; i += 2) {
                const fieldKey1 = fields[i];
                const fieldKey2 = i + 1 < fields.length ? fields[i + 1] : null;

                let value1 = getNestedValue(sectionValue, fieldKey1);
                const label1 = labelMap[sectionKey]?.[fieldKey1] || fieldKey1;

                // Apply formatting for the first value
                if (fieldKey1 === 'districtsForSupply') {
                    if (Array.isArray(value1)) {
                        value1 = value1.map((code: string) => getDistrictName(code)).join(", ");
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

                const formattedValue1 =
                    value1 === false ? "NO" :
                        value1 === true ? "YES" :
                            value1 ? value1.toString() : "N/A";

                fieldsHtml += `<tr>`;

                fieldsHtml += `
                    <td>
                        <div class="label">${label1}</div>
                        <div class="value">${formattedValue1}</div>
                    </td>
                `;

                if (fieldKey2) {
                    let value2 = getNestedValue(sectionValue, fieldKey2);
                    const label2 = labelMap[sectionKey]?.[fieldKey2] || fieldKey2;

                    // Apply formatting for the second value
                    if (fieldKey2 === 'districtsForSupply') {
                        if (Array.isArray(value2)) {
                            value2 = value2.map((code: string) => getDistrictName(code)).join(", ");
                        } else {
                            value2 = getDistrictName(value2);
                        }
                    } else if (['Firm type', 'Responsible for'].includes(label2)) {
                        value2 = formatStringValue(value2);
                    } else if (dateLabels.includes(label2)) {
                        value2 = formatDate(value2);
                    } else if (['State'].includes(label2)) {
                        value2 = 'Andhra Pradesh';
                    }

                    const formattedValue2 =
                        value2 === false ? "NO" :
                            value2 === true ? "YES" :
                                value2 ? value2.toString() : "N/A";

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
        .join("");
}
async function generatePdf(applicationId: string, application: PesticideMarketingByOthersApplication, htmlContent: string, token: string): Promise<Buffer> {
    const browser = await puppeteer.launch();
    const page = await browser.newPage();
    await page.setContent(htmlContent, { waitUntil: "networkidle0" });
    const pdfBuffer = await page.pdf({ format: "A4" });
    await browser.close();
    const document = await savePdf(pdfBuffer, "snapShot", applicationId);
    application.formData.snapShot = document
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
    // saving the changes
    updatePesticideMarketingByOthersApplication(application.id ?? '', application, token);
    return Buffer.from(pdfBuffer);
}


export const pesticidesMarketingByOthersPdfSnapshot: (id: string, token: string) => Promise<Buffer> = async (
    id: string,
    token: string,
): Promise<Buffer> => {
    try {
        // Step 1: Fetch application data
        const application = await findPesticideMarketingByOthersApplicationById(id, token);
        const formData = application.formData;
        formData.applicantDetails.aadharNumber = decryptAadhaar(formData.applicantDetails.aadharNumber) ?? "";
        formData.chemistQualification.forEach((chemist) => {
            if (chemist.aadhaar) {
                chemist.aadhaar = decryptAadhaar(chemist.aadhaar);
            }
        });     
        const personFields = [
            'responsibleAuthorizedPerson',
            'responsibleDayToDayPerson',
            'responsibleQualityPerson',
          ] as const;
          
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
        // Step 2: Render HTML
        const htmlContent = await renderHtml(formData);

        // Step 3: Generate a PDF using Puppeteer
        const pdfBuffer = await generatePdf(id, application, htmlContent, token);

        return pdfBuffer;
    } catch (error) {
        console.error("Error generating PDF snapShot:", error);
        throw new Error("Failed to generate PDF snapShot");
    }
};
