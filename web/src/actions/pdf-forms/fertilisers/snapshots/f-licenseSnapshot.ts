'use server';

import { preAuthorizeApplicant } from '@/actions/applicant/authorizeApplicant';
import { findApplicationByID, updateApplication } from '@/actions/application/application';
import { savePdf } from '@/components/utils/getPdf';
import { getDistrictName, getMandalName, getStyles, getSubDivisionName, getVillageName } from '@/components/utils/helpers';
import { FertilizerFormDataType } from '@/sharedinterfaces/seeds/seedsTypes';
import { decryptAadhaar, encryptAadhaar } from '@/sharedutilities/crypto/aadhaarCrypto';
import { FertilizerLicenseType } from '@/sharedutilities/enum/fertilizerLicense';
import { SubCategory, Type } from '@/sharedutilities/enum/type';
import puppeteer from 'puppeteer';
import {
    getGradesBySubCategoryId,
    findAllFertilizersCategories,
    findAllOtherSubcategories,
} from '@/actions/fertilizers/products/fertilizersProducts';
import { FertilizerManufacturingFLicenseRenewalApplication } from '@/sharedinterfaces/fertilizers/renewal/manufacturingFLicenseRenewal.interface';
import { FertilizersManufacturingA2LicenseFormData } from '@/sharedinterfaces/fertilizers/manufacturing/FertilizersManufacturingA2LicenseFormData';
import { ManufacturingA2LicenseRenewalApplication, ManufacturingA2RenewalFormData } from '@/sharedinterfaces/fertilizers/renewal/manufacturingA2LicenseRenewal.interface';

const sectionHeadings: Record<string, string> = {
    applicantDetails: 'Applicant Details',
    challanDetails: 'Challan Details',
    firmDetails: 'Firm Details',
    applicantAddress: 'Applicant Address',
    premisesAddress: 'Premises Address',
    storageAddress: 'Storage Address',
    isNewComer: 'Is New Comer',
    order1985: 'Order 1985',
    productWithInAPStore: 'Product With In AP Store',
    productWithOtherThanAP: 'Product With Other Than AP',
    responsiblePerson: 'Responsible Person',
    chemistDetails: 'Chemist Details',
    certificateRenewalReason: 'Certificate Renewal Reason',
    formODetails: 'Form O Details',
    wholesaleLicenseType: 'Wholesale License Type',
    retailLicenseType: 'Retail License Type',
    productDetails: 'Product Details',
    formFDetails: 'Form-F Details',
    importedProducts: 'Imported Products',
    formA2Details: 'Form-A2 Details',
    addressOfManufacturingUnit: 'Manufacturing Unit Address',
    businessDetails: 'Business Details',
    saleAddress: 'Sale Address',
};

const qualificationFieldOrder = [
    'name',
    'age',
    'fatherName',
    'designation',
    'qualification',
    'experience',
    'mobileNumber',
    'email',
    'aadhaar',
];

const sectionOrder: (keyof typeof sectionHeadings)[] = [
    'applicantDetails',
    'applicantAddress',
    'wholesaleLicenseType',
    'retailLicenseType',
    'businessDetails',
    'premisesAddress',
    'storageAddress',
    'isNewComer',
    'order1985',
    'productWithInAPStore',
    'productWithOtherThanAP',
    'responsiblePerson',
    'chemistDetails',
    'productDetails',
    'formODetails',
    'formFDetails',
    'importedProducts',
    'formA2Details',
    'addressOfManufacturingUnit',
    'saleAddress',
    'challanDetails',
];

const fieldOrder: Record<keyof typeof sectionHeadings, string[]> = {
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
    challanDetails: ['dc', 'hoa', 'ddoCode', 'serviceCode', 'challanDate', 'amount', 'rn', 'mobile', 'email', 'location'],
    firmDetails: ['firmName', 'firmCapacity', 'firmType'],
    fertilizersQualificationPremisesInfo: [],
    applicantAddress: ['doorNo', 'location', 'vtc', 'mmc', 'district', 'state', 'pinCode'],
    premisesAddress: ['doorNo', 'location', 'vtc', 'mmc', 'district', 'state', 'pinCode'],
    storageAddress: ['doorNo', 'location', 'vtc', 'mmc', 'district', 'state', 'pinCode'],
    isNewComer: [],
    order1985: [],
    productWithInAPStore: ['category', 'gradeAndComposition'],
    productWithOtherThanAP: ['category', 'gradeAndComposition'],
    responsiblePerson: ['personResponsibleDetails', 'presentAddressOfResponsiblePerson', 'permanentAddressOfresponsiblePersons'],
    chemistDetails: ['chemistDetails', 'presentChemistAddress', 'permanentChemistAddress'],
    registrationAuthority: [],
    businessExperience: [],
    fertilizersQuantity: [],
    fertilizerPreparationDetails: [],
    certificateRenewalReason: ['isApplicable', 'reason'],
    productDetails: ['nameOfProduct', 'chooseGrades'],
    formODetails: ['fertilizerA2Type', 'formOIssuerLicenseNumber', 'dateOfIssue', 'dateOfValidity'],
    wholesaleLicenseType: [],
    retailLicenseType: [],
    fertilizersType: [],
    formFDetails: ['fertilizerA2Type', 'licensenumber', 'dateOfIssue', 'dateOfValidity'],
    importedProducts: ['fertilizerA2Type', 'importCategory', 'certificateIssueDate'],
    formA2Details: ['fertilizerA2Type', 'selectState', 'formA2License', 'dateOfIssuance', 'dateOfValidity'],
    requiredDocsForFLicense: [],
    fLicenseSubCategories: [],
    licenseDoc: [],
    addressOfManufacturingUnit: ['doorNo', 'vtc', 'mmc', 'district', 'state', 'pinCode'],
    saleAddress: ['doorNo', 'location', 'vtc', 'mmc', 'district', 'state', 'pinCode'],
    businessDetails: ['nameOfConcern', 'f2ApplicationType'],
    snapShot: [],
};

