import { Address } from '@/sharedinterfaces/address/address.interface';
import DistrictsSub from '@/sharedlocations/districts-SubDivisions.json';
import districtLicenseCodes from '@/sharedlocations/districtLicenseCodes.json';
import { PDFFont } from 'pdf-lib';
import { StateAmendmentType } from '@/sharedinterfaces/seeds/amendment/amendment.interface';
import { Kind } from '@/sharedinterfaces/additionalInterfaces/notifiedKind.interface';
import { StateAmendment } from '@/sharedutilities/enum/amendments';
import { NonNotifiedVarieties } from '@/sharedinterfaces/additionalInterfaces/nonNotifiedVarieties.interface';

interface DistrictSub {
    code: string;
    name: string;
    subdivisions: SubDivisions[];
}

interface SubDivisions {
    code: string;
    name: string;
    mandals: Mandal[];
}
interface Mandal {
    code: string;
    name: string;
    villages: Village[];
}

interface Village {
    code: string;
    name: string;
}

interface DistrictsData {
    districts: DistrictSub[]
}

export const formatDateDDMMYYYY = (date?: Date) => {
    if (!date) return '';
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}.${month}.${year}`;
};

export function formatTitleCase(input: string): string {
    return input
        .replace(/([a-z])([A-Z])/g, '$1 $2')
        .replace(/[_-]/g, ' ')
        .replace(/\b\w/g, (char) => char.toUpperCase());
}

export function toTitleCase(value: string | null): string {
    if (!value) {
        return '';
    }
    return value
        .toLowerCase()
        .split(' ')
        .filter((word) => word.trim() !== '')
        .map((word) => word[0].toUpperCase() + word.slice(1))
        .join(' ');
}

export function toTitle(value: string | null): string {
    if (!value) {
        return '';
    }
    return value
        .replace(/_/g, ' ') // replace all underscores with space
        .toLowerCase()
        .split(' ')
        .filter((word) => word.trim() !== '')
        .map((word) => word[0].toUpperCase() + word.slice(1))
        .join(' ');
}

export function toUpperCaseText(text: string): string | null {
    return text.toUpperCase();
}

// Function to get district name by code
export function getDistrictName(code?: string): string | null {
    const district = DistrictsSub.districts.find((d: DistrictSub) => d.code === code);
    return district ? district.name : null;
}
// Function to get sub divisions name by code
export function getSubDivisionName(districtCode: string, subDivisionCode?: string): string | null {
    const district = DistrictsSub.districts.find((d: DistrictSub) => d.code === districtCode);
    const subDivision = district?.subdivisions.find((s: SubDivisions) => s.code === subDivisionCode);
    return subDivision ? subDivision.name : null;
}

export function getMandal(districtCode: string, subDivisionCode: string, mandalCode: string): string | null {
    const district = DistrictsSub.districts.find((d: DistrictSub) => d.code === districtCode);
    const subdivision = district?.subdivisions.find((s: SubDivisions) => s.code === subDivisionCode);
    const mandal = subdivision?.mandals.find((m: Mandal) => m.code === mandalCode);
    return mandal ? mandal.name : null;
}

export function getSubdivisionCode(districtCode: string, mandalCode: string): string | null {
    const district = DistrictsSub.districts.find((d: DistrictSub) => d.code === districtCode);
    if (!district) {
        return null;
    }
    const subdivision = district.subdivisions.find((s: SubDivisions) => s.mandals.some((m: Mandal) => m.code === mandalCode));
    return subdivision ? subdivision.code : null;
}

export function getMandalName(districtCode: string, mandalCode: string): string | null {
    const district = DistrictsSub.districts.find((d: DistrictSub) => d.code === districtCode);
    const subdivisionCode = getSubdivisionCode(districtCode, mandalCode);
    const subdivision = district?.subdivisions.find((s: SubDivisions) => s.code === subdivisionCode);
    const mandal = subdivision?.mandals.find((m: Mandal) => m.code === mandalCode);
    return mandal ? mandal.name : null;
}

export function getVillageName(districtCode: string, mandalCode: string, villageCode: string): string | null {
    const district = DistrictsSub.districts.find((d: DistrictSub) => d.code === districtCode);
    const subdivisioncode = getSubdivisionCode(districtCode, mandalCode);
    const subdivision = district?.subdivisions.find((s: SubDivisions) => s.code === subdivisioncode);
    const mandal = subdivision?.mandals.find((m: Mandal) => m.code === mandalCode);
    const village = mandal?.villages.find((v: Village) => v.code === villageCode);
    return village ? village.name : null;
}


interface DistrictsData {
    districts: DistrictSub[]
}

/**
 * Alternative function that returns additional context about the location
 * @param code - The code to search for
 * @returns Object with name and type, or null if not found
 */
export async function getLocationDetailsByCode(
    code: string | number | undefined,
): Promise<{ name: string; type: "district" | "subdivision" | "mandal" | "village"; } | null> {
    if (!code) {
        return null
    }
    const searchCode = code.toString()
    const data = DistrictsSub as DistrictsData

    for (const district of data.districts) {
        if (district.code === searchCode) {
            return { name: district.name, type: "district" }
        }

        for (const subdivision of district.subdivisions) {
            if (subdivision.code === searchCode) {
                return { name: subdivision.name, type: "subdivision" }
            }

            for (const mandal of subdivision.mandals) {
                if (mandal.code === searchCode) {
                    return { name: mandal.name, type: "mandal" }
                }

                for (const village of mandal.villages) {
                    if (village.code === searchCode) {
                        return { name: village.name, type: "village" }
                    }
                }
            }
        }
    }

    return null
}

export const formatDate = async (date: string | number | Date | undefined): Promise<string> => {
    if (!date) return '';

    const validDate = new Date(date);
    if (isNaN(validDate.getTime())) {
        throw new Error('Invalid date provided to formatDate');
    }

    // Use UTC parts to avoid timezone shift
    const day = String(validDate.getUTCDate()).padStart(2, '0');
    const month = String(validDate.getUTCMonth() + 1).padStart(2, '0');
    const year = validDate.getUTCFullYear();

    return `${day}-${month}-${year}`; // DD-MM-YYYY
};

export const newFormatDate = async (date: string | number | Date | undefined): Promise<string> => {
    if (!date) return '';

    // If it's already a string
    if (typeof date === 'string') {
        // Take only the YYYY-MM-DD part
        const onlyDate = date.split('T')[0];
        if (!onlyDate.includes('-')) {
            throw new Error('Invalid date string provided');
        }
        const [year, month, day] = onlyDate.split('-');
        return `${day}-${month}-${year}`; // DD-MM-YYYY
    }

    // If it's a Date object or timestamp
    if (date instanceof Date || typeof date === 'number') {
        // Convert back to YYYY-MM-DD string without timezone effect
        const isoDate = new Date(date).toISOString().split('T')[0]; // always UTC date
        const [year, month, day] = isoDate.split('-');
        return `${day}-${month}-${year}`;
    }

    throw new Error('Unsupported date type');
};


export const formatString = (value: string): string => {
    return value.replace(/_/g, ' '); // Replaceing all underscores with spaces
};

export const formatAddress = (address: Address): string => {
    const { doorNo, mmc, vtc, location, pinCode, district, state } = address;
    return `D.No: ${doorNo || ''}${mmc ? `, WARD NO:${mmc}` : ''},${location || ''}, ${vtc || ''},${district || ''} - ${pinCode || ''}.${state ? ` ${state}` : ''}`
        .replace(/\n\s*\n/g, '\n')
        .trimStart();
};

export const formattedDate = (date: string | number | Date | undefined): string => {
    if (!date) return '';
    // Convert to Date object
    const validDate = new Date(date);

    // Check if the date is valid
    if (isNaN(validDate.getTime())) {
        throw new Error('Invalid date provided to formatDate');
    }

    // Extract day, month, and year
    const day = String(validDate.getDate()).padStart(2, '0');
    const month = String(validDate.getMonth() + 1).padStart(2, '0');
    const year = validDate.getFullYear();

    return `${day}-${month}-${year}`;
};

export const getStyles = () => {
    const styles = `
        <style>
            body {
                font-family: Arial, sans-serif;
                margin: 0;
                padding: 20px;
                color: #333;
            }
            .container {
                max-width: 900px;
                margin: 0 auto;
            }
            h3 {
                font-size: 20px;
                font-weight: bold;
                padding: 8px;
                color: #555;
                margin-top: 25px;
                margin-bottom: 10px;
                border-bottom: 1px solid #ddd;
            }
            h4 {
                font-size: 16px;
                font-weight: bold;
                margin-top: 15px;
                margin-bottom: 10px;
                color: #555;
            }
            table {
                width: 100%;
                border-collapse: collapse;
                margin-bottom: 20px;
            }
            td {
                border: 1px solid #ddd;
                padding: 8px;
                width: 50%;
            }
            .label {
                font-size: 14px;
                font-weight: bold;
                color:rgb(11, 95, 114);
            }
            .value {
                font-size: 16px;
                padding-top: 4px;
            }
            .header {
                display: flex;
                align-items: center;
                justify-content: center;
                padding: 10px;
                margin-bottom: 20px;
                border-bottom: 2px solid #0056b3;
            }
            .title {
                text-align: center;
                font-size: 22px;
                font-weight: bold;
            }
        </style>
    `;

    return styles;
};

export const getSnapShotStyles = () => `
 <style>
            .container { font-family: Arial, sans-serif; }
            .header { text-align: center; margin-bottom: 20px; width: 100%; }
            .firstLine { display: flex; justify-content: space-between; }
            .title { font-weight: bold; margin-top: 10px;   }
           .district-heading {width:100%; font-size: 22px; font-weight: bold; margin-top: 10px; text-align: center; }
           .heading {width:100%; font-size: 24px; font-weight: bold; margin-top: 10px; text-align: center; }
            .heading-underline { display: inline-block; border-bottom: 2px solid rgb(11, 95, 114); width: 60%; }
            .subTitle { font-size: 20px; font-weight: bold; margin-top: 10px; text-align: center; }
            .district-subTitle { font-size: 18px; font-weight: bold; margin-top: 10px; text-align: center; }
            .subTitle-underline { display: inline-block; border-bottom: 2px solid rgb(11, 95, 114); width: 50%; }
            h3 { font-size: 20px; margin-top: 20px; margin-bottom: 10px; color: rgb(11, 95, 114); }
            table { width: 100%; border-collapse: collapse; margin-bottom: 20px; text-wrap: wrap; }
            th, td { border: 1px solid #000; padding: 8px; text-align: left; text-wrap: wrap; }
            .field-container { display: flex; align-items: baseline; margin-bottom: 5px; }
            .label { font-weight: bold; margin-right: 10px; font-size: 20px;}
            .value { flex: 1; font-size: 18px; }
            .applicationNo { font-weight: bold; font-size: 20px; }
            .colour-green { color: #4BBA5C; }
            .margin-top-10 { margin-top: 10px; }
            .margin-top-20 { margin-top: 20px; }
            .colour-blue { color: rgb(11, 95, 114); }
            .medium-font { font-size: 22px }
            .small-font { font-size: 20px }
        </style>
`;

export function sanitizeFilePath(input: string): string | null {
    const validPattern = /^[a-zA-Z0-9_-]+\.(png|jpg|jpeg|gif)$/;
    return validPattern.test(input) ? input : null;
}

export function getLicenseCodeByDistrictCode(code: string): string | null {
    const entry = districtLicenseCodes.districtLicenseCodes.find((item) => item.code === code);
    return entry ? entry.licenseCode : null;
}

// Utility function to convert crop keys to readable format
export function formatCropName(cropKey: string): string {
    return cropKey
        .toLowerCase()
        .split('_')
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
};

export function getDesignationFullForm(designation: string): string {
    switch (designation) {
        case 'DAO':
            return 'District Agriculture Officer';
        case 'ADA(R)':
        case 'ADA':
            return 'Assistant Director of Agriculture';
        case 'ADDLDA':
            return 'Addl. Director of Agriculture';
        default:
            return designation;
    }
}


export const formatAddressWithName = (address: Address): string => {
    const { doorNo, mmc, vtc, location, pinCode, district, state } = address;
    return `D.No: ${doorNo || ''}${getMandalName(district ?? "", mmc ?? "") ? `, WARD NO:${getMandalName(district ?? "", mmc ?? "")}` : ''},${location || ''}, ${getVillageName(district ?? "", mmc ?? "", vtc ?? "") || ''},${getDistrictName(district) || ''} - ${pinCode || ''}.${state ? ` ${state}` : ''}`
        .replace(/\n\s*\n/g, '\n')
        .trimStart();
};

/**
 * Removes any items (or matching objects) from `formData`
 * that also exist in `amendmentData` (deep structural equality).
 * Works if inputs are arrays or single objects.
 */
export function removeMatchedItems<T>(formData: T | T[], amendmentData: T | T[]): T | T[] | null {
    // Normalize both to arrays
    const formArray = Array.isArray(formData) ? formData : [formData];
    const amendmentArray = Array.isArray(amendmentData) ? amendmentData : [amendmentData];

    const amendmentKeys = new Set(amendmentArray.map(generateStableKey));

    const filtered = formArray.filter((item) => !amendmentKeys.has(generateStableKey(item)));

    // Return same shape as input
    if (Array.isArray(formData)) {
        return filtered;
    } else {
        // If original was an object, return null if it matched, else same object
        return filtered.length > 0 ? filtered[0] : null;
    }
}

/**
 * Recursively generates a stable key for any JS value:
 * - Sorts object keys to ensure consistent order
 * - Sorts array elements by their stringified form
 * - Works for nested arrays, objects, primitives
 */
function generateStableKey(value: any): string {
    if (value === null || value === undefined) return String(value);

    const type = typeof value;

    if (type === "number" || type === "boolean" || type === "string") {
        return JSON.stringify(value);
    }

    if (Array.isArray(value)) {
        const normalizedArray = value.map(generateStableKey).sort();
        return `[${normalizedArray.join(",")}]`;
    }

    if (type === "object") {
        const sortedKeys = Object.keys(value).sort();
        const keyValuePairs = sortedKeys.map(
            (key) => `"${key}":${generateStableKey(value[key])}`
        );
        return `{${keyValuePairs.join(",")}}`;
    }

    return JSON.stringify(value);
}

export function getSeedsDistrictSealPaths(districtCode: string) {
    let path: string = '';
    let districtName = getDistrictName(districtCode);
    if (districtName === 'Alluri Sitharama Raju') {
        path = './public/assets/seedsDistrictSeals/A.S.-Raju.png';
    } else if (districtName === 'Anakapalli') {
        path = './public/assets/seedsDistrictSeals/Anakapalli.png';
    } else if (districtName === 'Ananthapuramu') {
        path = './public/assets/seedsDistrictSeals/Anantapur.png';
    } else if (districtName === 'Annamayya') {
        path = './public/assets/seedsDistrictSeals/Annamayya.png';
    } else if (districtName === 'Bapatla') {
        path = './public/assets/seedsDistrictSeals/Bapatla.png';
    } else if (districtName === 'Chittoor') {
        path = './public/assets/seedsDistrictSeals/Chittoor.png';
    } else if (districtName === 'Dr. B.R. Ambedkar Konaseema') {
        path = './public/assets/seedsDistrictSeals/Konaseema.png';
    } else if (districtName === 'East Godavari') {
        path = './public/assets/seedsDistrictSeals/E.-Godavari.png';
    } else if (districtName === 'Eluru') {
        path = './public/assets/seedsDistrictSeals/Eluru.png';
    } else if (districtName === 'Guntur') {
        path = './public/assets/seedsDistrictSeals/Guntur.png';
    } else if (districtName === 'Kakinada') {
        path = './public/assets/seedsDistrictSeals/Kakinada.png';
    } else if (districtName === 'Krishna') {
        path = './public/assets/seedsDistrictSeals/Krishna.png';
    } else if (districtName === 'Kurnool') {
        path = './public/assets/seedsDistrictSeals/Kurnool.png';
    } else if (districtName === 'Nandyal') {
        path = './public/assets/seedsDistrictSeals/Nandyal.png';
    } else if (districtName === 'NTR') {
        path = './public/assets/seedsDistrictSeals/NTR.png';
    } else if (districtName === 'Palnadu') {
        path = './public/assets/seedsDistrictSeals/Palnadu.png';
    } else if (districtName === 'Parvathipuram Manyam') {
        path = './public/assets/seedsDistrictSeals/P.-Manyam.png';
    } else if (districtName === 'Prakasam') {
        path = './public/assets/seedsDistrictSeals/Prakasam.png';
    } else if (districtName === 'Srikakulam') {
        path = './public/assets/seedsDistrictSeals/Srikakulam.png';
    } else if (districtName === 'Sri Potti Sriramulu Nellore') {
        path = './public/assets/seedsDistrictSeals/SPSR-Nellore.png';
    } else if (districtName === 'Sri Sathya Sai') {
        path = './public/assets/seedsDistrictSeals/Sri-Sathya-Sai.png';
    } else if (districtName === 'Tirupati') {
        path = './public/assets/seedsDistrictSeals/Tirupathi.png';
    } else if (districtName === 'Visakhapatnam') {
        path = './public/assets/seedsDistrictSeals/Visakhapatnam.png';
    } else if (districtName === 'Vizianagaram') {
        path = './public/assets/seedsDistrictSeals/Vizianagaram.png';
    } else if (districtName === 'West Godavari') {
        path = './public/assets/seedsDistrictSeals/W.-Godavari.png';
    } else if (districtName === 'Y.S.R. Kadapa') {
        path = './public/assets/seedsDistrictSeals/YSR-Kadapa.png';
    }
    return path;
}

export function getMandalByCode(code?: string): string | null {
    if (!code) return null;

    for (const district of DistrictsSub.districts) {
        for (const subdivision of district.subdivisions) {
            const mandal = subdivision.mandals.find((m) => m.code === code);
            if (mandal) {
                return mandal.name;
            }
        }
    }

    return null;
}

export function encodeRFC5987(value: string): string {
    return encodeURIComponent(value)
        .replace(/['()!~*]/g, (c) => '%' + c.charCodeAt(0).toString(16).toUpperCase())
        .replace(/%/g, '%25');
}

export function getSubdivisionByCode(code?: string): string | null {
    if (!code) return null;

    for (const district of DistrictsSub.districts) {
        const subdivision = district.subdivisions.find((s) => s.code === code);
        if (subdivision) {
            return subdivision.name;
        }
    }

    return null;
}


export const sanitizeText = (text: string): string => {
    if (typeof text !== 'string') {
        return String(text || '')
            .replace(/[\n\r\t]+/g, ' ')
            .replace(/[^\x20-\x7E]/g, '');
    }
    return text.replace(/[\n\r\t]+/g, ' ').replace(/[^\x20-\x7E]/g, '');
};

export function formatSerialRanges(numbers: number[]): string {
    if (numbers.length === 0) return '';
    if (numbers.length === 1) return numbers[0].toString();

    // Remove duplicates and sort
    const sorted = [...new Set(numbers)].sort((a, b) => a - b);

    const result: string[] = [];
    let start = sorted[0];
    let end = sorted[0];

    for (let i = 1; i < sorted.length; i++) {
        if (sorted[i] === end + 1) {
            // Continue range
            end = sorted[i];
        } else {
            // End current sequence
            appendRange(result, start, end);
            start = end = sorted[i];
        }
    }

    // Don't forget the last sequence
    appendRange(result, start, end);

    return result.join(', ');
}

function appendRange(result: string[], start: number, end: number) {
    if (start === end) {
        result.push(start.toString());
    } else if (end === start + 1) {
        // Exactly 2 consecutive numbers → use comma, not dash
        result.push(start.toString(), end.toString());
    } else {
        // 3 or more → use dash
        result.push(`${start}-${end}`);
    }
}
export const capitalizeWords = (str: string): string => {
    if (!str) return str;
    return str
        .split(' ')
        .map((word) => (word ? word.charAt(0).toUpperCase() + word.slice(1).toLowerCase() : word))
        .join(' ');
};

export const formatingAddress = (address: Address | undefined) => {
    if (!address) return '';

    let addressString = [
        address.doorNo,
        address.location,
        address.isOutsideAp ? address.vtc : getVillageName(address.district ?? '', address.mmc ?? '', address.vtc ?? ''),
        address.isOutsideAp ? address.mmc : getMandalName(address.district ?? '', address.mmc ?? ''),
        address.isOutsideAp ? address.subDivision : getSubDivisionName(address.district ?? '', address.subDivision),
        address.isOutsideAp ? address.district : getDistrictName(address.district),
        address.state ? address.state : 'Andhra Pradesh',
        `Pin Code: ${address.pinCode}`,
    ]
        .filter(Boolean)
        .join(', ');
    return capitalizeWords(addressString.toLocaleLowerCase());
};

export function wrapTextHeader(text: string, font: PDFFont, fontSize: number, maxWidth: number): string[] {
    const words = text.split(/\s+/);
    const lines: string[] = [];
    let currentLine = '';

    for (const word of words) {
        const testLine = currentLine ? `${currentLine} ${word}` : word;
        const width = font.widthOfTextAtSize(testLine, fontSize);

        if (width > maxWidth) {
            if (currentLine) lines.push(currentLine);
            currentLine = word;
        } else {
            currentLine = testLine;
        }
    }
    if (currentLine) lines.push(currentLine);

    return lines;
}

export const formatPurposeText = (purpose: string) => {
    if (!purpose) return 'N/A';

    return purpose
        .toLowerCase()                  // convert to lowercase: new_licence
        .replace(/_/g, ' ')             // replace underscores with spaces: new licence
        .replace(/\b\w/g, char => char.toUpperCase()); // capitalize first letter of each word
};

export function getOldNotifiedKinds(amd: StateAmendmentType | undefined): Kind[] {
    if (!amd) return [];
    switch (amd.firmType) {
        case StateAmendment.INCLUSION_OF_NOTIFIED_VARIETIES:
            return amd.inclusionOfNotifiedVarietiesForSale?.oldNotifiedKinds || [];
        case StateAmendment.INCLUSION_OF_BOTH_NOTIFIED_AND_NON_NOTIFIED_VARIETIES:
            return amd.inclusionOfBothNotifiedNonNotifiedVarieties?.oldNotifiedKinds || [];
        default:
            return [];
    }
}

export function getOldNonNotifiedVarieties(amd: StateAmendmentType | undefined): NonNotifiedVarieties[] {
    if (!amd) return [];
    switch (amd.firmType) {
        case StateAmendment.INCLUSION_OF_NON_NOTIFIED_VARIETIES:
            return amd.inclusionOfNonNotifiedVarietiesForSale?.oldNonNotifiedVarieties || [];
        case StateAmendment.INCLUSION_OF_BOTH_NOTIFIED_AND_NON_NOTIFIED_VARIETIES:
            return amd.inclusionOfBothNotifiedNonNotifiedVarieties?.oldNonNotifiedVarieties || [];
        case StateAmendment.INCLUSION_OF_NEWLY_IMPORTED_VARIETIES_FOR_SALE:
            return amd.inclusionOfNewlyImportedVarieties?.oldNonNotifiedVarieties || [];
        default:
            return [];
    }
}

// ────────────────────────────────────────────────────────────────
// Helper: Create map for NOTIFIED kinds → which rows are new
// ────────────────────────────────────────────────────────────────
export const createNotifiedNewMap = (seeds: Kind[], oldNotified: Kind[]): Map<number, boolean> => {
    const map = new Map<number, boolean>();

    seeds.forEach((current, index) => {
        const isNew = !oldNotified.some(old =>
            old.crop?.trim().toLowerCase() === current.crop?.trim().toLowerCase() &&
            old.variety?.trim().toLowerCase() === current.variety?.trim().toLowerCase()
        );
        if (isNew) map.set(index, true);
    });

    return map;
};

// ────────────────────────────────────────────────────────────────
// Helper: Create map for NON-NOTIFIED → which crops have at least one new variety
// ────────────────────────────────────────────────────────────────
export const createNonNotifiedCropMap = (
    varieties: NonNotifiedVarieties[],
    oldVarieties: NonNotifiedVarieties[]
): Map<string, { varieties: Set<string>, hasNew: boolean }> => {
    const map = new Map<string, { varieties: Set<string>, hasNew: boolean }>();

    varieties.forEach(item => {
        const crop = (item.NameOfCrop ?? '').trim();
        const variety = (item.nameOfVariety ?? '').trim();

        if (!map.has(crop)) {
            map.set(crop, { varieties: new Set(), hasNew: false });
        }

        const entry = map.get(crop)!;
        entry.varieties.add(variety);

        // Check if this variety is new
        const isNew = !oldVarieties.some(old =>
            (old.NameOfCrop ?? '').trim().toLowerCase() === crop.toLowerCase() &&
            (old.nameOfVariety ?? '').trim().toLowerCase() === variety.toLowerCase()
        );

        if (isNew) entry.hasNew = true;
    });

    return map;
};

export function strictNameMatch(
    referenceName: string,
    inputName: string,
    matchThreshold = 0.75
): boolean {
    const normalize = (name: string) =>
        name
            .toLowerCase()
            .replace(/[^a-z\s]/g, '')
            .replace(/\s+/g, ' ')
            .trim()
            .split(' ');

    const refTokens = normalize(referenceName);
    const inputTokens = normalize(inputName);

    if (refTokens.length === 0 || inputTokens.length === 0) {
        return false;
    }

    let matchedCount = 0;

    for (const refToken of refTokens) {
        if (inputTokens.includes(refToken)) {
            matchedCount++;
        }
    }

    const matchScore = matchedCount / refTokens.length;
    return matchScore >= matchThreshold;
}