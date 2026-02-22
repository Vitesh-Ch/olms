'use server'

import { savePdf } from "@/components/utils/getPdf";
import { getDistrictName, getMandalName, getStyles, getVillageName } from "@/components/utils/helpers";
import puppeteer from "puppeteer";
import { findPesticideTechnicalApplicationById, updatePesticideTechnicalApplication } from "@/actions/pesticides/state/manufacturing/technicalApplication";
import { PesticidesTechnicalFormData } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesTechnicalFormData.interface";
import { PesticidesTechnicalApplication } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesTechnicalApplication.interface";
import { Document } from "@/sharedinterfaces/document/document.interface";
import { PesticidesBothFormData } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesBothFormData.interface";
import { PesticidesBothApplication } from "@/sharedinterfaces/pesticides/manufacturing/pesticdesBothApplication.interface";
import { findPesticideBothApplicationById } from "@/actions/pesticides/state/manufacturing/manufactureBothApplication";
import { decryptAadhaar, encryptAadhaar } from "@/sharedutilities/crypto/aadhaarCrypto";

const sectionHeadings: Record<string, string> = {
    applicantDetails: "Applicant Details",
    applicantAddress: "Applicant Address",
    firmDetails: "Firm Details",
    manufacturingAddress: "Manufacturing Address",
    storageAddress: "Storage Addresses",
    cibrcDetails: "CIB & RC Details",
    applicantQualification: "Applicant Qualification",
    chemistQualification: "Chemical Qualification",
    responsiblePersonQualification: "Responsible Person Qualification",
    otherStateLicense: "Other State License",
    declarationDetails: "Declaration Details",
    requiredDocs: "Required Documents for manufacturing",
    challanDetails: "Challan Details",
};

const sectionOrder: (keyof PesticidesBothFormData)[] = [
    'applicantDetails',
    'applicantAddress',
    'firmDetails',
    'manufacturingAddress',
    'storageAddress',
    'cibrcDetails',
    'applicantQualification',
    'chemistQualification',
    'responsiblePersonQualification',
    'otherStateLicense',
    'declarationDetails',
    'requiredDocs',
    'challanDetails',
];

