'use server';
import { preAuthorizeApplicant } from '@/actions/applicant/authorizeApplicant';
import { findApplicationByID, updateApplication } from '@/actions/application/application';
import { savePdf } from '@/components/utils/getPdf';
import { getDistrictName, getMandalName, getSubDivisionName, getVillageName } from '@/components/utils/helpers';
import { Address } from '@/sharedinterfaces/address/address.interface';
import { ProductDetails } from '@/sharedinterfaces/fertilizers/manufacturing/fertilizerManufacturingFLicenseFormData';
import puppeteer from 'puppeteer';
import { resolveGradeNames } from '../fertilisers/manufacturing/f-License';
import { findAllOtherSubcategories } from '@/actions/fertilizers/products/fertilizersProducts';

// Utility function to convert keys to human-readable labels
function keyToLabel(key: string): string {
    return key
        .split(/(?=[A-Z])|_|-/)
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
        .join(' ');
}
function formatDate(date: any): string {
    if (!date) return 'N/A';
    const validDate = new Date(date);
    if (isNaN(validDate.getTime())) return 'N/A';

    const day = String(validDate.getDate()).padStart(2, '0');
    const month = String(validDate.getMonth() + 1).padStart(2, '0');
    const year = validDate.getFullYear();
    return `${day}-${month}-${year}`;
}
function isAddress(obj: any): obj is Address {
    if (!obj || typeof obj !== 'object') return false;

    // Check if object has typical address fields
    const addressFields = ['doorNo', 'location', 'vtc', 'mmc', 'subDivision', 'district', 'state', 'pinCode'];
    const hasAddressFields = addressFields.some((field) => field in obj);

    return hasAddressFields;
}
function renderAddressTable(address: Address): string {
    if (!address) return '<div class="value">N/A</div>';

    const isNumeric = (val: any) => !isNaN(val) && !isNaN(Number.parseFloat(val));

    // Helper to get formatted value for address fields
    const getFormattedValue = (key: string, value: any) => {
        if (!value) return 'N/A';

        switch (key) {
            case 'vtc':
                return isNumeric(value) &&
                    isNumeric(address.district) &&
                    isNumeric(address.mmc) &&
                    address.district &&
                    address.mmc
                    ? getVillageName(address.district, address.mmc, value) || value
                    : value;
            case 'mmc':
                return isNumeric(value) && isNumeric(address.district) && address.district
                    ? getMandalName(address.district, value) || value
                    : value;
            case 'subDivision':
                return isNumeric(value) && isNumeric(address.district) && address.district
                    ? getSubDivisionName(address.district, value) || value
                    : value;
            case 'district':
                return isNumeric(value) ? getDistrictName(value) || value : value;
            case 'state':
                return value || 'Andhra Pradesh';
            case 'dateOfProcessing':
                return value instanceof Date ? formatDate(value) : value;
            case 'isOutsideAp':
                return value ? 'YES' : 'NO';
            default:
                return value;
        }
    };

    // Address field labels mapping
    const addressLabels: Record<string, string> = {
        doorNo: 'Door Number',
        location: 'Location',
        vtc: 'Village/Town/City',
        mmc: 'Municipality/Mandal/Corporation',
        subDivision: 'Sub Division',
        district: 'District',
        state: 'State',
        pinCode: 'Pin Code',
        coordinates: 'Coordinates',
        isOutsideAp: 'Is Outside AP',
        processingType: 'Processing Type',
        dateOfProcessing: 'Date of Processing',
    };

    // Get address fields excluding jurisdiction (complex object)
    const addressFields = Object.entries(address).filter(
        ([key, value]) => key !== 'jurisdiction' && value !== null && value !== undefined && value !== ''
    );

    let tableHtml = '';
    for (let i = 0; i < addressFields.length; i += 2) {
        const [key1, value1] = addressFields[i];
        const [key2, value2] = i + 1 < addressFields.length ? addressFields[i + 1] : [null, null];

        tableHtml += '<tr>';

        // First column
        tableHtml += `
            <td>
                <div class="label">${addressLabels[key1] || keyToLabel(key1)}</div>
                <div class="value">${getFormattedValue(key1, value1)}</div>
            </td>
        `;

        // Second column
        if (key2) {
            tableHtml += `
                <td>
                    <div class="label">${addressLabels[key2] || keyToLabel(key2)}</div>
                    <div class="value">${getFormattedValue(key2, value2)}</div>
                </td>
            `;
        } else {
            tableHtml += '<td></td>';
        }

        tableHtml += '</tr>';
    }

    return `<table>${tableHtml}</table>`;
}
// Utility function to format values
function formatValue(value: any): string {
    if (value === null || value === undefined) return 'N/A';
    if (typeof value === 'boolean') return value ? 'YES' : 'NO';
    if (value instanceof Date) {
        return value.toISOString().split('T')[0]; // Format date as YYYY-MM-DD
    }
    return String(value);
}

