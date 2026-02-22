'use server'

import { savePdf } from "@/components/utils/getPdf";
import { getDistrictName, getMandalName, getStyles, getVillageName } from "@/components/utils/helpers";
import puppeteer from "puppeteer";
import { Document } from "@/sharedinterfaces/document/document.interface";
import { PesticidesFumigationFormData } from "@/sharedinterfaces/pesticides/Fumigation/PesticidesFumigationFormData";
import { PesticidesFumigationApplication } from "@/sharedinterfaces/pesticides/Fumigation/PesticidesFumigationApplication";
import { getFumigationApplication, updateFumigationApplication } from "@/actions/pesticides/state/CommercialPestControl-Fumigation/pesticideCommercialPestControlFumigationApplication";
import { BioPesticidesFormData } from "@/sharedinterfaces/pesticides/bioPesticides/bioPesticidesFormData.interface";
import { BioPesticidesApplication } from "@/sharedinterfaces/pesticides/bioPesticides/bioPesticidesApplication.interface";
import { findBioPesticidesApplicationById, updateBioPesticidesApplication } from "@/actions/pesticides/state/bioPesticides/bioPesticidesApplication";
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
    bioRequiredDocs: "Required Documents for bioPesticides",
    challanDetails: "Challan Details",
};

const sectionOrder: (keyof BioPesticidesFormData)[] = [
    "applicantDetails",
    "applicantAddress",
    "firmDetails",
    "manufacturingAddress",
    "storageAddress",
    "applicantQualification",
    "chemistQualification",
    "cibrcDetails",
    "responsiblePersonQualification",
    "otherStateLicense",
    "declarationDetails",
    "bioRequiredDocs",
    "challanDetails",
];

const fieldOrder: Record<keyof BioPesticidesFormData, string[]> = {
    applicantDetails: [
        "fullName",
        "fatherName",
        "age",
        "mobileNumber",
        "aadharNumber",
        "companyName",
        "gstNumber",
        "landLineNumber",
        "panNumber",
        "emailID",
    ],
    applicantAddress: [
        "doorNo",
        "location",
        "vtc",
        "mmc",
        "district",
        "state",
        "pinCode",
    ],
    firmDetails: ["firmName", "firmType", "idType", "idNumber"],
    manufacturingAddress: [
        "doorNo",
        "location",
        "vtc",
        "mmc",
        "district",
        "state",
        "pinCode",
    ],
    storageAddress: [
        "doorNo",
        "location",
        "vtc",
        "mmc",
        "district",
        "state",
        "pinCode",
    ],
    cibrcDetails: [
        "name",
        "registrationNo",
        "validity",
        "appcbOperations.formulationType",
        "appcbOperations.capacity",
        "appcbOperations.appcbCapacity",
        "appcbOperations.validity",
    ],
    applicantQualification: [
        "name",
        "designation",
        "qualification",
        "experience",
        "isQualified",
    ],
    chemistQualification: [
        "name",
        "designation",
        "qualification",
        "experience",
        "isQualified",
    ],
    responsiblePersonQualification: [
        "name",
        "designation",
        "qualification",
        "experience",
    ],
    microbialBioPesticides: [],

    botanicalBioPesticides: [],

    baculovirusesDetails: [],

    otherStateLicense: ["hasLicense", "licenses"],
    declarationDetails: ["name", "fatherName", "capacity", "attestedBy"],
    challanDetails: [
        "challanNo",
        "challanDate",
        "amount",
        "bank",
        "treasuryName",
        "location",
    ],
    bioRequiredDocs: [
        "formII",
        "gst",
        "pan",
        "feeDetails",
        "cibrcCertificate",
        "responsibleDaytoDayDocs",
        "responsiblePersonDocs",
        "appcbCertificate",
        "chemistBioData",
        "qualificationDocs",
        "affidavit",
        "md_undertaking",
        "doctorLetter",
        "statement",
    ],
    snapShot: [],
    pdf: []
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
        idType: "Id",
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

    requiredDocs: {
        formII: "Declaration of the Applicant / Firm",
        gst: "Copy of GST",
        pan: "Copy of PAN Card",
        feeDetails: "Fee Paid Particulars",
        cibrcCertificate:
            "Attested copies of Registration Certificates of the products issued by CIB & RC",
        appcbCertificate:
            "Consent letter from A.P.P.C.B. i.e., Consent for Operation. (Not applicable for Bio-pesticides)",
        responsiblePersonDocs:
            "Authorization Letter of the person responsible for day-to-day administration with age, father’s name / husband’s name, designation, residential and official address with contact number",
        chemistBioData:
            "Authorization Letter of the person responsible for Legal Matters with age, father’s name / husband’s name, designation, residential and official address with contact number",
        staffBioData: "Bio-data of the Expert Staff (Chemist)",
        qualificationDocs: "Copy of Qualification Certificate",
        affidavit: "Affidavit of Expert Staff (Chemist) on NJS on worth of Rs.20/-",
        md_undertaking:
            "Undertaking of the M.D on N.J.S worth of Rs.20/- as per the Section 33 of Insecticides Act 1968.",
        doctorLetter: "Acceptance letter of Medical Doctor",
        statement:
            "Statement signed by the Authorized Signatory on the List of Machinery, Lab Equipment and infrastructural facilities available in the unit towards the products proposed for manufacturing as per Insecticides Act, 1968 & Chapter VIII of Insecticide Rules, 1971",
    },
    challanDetails: {
        challanNo: "Challan No",
        challanDate: "Challan Date",
        amount: "Amount",
        bank: "Bank",
        treasuryName: "Treasury Name",
        location: "Location",
    },
    microbialBioPesticides: {

    }
};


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