const fieldOrder: Record<keyof PesticidesBothFormData, string[]> = {
    applicantDetails: [
        'fullName', 'fatherName', 'age', 'mobileNumber', 'aadharNumber',
        'companyName', 'gstNumber', 'landLineNumber', 'panNumber', 'emailID'
    ],
    applicantAddress: [
        'doorNo', 'location', 'vtc', 'mmc', 'district', 'state', 'pinCode'
    ],
    firmDetails: ['firmName', 'firmType', 'idType', 'idNumber'],
    manufacturingAddress: [
        'doorNo', 'location', 'vtc', 'mmc', 'district', 'state', 'pinCode'
    ],
    storageAddress: [
        'doorNo', 'location', 'vtc', 'mmc', 'district', 'state', 'pinCode'
    ],
    cibrcDetails: [
        'name', 'registrationNo', 'validity',
        'consentCapacity.establishment.formulationType', 'consentCapacity.establishment.capacity', 'consentCapacity.establishment.appcbCapacity', 'consentCapacity.establishment.validity',
        'consentCapacity.operations.formulationType', 'consentCapacity.operations.capacity', 'consentCapacity.operations.appcbCapacity', 'consentCapacity.operations.validity',
    ],
    applicantQualification: [
        'name', 'designation', 'qualification', 'experience', 'isQualified'
    ],
    chemistQualification: [
        'name', 'designation', 'qualification', 'experience', 'isQualified'
    ],
    responsiblePersonQualification: [
        'name', 'designation', 'qualification', 'experience'
    ],
    otherStateLicense: [
        'hasLicense',
        'licenses'
    ],
    declarationDetails: [
        'name', 'fatherName', 'capacity', 'attestedBy',
    ],
    challanDetails: [
        "dc",
        "hoa",
        "ddoCode",
        "serviceCode",
        "challanDate",
        "amount",
        "rn",
        "mobile",
        "email",
        "location"
    ],    requiredDocs: [
        'formII', 'gst', 'pan',
        'feeDetails', 'cibrcCertificate', 'responsibleDaytoDayDocs', 'responsiblePersonDocs',
        'appcbCertificate', 'chemistBioData', 'qualificationDocs', 'affidavit',
        'md_undertaking', 'doctorLetter', 'statement'
    ],
    snapShot: [],
    pdf: [],
    pesticidesTechnical: [],
    pesticidesFormulations: []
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
    firmDetails: {
        firmName: "Firm name",
        firmCapacity: "Firm capacity",
        firmType: "Firm type",
        idType: 'Id',
    },
    manufacturingAddress: {
        doorNo: "Door number",
        location: "Location",
        vtc: "Village/Town/City",
        mmc: "Municipality/Mandal/Corporation",
        district: "District",
        state: "State",
        pinCode: "Pin code",
    },
    storageAddress: {
        doorNo: "Door number",
        location: "Location",
        vtc: "Village/Town/City",
        mmc: "Municipality/Mandal/Corporation",
        district: "District",
        state: "State",
        pinCode: "Pin code",
    },
    applicantQualification: {
        name: "applicant name",
        designation: "Designation",
        qualification: "qualification",
        experience: "experience",
        isQualified: "Qualified",
    },
    chemistQualification: {
        name: "applicant name",
        fatherName: "father name",
        age: "Age",
        mobileNumber: "Mobile number",
        designation: "Designation",
        qualification: "qualification",
        experience: "experience",
        isQualified: "Qualified",
    },
    responsiblePersonQualification: {
        name: "applicant name",
        fatherName: "father name",
        age: "Age",
        mobileNumber: "Mobile number",
        designation: "Designation",
        qualification: "qualification",
        experience: "experience",
        isQualified: "Qualified",

    },
    leagalPersonQualification: {
        name: "applicant name",
        fatherName: "father name",
        age: "Age",
        mobileNumber: "Mobile number",
        designation: "Designation",
        qualification: "qualification",
        experience: "experience",
        isQualified: "Qualified",

    },
    otherStateLicense: {
        hasLicense: "has license in other state",
        licenses: "license Details",
    },
    declarationDetails: {
        name: "Declaration member name",
        fatherName: "Declaration member father name",
        capacity: "Declaration capacity",
        attestedBy: "Declaration attested by",
    },
    challanDetails: {
        dc: "Department Code",
        hoa: "Head Of Account",
        ddoCode: "DDO Code",
        serviceCode: "Service Code",
        challanDate: "Challan Date",
        amount: "Amount",
        rn: "Name",
        mobile: "Mobile Number",
        email: "Email",
        location: "Street/ Area/ Location",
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

async function renderHtml(formData: PesticidesBothFormData) {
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
                            Pesticide Manufacturing Technicals Licence Application Form
                        </div>
                    </div>
                    ${sectionsHtml}
                </div>
            </body>
        </html>
    `;
}

// Function to render sections using tables instead of div grid
function renderSections(formData: PesticidesBothFormData) {
    return sectionOrder
        .map((sectionKey) => {
            const sectionValue = formData[sectionKey];
            if (!sectionValue || typeof sectionValue !== "object") return "";

            const sectionHeading = sectionHeadings[sectionKey] || sectionKey;
            if (sectionKey === "requiredDocs") return ""; // Skip documents section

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
                                value1 === false ? "NO" :
                                    value1 === true ? "YES" :
                                        value1 ? value1.toString() : "N/A";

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
                    .join("");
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
                const formattedValue1 =
                    value1 === false ? "NO" :
                        value1 === true ? "YES" :
                            value1 ? value1.toString() : "N/A";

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
        .join("");
}
async function generatePdf(applicationId: string, application: PesticidesBothApplication, htmlContent: string, token: string): Promise<Buffer> {
    const browser = await puppeteer.launch();
    const page = await browser.newPage();
    await page.setContent(htmlContent, { waitUntil: "networkidle0" });
    const pdfBuffer = await page.pdf({ format: "A4" });
    await browser.close();
    const document = await savePdf(pdfBuffer, "snapShot", applicationId);
    application.formData.snapShot = document;
    await setPdfInPesticidesTechnicalsApplication(application, document, token);
    return Buffer.from(pdfBuffer);
}

export const pesticidesBothPdfSnapshot: (id: string, token: string) => Promise<Buffer> = async (
    id: string,
    token: string,
): Promise<Buffer> => {
    try {
        // Step 1: Fetch application data
        const application = await findPesticideBothApplicationById(id, token);
        const formData = application.formData;
        formData.applicantDetails.aadharNumber = decryptAadhaar(formData.applicantDetails.aadharNumber) ?? "";
        formData.responsiblePersonQualification.map((person) => {
            if(person.aadhaar) {
                person.aadhaar = decryptAadhaar(person.aadhaar)
            }
        })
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
export const setPdfInPesticidesTechnicalsApplication = async (
    application: PesticidesBothApplication,
    document: Document,
    token: string
) => {

    document.name === 'snapShot' ? application.formData.snapShot = document : application.formData.pdf = document
    if(application.formData?.applicantDetails?.aadharNumber){
        application.formData.applicantDetails.aadharNumber = 
        encryptAadhaar(application.formData.applicantDetails.aadharNumber) ?? '';
    }
    if(application.formData?.responsiblePersonQualification){
        application.formData.responsiblePersonQualification.forEach((person) => {
            if(person.aadhaar) {
                person.aadhaar = encryptAadhaar(person.aadhaar);
            }
        })
    }
    // saving the changes
    await updatePesticideTechnicalApplication(application.id ?? '', application, token);
};