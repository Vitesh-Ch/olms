
'use server';
import { preAuthorizeApplicant } from '@/actions/applicant/authorizeApplicant';
import { findApplicationByID, updateApplication } from '@/actions/application/application';
import { savePdf } from '@/components/utils/getPdf';
import { getDistrictName, getMandalName, getSubDivisionName, getVillageName } from '@/components/utils/helpers';
import { Address } from '@/shared/interfaces/address/address.interface';
import { Application } from '@/shared/interfaces/application/Application.interface';
import puppeteer from 'puppeteer';
import { randomBytes, createCipheriv, createDecipheriv } from 'crypto';

if (!process.env.AADHAAR_SECRET_KEY) {
    throw new Error('Unable to find the key');
}
  
const Key = process.env.AADHAAR_SECRET_KEY;
const IV_LENGTH = 16;
const SECRET_KEY = Buffer.from(
    Key,
  'hex'
).slice(0, 32);

const maskAadhaar = (value: string): string => {
    const clean = value.replace(/\D/g, '');
    if (clean.length <= 4) return clean;
    return '********' + clean.slice(-4);
};

const decryptAadhaar = (encryptedText: string) => {
  try {
    if (!encryptedText || typeof encryptedText !== 'string') {
      return '';
    }

    if (!encryptedText.includes(':')) {
      return encryptedText;
    }

    const [ivHex, encrypted] = encryptedText.split(':');
    if (!ivHex || ivHex.length !== 32 || !encrypted) {
      return encryptedText;
    }

    const iv = Buffer.from(ivHex, 'hex');
    if (iv.length !== IV_LENGTH) {
      return encryptedText;
    }

    const decipher = createDecipheriv('aes-256-cbc', SECRET_KEY, iv);
    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    
    if (!/^\d{12}$/.test(decrypted)) {
      return encryptedText;
    }

    return decrypted;
  } catch (error: unknown) {
     console.error(error);
  }
};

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
// Extracted: Standalone getFormattedValue (now takes address for context)
function getFormattedValue(key: string, value: any, address?: Address): string {
    if (!value) return 'N/A';
    const isNumeric = (val: any) => !isNaN(val) && !isNaN(Number.parseFloat(val));
   
    switch (key) {
        case 'vtc':
            return isNumeric(value) && address && isNumeric(address.district) && isNumeric(address.mmc) && address.district && address.mmc
                ? getVillageName(address.district, address.mmc, value) || value
                : value;
        case 'mmc':
            return isNumeric(value) && address && isNumeric(address.district) && address.district
                ? getMandalName(address.district, value) || value
                : value;
        case 'subDivision':
            return isNumeric(value) && address && isNumeric(address.district) && address.district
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
}


// Updated: Now uses the extracted getFormattedValue
function formatAddress(address: Address): string {
    if (!address) return '';
    const parts = [
        address.doorNo ? `Door No: ${address.doorNo}` : '',
        address.location ? address.location : '',
        getFormattedValue('vtc', address.vtc, address),
        getFormattedValue('mmc', address.mmc, address),
        getFormattedValue('subDivision', address.subDivision, address),
        getFormattedValue('district', address.district, address),
        getFormattedValue('state', address.state, address),
        address.pinCode ? `Pin: ${address.pinCode}` : ''
    ].filter(part => part && part !== 'N/A').join(', '); // Filter out N/A for cleaner output
    return parts || 'N/A';
}
// Updated renderAddressTable: Now uses the extracted getFormattedValue (remove the inner one)
function renderAddressTable(address: Address): string {
    if (!address) return '<div class="value">N/A</div>';
   
    // Address field labels mapping (unchanged)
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
   
    // Get address fields excluding jurisdiction (unchanged)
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
                <div class="value">${getFormattedValue(key1, value1, address)}</div> <!-- Now uses extracted func -->
            </td>
        `;
        // Second column
        if (key2) {
            tableHtml += `
                <td>
                    <div class="label">${addressLabels[key2] || keyToLabel(key2)}</div>
                    <div class="value">${getFormattedValue(key2, value2, address)}</div> <!-- Now uses extracted func -->
                </td>
            `;
        } else {
            tableHtml += '<td></td>';
        }
        tableHtml += '</tr>';
    }
    return `<table>${tableHtml}</table>`;
}

function formatValue(value: any): string {
    if (value == null) return 'N/A';
    if (typeof value === 'boolean') return value ? 'YES' : 'NO';
    if (value instanceof Date) return formatDate(value);

    if (typeof value === 'string') {
        const parsed = Date.parse(value);
        if (!isNaN(parsed)) {
            const year = new Date(parsed).getFullYear();
            // Only consider it a real date if year is plausible (e.g. 1900–2100 or 1950–2030)
            if (year >= 1950 && year <= 2100) {
                return formatDate(value);
            }
        }
        return String(value);
    }

    if (typeof value === 'object') return '[Object]';
    return String(value);
}
// NEW: Helper to get displayable keys (exclude doc-related)
function getDisplayKeys(obj: any): string[] {
    if (!obj || typeof obj !== 'object') return [];
    return Object.keys(obj).filter(k =>
        !k.match(/doc/i) &&
        !k.toLowerCase().includes('url') &&
        obj[k] !== null &&
        obj[k] !== undefined &&
        obj[k] !== ''
    );
}
// NEW: Helper to render cell values (handles addresses, arrays, primitives) - UPDATED: Accepts optional contextKey
function renderCell(value: any, contextKey?: string): string {
    if (value === null || value === undefined) return 'N/A';
    if (isAddress(value)) {
        const formatted = formatAddress(value);
        return formatted && formatted !== 'N/A' ? formatted : renderAddressTable(value);
    }
    if (Array.isArray(value)) {
        if (value.length === 0) return 'N/A';
        // Check if array of objects
        if (value.length > 0 && typeof value[0] === 'object' && !(value[0] instanceof Date)) {
            return renderPattern(value, contextKey || '');
        } else {
            const formatted = value.map(formatValue).filter(v => v !== 'N/A');
            if (formatted.length === 0) return 'N/A';
            return formatted.length > 3 ?
                   `<ul style="margin: 0; padding-left: 10px;">${formatted.map(item => `<li style="margin-bottom: 2px;">${item}</li>`).join('')}</ul>` :
                   formatted.join(', ');
        }
    }
    return formatValue(value);
}
// New helper: Detect and render common patterns
function renderPattern(value: any, key: string): string {
  if (value === null || value === undefined) return '';
  // Pattern 1: Single Address → Try format, fallback to table
  if (isAddress(value)) {
    const formatted = formatAddress(value);
    if (formatted && formatted !== 'N/A') {
      return `<div class="value">${formatted}</div>`;
    }
    return renderAddressTable(value); // Detailed table if format fails
  }
  // Pattern 2: Array of Addresses → Numbered list with formatted strings or tables (FIX: Strict to addresses only)
  if (Array.isArray(value) && value.length > 0 && value.every((item: any) => isAddress(item))) {
    if (value.length === 0) return '<p class="value">N/A</p>';
    let html = '<ul>';
    value.forEach((addr: any, idx: number) => {
      let addrHtml = '';
      if (isAddress(addr)) {
        const formatted = formatAddress(addr);
        addrHtml = formatted && formatted !== 'N/A' ? `<strong>${formatted}</strong>` : renderAddressTable(addr);
      }
      html += `<li>Address ${idx + 1}: ${addrHtml}</li>`;
    });
    html += '</ul>';
    return html;
  }
  // Pattern 3: Single non-address object → Key-value rows (no table)
  if (typeof value === 'object' && value !== null && !Array.isArray(value) && !isAddress(value)) {
    let html = '';
    const entries = Object.entries(value).filter(([k, v]) =>
      v !== null && v !== undefined && v !== '' && !k.match(/doc/i) && !k.toLowerCase().includes('url')
    );
    const existingSub = entries.filter(([subK]) => subK.match(/existing|existed/i));
    const proposedSub = entries.filter(([subK]) => subK.includes('proposed'));
    const otherSub = entries.filter(([subK]) => !subK.match(/existing|existed|proposed/i));
    const sortedSubEntries = [...existingSub, ...otherSub, ...proposedSub];
    sortedSubEntries.forEach(([k, v]) => {
      let valueHtml = '';
      if (typeof v === 'object' && v !== null && !Array.isArray(v) && !isAddress(v)) {
        valueHtml = renderPattern(v, k);
      } else {
        valueHtml = renderCell(v);
      }
      html += `<div class="field-row"><span class="field-label">${keyToLabel(k)}: </span><div class="field-value">${valueHtml}</div></div>`;
    });
    return html || '<div class="value">N/A</div>';
  }
  // Pattern 4: Arrays of simple objects → Key-value rows (no table, with optional item headers for separation) - UPDATED: Custom order for proposedProducts and proposedPersonResponsibleDayToDay, pass contextKey to sub renders, special handling for aadharNumber
  if (Array.isArray(value) && value.length > 0 && typeof value[0] === 'object' && !(value[0] instanceof Date)) {
    let html = '';
    value.forEach((item: any, idx: number) => {
      const displayKeys = getDisplayKeys(item);
      if (displayKeys.length === 0) return;
      // NEW: Custom ordering for proposedProducts and proposedPersonResponsibleDayToDay
      let orderedKeys = displayKeys;
      if (key === 'proposedProducts') {
        const priorityKeys = ['manufacturedBy', 'pesticides'];
        orderedKeys = priorityKeys.filter(k => displayKeys.includes(k));
        const otherKeys = displayKeys.filter(k => !priorityKeys.includes(k));
        orderedKeys = [...orderedKeys, ...otherKeys];
      } else if (key === 'proposedPersonResponsibleDayToDay' || 'existingPerson' || 'proposedPerson') {
        const priorityKeys = ['name', 'fatherName', 'age', 'designation', 'qualification', 'aadharNumber', 'mobileNumber', 'postalAddress', 'residentialAddress'];
        orderedKeys = priorityKeys.filter(k => displayKeys.includes(k));
        const otherKeys = displayKeys.filter(k => !priorityKeys.includes(k));
        orderedKeys = [...orderedKeys, ...otherKeys];
      }
      if (value.length > 1) {
        html += `<h6>${keyToLabel(key)} ${idx + 1}</h6><div class="sub-field">`;
      } else {
        html += `<div class="sub-field">`;
      }
      orderedKeys.forEach(k => {
        let itemValueHtml = '';
        const val = item[k];
        if (k === 'aadharNumber') {
          try {
            const decrypted = decryptAadhaar(val as string);
            itemValueHtml = maskAadhaar(decrypted ?? '');
          } catch (e) {
            itemValueHtml = 'N/A';
          }
        } else if (typeof val === 'object' && val !== null && !Array.isArray(val) && !isAddress(val)) {
          itemValueHtml = renderPattern(val, k);
        } else {
          itemValueHtml = renderCell(val, k);
        }
        html += `<div class="field-row"><span class="field-label">${keyToLabel(k)}: </span><div class="field-value">${itemValueHtml}</div></div>`;
      });
      html += `</div>`;
    });
    return html || '<div class="value">N/A</div>';
  }
  // Pattern 5: Simple arrays → Comma list or bullets
  if (Array.isArray(value)) {
    const formatted = value.map(formatValue).filter(v => v !== 'N/A');
    if (formatted.length === 0) return '<p class="value">N/A</p>';
    return formatted.length > 3 ?
           `<ul>${formatted.map(item => `<li>${item}</li>`).join('')}</ul>` :
           `<p class="value">${formatted.join(', ')}</p>`;
  }
  // Fallback: Primitive or simple object
  return `<div class="value">${formatValue(value)}</div>`;
}
// Updated: Non-recursive renderer with ordering
function renderJsonToHtml(data: any): string {
  if (!data || typeof data !== 'object' || Object.keys(data).length === 0) return '';
  // Filter out skipped keys (UPDATED: Exclude firmType)
  const entries = Object.entries(data).filter(([key, value]) => {
    if (key.match(/requiredDoc/i) || key.toLowerCase().includes('url') || key.match(/challan/i) || key.match(/snapShot/i) || key.match(/firmType/i) || key.match(/dropDownPCB/i)) return false;
    if (value === null || (typeof value === 'object' && Object.keys(value).length === 0)) return false;
    return true;
  });
  if (entries.length === 0) return '';
  // Sort: Existing first, then others, Proposed last (unchanged)
  const existingEntries = entries.filter(([key]) => key.match(/existing|existed/i));
  const proposedEntries = entries.filter(([key]) => key.includes('proposed'));
  const otherEntries = entries.filter(([key]) => !key.match(/existing|existed|proposed/i));
  const sortedEntries = [...existingEntries, ...otherEntries, ...proposedEntries];
 
  let sectionsHtml = '';
 
  sortedEntries.forEach(([key, value]) => {
    const displayLabel = keyToLabel(key);
    let contentHtml = '';
    if (typeof value === 'object' && !(value instanceof Date)) {
      if (!Array.isArray(value) && Object.keys(value ?? '').length > 0 && !key.match(/requiredDoc/i)) {
        // Filter and sort sub-entries for grouping (existing first, proposed last)
        const subEntries = Object.entries(value ?? '').filter(([subKey, subValue]) => {
          // Skip doc-related or empty objects (as before)
          if (subKey.match(/doc/i) || (typeof subValue === 'object' && Object.keys(subValue ?? '').length === 0)) return false;
          return true;
        });
       
        const existingSub = subEntries.filter(([subK]) => subK.match(/existing|existed/i));
        const proposedSub = subEntries.filter(([subK]) => subK.includes('proposed'));
        const otherSub = subEntries.filter(([subK]) => !subK.match(/existing|existed|proposed/i));
        const sortedSubEntries = [...existingSub, ...otherSub, ...proposedSub];
       
        // Nested non-array → Div-based rendering (no table)
        contentHtml = '';
        sortedSubEntries.forEach(([subKey, subValue]) => {
          contentHtml += `<div class="sub-field">`;
          contentHtml += `<div class="label">${keyToLabel(subKey)}</div>`;
          if (typeof subValue !== 'object' || subValue instanceof Date) {
            contentHtml += `<div class="value">${renderCell(subValue)}</div>`;
          } else if (isAddress(subValue)) {
            contentHtml += renderAddressTable(subValue);
          } else {
            contentHtml += renderPattern(subValue, subKey);
          }
          contentHtml += `</div>`;
        });
      } else {
        // Arrays or other cases: Use pattern (unchanged)
        contentHtml = renderPattern(value, key);
      }
    } else {
      // Primitives: Simple div (UPDATED: Use renderCell)
      contentHtml = `<div class="value">${renderCell(value)}</div>`;
    }
    if (contentHtml) {
      sectionsHtml += `
        <div class="section">
          <h4>${displayLabel}</h4>
          ${contentHtml}
        </div>
      `;
    }
  });
  return sectionsHtml;
}
// Updated renderHtml: Simpler, uses the generic renderer
async function renderHtml(formData: any): Promise<string> {
  const styles = getStyles();
  const amendmentData = formData?.amendmentData || formData; // Adjust as needed
  const sectionsHtml = renderJsonToHtml(amendmentData);
  const firmType = amendmentData?.firmType || 'Unknown Amendment';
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
            <div class="firstLine">
              <div class="label marginLeft">Date: <span class="applicationNo">${new Date().toLocaleDateString()}</span></div>
            </div>
            <div class="heading" style="margin-top: 20px;">
              <span class="heading-underline"><span class="colour-green">AG</span>riculture <span class="colour-green">I</span>nput <span class="colour-green">L</span>icensing <span class="colour-green">E</span>ngine <span class="colour-green">(AGILE)</span></span>
            </div>
            <div class="district-subTitle">
              <span class="subTitle-underline">Online Amendment Application Form</span>
            </div>
          </div>
          <div class="amendment-type">
            <h2>Amendment Type: ${firmType}</h2>
          </div>
          ${sectionsHtml || '<p class="value">No amendment data available.</p>'}
        </div>
      </body>
    </html>
  `;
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
            .firstLine {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 10px;
            }
            .label {
                font-weight: 600;
                font-size: 15px;
                color: #1e3a8a;
            }
            .marginLeft {
                margin-left: auto;
            }
            .applicationNo {
                font-weight: bold;
                color: #333;
            }
            .heading {
                margin-top: 20px;
                text-align: center;
            }
            .heading-underline {
                text-decoration: underline;
                font-size: 18px;
                font-weight: bold;
            }
            .colour-green {
                color: #28a745;
            }
            .district-subTitle {
                text-align: center;
                margin-top: 10px;
            }
            .subTitle-underline {
                text-decoration: underline;
                color: #1e3a8a;
                font-size: 16px;
            }
            .amendment-type {
                text-align: center;
                margin-bottom: 20px;
                padding-bottom: 10px;
                border-bottom: 1px solid #e0e0e0;
            }
            .amendment-type h2 {
                color: #1e3a8a;
                font-size: 20px;
                font-weight: 600;
                margin: 0;
            }
            .section {
                margin-bottom: 25px;
            }
            .sub-field {
                margin-bottom: 15px;
                padding: 10px;
                border: 1px solid #e0e0e0;
                border-radius: 4px;
                background-color: #fafafa;
            }
            h3, h4, h5, h6 {
                color: #1e3a8a;
                margin-bottom: 12px;
                font-weight: 500;
            }
            h6 {
                font-size: 14px;
                margin-bottom: 8px;
            }
            table {
                width: 100%;
                border-collapse: collapse;
                margin-bottom: 15px;
                table-layout: fixed; /* Ensures consistent column widths */
            }
            th {
                background-color: #e0e0e0;
                font-weight: bold;
                padding: 8px;
                text-align: left;
            }
            td {
                padding: 12px;
                vertical-align: top;
                border: 1px solid #e0e0e0;
                background-color: #fafafa;
                word-wrap: break-word; /* Allows long text to wrap */
                word-break: break-word; /* Breaks long words if needed */
                hyphens: auto; /* Adds hyphens for better line breaking */
                min-height: 40px; /* Ensures minimum height for better visibility of lines */
                max-height: none; /* Prevents height capping */
            }
            .value {
                font-size: 14px;
                color: #333;
                white-space: pre-wrap; /* Preserves whitespace and wraps */
            }
            .field-row {
                display: flex;
                margin-bottom: 8px;
                padding: 4px 0;
            }
            .field-label {
                font-weight: 600;
                color: #1e3a8a;
                min-width: 150px;
                text-align: left;
            }
            .field-value {
                flex: 1;
                color: #333;
                margin-left: 10px;
                text-align: left;
            }
            ul {
                margin: 5px 0;
                padding-left: 20px;
            }
            li {
                margin-bottom: 3px;
            }
            /* Additional PDF-specific tweaks for better line rendering */
            @media print {
                table { page-break-inside: avoid; }
                td { height: auto !important; min-height: 30px; }
                .value { line-height: 1.4; }
            }
        </style>
    `;
}
// Function to generate PDF using Puppeteer
async function generatePdf(applicationId: string, application: any, htmlContent: string): Promise<Buffer> {
    const browser = await puppeteer.launch();
    const page = await browser.newPage();
    await page.setContent(htmlContent, { waitUntil: 'networkidle0' });
    const pdfBuffer = await page.pdf({ 
        format: 'A4',
        printBackground: true,
        margin: { top: '20px', right: '20px', bottom: '20px', left: '20px' } // Ensures margins don't clip content
    });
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
export const pesticidesPdfSnapshot: (id: string, token: string) => Promise<Buffer> = async (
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
        console.error(error);
        console.error('=== END ERROR ===');
        throw new Error('Failed to generate PDF snapShot');
    }
};
type ProductType = 'IN_AP' | 'OTHER_THAN_AP';
async function resolveAmendmentDataGrades(amendmentData: any): Promise<any> {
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
    // Step 3: Resolve fertilizers and grades if present (same as before, but always clean)
  
    // Return the final object
    return {
        ...cleanedData,
        requiredAmendmentDocs: {},
    };
}