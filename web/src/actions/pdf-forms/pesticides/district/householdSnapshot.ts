'use server'

import { savePdf } from "@/components/utils/getPdf";
import { getDistrictName, getMandalName, getStyles, getVillageName } from "@/components/utils/helpers";
import puppeteer from "puppeteer";
import { NonFumigationApplication } from "@/sharedinterfaces/pesticides/commericalNonFumigation/nonFumigationApplication.interface";
import { NonFumigationFormData } from "@/sharedinterfaces/pesticides/commericalNonFumigation/nonFumigationFormData.interface";
import { updateNonFumigationApplication, findNonFumigationApplicationById } from "@/actions/pesticides/district/nonFumigation/nonFumigationApplication";
import { decryptAadhaar, encryptAadhaar } from "@/sharedutilities/crypto/aadhaarCrypto";
import { ResponsiblePersonNonFumigation } from "@/sharedinterfaces/pesticides/commericalNonFumigation/responsiblePerson.interface";


const sectionHeadings: Record<string, string> = {
    applicantDetails: "Applicant Details",
    applicantAddress: "Address of The Applicant",
    nonFumigationFirmDetails: "Firm Details",
    premisesAddress: "Address of the Premises",
    // salePointAddress?: "sale point " // added for legacy
    nonFumigationAddressOfPremises: "Address of the Premises",
    responsiblePerson: "Responsible Person",
    nonFumigationInsecticideDetails: "Insecticide Details",
    declarationDetailsnonFumigation: "Declaration Details",
    challanDetails: "Challan Details",
    nonFumigationRequiredDocs: "Required Documents",
};

const sectionOrder: (keyof NonFumigationFormData)[] = [
    "applicantDetails",
    "applicantAddress",
    "nonFumigationFirmDetails",
    "premisesAddress",
    "nonFumigationAddressOfPremises",
    "responsiblePerson",
    "nonFumigationInsecticideDetails",
    "declarationDetailsnonFumigation",
    "challanDetails",
    "nonFumigationRequiredDocs",
];