const labelMap: Record<string, Record<string, string>> = {
    applicantDetails: {
        fullName: 'Full name of the applicant',
        fatherName: "Father's name",
        age: 'Age',
        mobileNumber: 'Mobile number',
        aadharNumber: 'Aadhar number',
        companyName: 'Name of Concern',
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
    firmDetails: {
        firmName: 'Firm name',
        firmCapacity: 'Firm capacity',
        firmType: 'Firm type',
    },
    storageAddress: {
        doorNo: 'Door number',
        location: 'Location',
        vtc: 'Village/Town/City',
        mmc: 'Municipality/Mandal/Corporation',
        district: 'District',
        state: 'State',
        pinCode: 'Pin code',
    },
    responsiblePersons: {
        name: "Person's name",
        designation: 'Designation',
        residentialAddress: 'Residential address',
        mobileNumber: 'Mobile number',
        aadhaarNumber: 'Aadhaar number',
        age: 'Age',
        fatherName: "Father's name",
        postalAddress: 'Postal address',
        responsibleFor: 'Responsible for',
    },
    productWithInAPStore: {
        category: 'Category',
        gradeAndComposition: 'Grade and Composition',
    },
    productWithOtherThanAP: {
        category: 'Category',
        gradeAndComposition: 'Grade and Composition',
    },
    chemistDetails: {
        chemistDetails: 'Chemist Details',
        presentChemistAddress: 'Present Chemist Address',
        permanentChemistAddress: 'Permanent Chemist Address',
    },
    businessDetails: {
        nameOfConcern: 'Firm Name',
        f2ApplicationType: 'Application Type',
    },
    challanDetails: {
        dc: 'Department Code',
        hoa: 'Head Of Account',
        ddoCode: 'DDO Code',
        serviceCode: 'Service Code',
        challanDate: 'Challan Date',
        amount: 'Amount',
        rn: 'Name',
        mobile: 'Mobile Number',
        email: 'Email',
        location: 'Street/ Area/ Location',
    },
    formODetails: {
        fertilizerA2Type: 'Fertilizers Type',
        formOIssuerLicenseNumber: 'Form O Issuer License Number',
        dateOfIssue: 'Date Of Issue',
        dateOfValidity: 'Date Of Validity',
    },
    formFDetails: {
        fertilizerA2Type: 'Fertilizers Type',
        licensenumber: 'License Number',
        dateOfIssue: 'Date Of Issue',
        dateOfValidity: 'Date Of Validity',
    },
    formA2Details: {
        fertilizerA2Type: 'Fertilizers Type',
        selectState: 'Select State',
        formA2License: 'Form A2 License',
        dateOfIssuance: 'Date Of Issuance',
        dateOfValidity: 'Date Of Validity',
    },
    importedProducts: {
        fertilizerA2Type: 'Fertilizers Type',
        importCategory: 'Import Category',
        certificateIssueDate: 'Certificate Issue Date',
    },
    addressOfManufacturingUnit: {
        doorNo: 'Door number',
        vtc: 'Village/Town/City',
        mmc: 'Municipality/Mandal/Corporation',
        district: 'District',
        state: 'State',
        pinCode: 'Pin code',
    },
};

const gradeCache: Record<string, { label: string; key: string }[]> = {};

export async function fetchGradeNames(categoryId: string): Promise<{ label: string; key: string }[]> {
    if (gradeCache[categoryId]) {
        return gradeCache[categoryId];
    }
    try {
        const grades = await getGradesBySubCategoryId(categoryId);
        gradeCache[categoryId] = grades;
        return grades;
    } catch (error) {
        console.error(`Error fetching grades for category ${categoryId}:`, error);
        return [];
    }
}

export async function getCategoryIdByName(categoryName: string): Promise<string | null> {
    try {
        const result = await findAllFertilizersCategories(true);
        const a2LicenseCategories = result.find((item) => item.name === 'ManufacturingA2License')?.subcategories || [];
        const category = a2LicenseCategories.find((cat) => cat.name === categoryName);
        return category?.id || null;
    } catch (error) {
        console.error(`Error fetching category ID for ${categoryName}:`, error);
        return null;
    }
}

export async function getFCategoryIdByName(categoryName: string): Promise<string | null> {
    try {
        const result = await findAllFertilizersCategories(true);
        const FLicenseCategories = result.find((item) => item.name === 'ManufacturingFLicense')?.subcategories || [];
        const category = FLicenseCategories.find((cat) => cat.name === categoryName);
        return category?.id || null;
    } catch (error) {
        console.error(`Error fetching category ID for ${categoryName}:`, error);
        return null;
    }
}

function keyToLabel(key: string): string {
    return key
        .split(/(?=[A-Z])|_|-/)
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
        .join(' ');
}

function formatValue(value: any): string {
    if (value === null || value === undefined) return 'N/A';
    if (typeof value === 'boolean') return value ? 'YES' : 'NO';
    if (value instanceof Date) {
        return value.toISOString().split('T')[0];
    }
    return String(value);
}

function getNestedValue(obj: any, path: string) {
    let value = path.split('.').reduce((acc, part) => acc && acc[part], obj);
    if (typeof value === 'string' && isNaN(Number(value))) {
        return value;
    }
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
    } else if (path === 'subDivision') {
        const distPath = 'district';
        const distCode = distPath.split('.').reduce((acc, part) => acc && acc[part], obj);
        value = getSubDivisionName(distCode, value)?.toLowerCase();
    }
    return value;
}