// Function to render JSON data into HTML
function renderJsonToHtml(data: any, depth: number = 0): string {
    if (data === null || data === undefined || (typeof data === 'object' && Object.keys(data).length === 0)) return '';

    // Handle arrays
    if (Array.isArray(data)) {
        if (data.length === 0) return '';
        return data
            .map((item, index) => {
                const itemHtml = renderJsonToHtml(item, depth + 1);
                if (!itemHtml) return '';
                return `
                    <div class="section" style="margin-left: ${depth * 20}px;">
                        ${itemHtml}
                    </div>
                `;
            })
            .join('');
    }

    // Handle objects
    if (typeof data === 'object' && !(data instanceof Date)) {
        if (isAddress(data)) {
            return `
                <div class="address-container">
                    <h5>Address Details</h5>
                    ${renderAddressTable(data)}
                </div>
            `;
        }
        const entries = Object.entries(data).filter(([key, value]) => {
            // Skip entries with key "requiredDocs" or keys containing "url" or "challan"
            if (key.match(/requiredDoc/i) || key.toLowerCase().includes('url') || key.match(/challan/i) || key.match(/snapShot/i))
                return false;
            // Skip empty objects or null values
            if (value === null || (typeof value === 'object' && Object.keys(value).length === 0)) return false;
            return true;
        });

        if (entries.length === 0) return '';

        let fieldsHtml = '';
        for (const [key, value] of entries) {
            fieldsHtml += '<tr>';
            // Replace "Firm Type" with "Amendment Type"
            const displayLabel = key.match(/firmType/i) ? 'Amendment Type' : keyToLabel(key);
            if (typeof value === 'object' && value !== null && !(value instanceof Date)) {
                const nestedHtml = renderJsonToHtml(value, depth + 1);
                if (nestedHtml) {
                    fieldsHtml += `
                        <td>
                            <div class="label">${displayLabel}</div>
                            <div class="value">${nestedHtml}</div>
                        </td>
                    `;
                }
            } else {
                fieldsHtml += `
                    <td>
                        <div class="label">${displayLabel}</div>
                        <div class="value">${formatValue(value)}</div>
                    </td>
                `;
            }
            fieldsHtml += '</tr>';
        }

        if (!fieldsHtml) return '';

        return `
            <div class="section" style="margin-left: ${depth * 20}px;">
                ${depth === 0 ? '' : `<h${depth + 3}>${keyToLabel(entries[0][0]).split(' ')[0]}</h${depth + 3}>`}
                <table>
                    ${fieldsHtml}
                </table>
            </div>
        `;
    }

    // Handle primitive values
    return `<div class="value">${formatValue(data)}</div>`;
}

// Function to get CSS styles
function getStyles(): string {
    return `
        <style>
            body {
                font-family: 'Helvetica Neue', Arial, sans-serif;
                line-height: 1.8;
                color: #1a1a1a;
                margin: 0;
                padding: 0;
                background-color: #f5f5f5;
            }
            .container {
                width: 90%;
                max-width: 900px;
                margin: 30px auto;
                padding: 25px;
                background-color: #ffffff;
                border-radius: 8px;
                box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
            }
            .header {
                text-align: center;
                margin-bottom: 30px;
                padding-bottom: 15px;
                border-bottom: 2px solid #e0e0e0;
            }
            .title {
                font-size: 28px;
                font-weight: 600;
                color: #1e3a8a;
                margin: 0;
            }
            .section {
                margin-bottom: 25px;
            }
            h3, h4, h5, h6 {
                color: #1e3a8a;
                margin-bottom: 12px;
                font-weight: 500;
            }
            table {
                width: 100%;
                border-collapse: collapse;
                margin-bottom: 15px;
            }
            td {
                padding: 12px;
                vertical-align: top;
                border: 1px solid #e0e0e0;
                width: 100%;
                background-color: #fafafa;
            }
            .label {
                font-weight: 600;
                font-size: 15px;
                color: #1e3a8a;
                margin-bottom: 5px;
            }
            .value {
                font-size: 14px;
                color: #333;
            }
        </style>
    `;
}