const fieldOrder: Record<keyof NonFumigationFormData, string[]> = {
    applicantDetails: [
        "fullName",
        "fatherName",
        "age",
        "mobileNumber",
        "alternateMobileNumber",
        "aadharNumber",
        "gstNumber",
        "panNumber",
        "emailID",
    ],
    applicantAddress: [
        "doorNo",
        "vtc",
        "mmc",
        "district",
        "state",
        "pinCode",
    ],
    nonFumigationFirmDetails: [
        "idNumber",
        "firmName",
        "firmType",
        "idType",
    ],
    premisesAddress: [
        "doorNo",
        "vtc",
        "mmc",
        "district",
        "state",
        "pinCode",
    ],
    nonFumigationAddressOfPremises: [
        "doorNo",
        "vtc",
        "mmc",
        "district",
        "state",
        "pinCode",
    ],
    nonFumigationInsecticideDetails: [
        "nameOfInsecticide",
        "nameOfManufacturer",
        "EndorsementCertificate",
        "dateOfIssue",
        "dateOfValidity",
    ],
    responsiblePerson: [
        "nameOfPerson",
        "age",
        "designation",
        "qualification",
        "aadharNumber",
        "mobileNumber",
    ],

    declarationDetailsnonFumigation: [
        "name",
        "fatherName",
        "capacity",
        "attestedBy"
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
    ],
    nonFumigationRequiredDocs: [
        "selfDeclarationApplicant",
        "photoApplicantDealer",
        "aadharApplicant",
        "selfDeclarationPartner",
        "photoPartner",
        "aadharPartner",
        "formII",
        "noFoodDeclaration",
        "proofOfAge",
        "experienceProof",
        "salesTurnOverProof",
        "qualificationApplicantPartner",
        "qualificationResponsiblePerson",
        "feeProof",
        "ownershipSalePoint",
        "ownershipGodown",
    ],
    snapShot: [],
    salePointAddress: [],
    pdf: [],
    licenseDoc: [],
    marketerForLicenseDetails: [],
    nonFumigationPremisesDoc: [],
    nonFumigationoperatorTraningDetails: [],
    photoOfShop: [],
    safteyEpquipmemtDocument: [],
    nonFumigationExistingStockParticulars: [],
    godownAddress: [],

    eSigned: [],
    remarks: [],
    legacyId: []
};
const labelMap: Record<string, Record<string, string>> = {
    applicantDetails: {
        fullName: "Full name of the applicant",
        fatherName: "Father's name",
        age: "Age",
        mobileNumber: "Mobile number",
        alternateMobileNumber: "Alternate mobile number",
        aadharNumber: "Aadhar number",
        gstNumber: "GST number",
        panNumber: "PAN number",
        emailID: "Email ID",
    },
    applicantAddress: {
        doorNo: "Door number",
        vtc: "Village/Town/City",
        mmc: "Municipality/Mandal/Corporation",
        district: "District",
        state: "State",
        pinCode: "Pin code",
    },
    nonFumigationFirmDetails: {
        idNumber: "ID number",
        firmName: "Firm name",
        firmType: "Firm type",
        idType: "ID type",
    },
    premisesAddress: {
        doorNo: "Door number",
        vtc: "Village/Town/City",
        mmc: "Municipality/Mandal/Corporation",
        district: "District",
        state: "State",
        pinCode: "Pin code",
    },
    nonFumigationAddressOfPremises: {
        doorNo: "Door number",
        vtc: "Village/Town/City",
        mmc: "Municipality/Mandal/Corporation",
        district: "District",
        state: "State",
        pinCode: "Pin code",
    },
    responsiblePerson: {
        nameOfPerson: "Name of responsible person",
        age: "Age",
        designation: "Designation",
        qualification: "Qualification",
        aadharNumber: "Aadhar number",
        mobileNumber: "Mobile number",
    },
    nonFumigationInsecticideDetails: {
        nameOfInsecticide: "Name of insecticide",
        nameOfManufacturer: "Name of manufacturer",
        EndorsementCertificate: "Endorsement certificate",
        dateOfIssue: "Date of issue",
        dateOfValidity: "Date of validity",
    },
    declarationDetailsnonFumigation: {
        name: "Name",
        fatherName: "Father's name",
        capacity: "Capacity",
        attestedBy: "Attested by",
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
    nonFumigationRequiredDocs: {
        selfDeclarationApplicant: "Self-declaration of applicant",
        photoApplicantDealer: "Photo of applicant/dealer",
        aadharApplicant: "Aadhar of applicant",
        selfDeclarationPartner: "Self-declaration of partner",
        photoPartner: "Photo of partner",
        aadharPartner: "Aadhar of partner",
        formII: "Form II",
        noFoodDeclaration: "No food declaration",
        proofOfAge: "Proof of age",
        experienceProof: "Experience proof",
        salesTurnOverProof: "Sales turnover proof",
        qualificationApplicantPartner: "Qualification of applicant/partner",
        qualificationResponsiblePerson: "Qualification of responsible person",
        feeProof: "Fee proof",
        ownershipSalePoint: "Ownership of sale point",
        ownershipGodown: "Ownership of godown",
    },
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

const dateLabels = ['Date of validity', 'Date of issue', 'Certificate awarded date', 'Challan Date'];

async function renderHtml(formData: NonFumigationFormData) {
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
                           Commercial Pco - Non Fumigation Licence Application Form
                        </div>
                    </div>
                    ${sectionsHtml}
                </div>
            </body>
        </html>
    `;
}

// Function to render sections using tables instead of div grid
function renderSections(formData: NonFumigationFormData) {
    return sectionOrder
        .map((sectionKey) => {
            const sectionValue = formData[sectionKey];
            if (!sectionValue || typeof sectionValue !== "object") return "";

            const sectionHeading = sectionHeadings[sectionKey] || sectionKey;
            if (sectionKey === "nonFumigationRequiredDocs") return ""; // Skip documents section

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

                            if (['State'].includes(label1)) {
                                value1 = 'Andhra Pradesh';
                            }
                            if (dateLabels.includes(label1)) {
                                value1 = formatDate(value1);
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
async function generatePdf(applicationId: string, application: NonFumigationApplication, htmlContent: string, token: string): Promise<Buffer> {
    const browser = await puppeteer.launch();
    const page = await browser.newPage();
    await page.setContent(htmlContent, { waitUntil: "networkidle0" });
    const pdfBuffer = await page.pdf({ format: "A4" });
    await browser.close();
    const document = await savePdf(pdfBuffer, "snapShot", applicationId);
    application.formData.snapShot = document;
    if (application.formData?.applicantDetails?.aadharNumber) {
        application.formData.applicantDetails.aadharNumber =
            encryptAadhaar(application.formData.applicantDetails.aadharNumber) ?? '';
    }
    if (application.formData?.responsiblePerson?.aadharNumber) {
        application.formData.responsiblePerson.aadharNumber = encryptAadhaar(application.formData.responsiblePerson.aadharNumber);
    }
    updateNonFumigationApplication(applicationId, application, token);
    return Buffer.from(pdfBuffer);
}

export const pesticidesHouseholdPdfSnapshot: (id: string, token: string) => Promise<Buffer> = async (
    id: string,
    token: string,
): Promise<Buffer> => {
    try {
        // Step 1: Fetch application data
        const application = await findNonFumigationApplicationById(id, token);
        const formData = application.formData;
        formData.applicantDetails.aadharNumber = decryptAadhaar(formData.applicantDetails.aadharNumber) ?? '';
        if (formData?.responsiblePerson?.aadharNumber) {
            formData.responsiblePerson.aadharNumber = decryptAadhaar(formData.responsiblePerson.aadharNumber);
        }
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