const formatDate = (date: string | number | Date): string => {
    if (!date) return '';
    const validDate = new Date(date);
    if (isNaN(validDate.getTime())) {
        throw new Error('Invalid date provided to formatDate');
    }
    const day = String(validDate.getDate()).padStart(2, '0');
    const month = String(validDate.getMonth() + 1).padStart(2, '0');
    const year = validDate.getFullYear();
    return `${day}-${month}-${year}`;
};

const formatStringValue = (value: string): string => {
    if (!value) return '';
    if (value === 'PROPRIETORSHIP') return 'Proprietory';
    return value.replace(/_/g, ' ');
};

async function renderNestedObject(obj: any, sectionKey: string, prefix: string = ''): Promise<string> {
    if (!obj) return '';
    let fields: string[];
    if (sectionKey === 'responsiblePerson' || sectionKey === 'chemistDetails') {
        const orderedFields = qualificationFieldOrder.filter((field) => obj.hasOwnProperty(field));
        const remainingFields = Object.keys(obj).filter(
            (key) => !qualificationFieldOrder.includes(key) && (typeof obj[key] !== 'object' || obj[key] === null)
        );
        fields = [...orderedFields, ...remainingFields];
    } else {
        fields = Object.keys(obj).filter((key) => typeof obj[key] !== 'object' || obj[key] === null);
    }
    let fieldsHtml = '';
    for (let i = 0; i < fields.length; i += 2) {
        const fieldKey1 = fields[i];
        const fieldKey2 = i + 1 < fields.length ? fields[i + 1] : null;
        if (sectionKey === 'responsiblePerson' && i === 0) {
            let nameValue = getNestedValue(obj, 'name');
            let ageValue = getNestedValue(obj, 'age');
            const nameLabel = labelMap[sectionKey]?.[`${prefix}name`] || keyToLabel('name');
            const ageLabel = labelMap[sectionKey]?.[`${prefix}age`] || keyToLabel('age');
            const formattedNameValue =
                nameValue === false ? 'NO' : nameValue === true ? 'YES' : nameValue ? nameValue.toString() : 'N/A';
            const formattedAgeValue =
                ageValue === false ? 'NO' : ageValue === true ? 'YES' : ageValue ? ageValue.toString() : 'N/A';
            fieldsHtml += `<tr>`;
            fieldsHtml += `
                <td>
                    <div class="label">${nameLabel}</div>
                    <div class="value">${formattedNameValue}</div>
                </td>
                <td>
                    <div class="label">${ageLabel}</div>
                    <div class="value">${formattedAgeValue}</div>
                </td>
            `;
            fieldsHtml += `</tr>`;
            i++;
            continue;
        }
        let value1 = getNestedValue(obj, fieldKey1);
        const label1 = labelMap[sectionKey]?.[`${prefix}${fieldKey1}`] || keyToLabel(fieldKey1);
        if (['Firm type', 'Responsible for'].includes(label1)) {
            value1 = formatStringValue(value1);
        }
        if (dateLabels.includes(label1)) {
            value1 = formatDate(value1);
        }
        if (['State', 'Present Address State', 'Permanent Address State'].includes(label1)) {
            value1 = 'Andhra Pradesh';
        }
        const formattedValue1 = value1 === false ? 'NO' : value1 === true ? 'YES' : value1 ? value1.toString() : 'N/A';
        fieldsHtml += `<tr>`;
        fieldsHtml += `
      <td>
        <div class="label">${label1}</div>
        <div class="value">${formattedValue1}</div>
      </td>
    `;
        if (fieldKey2) {
            let value2 = getNestedValue(obj, fieldKey2);
            const label2 = labelMap[sectionKey]?.[`${prefix}${fieldKey2}`] || keyToLabel(fieldKey2);
            if (['Firm type', 'Responsible for'].includes(label2)) {
                value2 = formatStringValue(value2);
            }
            if (dateLabels.includes(label2)) {
                value2 = formatDate(value2);
            }
            if (['State', 'Present Address State', 'Permanent Address State'].includes(label2)) {
                value2 = 'Andhra Pradesh';
            }
            const formattedValue2 = value2 === false ? 'NO' : value2 === true ? 'YES' : value2 ? value2.toString() : 'N/A';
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
    return fieldsHtml;
}

const dateLabels = ['Date Of Validity', 'Challan Date', 'Date Of Issue', 'Validity', 'Bill Date', 'Date Of Issuance'];

async function renderSections(formData: any, type: FertilizerLicenseType, application: any): Promise<string> {
    return (
        await Promise.all(
            sectionOrder.map(async (sectionKey) => {
                let sectionValue = formData[sectionKey];
                if (sectionKey === 'challanDetails' && application.applicationForm.type === Type.RENEWAL) {
                    sectionValue = (application.renewalData as FertilizerManufacturingFLicenseRenewalApplication)?.challanDetails;
                }
                if (sectionKey === 'storageAddress' && application.applicationForm.type === Type.RENEWAL) {
                    sectionValue = (application.renewalData as FertilizerManufacturingFLicenseRenewalApplication)?.renewalFormData
                        ?.praposedData?.storageAddress
                        ? (application.renewalData as FertilizerManufacturingFLicenseRenewalApplication)?.renewalFormData
                            ?.praposedData?.storageAddress
                        : (application.renewalData as FertilizerManufacturingFLicenseRenewalApplication)?.renewalFormData
                            .exsistingData?.storageAddress;
                }
                if (sectionKey === 'premisesAddress' && application.applicationForm.type === Type.RENEWAL) {
                    sectionValue = (application.renewalData as FertilizerManufacturingFLicenseRenewalApplication)?.renewalFormData
                        ?.praposedData?.premisesAddress
                        ? (application.renewalData as FertilizerManufacturingFLicenseRenewalApplication)?.renewalFormData
                            ?.praposedData?.premisesAddress
                        : (application.renewalData as FertilizerManufacturingFLicenseRenewalApplication)?.renewalFormData
                            .exsistingData?.premisesAddress;
                }
                if (
                    (sectionKey === "productWithInAPStore" || sectionKey === "productWithOtherThanAP") &&
                    application.applicationForm.type === Type.RENEWAL
                ) {
                    const renewal = (application.renewalData as FertilizerManufacturingFLicenseRenewalApplication)
                        ?.renewalFormData

                    if (sectionKey === "productWithInAPStore") {
                        const proposed = renewal?.praposedData?.productWithInAPStore ?? []
                        const existing = renewal?.exsistingData?.productWithInAPStore ?? []
                        // Merge to show all: existing + proposed
                        sectionValue = [...existing, ...proposed]
                    } else if (sectionKey === "productWithOtherThanAP") {
                        const proposed = renewal?.praposedData?.productWithOtherThanAP ?? []
                        const existing = renewal?.exsistingData?.productWithOtherThanAP ?? []
                        // Merge to show all: existing + proposed
                        sectionValue = [...existing, ...proposed]
                    }
                }
                if (
                    !sectionValue ||
                    typeof sectionValue !== 'object' ||
                    (Array.isArray(sectionValue) && sectionValue.length === 0)
                )
                    return '';
                const sectionHeading = sectionHeadings[sectionKey] || keyToLabel(sectionKey);
                if (sectionKey === 'requiredDocsForFLicense') return '';
                if ((sectionKey === 'responsiblePerson' || sectionKey === 'chemistDetails') && Array.isArray(sectionValue)) {
                    const itemsHtml = await Promise.all(
                        sectionValue.map(async (item: any, index: number) => {
                            let fieldsHtml = '';
                            const detailsObject =
                                sectionKey === 'responsiblePerson' ? item.personResponsibleDetails : item.detailsOfChemist;
                            fieldsHtml += `
                          <h5>${sectionKey === 'responsiblePerson' ? 'Responsible Person' : 'Chemist'} Details</h5>
                          <table>
                            ${await renderNestedObject(detailsObject, sectionKey, `${sectionKey === 'responsiblePerson' ? 'Responsible Person' : 'Chemist'} Details`)}
                          </table>
                        `;
                            const getAddressLabel = (key: string) => {
                                switch (key) {
                                    case 'doorNo':
                                        return 'Door Number';
                                    case 'location':
                                        return 'Location';
                                    case 'vtc':
                                        return 'Village/Town/City';
                                    case 'mmc':
                                        return 'Municipality/Mandal/Corporation';
                                    case 'district':
                                        return 'District';
                                    case 'state':
                                        return 'State';
                                    case 'pinCode':
                                        return 'Pin Code';
                                    default:
                                        return keyToLabel(key);
                                }
                            };
                            const renderAddressTable = (addressObj: any) => {
                                if (!addressObj) return '';
                                const keys = Object.keys(addressObj);
                                let html = '';
                                for (let i = 0; i < keys.length; i += 2) {
                                    const key1 = keys[i];
                                    const key2 = i + 1 < keys.length ? keys[i + 1] : null;
                                    html += `<tr>`;
                                    html += `<td>
                        <div class="label">${getAddressLabel(key1)}</div>
                        <div class="value">${formatValue(getNestedValue(addressObj, key1))}</div>
                    </td>`;
                                    if (key2) {
                                        html += `<td>
                            <div class="label">${getAddressLabel(key2)}</div>
                            <div class="value">${formatValue(getNestedValue(addressObj, key2))}</div>
                        </td>`;
                                    } else {
                                        html += `<td></td>`;
                                    }
                                    html += `</tr>`;
                                }
                                return html;
                            };
                            fieldsHtml += `
  <h5>Present Address</h5>
  <table>
    ${renderAddressTable(sectionKey === 'responsiblePerson' ? item.presentAddressOfResponsiblePerson : item.presentChemistAddress)}
  </table>
`;
                            fieldsHtml += `
  <h5>Permanent Address</h5>
  <table>
    ${renderAddressTable(sectionKey === 'responsiblePerson' ? item.permanentAddressOfresponsiblePersons : item.permanentChemistAddress)}
  </table>
`;
                            return `
              <div>
                <h4>${sectionHeading} ${index + 1}</h4>
                ${fieldsHtml}
              </div>
            `;
                        })
                    );
                    return itemsHtml.join('');
                }
                if (sectionKey === 'responsiblePerson' && application.applicationForm.type === Type.RENEWAL) {
                    sectionValue = (application.renewalData as FertilizerManufacturingFLicenseRenewalApplication)?.renewalFormData?.responsiblePerson
                }
                if (sectionKey === 'chemistDetails' && application.applicationForm.type === Type.RENEWAL) {
                    sectionValue = (application.renewalData as FertilizerManufacturingFLicenseRenewalApplication)?.renewalFormData?.chemistDetails
                }
                if (Array.isArray(sectionValue)) {
                    if (sectionKey === 'productDetails') {
                        const itemsHtml = await Promise.all(
                            sectionValue.map(async (item: { nameOfProduct: string; chooseGrades: string[] }, index: number) => {
                                const categoryName = item.nameOfProduct;
                                const gradeIds = item.chooseGrades;
                                const categoryId = await getCategoryIdByName(categoryName);
                                let gradeNames: string[] = gradeIds;
                                if (categoryId) {
                                    const grades = await fetchGradeNames(categoryId);
                                    gradeNames = gradeIds.map((id) => {
                                        const grade = grades.find((g) => g.key === id);
                                        return grade ? grade.label : id;
                                    });
                                }
                                const formattedGrades = gradeNames?.join(', ')|| 'N/A';
                                let fieldsHtml = `<tr>
                                <td>
                                    <div class="label">Name of Product</div>
                                    <div class="value">${categoryName || 'N/A'}</div>
                                </td>
                                <td>
                                    <div class="label">Choose Grades</div>
                                    <div class="value">${formattedGrades || 'N/A'}</div>
                                </td>
                            </tr>`;
                                return `
                                <div>
                                    <h4>${sectionHeading} ${index + 1}</h4>
                                    <table>
                                        ${fieldsHtml}
                                    </table>
                                </div>
                            `;
                            })
                        );
                        return itemsHtml.join('');
                    } else if (sectionKey === 'productWithInAPStore') {
                        const itemsHtml = await Promise.all(
                            sectionValue.map(async (item: { category: string; gradeAndComposition: string[] }, index: number) => {
                                const categoryName = item.category;
                                const gradeIds = item.gradeAndComposition;
                                let gradeNames: string[] = gradeIds;
                                const categoryId = await getFCategoryIdByName(categoryName);
                                if (categoryId) {
                                    const grades = await fetchGradeNames(categoryId);
                                    gradeNames = gradeIds.map((id) => {
                                        const grade = grades.find((g) => g.key === id);
                                        return grade ? grade.label : id;
                                    });
                                }
                                const formattedGrades = gradeNames.join(', ') || 'N/A';
                                return `
                                <div>
                                    <h4>${sectionHeadings[sectionKey]} ${index + 1}</h4>
                                    <table>
                                    <tr>
                                        <td>
                                        <div class="label">Category</div>
                                        <div class="value">${categoryName || 'N/A'}</div>
                                        </td>
                                        <td>
                                        <div class="label">Grade and Composition</div>
                                        <div class="value">${formattedGrades || 'N/A'}</div>
                                        </td>
                                    </tr>
                                    </table>
                                </div>
                                `;
                            })
                        );
                        return itemsHtml.join('');
                    } else if (sectionKey === 'productWithOtherThanAP') {
                        const itemsHtml = await Promise.all(
                            sectionValue.map(async (item: { category: string; gradeAndComposition: string[] }, index: number) => {
                                const categoryName = item.category || 'N/A';
                                const gradeIds = item.gradeAndComposition || [];
                                let gradeNames: string[] = gradeIds;

                                // Fetch all subcategories for "Other State mixtures of micronutrients"
                                const otherSubcategories = await findAllOtherSubcategories();
                                const selectedSubcategory = otherSubcategories.find((sub) => sub.name === categoryName);

                                if (selectedSubcategory) {
                                    // Fetch grades for the selected subcategory
                                    const grades = await getGradesBySubCategoryId(selectedSubcategory.id);
                                    gradeNames = gradeIds.map((id) => {
                                        const grade = grades.find((g) => g.key === id);
                                        return grade ? grade.label : id;
                                    });
                                }

                                const formattedGrades = gradeNames.join(', ') || 'N/A';

                                return `
                                        <div>
                                            <h4>${sectionHeadings[sectionKey]} ${index + 1}</h4>
                                            <table>
                                                <tr>
                                                    <td>
                                                        <div class="label">Category</div>
                                                        <div class="value">${categoryName}</div>
                                                    </td>
                                                    <td>
                                                        <div class="label">Grade and Composition</div>
                                                        <div class="value">${formattedGrades}</div>
                                                    </td>
                                                </tr>
                                            </table>
                                        </div>
                                    `;
                            })
                        );
                        return itemsHtml.join('');
                    } else if (sectionKey === 'importedProducts') {
                        const itemsHtml = await Promise.all(
                            sectionValue.map(async (item, index) => {
                                let fieldsHtml = '';
                                let fertilizerA2Type = getNestedValue(item, 'fertilizerA2Type');
                                let certificateIssueDate = getNestedValue(item, 'certificateIssueDate');
                                try {
                                    certificateIssueDate = formatDate(certificateIssueDate);
                                } catch (error) {
                                    certificateIssueDate = 'Invalid Date';
                                }
                                const formattedFertilizerA2Type =
                                    fertilizerA2Type === false
                                        ? 'NO'
                                        : fertilizerA2Type === true
                                            ? 'YES'
                                            : fertilizerA2Type
                                                ? fertilizerA2Type.toString()
                                                : 'N/A';
                                const formattedCertificateIssueDate =
                                    certificateIssueDate === false
                                        ? 'NO'
                                        : certificateIssueDate === true
                                            ? 'YES'
                                            : certificateIssueDate
                                                ? certificateIssueDate.toString()
                                                : 'N/A';
                                fieldsHtml += `<tr>`;
                                fieldsHtml += `
                                    <td>
                                        <div class="label">Fertilizers Type</div>
                                        <div class="value">${formattedFertilizerA2Type}</div>
                                    </td>
                                    <td>
                                        <div class="label">Certificate Issue Date</div>
                                        <div class="value">${formattedCertificateIssueDate}</div>
                                    </td>
                                `;
                                fieldsHtml += `</tr>`;
                                const categoryName = item.importCategory?.chooseFertilizerCategory || 'N/A';
                                let gradeTypesHtml = 'N/A';
                                const gradeIds = item.importCategory?.gradeTypes || [];
                                if (categoryName && gradeIds.length > 0) {
                                    const categoryId = await getCategoryIdByName(categoryName);
                                    if (categoryId) {
                                        const grades = await fetchGradeNames(categoryId);
                                        const gradeNames = gradeIds.map((id: string) => {
                                            const grade = grades.find((g) => g.key === id);
                                            return grade ? grade.label : id;
                                        });
                                        gradeTypesHtml = gradeNames.join(', ') || 'N/A';
                                    }
                                }
                                fieldsHtml += `<tr>`;
                                fieldsHtml += `
                                    <td>
                                        <div class="label">Import Category</div>
                                        <div class="value">${categoryName}</div>
                                    </td>
                                    <td>
                                        <div class="label">Grade Types</div>
                                        <div class="value">${gradeTypesHtml}</div>
                                    </td>
                                `;
                                fieldsHtml += `</tr>`;
                                return `
                                    <div>
                                        <h4>${sectionHeading} ${index + 1}</h4>
                                        <table>
                                            ${fieldsHtml}
                                        </table>
                                    </div>
                                `;
                            })
                        );
                        return itemsHtml.join('');
                    } else {
                        return sectionValue
                            .map((item, index) => {
                                const fields = fieldOrder[sectionKey];
                                let fieldsHtml = '';
                                if (fields) {
                                    for (let i = 0; i < fields.length; i += 2) {
                                        const fieldKey1 = fields[i];
                                        const fieldKey2 = i + 1 < fields.length ? fields[i + 1] : null;
                                        let value1 = getNestedValue(item, fieldKey1);
                                        const label1 = labelMap[sectionKey]?.[fieldKey1] || keyToLabel(fieldKey1);
                                        if (['Firm type', 'Id'].includes(label1)) {
                                            value1 = formatStringValue(value1);
                                        }
                                        if (dateLabels.includes(label1)) {
                                            value1 = formatDate(value1);
                                        }
                                        if (['State'].includes(label1)) {
                                            value1 = 'Andhra Pradesh';
                                        }
                                        const formattedValue1 =
                                            value1 === false
                                                ? 'NO'
                                                : value1 === true
                                                    ? 'YES'
                                                    : value1
                                                        ? value1.toString()
                                                        : 'N/A';
                                        fieldsHtml += `<tr>`;
                                        fieldsHtml += `
                                <td>
                                    <div class="label">${label1}</div>
                                    <div class="value">${formattedValue1}</div>
                                </td>
                            `;
                                        if (fieldKey2) {
                                            let value2 = getNestedValue(item, fieldKey2);
                                            const label2 = labelMap[sectionKey]?.[fieldKey2] || keyToLabel(fieldKey2);
                                            if (typeof value2 === 'object' && value2 !== null) {
                                                renderSections(value2, type, application);
                                            }
                                            if (['Firm type', 'Id'].includes(label2)) {
                                                value2 = formatStringValue(value2);
                                            }
                                            if (dateLabels.includes(label2)) {
                                                value2 = formatDate(value2);
                                            }
                                            if (['State'].includes(label2)) {
                                                value2 = 'Andhra Pradesh';
                                            }
                                            const formattedValue2 =
                                                value2 === false
                                                    ? 'NO'
                                                    : value2 === true
                                                        ? 'YES'
                                                        : value2
                                                            ? value2.toString()
                                                            : 'N/A';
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
                }
                const fields = fieldOrder[sectionKey];
                let fieldsHtml = '';
                if (fields) {
                    for (let i = 0; i < fields.length; i += 2) {
                        const fieldKey1 = fields[i];
                        const fieldKey2 = i + 1 < fields.length ? fields[i + 1] : null;
                        let value1 = getNestedValue(sectionValue, fieldKey1);
                        const label1 = labelMap[sectionKey]?.[fieldKey1] || keyToLabel(fieldKey1);
                        if (typeof value1 === 'object' && value1 !== null) {
                            renderSections(value1, type, application);
                        }
                        if (['Firm type', 'Responsible for'].includes(label1)) {
                            value1 = formatStringValue(value1);
                        }
                        if (dateLabels.includes(label1)) {
                            value1 = formatDate(value1);
                        }
                        if (['State'].includes(label1)) {
                            value1 = 'Andhra Pradesh';
                        }
                        const formattedValue1 =
                            value1 === false ? 'NO' : value1 === true ? 'YES' : value1 ? value1.toString() : 'N/A';
                        fieldsHtml += `<tr>`;
                        fieldsHtml += `
                    <td>
                        <div class="label">${label1}</div>
                        <div class="value">${formattedValue1}</div>
                    </td>
                `;
                        if (fieldKey2) {
                            let value2 = getNestedValue(sectionValue, fieldKey2);
                            const label2 = labelMap[sectionKey]?.[fieldKey2] || keyToLabel(fieldKey2);
                            if (typeof value2 === 'object' && value2 !== null) {
                                renderSections(value2, type, application);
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
        )
    ).join('');
}

async function renderHtml(formData: any, licenseType: FertilizerLicenseType, application: any, type: Type): Promise<string> {
    if (!formData) {
        return 'form data is empty';
    }
    const styles = getStyles();
    const sectionsHtml = await renderSections(formData, licenseType, application);
    let applicationType = type === Type.NEW ? 'New' : 'Renewal';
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
                            Fertilizers ${licenseType === FertilizerLicenseType.A2 || licenseType === FertilizerLicenseType.F ? 'Manufacturing' : ''} ${licenseType}-License ${applicationType} Application Form
                        </div>
                    </div>
                    ${sectionsHtml}
                </div>
            </body>
        </html>
    `;
}

async function generatePdf(applicationId: string, application: any, htmlContent: string, type: Type): Promise<Buffer> {
    const browser = await puppeteer.launch();
    const page = await browser.newPage();
    await page.setContent(htmlContent, { waitUntil: 'networkidle0' });
    const pdfBuffer = await page.pdf({ format: 'A4' });
    await browser.close();
    const document = await savePdf(pdfBuffer, 'snapShot', applicationId);
    if (type === Type.NEW) {
        application.formData.snapShot = document;
    } else if (type === Type.RENEWAL) {
        application.renewalData.snapShot = document;
    } else {
        throw new Error(`Invalid type ${type}`);
    }
    (application.formData as unknown as FertilizerFormDataType).applicantDetails.aadharNumber =
        encryptAadhaar((application.formData as unknown as FertilizerFormDataType).applicantDetails.aadharNumber ?? '') ?? '';
    if (
        application.renewalData &&
        (application.renewalData as unknown as FertilizerManufacturingFLicenseRenewalApplication).renewalFormData
    ) {
        (
            application.renewalData as unknown as FertilizerManufacturingFLicenseRenewalApplication
        ).renewalFormData.applicantDetails.aadharNumber =
            encryptAadhaar(
                (application.renewalData as unknown as FertilizerManufacturingFLicenseRenewalApplication)?.renewalFormData
                    ?.applicantDetails?.aadharNumber ?? ''
            ) ?? '';
    }
    await updateApplication(applicationId, application);
    return Buffer.from(pdfBuffer);
}

export const generateFertilizersSnapshotPdf = async (
    id: string,
    type: Type,
    licenseType: FertilizerLicenseType,
    token: string
): Promise<Buffer> => {
    try {
        await preAuthorizeApplicant(token);
        let application = await findApplicationByID(id);
        (application.formData as unknown as FertilizerFormDataType).applicantDetails.aadharNumber =
            decryptAadhaar((application.formData as unknown as FertilizerFormDataType).applicantDetails.aadharNumber ?? '') ?? '';
        if (
            application.renewalData &&
            (application.renewalData as unknown as FertilizerManufacturingFLicenseRenewalApplication).renewalFormData
        ) {
            (
                application.renewalData as unknown as FertilizerManufacturingFLicenseRenewalApplication
            ).renewalFormData.applicantDetails.aadharNumber =
                decryptAadhaar(
                    (application.renewalData as unknown as FertilizerManufacturingFLicenseRenewalApplication)?.renewalFormData
                        ?.applicantDetails?.aadharNumber ?? ''
                ) ?? '';
        }
        let formData =
            type === Type.NEW
                ? application.formData
                : type === Type.RENEWAL
                    ? (application.renewalData as unknown as FertilizerManufacturingFLicenseRenewalApplication)?.renewalFormData
                    : (() => {
                        throw new Error(`Invalid type ${type}`);
                    })();
        if (application?.applicationForm?.subCategory === SubCategory.MANUFACTURING_A2_LICENSE && type === Type.RENEWAL) {
            formData = await getA2FormData((application.renewalData as unknown as ManufacturingA2LicenseRenewalApplication)?.renewalFormData)
        }
        const htmlContent = await renderHtml(formData, licenseType, application, type);
        const pdfBuffer = await generatePdf(id, application, htmlContent, type);
        return pdfBuffer;
    } catch (error: any) {
        console.error('Error generating PDF snapshot:', error.message);
        throw new Error('Failed to generate PDF snapshot', error.message);
    }
};

const getA2FormData = async (formData: ManufacturingA2RenewalFormData) => {
    if (!formData) {
        return {}
    }
    let newFormData: any = {
        applicantDetails: formData.applicantDetails,
        applicantAddress: formData.praposedData?.applicantAddress,
        businessDetails: formData.praposedData?.businessDetails,
        productDetails: formData.praposedData?.productDetails,
        fertilizersType: formData.praposedData?.fertilizerType,
        formODetails: formData.praposedData?.formODetails,
        formFDetails: formData.praposedData?.formFDetails,
        importedProducts: formData.praposedData?.importedProducts,
        formA2Details: formData.praposedData?.formA2Details,
        addressOfManufacturingUnit: formData.praposedData?.addressOfManufacturingUnit,
        storageAddress: formData.praposedData?.storageAddress,
        responsiblePerson: formData.praposedData?.responsiblePerson,
        chemistDetails: formData.praposedData?.chemistDetails,
    }

    return newFormData
}