// Main function to render HTML from JSON data
async function renderHtml(formData: any): Promise<string> {
    const styles = getStyles();
    const sectionsHtml = renderJsonToHtml(formData);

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
                            Application Form Data
                        </div>
                    </div>
                    ${sectionsHtml}
                </div>
            </body>
        </html>
    `;
}

// Function to generate PDF using Puppeteer
async function generatePdf(applicationId: string, application: any, htmlContent: string): Promise<Buffer> {
    const browser = await puppeteer.launch();
    const page = await browser.newPage();
    await page.setContent(htmlContent, { waitUntil: 'networkidle0' });
    const pdfBuffer = await page.pdf({ format: 'A4' });
    await browser.close();
    const document = await savePdf(pdfBuffer, 'generic-snapShot', applicationId);
    if (!application?.amendmentData?.snapShot) {
        console.log('into if loop');
        application.amendmentData = {
            ...application.amendmentData,
            snapShot: document,
        };
    } else {
        console.log('into else loop');
        application.amendmentData.snapShot = document;
    }
    await updateApplication(applicationId, application);
    return Buffer.from(pdfBuffer);
}

// Main function to generate PDF snapShot from JSON
export const genericPdfSnapshot: (id: string, token: string) => Promise<Buffer> = async (
    id: string,
    token: string
): Promise<Buffer> => {
    try {
        await preAuthorizeApplicant(token);
        // Step 1: Fetch application data
        const application = await findApplicationByID(id, token);
        const formData = await resolveAmendmentDataGrades(application.amendmentData);
        // Step 2: Render HTML
        const htmlContent = await renderHtml(formData);

        // Step 3: Generate a PDF using Puppeteer
        const pdfBuffer = await generatePdf(id, application, htmlContent);

        return pdfBuffer;
    } catch (error) {
        console.error('Error generating PDF snapShot:', error);
        throw new Error('Failed to generate PDF snapShot');
    }
};
type ProductType = 'IN_AP' | 'OTHER_THAN_AP';

async function resolveProductDetailsGrades(
    product: ProductDetails,
    type: ProductType
): Promise<ProductDetails> {
    if (type === 'IN_AP') {
        // Use standard resolver
        const resolvedGrades = await resolveGradeNames(product.category, product.gradeAndComposition);
        return { ...product, gradeAndComposition: resolvedGrades };
    } else {
        // Handle Other Than AP
        const stateName = product.category || 'N/A'; // This is actually the state name
        const gradeIds = product.gradeAndComposition || [];

        // Fetch all "Other State" subcategories (each tied to a state)
        const otherSubcategories = await findAllOtherSubcategories();
        const selectedSubcategory = otherSubcategories.find((sub) => sub.name === stateName);

        let gradeNames: string[] = gradeIds;
        if (selectedSubcategory) {
            console.log('selectedSubcategory', selectedSubcategory);
            const grades = selectedSubcategory.grades || [];
            gradeNames = gradeIds.map((id) => {
                const grade = grades.find((g) => g.id === id);
                return grade ? grade.name : id;
            });
        }

        return { ...product, gradeAndComposition: gradeNames };
    }
}
function extractFertilizerNames(fertilizers: any[]): string[] {
    if (!Array.isArray(fertilizers)) return fertilizers;
    return fertilizers.map((item) => item?.name || 'Unknown');
}
async function resolveAmendmentDataGrades(amendmentData: any): Promise<any> {
    if (!amendmentData?.additionOfFertilizers) {
        return amendmentData;
    }

    // Step 1: Deep clone to avoid mutation
    const clonedData = JSON.parse(JSON.stringify(amendmentData));

    // Step 2: Remove all document objects using extractObjectsWithKeys logic
    function removeDocumentObjects(obj: any): any {
        if (!obj || typeof obj !== 'object') return obj;
        const requiredKeys = ['id', 'name', 'url', 'label'];
        const hasRequired = requiredKeys.every((key) => key in obj);

        if (hasRequired) {
            return null;
        }

        if (Array.isArray(obj)) {
            return obj.map((item) => removeDocumentObjects(item)).filter((item) => item !== null);
        }

        const cleaned: any = {};

        for (const key in obj) {
            const cleanedValue = removeDocumentObjects(obj[key]);
            if (cleanedValue !== null) {
                cleaned[key] = cleanedValue;
            }
        }
        return cleaned;
    }

    const cleanedData = removeDocumentObjects(clonedData);

    // Step 3: Resolve fertilizers and grades (same as before)
    const { fertilizersType, productWithInAPStore, productWithOtherThanAP } = cleanedData.additionOfFertilizers || {};
    // Resolve fertilizersType → extract names only
    const resolvedFertilizersType = fertilizersType
        ? extractFertilizerNames(fertilizersType)
        : undefined;
    // Resolve grades for both arrays if they exist
    const resolvedInAP = productWithInAPStore
        ? await Promise.all(productWithInAPStore.map((p: ProductDetails) => resolveProductDetailsGrades(p, 'IN_AP')))
        : undefined;

    // Resolve Other-Than-AP products (special logic)
    const resolvedOther = productWithOtherThanAP
        ? await Promise.all(productWithOtherThanAP.map((p: ProductDetails) => resolveProductDetailsGrades(p, 'OTHER_THAN_AP')))
        : undefined;

    const additionOfFertilizers = resolvedInAP || resolvedOther || resolvedFertilizersType
            ? {
                  ...(cleanedData.additionOfFertilizers || {}),
                  productWithInAPStore: resolvedInAP,
                  productWithOtherThanAP: resolvedOther,
                  fertilizersType: resolvedFertilizersType,
              }
            : undefined;

    // Return the final object
    return {
        ...cleanedData,
        ...(additionOfFertilizers ? { additionOfFertilizers } : {}),
        requiredAmendmentDocs: {},
    };
}



//******** Keeping this code for future reference, not required at the moment. *********//

// 'use server'

// import { preAuthorizeApplicant } from "@/actions/applicant/authorizeApplicant";
// import { findApplicationByID, updateApplication } from "@/actions/application/application";
// import { savePdf } from "@/components/utils/getPdf";
// import { getSnapShotStyles, getDistrictName, getMandalName, getSubDivisionName, getVillageName } from "@/components/utils/helpers";
// import { Address } from "@/sharedinterfaces/address/address.interface";
// import { Application } from "@/sharedinterfaces/application/Application.interface";
// import { Document } from "@/sharedinterfaces/document/document.interface";
// import { DistrictAmendmentType, StateAmendmentType } from "@/sharedinterfaces/seeds/amendment/amendment.interface";
// import { AmendmentApplicationType, AmendmentType } from "@/sharedinterfaces/seeds/seedsTypes";
// import { Level } from "@/sharedutilities/enum/level";
// import { Type } from "@/sharedutilities/enum/type";
// import puppeteer from "puppeteer";

// // Utility function to convert keys to human-readable labels
// function keyToLabel(key: string): string {
//     return key
//         .split(/(?=[A-Z])|_|-/)
//         .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
//         .join(' ');
// }

// // Utility function to check if an object is an Address
// function isAddress(obj: any): boolean {
//     return obj && typeof obj === 'object' && ('doorNo' in obj || 'location' in obj || 'vtc' in obj || 'mmc' in obj || 'subDivision' in obj || 'district' in obj || 'state' in obj || 'pinCode' in obj);
// }

// // Utility function to format an Address
// function formatAddress(input: Address): string {
//     if (!input) return 'N/A';

//     const isNumeric = (val: any) => !isNaN(val) && !isNaN(parseFloat(val));

//     return [
//         input.doorNo,
//         input.location,
//         input.vtc
//             ? (isNumeric(input.vtc) && isNumeric(input.district) && isNumeric(input.mmc)
//                 ? getVillageName(input.district, input.mmc, input.vtc)
//                 : input.vtc)
//             : '',
//         input.mmc
//             ? (isNumeric(input.mmc) && isNumeric(input.district)
//                 ? getMandalName(input.district, input.mmc)
//                 : input.mmc)
//             : '',
//         input.subDivision
//             ? (isNumeric(input.subDivision) && isNumeric(input.district)
//                 ? getSubDivisionName(input.district, input.subDivision)
//                 : input.subDivision)
//             : '',
//         input.district
//             ? (isNumeric(input.district)
//                 ? getDistrictName(input.district)
//                 : input.district)
//             : '',
//         input.state ? input.state : 'Andhra Pradesh',
//         input.pinCode ? `Pin Code: ${input.pinCode}` : ''
//     ].filter(Boolean).join(", ");
// }

// // Utility function to format dates
// function formatDate(date: any): string {
//     if (!date) return 'N/A';
//     const validDate = new Date(date);
//     if (isNaN(validDate.getTime())) return 'N/A';
//     const day = String(validDate.getDate()).padStart(2, '0');
//     const month = String(validDate.getMonth() + 1).padStart(2, '0');
//     const year = validDate.getFullYear();
//     return `${day}-${month}-${year}`;
// }

// // Utility function to format values
// function formatValue(value: any): string {
//     if (value === null || value === undefined) return 'N/A';
//     if (typeof value === 'boolean') return value ? 'YES' : 'NO';
//     if (value instanceof Date || (typeof value === 'string' && !isNaN(new Date(value).getTime()))) {
//         return formatDate(value);
//     }
//     if (isAddress(value)) {
//         return formatAddress(value);
//     }
//     if (Array.isArray(value)) {
//         return value.map(item => formatValue(item)).join(', ');
//     }
//     return String(value).replace(/_/g, ' ');
// }

// // Function to render amendment data into HTML
// function renderAmendmentDataToHtml(amendmentData: AmendmentType, isStateLevel: boolean): string {
//     const renderDocs = (docs: any, label: string): string => {
//         if (!docs) return `<div class="field-container"><div class="label">${label}</div><div class="value">N/A</div></div>`;
//         const docNames = Object.entries(docs)
//             .filter(([key, value]) => Array.isArray(value) && key !== 'otherRelevantDocuments' && key !== 'otherDocs')
//             .map(([key, value]: [string, any]) =>
//                 `<div class="field-container"><div class="label">${keyToLabel(key)}</div><div class="value">${value.map((doc: Document) => doc.name || 'N/A').join(', ')}</div></div>`
//             )
//             .join('');
//         const otherDocs = docs.otherRelevantDocuments || docs.otherDocs;
//         const otherDocsHtml = otherDocs && Array.isArray(otherDocs) && otherDocs.length > 0
//             ? `<div class="field-container"><div class="label">Other Relevant Documents</div><div class="value">${otherDocs.map((doc: Document) => doc.name || 'N/A').join(', ')}</div></div>`
//             : '';
//         return docNames + otherDocsHtml;
//     };

//     const renderArray = (items: any[], label: string, renderItem: (item: any, index: number) => string): string => {
//         if (!items || items.length === 0) return `<div class="field-container"><div class="label">${label}</div><div class="value">N/A</div></div>`;
//         return items.map((item, index) => renderItem(item, index)).join('');
//     };

//     let html = '';

//     // Common fields for both District and State amendments
//     html += `
//         <div class="field-container">
//             <div class="label">Amendment Type</div>
//             <div class="value">${amendmentData.firmType || 'N/A'}</div>
//         </div>
//     `;

//     // Change of Firm Name
//     if (amendmentData.firmType === 'Change of Firm Name') {
//         const changeOfFirmName = (amendmentData as DistrictAmendmentType).changeOfFirmName;
//         html += `
//             <h3>Change of Firm Name Details</h3>
//             <div class="field-container">
//                 <div class="label">Old Firm Name</div>
//                 <div class="value">${changeOfFirmName?.oldFirmName || 'N/A'}</div>
//             </div>
//             <div class="field-container">
//                 <div class="label">New Firm Name</div>
//                 <div class="value">${changeOfFirmName?.firmName || 'N/A'}</div>
//             </div>
//             ${renderDocs(changeOfFirmName?.requiredDocs, 'Required Documents for Change of Firm Name')}
//         `;
//     }

//     // Change of Firm Sale Address
//     if (amendmentData.firmType === 'Change of Firm Sale Address') {
//         const changeOfFirmSaleAddress = (amendmentData as DistrictAmendmentType).changeOfFirmSaleAddress;
//         html += `
//             <h3>Change of Firm Sale Address Details</h3>
//             <div class="field-container">
//                 <div class="label">Old Address</div>
//                 <div class="value">${formatAddress(changeOfFirmSaleAddress?.oldAddress) || 'N/A'}</div>
//             </div>
//             <div class="field-container">
//                 <div class="label">New Address</div>
//                 <div class="value">${formatAddress(changeOfFirmSaleAddress?.address) || 'N/A'}</div>
//             </div>
//          `;
//     }

//     // Inclusion of Storage Unit
//     if (amendmentData.firmType === 'Inclusion of Storage Unit') {
//         const inclusionOfStorageUnit = (amendmentData as DistrictAmendmentType).inclusionOfStorageUnit;
//         html += `
//             <h3>Inclusion of Storage Unit Details</h3>
//             ${renderArray(inclusionOfStorageUnit?.storageAddresses || [], 'Storage Addresses', (addr, index) => `
//                 <div class="field-container">
//                     <div class="label">Storage Address ${index + 1}</div>
//                     <div class="value">${formatAddress(addr) || 'N/A'}</div>
//                 </div>
//             `)}
//             ${renderDocs(inclusionOfStorageUnit?.requiredDocs, 'Required Documents for Inclusion of Storage Unit')}
//         `;
//     }

//     // Deletion of Storage Unit
//     if (amendmentData.firmType === 'Deletion of Storage Units') {
//         const deletionOfStorageUnit = (amendmentData as DistrictAmendmentType).deletionOfStorageUnit;
//         html += `
//             <h3>Deletion of Storage Unit Details</h3>
//             ${renderArray(deletionOfStorageUnit?.addresses || [], 'Addresses to Delete', (addr, index) => `
//                 <div class="field-container">
//                     <div class="label">Address ${index + 1}</div>
//                     <div class="value">${formatAddress(addr) || 'N/A'}</div>
//                 </div>
//             `)}
//             ${renderDocs(deletionOfStorageUnit?.requiredDocs, 'Required Documents for Deletion of Storage Unit')}
//         `;
//     }

//     // Purchase of the Firm
//     if (amendmentData.firmType === 'Purchase of the firm') {
//         const purchaseOfTheFirm = (amendmentData as DistrictAmendmentType).purchaseOfTheFirm;
//         html += `
//             <h3>Purchase of the Firm Details</h3>
//             ${renderArray(purchaseOfTheFirm?.oldPurchaseFirm || [], 'Old Purchase Firm Certificates', (cert, index) => `
//                 <div class="field-container">
//                     <div class="label">Old Certificate ${index + 1}</div>
//                     <div class="value">${cert?.name || 'N/A'}</div>
//                 </div>
//             `)}
//             ${renderArray(purchaseOfTheFirm?.purchaseFirm || [], 'New Purchase Firm Certificates', (cert, index) => `
//                 <div class="field-container">
//                     <div class="label">New Certificate ${index + 1}</div>
//                     <div class="value">${cert?.name || 'N/A'}</div>
//                 </div>
//             `)}
//             ${renderDocs(purchaseOfTheFirm?.requiredDocs, 'Required Documents for Purchase of the Firm')}
//         `;
//     }

//     // Request Cancellation of License
//     if (amendmentData.firmType === 'Request Cancellation of License') {
//         const requestCancellationOfLicense = (amendmentData as DistrictAmendmentType).requestCancellationOfLicense;
//         html += `
//             <h3>Request Cancellation of License Details</h3>
//             ${renderDocs(requestCancellationOfLicense, 'Required Documents for Cancellation of License')}
//         `;
//     }

//     // State-level specific amendments
//     if (isStateLevel) {
//         const stateData = amendmentData as StateAmendmentType;

//         // Inclusion of Newly Imported Varieties
//         if (stateData.firmType === 'Inclusion of Newly Imported Varieties For Sale') {
//             const inclusion = stateData.inclusionOfNewlyImportedVarieties;
//             html += `
//                 <h3>Inclusion of Newly Imported Varieties</h3>
//                 ${renderArray(inclusion?.nonNotifiedVarieties || [], 'Non-Notified Varieties', (variety, index) => `
//                     <div class="field-container">
//                         <div class="label">Variety ${index + 1} - Name of Crop</div>
//                         <div class="value">${variety?.NameOfCrop || 'N/A'}</div>
//                     </div>
//                     <div class="field-container">
//                         <div class="label">Variety ${index + 1} - Name of Variety</div>
//                         <div class="value">${variety?.nameOfVariety || 'N/A'}</div>
//                     </div>
//                 `)}
//                 <div class="field-container">
//                     <div class="label">R&D Unit Address</div>
//                     <div class="value">${formatAddress(inclusion?.rdPersonalDetails?.unitAddress ?? {} as Address) || 'N/A'}</div>
//                 </div>
//                 ${renderDocs(inclusion?.newlyImportedRequiredDocuments, 'Required Documents for Newly Imported Varieties')}
//             `;
//         }

//         // Inclusion of Non-Notified Varieties for Sale
//         if (stateData.firmType === 'Inclusion of Non-notified Varieties For Sale') {
//             const inclusion = stateData.inclusionOfNonNotifiedVarietiesForSale;
//             html += `
//                 <h3>Inclusion of Non-Notified Varieties for Sale</h3>
//                 ${renderArray(inclusion?.nonNotifiedVarieties || [], 'Non-Notified Varieties', (variety, index) => `
//                     <div class="field-container">
//                         <div class="label">Variety ${index + 1} - Name of Crop</div>
//                         <div class="value">${variety?.NameOfCrop || 'N/A'}</div>
//                     </div>
//                     <div class="field-container">
//                         <div class="label">Variety ${index + 1} - Name of Variety</div>
//                         <div class="value">${variety?.nameOfVariety || 'N/A'}</div>
//                     </div>
//                 `)}
//                 ${renderDocs(inclusion?.nonNotifiedRequiredDocuments, 'Required Documents for Non-Notified Varieties')}
//             `;
//         }

//         // Inclusion of Both Notified and Non-Notified Varieties
//         if (stateData.firmType === 'Inclusion of Both Notified and Non-notified varieties') {
//             const inclusion = stateData.inclusionOfBothNotifiedNonNotifiedVarieties;
//             html += `
//                 <h3>Inclusion of Both Notified and Non-Notified Varieties</h3>
//                 ${renderArray(inclusion?.notifiedKinds || [], 'Notified Kinds', (kind, index) => `
//                     <div class="field-container">
//                         <div class="label">Kind ${index + 1} - Crop</div>
//                         <div class="value">${kind?.crop || 'N/A'}</div>
//                     </div>
//                     <div class="field-container">
//                         <div class="label">Kind ${index + 1} - Variety</div>
//                         <div class="value">${kind?.variety || 'N/A'}</div>
//                     </div>
//                 `)}
//                 ${renderArray(inclusion?.nonNotifiedVarieties || [], 'Non-Notified Varieties', (variety, index) => `
//                     <div class="field-container">
//                         <div class="label">Variety ${index + 1} - Name of Crop</div>
//                         <div class="value">${variety?.NameOfCrop || 'N/A'}</div>
//                     </div>
//                     <div class="field-container">
//                         <div class="label">Variety ${index + 1} - Name of Variety</div>
//                         <div class="value">${variety?.nameOfVariety || 'N/A'}</div>
//                     </div>
//                 `)}
//                 ${renderDocs(inclusion?.requiredDocumenetsForBoth, 'Required Documents for Both Varieties')}
//             `;
//         }

//         // Inclusion of Notified Varieties for Sale
//         if (stateData.firmType === 'Inclusion of Notified Varieties for Sale') {
//             const inclusion = stateData.inclusionOfNotifiedVarietiesForSale;
//             html += `
//                 <h3>Inclusion of Notified Varieties for Sale</h3>
//                 ${renderArray(inclusion?.notifiedKinds || [], 'Notified Kinds', (kind, index) => `
//                     <div class="field-container">
//                         <div class="label">Kind ${index + 1} - Crop</div>
//                         <div class="value">${kind?.crop || 'N/A'}</div>
//                     </div>
//                     <div class="field-container">
//                         <div class="label">Kind ${index + 1} - Variety</div>
//                         <div class="value">${kind?.variety || 'N/A'}</div>
//                     </div>
//                 `)}
//                 ${renderDocs(inclusion?.requiredDocs, 'Required Documents for Notified Varieties')}
//             `;
//         }

//         // Inclusion of Processing Unit
//         if (stateData.firmType === 'Inclusion of Processing Unit') {
//             const inclusion = stateData.inclusionOfProcessingUnit;
//             html += `
//                 <h3>Inclusion of Processing Unit</h3>
//                 ${renderArray(inclusion?.addresses || [], 'Processing Unit Addresses', (addr, index) => `
//                     <div class="field-container">
//                         <div class="label">Address ${index + 1}</div>
//                         <div class="value">${formatAddress(addr) || 'N/A'}</div>
//                     </div>
//                 `)}
//                 ${renderDocs(inclusion?.requiredDocs, 'Required Documents for Processing Unit')}
//             `;
//         }

//         // Change of Person Responsible
//         if (stateData.firmType === 'Change of person responsible') {
//             const change = stateData.changeOfPersonResponsible;
//             html += `
//                 <h3>Change of Person Responsible</h3>
//                 ${renderArray(change?.oldPerson || [], 'Old Responsible Persons', (person, index) => `
//                     <div class="field-container">
//                         <div class="label">Old Person ${index + 1} - Name</div>
//                         <div class="value">${person?.name || 'N/A'}</div>
//                     </div>
//                 `)}
//                 ${renderArray(change?.newPerson || [], 'New Responsible Persons', (person, index) => `
//                     <div class="field-container">
//                         <div class="label">New Person ${index + 1} - Name</div>
//                         <div class="value">${person?.name || 'N/A'}</div>
//                     </div>
//                 `)}
//                 ${renderDocs(change?.requiredDocs, 'Required Documents for Change of Person Responsible')}
//             `;
//         }
//     }

//     // Challan Details
//     html += `
//         <!-- Challan Details -->
//             <h3>Challan Details</h3>
//             <table>
//                 <tr>
//                     <td><div class="label">Department Code</div><div class="value">${amendmentData.challanDetails?.dc || 'N/A'}</div></td>
//                     <td><div class="label">Head of Account</div><div class="value">${amendmentData.challanDetails?.hoa || 'N/A'}</div></td>
//                 </tr>
//                 <tr>
//                     <td><div class="label">DDO Code</div><div class="value">${amendmentData.challanDetails?.ddoCode || 'N/A'}</div></td>
//                     <td><div class="label">Service Code</div><div class="value">${amendmentData.challanDetails?.serviceCode || 'N/A'}</div></td>
//                 </tr>
//                 <tr>
//                     <td><div class="label">Challan Date</div><div class="value">${amendmentData.challanDetails?.challanDate ? formatDate(amendmentData.challanDetails.challanDate) : 'N/A'}</div></td>
//                     <td><div class="label">Amount</div><div class="value">${amendmentData.challanDetails?.amount || 'N/A'}</div></td>
//                 </tr>
//                 <tr>
//                     <td><div class="label">Name of Applicant</div><div class="value">${amendmentData.challanDetails?.rn || 'N/A'}</div></td>
//                     <td><div class="label">Mobile Number</div><div class="value">${amendmentData.challanDetails?.mobile || 'N/A'}</div></td>
//                 </tr>
//                 <tr>
//                     <td><div class="label">Challan Number</div><div class="value">${amendmentData.challanDetails?.challanNo || 'N/A'}</div></td>
//                     <td><div class="label">Payment status</div><div class="value">${amendmentData.challanDetails?.paymentStatus || 'N/A'}</div></td>
//                 </tr>
//                 <tr>
//                     <td><div class="label">Transaction ID</div><div class="value">${amendmentData.challanDetails?.paymentId || 'N/A'}</div></td>
//                     <td><div class="label">Payment Mode</div><div class="value">${amendmentData.challanDetails?.paymentMode || 'N/A'}</div></td>
//                 </tr>
//                 <tr>
//                     <td><div class="label">Email ID</div><div class="value">${amendmentData.challanDetails?.email || 'N/A'}</div></td>
//                     <td><div class="label">Location</div><div class="value">${amendmentData.challanDetails?.location || 'N/A'}</div></td>
//                 </tr>
//             </table>
//     `;

//     return html;
// }

// // Main function to render HTML from application data
// async function renderHtml(application: Application): Promise<string> {
//     const styles = getSnapShotStyles();
//     const amendmentData = application.amendmentData as AmendmentType || {} as AmendmentType;
//     const referenceNo = application.referenceNo || 'N/A';
//     const isStateLevel = application.applicationForm?.level === Level.STATE;

//     const htmlContent = `
//     <!DOCTYPE html>
//     <html>
//     <head>
//         <meta charset="UTF-8">
//         ${styles}
//     </head>
//     <body>
//         <div class="container">
//             <div class="header">
//                 <div class="firstLine">
//                     <div class="label">Application No: <span class="applicationNo">${referenceNo}</span></div>
//                     <div class="label marginLeft">Date: <span class="applicationNo">${new Date().toLocaleDateString()}</span></div>
//                 </div>
//                 <div class="heading margin-top-20">
//                     <span class="heading-underline medium-font"><span class="colour-green">AG</span>riculture <span class="colour-green">I</span>nput <span class="colour-green">L</span>icensing <span class="colour-green">E</span>ngine <span class="colour-green">(AGILE)</span></span>
//                 </div>
//                 <div class="subTitle">
//                     <span class="subTitle-underline small-font">Online ${application.applicationForm?.level === Level.DISTRICT ? "District" : "State"} Seed License Amendment Application Form</span>
//                 </div>
//             </div>
//             <div class="field-container">
//                 <div class="label">Application Type</div>
//                 <div class="value">${application.applicationForm?.type || 'N/A'}</div>
//             </div>
//             <div class="field-container">
//                 <div class="label">Application Status</div>
//                 <div class="value">${application.status || 'N/A'}</div>
//             </div>
//             ${renderAmendmentDataToHtml(amendmentData, isStateLevel)}
//         </div>
//     </body>
//     </html>
//     `;

//     return htmlContent;
// }

// // Function to generate PDF using Puppeteer
// async function generatePdf(applicationId: string, application: Application, htmlContent: string): Promise<Buffer> {
//     const browser = await puppeteer.launch();
//     const page = await browser.newPage();
//     await page.setContent(htmlContent, { waitUntil: "networkidle0" });
//     const pdfBuffer = await page.pdf({
//         format: "A4",
//         margin: {
//             top: "1cm",
//             bottom: "1cm",
//             right: "0.5cm",
//             left: "0.5cm"
//         }
//     });
//     await browser.close();
//     const document = await savePdf(pdfBuffer, "generic-snapShot", applicationId);
//     (application.amendmentData as AmendmentType).snapShot = document;
//     await updateApplication(applicationId, application as unknown as Application);
//     return Buffer.from(pdfBuffer);
// }

// // Main function to generate PDF snapshot from JSON
// export const genericPdfSnapshot: (id: string, token: string) => Promise<Buffer> = async (
//     id: string,
//     token: string,
// ): Promise<Buffer> => {
//     try {
//         await preAuthorizeApplicant(token);
//         const application = await findApplicationByID(id, token);
//         console.log("application ", application)
//         const htmlContent = await renderHtml(application as unknown as Application);
//         const pdfBuffer = await generatePdf(id, application as unknown as Application, htmlContent);
//         return pdfBuffer;
//     } catch (error) {
//         console.error("Error generating PDF snapShot:", error);
//         throw new Error("Failed to generate PDF snapShot");
//     }
// };
