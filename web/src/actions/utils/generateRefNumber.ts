import { Level } from '@/sharedutilities/enum/level';
import { prisma } from '../../../lib/prisma';
import districtLicenseCodes from '@/sharedlocations/districtLicenseCodes.json';
import { ApplicationFormSearchParams } from '@/sharedinterfaces/additionalInterfaces/ApplicationFormSearchParams.interface';
import { Application, Department, LegacyData } from '@prisma/client';
import { Category } from '@/sharedutilities/enum/category';
import {
    FertilizerFirmName,
    FertilizersFormDataTypeForRetailAndWholesale,
    firmDetails,
    firmDetailsForMarketing,
    FormDataTypeForSMS,
    PesticidesFormDataTypeWithManufacturingAddress,
    PesticidesFormDistrictTypes,
    PesticidesMarketingPDFSDownloadDocs,
    SeedsFormDataType,
} from '@/sharedinterfaces/seeds/seedsTypes';
import { findApplicationFormById } from '../applicationForm/applicationForm';
import { BioPesticidesFormData } from '@/sharedinterfaces/pesticides/bioPesticides/bioPesticidesFormData.interface';
import { PesticidesFumigationFormData } from '@/sharedinterfaces/pesticides/Fumigation/PesticidesFumigationFormData';
import { NumberRecord } from '../legacy/fertilizers/fertilizersLegacyApplication';
import { SubCategory, Type } from '@/sharedutilities/enum/type';
import { setSessionVariablesForSystem } from './rls/setSessionVariables';
import { getDistrictName, getLicenseCodeByDistrictCode } from '@/components/utils/helpers';
import { FertilizersManufacturingFLicenseFormData } from '@/sharedinterfaces/fertilizers/manufacturing/fertilizerManufacturingFLicenseFormData';
import { FertilizersManufacturingA2LicenseFormData } from '@/sharedinterfaces/fertilizers/manufacturing/FertilizersManufacturingA2LicenseFormData';
import { ca } from 'date-fns/locale';
import { ApPesticideMarketingOwnProductsFormData } from '@/sharedinterfaces/pesticides/marketing/own-products-AP/ApPesticideMarketingOwnProductsFormData.interface';
import { PesticideMarketingByOthersFormData } from '@/sharedinterfaces/pesticides/marketing/own-products-marketing-by-others/PesticideMarketingByOthersFormData.interface';
import { InsecticideFormData } from '@/sharedinterfaces/pesticides/insecticide/insecticideFormData.interface';
import { NonFumigationFormData } from '@/sharedinterfaces/pesticides/commericalNonFumigation/nonFumigationFormData.interface';
import { NonApPesticidesMarketingOwnProductsFormData } from '@/sharedinterfaces/pesticides/marketing/own-products-non-AP/nonApPesticidesMarketingOwnProductsFormData.interface';
import { PesticideCoMarketingFormData } from '@/sharedinterfaces/pesticides/marketing/co-marketing/PesticideCoMarketingFormData.interface';
import { ERROR_MESSAGES } from './error/errorConstants';
export async function generateReferenceNumber() {
    const year = new Date().getFullYear();
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let randomPart = '';
    for (let i = 0; i < 6; i++) {
        randomPart += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return `REF_${year}_${randomPart}`;
}

export async function generateLicenseNumber() {
    const year = new Date().getFullYear();
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let randomPart = '';
    for (let i = 0; i < 6; i++) {
        randomPart += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return `LIC_${year}_${randomPart}`;
}

// ELR/11/ADDL.DA/CSL/2024/0213
// ELR/11/ADDL.DA/DSL/2024/0213
export async function generateApplicationLicenseNumber(application: Application, createdTime: Date, level: string) {
    const year = createdTime.getFullYear();
    const data = await findApplicationFormById(application.applicationFormId);
    const category = data.category as Category;

    const getDistrictCode = (district: string | undefined) =>
        districtLicenseCodes.districtLicenseCodes.find((item) => item.code === district)?.licenseCode ?? '';

    const generateSeries = () =>
        Math.floor(Math.random() * 10000)
            .toString()
            .padStart(4, '0');

    const generateSeedsLicense = () => {
        const formData = application.formData as unknown as SeedsFormDataType;
        const mandalCode = formData.saleAddress.mmc;
        const districtCode = getDistrictCode(formData.saleAddress.district);
        return level === 'DISTRICT'
            ? `${districtCode}/${mandalCode}/DAO/DSL/${year}/${generateSeries()}`
            : `${districtCode}/${mandalCode}/ADDL.DA/CSL/${year}/${generateSeries()}`;
    };

    const generatePesticidesLicense = () => {
        let mandalCode = '';
        let districtCode = '';
        let typeCode = '';

        switch (category) {
            case Category.MANUFACTURING:
            case Category.BIO_PESTICIDES: {
                const formData = application.formData as unknown as
                    | PesticidesFormDataTypeWithManufacturingAddress
                    | BioPesticidesFormData;
                mandalCode = formData.manufacturingAddress.mmc ?? "";
                districtCode = getDistrictCode(formData.manufacturingAddress.district);
                typeCode = category === Category.BIO_PESTICIDES ? 'BIO' : 'MFG';
                break;
            }
            case Category.MARKETING: {
                const formData = application.formData as unknown as PesticidesMarketingPDFSDownloadDocs;
                const address = formData.saleAddress[0];
                mandalCode = address.mmc ?? "";
                districtCode = getDistrictCode(address.district);
                typeCode = 'MKT';
                break;
            }
            case Category.PCO: {
                const formData = application.formData as unknown as PesticidesFumigationFormData;
                mandalCode = formData.premisesAddress.mmc ?? "";
                districtCode = getDistrictCode(formData.premisesAddress.district);
                typeCode = 'PCOF';
                break;
            }
            case Category.INSECTICIDE_LICENSE: {
                const formData = application.formData as unknown as InsecticideFormData;
                const address = formData?.salePointAddress?.address;
                mandalCode = address?.mmc ?? '';
                districtCode = getDistrictCode(address?.district);
                typeCode = 'INSC';
                break;
            }
            case Category.COMMERCIAL_PCO_NON_FUMIGATION: {
                const formData = application.formData as unknown as NonFumigationFormData;
                mandalCode = formData.salePointAddress?.address?.mmc ?? "";
                districtCode = getDistrictCode(formData.salePointAddress?.address?.district);
                typeCode = 'PCONF';
                break;
            }
        }

       const prefix = (category === Category.INSECTICIDE_LICENSE || category === Category.COMMERCIAL_PCO_NON_FUMIGATION) ? 'DAO' : 'COMM';
        return `${districtCode}/${mandalCode}/${prefix}/${typeCode}/${year}/${generateSeries()}`;
    };

    let licenseNumber = '';
    const licenseNumbers = await prisma.license.findMany({
        select: {
            licenseNumber: true,
        },
    });
    const legacyLicenseNumbers = await prisma.legacyData.findMany({
        select: {
            licenseNumber: true,
        },
    });

    const existingLicenseNumbers = new Set(licenseNumbers.map((item) => item.licenseNumber));
    const existingLegacyLicenseNumbers = new Set(legacyLicenseNumbers.map((item) => item.licenseNumber));
    const existingLicenses = new Set([...existingLicenseNumbers, ...existingLegacyLicenseNumbers]);
    do {
        if (application.department === Department.SEEDS) {
            licenseNumber = generateSeedsLicense();
        } else if (application.department === Department.PESTICIDES) {
            licenseNumber = generatePesticidesLicense();
        } else {
            licenseNumber = await generateFertilizerApplicationNumber(application, true);
        }
    } while (existingLicenses.has(licenseNumber));

    return licenseNumber;
}
export async function generateLegacyLicenseNumber(application: LegacyData) {
    const year = new Date(application.createdTimeStamp).getFullYear();
    const getDistrictCode = async (district: string | undefined) =>
        districtLicenseCodes.districtLicenseCodes.find((item) => item.code === district)?.licenseCode ?? '';

    const generateSeries = () =>
        Math.floor(Math.random() * 10000)
            .toString()
            .padStart(4, '0');
    const generateSeedsLicense = async () => {
        const formData = application.licenseData as unknown as SeedsFormDataType;
        const mandalCode = formData.saleAddress.mmc;
        const districtCode = await getDistrictCode(formData.saleAddress.district);
        return application.level === 'DISTRICT'
            ? `${districtCode}/${mandalCode}/DAO/DSL/${year}/${generateSeries()}`
            : `${districtCode}/${mandalCode}/ADDL.DA/CSL/${year}/${generateSeries()}`;
    };
    const generatePesticidesLicense = async () => {
        let mandalCode = '';
        let districtCode = '';
        let typeCode = '';
        const category = application.category as Category;
        switch (category) {
            case Category.MANUFACTURING:
            case Category.BIO_PESTICIDES: {
                const formData = JSON.parse(JSON.stringify(application.licenseData)) as
                    | PesticidesFormDataTypeWithManufacturingAddress
                    | BioPesticidesFormData;
                mandalCode = formData.manufacturingAddress.mmc ?? "";
                districtCode = await getDistrictCode(formData.manufacturingAddress.district);
                typeCode = category === Category.BIO_PESTICIDES ? 'BIO' : 'MFG';
                break;
            }
            case Category.MARKETING: {
                const formData = application.licenseData as unknown as PesticidesMarketingPDFSDownloadDocs;
                const address = formData.saleAddress[0];
                mandalCode = address.mmc ?? "";
                districtCode = await getDistrictCode(address.district);
                typeCode = 'MKT';
                break;
            }
            case Category.PCO: {
                const formData = application.licenseData as unknown as PesticidesFumigationFormData;
                mandalCode = formData.premisesAddress.mmc ?? "";
                districtCode = await getDistrictCode(formData.premisesAddress.district);
                typeCode = 'PCOF';
                break;
            }
            case Category.INSECTICIDE_LICENSE:
            case Category.COMMERCIAL_PCO_NON_FUMIGATION: {
                const formData = application.licenseData as unknown as PesticidesFormDistrictTypes;
                const address = formData?.salePointAddress?.address;
                mandalCode = address?.mmc ?? '';
                districtCode = await getDistrictCode(address?.district);
                typeCode = category === Category.INSECTICIDE_LICENSE ? 'INSC' : 'PCONF';
                break;
                return `${districtCode}/${mandalCode}/COMM/${typeCode}/${year}/${generateSeries()}`;
            }
        }
        const legacyprefix = (category === Category.INSECTICIDE_LICENSE || category === Category.COMMERCIAL_PCO_NON_FUMIGATION) ? 'DAO' : 'COMM';
        return `${districtCode}/${mandalCode}/${legacyprefix}/${typeCode}/${year}/${generateSeries()}`;
    };
    let licenseNumber = '';
    const licenseNumbers = await prisma.license.findMany({
        select: {
            licenseNumber: true,
        },
    });

    const existingLicenseNumbers = new Set(licenseNumbers.map((item) => item.licenseNumber));

    do {
        if (application.department === Department.SEEDS) {
            licenseNumber = await generateSeedsLicense();
        } else if (application.department === Department.PESTICIDES) {
            licenseNumber = await generatePesticidesLicense();
        } else {
            licenseNumber = await generateLegacyFertilizerLicenseNumber(application);
        }
        console.log('new license number', licenseNumber);
    } while (existingLicenseNumbers.has(licenseNumber));
    return licenseNumber;
}
export async function generateApplicationReferenceNumber(searchParams: ApplicationFormSearchParams) {
    const refNumbers = await prisma.application.findMany({
        where: {
            NOT: {
                referenceNo: null,
            },
        },
        select: {
            referenceNo: true,
        },
    });
    // Extract only the reference number strings
    const existingRefSet = new Set(refNumbers.map((item) => item.referenceNo));
    let newRefNumber: string;

    // Keep generating until a unique one is found
    do {
        newRefNumber = await generateNewRefNumber(searchParams);
    } while (existingRefSet.has(newRefNumber));

    return newRefNumber;
}
const generateNewRefNumber = async (searchParams: ApplicationFormSearchParams) => {
    const year = new Date().getFullYear();
    let newRefNumber = '';
    const seriesNumber = Math.floor(Math.random() * 100000)
        .toString()
        .padStart(5, '0');

    let prefix = '';
    if (searchParams.department === Department.SEEDS) {
        prefix = searchParams.level === Level.DISTRICT ? 'SEED/DSL' : 'SEED/CSL';
    } else if (searchParams.department === Department.PESTICIDES) {
        const categoryPrefixMap: Record<Category, string> = {
            [Category.MANUFACTURING]: 'PP/MFG',
            [Category.MARKETING]: 'PP/MKT',
            [Category.BIO_PESTICIDES]: 'PP/BIO',
            [Category.PCO]: 'PP/PCOF',
            [Category.INSECTICIDE_LICENSE]: 'PP/INSC',
            [Category.COMMERCIAL_PCO_NON_FUMIGATION]: 'PP/PCONF',
            [Category.PESTICIDE_HOUSEHOLD]: '',
            [Category.WHOLESALE]: '',
            [Category.RETAIL]: '',
        };
        prefix = categoryPrefixMap[searchParams.category] || '';
    }

    if (prefix?.trim()) {
        newRefNumber = `${prefix}/${year}/${seriesNumber}`;
    }

    return newRefNumber;
};

export async function generateFertilizerApplicationNumber(data: Application, isLicense: boolean) {
    const applicationForm = await findApplicationFormById(data.applicationFormId);
    const category = applicationForm.category;
    const subCategory = applicationForm.subCategory;
    const typeCode = applicationForm.type === Type.NEW ? 'N' : applicationForm.type === Type.RENEWAL ? 'R' : 'A';
    let districtCode: string = '';
    let mandal: string = '';

    if (subCategory === SubCategory.MANUFACTURING_A2_LICENSE) {
        const formData = data.formData as unknown as FertilizersManufacturingA2LicenseFormData;
        districtCode = getLicenseCodeByDistrictCode(formData?.addressOfManufacturingUnit?.district ?? '') || '';
        mandal = formData?.addressOfManufacturingUnit?.mmc || '';
    } else if (subCategory === SubCategory.MANUFACTURING_F_LICENSE) {
        const formData = data.formData as unknown as FertilizersManufacturingFLicenseFormData;
        districtCode = getLicenseCodeByDistrictCode(formData?.premisesAddress?.district ?? '') || '';
        mandal = formData?.premisesAddress?.mmc || '';
    } else if (category === Category.WHOLESALE || category === Category.RETAIL) {
        const formData = data.formData as unknown as FertilizersFormDataTypeForRetailAndWholesale;
        districtCode = getLicenseCodeByDistrictCode(formData?.saleAddress?.district ?? '') || '';
        mandal = formData?.saleAddress?.mmc || '';
    }

    const categoryCode =
        category === Category.RETAIL
            ? 'FR'
            : category === Category.WHOLESALE
                ? 'FW'
                : category === Category.MANUFACTURING
                    ? 'FM'
                    : 'N/A';
    const authority =
        category === Category.RETAIL
            ? 'ADA'
            : category === Category.WHOLESALE && subCategory === SubCategory.WHOLESALE_STATE
                ? 'ADDL.DA'
                : category === Category.WHOLESALE && subCategory === SubCategory.WHOLESALE_DISTRICT
                    ? 'DAO'
                    : category === Category.WHOLESALE && subCategory === SubCategory.WHOLESALE_DIVISIONAL
                        ? 'ADA'
                        : category === Category.MANUFACTURING && subCategory === SubCategory.MANUFACTURING_F_LICENSE
                            ? 'COMM'
                            : category === Category.MANUFACTURING && subCategory === SubCategory.MANUFACTURING_A2_LICENSE
                                ? 'ADDL.DA'
                                : 'N/A';

    const year = new Date().getFullYear().toString();
    if (isLicense) {
        const maxnumber = await getMaxSequentialLicenseNumber(categoryCode, year);
        const newSequentialNumber = calculateNewSequentialNumber(maxnumber as NumberRecord[] | null);
        const formattedNumber = String(newSequentialNumber).padStart(5, '0');
        return `${districtCode}/${mandal}/${authority}/${categoryCode}/${year}/${formattedNumber}`;
    }
    const maxnumber = await getMaxSequentialReferenceNumber(categoryCode, typeCode, year);
    const newSequentialNumber = calculateNewSequentialNumber(maxnumber as unknown as NumberRecord[] | null);
    const formattedNumber = String(newSequentialNumber).padStart(5, '0');
    return `${districtCode}/${year}/${categoryCode}/${formattedNumber}/${typeCode}`;
}

export async function generateLegacyFertilizerLicenseNumber(application: LegacyData) {
    const category = application.category;
    const subCategory = application.subCategory;
    let districtCode: string = '';
    let mandal: string = '';

    if (subCategory === SubCategory.MANUFACTURING_A2_LICENSE) {
        const formData = application.licenseData as unknown as FertilizersManufacturingA2LicenseFormData;
        districtCode = getLicenseCodeByDistrictCode(formData?.addressOfManufacturingUnit?.district ?? '') || '';
        mandal = formData?.addressOfManufacturingUnit?.mmc || '';
    } else if (subCategory === SubCategory.MANUFACTURING_F_LICENSE) {
        const formData = application.licenseData as unknown as FertilizersManufacturingFLicenseFormData;
        districtCode = getLicenseCodeByDistrictCode(formData?.premisesAddress?.district ?? '') || '';
        mandal = formData?.premisesAddress?.mmc || '';
    } else if (category === Category.WHOLESALE || category === Category.RETAIL) {
        const formData = application.licenseData as unknown as FertilizersFormDataTypeForRetailAndWholesale;
        districtCode = getLicenseCodeByDistrictCode(formData?.saleAddress?.district ?? '') || '';
        mandal = formData?.saleAddress?.mmc || '';
    }

    const categoryCode =
        category === Category.RETAIL
            ? 'FR'
            : category === Category.WHOLESALE
                ? 'FW'
                : category === Category.MANUFACTURING
                    ? 'FM'
                    : 'N/A';
    const authority =
        category === Category.RETAIL
            ? 'ADA'
            : category === Category.WHOLESALE && subCategory === SubCategory.WHOLESALE_STATE
                ? 'ADDL.DA'
                : category === Category.WHOLESALE && subCategory === SubCategory.WHOLESALE_DISTRICT
                    ? 'DAO'
                    : category === Category.WHOLESALE && subCategory === SubCategory.WHOLESALE_DIVISIONAL
                        ? 'ADA'
                        : category === Category.MANUFACTURING && subCategory === SubCategory.MANUFACTURING_F_LICENSE
                            ? 'COMM'
                            : category === Category.MANUFACTURING && subCategory === SubCategory.MANUFACTURING_A2_LICENSE
                                ? 'ADDL.DA'
                                : 'N/A';

    const year = new Date().getFullYear().toString();
    const maxnumber = await getMaxSequentialLicenseNumber(categoryCode, year);
    const newSequentialNumber = calculateNewSequentialNumber(maxnumber as NumberRecord[] | null);
    const formattedNumber = String(newSequentialNumber).padStart(5, '0');
    return `${districtCode}/${mandal}/${authority}/${categoryCode}/${year}/${formattedNumber}`;
}
async function getMaxSequentialReferenceNumber(categoryCode: string, typeCode: string, year: string): Promise<number> {
    await setSessionVariablesForSystem();

    const regexPattern = `/${year}/${categoryCode}/([0-9]{5})/${typeCode}$`;

    const result: { maxnumber: number | null }[] = await prisma.$queryRaw`
        SELECT MAX(CAST(
            SUBSTRING("referenceNo" FROM ${regexPattern})
            AS INTEGER)
        ) AS maxnumber
        FROM application
        WHERE "referenceNo" ~ ${regexPattern}
    `;

    return result[0]?.maxnumber ?? 0;
}

async function getMaxSequentialLicenseNumber(categoryCode: string, year: string): Promise<NumberRecord[]> {
    await setSessionVariablesForSystem();

    const queryLicense = `
        SELECT MAX(CAST(
            SUBSTRING("license_number" FROM '/${categoryCode}/${year}/([0-9]{5})$')
            AS INTEGER)
        ) AS maxnumber
        FROM license
        WHERE "license_number" ~ ('/' || $1 || '/' || $2 || '/[0-9]{5}$')
    `;

    const queryLegacy = `
        SELECT MAX(CAST(
            SUBSTRING("license_number" FROM '/${categoryCode}/${year}/([0-9]{5})$')
            AS INTEGER)
        ) AS maxnumber
        FROM legacy_data
        WHERE "license_number" ~ ('/' || $1 || '/' || $2 || '/[0-9]{5}$') AND is_deleted = false
    `;

    const params: any[] = [categoryCode, year];

    const licenseResult: NumberRecord[] = await prisma.$queryRawUnsafe(queryLicense, ...params);
    const legacyResult: NumberRecord[] = await prisma.$queryRawUnsafe(queryLegacy, ...params);

    const licenseMax = licenseResult[0]?.maxnumber ?? 0;
    const legacyMax = legacyResult[0]?.maxnumber ?? 0;

    const maxnumber = Math.max(licenseMax, legacyMax);

    return [{ maxnumber }];
}

const calculateNewSequentialNumber = (maxnumber?: number | NumberRecord[] | null): number => {
    if (typeof maxnumber === 'number') {
        return maxnumber > 0 ? maxnumber + 1 : 1;
    }

    if (Array.isArray(maxnumber) && maxnumber.length > 0) {
        const value = maxnumber[0]?.maxnumber;
        return typeof value === 'number' && value > 0 ? value + 1 : 1;
    }
    return 1;
};

export const getFirmName = (
    department: Department,
    category: Category,
    subCategory: SubCategory,
    formData: FormDataTypeForSMS,
    isLegacy: boolean = false
): string => {
    if (department === Department.PESTICIDES) {
        switch (category) {
            case Category.PCO:
                return (formData as unknown as PesticidesFumigationFormData)?.fumigationFirmDetails?.firmName ?? '';
            case Category.INSECTICIDE_LICENSE:
                return (formData as unknown as InsecticideFormData)?.insecticideFirmDetails?.firmName ?? '';
            case Category.COMMERCIAL_PCO_NON_FUMIGATION:
                return (formData as unknown as NonFumigationFormData)?.nonFumigationFirmDetails?.firmName ?? '';
            case Category.MANUFACTURING:
                switch(subCategory) {
                    case SubCategory.MANUFACTURING_PESTICIDE_FORMULATIONS:
                    case SubCategory.MANUFACTURING_PESTICIDE_TECHNICALS:
                    case SubCategory.BOTH_FORMULATIONS_AND_TECHNICALS:
                    case SubCategory.LEAVE_LICENSE:
                        return (formData as firmDetails)?.firmDetails?.firmName;
                    case SubCategory.NOC_FORM_B:
                        return (formData)?.nocDetails?.appliedPersonName;
                }
            case Category.MARKETING:
                switch (subCategory) {
                    case SubCategory.OWN_PRODUCTS_WITH_IN_AP:
                        return (formData as ApPesticideMarketingOwnProductsFormData)?.ownManufactureUnitDetails[0]?.firmName ?? '';
                    case SubCategory.OWN_PRODUCTS_OTHER_THAN_AP:
                        return (
                            (formData as NonApPesticidesMarketingOwnProductsFormData)?.mainManufactureUnitDetails?.firmName ?? ''
                        );
                    case SubCategory.OWN_PRODUCTS_AND_CO_MARKETING:
                        return (formData as PesticideCoMarketingFormData)?.mainManufactureUnitDetails?.firmName ?? '';
                    default:
                        return (formData as PesticideMarketingByOthersFormData)?.mainManufacturingUnitWithinAp?.firmName ?? '';
                }
        }
    }

    if (department === Department.SEEDS || (department === Department.PESTICIDES && category === Category.MANUFACTURING)) {
        return (formData as firmDetails)?.firmDetails?.firmName;
    }

    if (department === Department.FERTILIZERS) {
        if (isLegacy) {
            return (formData as FertilizersManufacturingFLicenseFormData).firmDetails?.firmName ?? '';
        } else if (subCategory === SubCategory.MANUFACTURING_F_LICENSE) {
            return (formData as FertilizersManufacturingFLicenseFormData)?.firmName ?? '';
        } else {
            return (formData as FertilizerFirmName)?.businessDetails?.nameOfConcern;
        }
    }

    return '';
};

export const checkLicenseDuplication = async (licenseNumber: string, department: Department) => {
    const licenseNumbers = await prisma.license.findMany({
        select: {
            licenseNumber: true,
        },
        where: {
            isDeleted: false
        }
    });
    const legacyLicenseNumbers = await prisma.legacyData.findMany({
        select: {
            licenseNumber: true,
        },
        where: {
            isDeleted: false
        }
    });
    const existingLicenses = new Set([
        ...licenseNumbers.map((item) => item.licenseNumber),
        ...legacyLicenseNumbers.map((item) => item.licenseNumber),
    ]);
    if (existingLicenses.has(licenseNumber)) {
        return {
            success: false, error: { message: ERROR_MESSAGES.LICENSE_NUMBER_ALREADY_EXISTS(licenseNumber, department) }
        }
    } else {
        return { success: true, error: { message: '' } };
    }
};