async function renderHtml(formData: BioPesticidesFormData) {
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
                            Bio Pesticides Licence Application Form
                        </div>
                    </div>
                    ${sectionsHtml}
                </div>
            </body>
        </html>
    `;
}

// Function to render sections using tables instead of div grid
function renderSections(formData: BioPesticidesFormData) {
    return sectionOrder
        .map((sectionKey) => {
            const sectionValue = formData[sectionKey];
            if (!sectionValue || typeof sectionValue !== "object") return "";

            const sectionHeading = sectionHeadings[sectionKey] || sectionKey;
            if (sectionKey === "bioRequiredDocs") return ""; // Skip documents section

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
async function generatePdf(applicationId: string, application: BioPesticidesApplication, htmlContent: string, token: string): Promise<Buffer> {
    const browser = await puppeteer.launch();
    const page = await browser.newPage();
    await page.setContent(htmlContent, { waitUntil: "networkidle0" });
    const pdfBuffer = await page.pdf({ format: "A4" });
    await browser.close();
    const document = await savePdf(pdfBuffer, "snapShot", applicationId);
    application.formData.snapShot = document;
    await setPdfInBioPesticidesApplication(application, document, token);
    return Buffer.from(pdfBuffer);
}

export const bioPesticidesPdfSnapshot: (id: string, token: string) => Promise<Buffer> = async (
    id: string,
    token: string,
): Promise<Buffer> => {
    try {
        // Step 1: Fetch application data
        const application = await findBioPesticidesApplicationById(id, token);
        const formData = application.formData;
        formData.applicantDetails.aadharNumber = decryptAadhaar(formData.applicantDetails.aadharNumber) ?? "";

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
export const setPdfInBioPesticidesApplication = async (
    application: BioPesticidesApplication,
    document: Document,
    token: string
) => {

    document.name === 'snapShot' ? application.formData.snapShot = document : application.formData.pdf = document
    application.formData.applicantDetails.aadharNumber =
        encryptAadhaar(application.formData.applicantDetails.aadharNumber) ?? '';
    // saving the changes
    await updateBioPesticidesApplication(application.id ?? '', application, token);
};
