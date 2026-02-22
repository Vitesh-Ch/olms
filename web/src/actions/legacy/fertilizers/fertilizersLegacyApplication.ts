'use server';
import { Category as PrismaCategory, Department, Prisma } from '@prisma/client';
import { LegacyFertilizerDetails } from '@/sharedinterfaces/legacy/legacy.interface';
import { SubCategory, Type } from '@/sharedutilities/enum/type';
import { prisma } from '../../../../lib/prisma';
import {
    mapApplicationToFertilizerLegacyApplication,
    mapSearchLegacyDetails,
    mapSearchLicenseDetails,
} from './fertilizersLegacyApplicationMapper';
import { Category } from '@/sharedutilities/enum/category';
import DistrictCodes from '@/sharedlocations/districtLicenseCodes.json';
import { preAuthorizeForLegacy } from '@/actions/admin/authorizeAdmin';
import { Privilege } from '@/sharedinterfaces/auth/role.interface';
import { setSessionVariablesForSystem } from '@/actions/utils/rls/setSessionVariables';
import { Filter } from '@/sharedinterfaces/filters/filter.interface';
import { preAuthorizeApplicant } from '@/actions/applicant/authorizeApplicant';
import { LegacyStatus } from '@/sharedinterfaces/staff/staff.interface';
import { createLegacyLicense } from '@/actions/license/license';
import { generateFLicense } from '@/actions/pdf-forms/fertilisers/license/F-License';
import { generateA2License } from '@/actions/pdf-forms/fertilisers/license/A2-License';
import { generateWholeSaleLicense } from '@/actions/pdf-forms/fertilisers/license/Wholesale';
import { generateReatilLicense } from '@/actions/pdf-forms/fertilisers/license/Retail';
export const createLegacyFertilizer = async (data: LegacyFertilizerDetails, token: string) => {
    await preAuthorizeForLegacy(token, Privilege.FERTILIZERS_LEGACY);
    const placeOfSale = data.formData.fertilizersQualificationPremisesInfo?.applicantPremises;
    if (!placeOfSale || !placeOfSale.district || !placeOfSale.subDivision || !placeOfSale.mmc) {
        throw new Error('Place of Sale is required');
    }
    const licenseNumber = await generateLicenseNumber(data);
    if (!licenseNumber) {
        throw new Error('License Number is not generated');
    }
    await preAuthorizeForLegacy(token, Privilege.FERTILIZERS_LEGACY);
    const legacy = await prisma.legacyData.create({
        data: {
            licenseNumber: licenseNumber,
            oldLicenseNumber: data.oldLicenseNumber,
            department: data.department as Department,
            category: data.category as PrismaCategory,
            subCategory: data.subCategory as SubCategory,
            dateOfLicenseIssue: data.dateOfLicenseIssue,
            dateOfValidity: data.dateOfValidity,
            licenseData: JSON.parse(JSON.stringify(data.formData)),
            documentUpload: JSON.parse(JSON.stringify(data.documentUpload)),
            districtCode: placeOfSale?.district,
            divisionCode: placeOfSale?.subDivision,
            mandalCode: placeOfSale?.mmc,
        },
    });
    return mapApplicationToFertilizerLegacyApplication(legacy);
};

export const getAllLegacyFertilizer = async (filter: Filter, token: string) => {
    await preAuthorizeForLegacy(token, Privilege.FERTILIZERS_LEGACY);
    const skip = (filter.page - 1) * filter.perPage;
    const whereCondition: Prisma.LegacyDataWhereInput = {
        isDeleted: false,
        department: Department.FERTILIZERS,
    };

    // Apply filters based on provided parameters
    if (filter.mandal) whereCondition.mandalCode = filter.mandal;
    if (filter.district) whereCondition.districtCode = filter.district;
    if (filter.division) whereCondition.divisionCode = filter.division;
    if (filter.category) whereCondition.category = filter.category as PrismaCategory;
    if (filter.subCategory) whereCondition.subCategory = filter.subCategory;
    if (filter.firmName) {
        whereCondition.licenseData = {
            path: ['firmDetails', 'firmName'],
            string_contains: filter.firmName,
            mode: 'insensitive',
        };
    }
    const totalItems = await prisma.legacyData.findMany({ where: whereCondition });
    const getAllRecords = await prisma.legacyData.findMany({
        where: whereCondition,
        skip,
        take: filter.perPage,
        orderBy: { createdTimeStamp: 'desc' },
    });
    const allRecords = getAllRecords?.map((record) => {
        return mapApplicationToFertilizerLegacyApplication(record);
    });
    return {
        data: allRecords,
        totalItems: totalItems.length,
        page: filter.page,
        perPage: filter.perPage,
        totalPages: Math.ceil(totalItems.length / filter.perPage),
    };
};

export const getLegacyFertilizerById = async (id: string, token: string) => {
    await preAuthorizeForLegacy(token, Privilege.FERTILIZERS_LEGACY);
    const data = await prisma.legacyData.findUnique({ where: { id, isDeleted: false } });
    if (!data) {
        throw new Error('Data not found');
    }
    return mapApplicationToFertilizerLegacyApplication(data);
};

export const getLegacyFertilizerByOldLicenseNumber = async (oldLicenseNumber: string, token: string) => {
    await preAuthorizeForLegacy(token, Privilege.FERTILIZERS_LEGACY);
    const data = await prisma.legacyData.findMany({ where: { oldLicenseNumber: oldLicenseNumber, isDeleted: false } });
    if (!data) {
        throw new Error('Data not found');
    }
    const allRecords = data.map((data) => {
        return mapApplicationToFertilizerLegacyApplication(data);
    });
    return allRecords;
};

export const updateLegacyFertilizer = async (id: string, data: Partial<LegacyFertilizerDetails>, token: string) => {
    await preAuthorizeForLegacy(token, Privilege.FERTILIZERS_LEGACY);
    const UpdateLegacyData = await prisma.legacyData.update({
        where: { id },
        data: {
            oldLicenseNumber: data.oldLicenseNumber,
            category: data.category as PrismaCategory,
            subCategory: data.subCategory,
            dateOfLicenseIssue: data.dateOfLicenseIssue,
            dateOfValidity: data.dateOfValidity,
            licenseData: JSON.parse(JSON.stringify(data.formData)),
            documentUpload: JSON.parse(JSON.stringify(data.documentUpload)),
        },
    });
    return UpdateLegacyData as unknown as LegacyFertilizerDetails;
};

export async function softDeleteLegacyData(id: string, token: string) {
    await preAuthorizeForLegacy(token, Privilege.FERTILIZERS_LEGACY);
    const licenseRecord = await prisma.license.findFirst({
        where: {
            licenseData: {
                path: ["legacyId"],
                equals: id,
            },
        },
    });
    if (!licenseRecord) {
        return prisma.legacyData.update({
            where: { id },
            data: { isDeleted: true },
        });
    }

    await prisma.license.update({
        where: { id: licenseRecord.id },
        data: { isDeleted: true },
    });

    return prisma.legacyData.update({
        where: { id },
        data: { isDeleted: true },
    });
}
interface MaxNumberResult {
    maxNumber: number | null;
}

export async function getMaxSequentialNumber(category: Category, subCategory: string | null): Promise<NumberRecord[]> {
    await setSessionVariablesForSystem();
    const categoryString = category.toString();

    const categoryCodeMap: Record<Category, string> = {
        [Category.WHOLESALE]: 'FW',
        [Category.RETAIL]: 'FR',
        [Category.MANUFACTURING]: 'FM',
        [Category.MARKETING]: '',
        [Category.PCO]: '',
        [Category.BIO_PESTICIDES]: '',
        [Category.INSECTICIDE_LICENSE]: '',
        [Category.PESTICIDE_HOUSEHOLD]: '',
        [Category.COMMERCIAL_PCO_NON_FUMIGATION]: '',
    };

    const categoryCode = categoryCodeMap[category];

    // Query legacy_data
    let legacyQuery = `
        SELECT MAX(CAST(SUBSTRING("license_number" FROM '[0-9]{5}$') AS INTEGER)) as maxnumber
        FROM "legacy_data"
        WHERE "category" = $1::"Category" AND "is_deleted" = false
    `;
    const params = [categoryString];
    if (subCategory && category !== Category.RETAIL) {
        legacyQuery += ` AND "sub_category" = $2`;
        params.push(subCategory);
    }

    const legacyResult = await prisma.$queryRawUnsafe<NumberRecord[]>(legacyQuery, ...params);
    const legacyMax = legacyResult?.[0]?.maxnumber ?? 0;

    // Query license table
    const licenseQuery = `
        SELECT MAX(CAST(SUBSTRING("license_number" FROM '[0-9]{5}$') AS INTEGER)) as maxnumber
        FROM "license"
        WHERE "license_number" LIKE $1
    `;
    const licenseCodePrefix = `%${categoryCode}/%`;
    const licenseResult = await prisma.$queryRawUnsafe<NumberRecord[]>(licenseQuery, licenseCodePrefix);
    const licenseMax = licenseResult?.[0]?.maxnumber ?? 0;

    // Return a single record array with the highest maxnumber
    return [{ maxnumber: Math.max(legacyMax, licenseMax) }];
}

function getLicenseDistrictCodeFromCode(code: string) {
    const districtCode = DistrictCodes.districtLicenseCodes.find((item) => item.code === code)?.licenseCode;
    return districtCode;
}
function getYearFromDateOfValidity(dateOfValidity?: Date): number | undefined {
    return dateOfValidity ? dateOfValidity.getFullYear() : undefined;
}
export interface NumberRecord {
    maxnumber: number;
}

const calculateNewSequentialNumber = (maxnumber?: NumberRecord[] | null): number => {
    if (Array.isArray(maxnumber) && maxnumber.length > 0 && typeof maxnumber[0]?.maxnumber === 'number') {
        return maxnumber[0].maxnumber + 1;
    }
    return 1;
};

async function generateLicenseNumber(data: LegacyFertilizerDetails) {
    const districtCode = getLicenseDistrictCodeFromCode(
        data?.formData?.fertilizersQualificationPremisesInfo?.applicantPremises?.district as string
    );
    const maxnumber = await getMaxSequentialNumber(data.category, data.subCategory ?? null);
    const newSequentialNumber = calculateNewSequentialNumber(maxnumber as unknown as NumberRecord[] | null);
    const formattedNumber = String(newSequentialNumber).padStart(5, '0');
    const categoryCode =
        data.category === Category.RETAIL
            ? 'ADA/FR'
            : data.category === Category.WHOLESALE && data.subCategory === SubCategory.WHOLESALE_STATE
                ? 'ADDL.DA/FW'
                : data.category === Category.WHOLESALE && data.subCategory === SubCategory.WHOLESALE_DISTRICT
                    ? 'DAO/FW'
                    : data.category === Category.WHOLESALE && data.subCategory === SubCategory.WHOLESALE_DIVISIONAL
                        ? 'ADA/FW'
                        : data.category === Category.MANUFACTURING && data.subCategory === SubCategory.MANUFACTURING_F_LICENSE
                            ? 'COMM/FM'
                            : data.category === Category.MANUFACTURING && data.subCategory === SubCategory.MANUFACTURING_A2_LICENSE
                                ? 'ADDL.DA/FM'
                                : 'N/A';
    const year = getYearFromDateOfValidity(data.dateOfLicenseIssue);
    return `${districtCode}/${data?.formData?.fertilizersQualificationPremisesInfo?.applicantPremises?.mmc}/${categoryCode}/${year}/${formattedNumber}`;
}

export const getLegacyFertilizer = async (token: string) => {
    await preAuthorizeForLegacy(token, Privilege.FERTILIZERS_LEGACY);
    const data = await prisma.legacyData.findMany({ where: { isDeleted: false } });
    if (!data || data.length === 0) {
        throw new Error('Data not found');
    }
    const allRecords = data.map((data) => mapApplicationToFertilizerLegacyApplication(data));
    const groupedByLicense = new Map<string, any[]>();
    allRecords.forEach((record) => {
        const key = record.oldLicenseNumber;
        if (key === undefined) {
            console.warn('Skipping record with undefined oldLicenseNumber:', record);
            return;
        }
        if (groupedByLicense.has(key)) {
            groupedByLicense.get(key)!.push(record);
        } else {
            groupedByLicense.set(key, [record]);
        }
    });
    const duplicatesHashmap: { [key: string]: any[] } = {};
    groupedByLicense.forEach((records, licenseNumber) => {
        if (records.length > 1) {
            duplicatesHashmap[licenseNumber] = records;
        }
    });
    return { duplicatesHashmap };
};

export const getAllLegacyDataForApplicant = async (licenseNumber: string, token: string) => {
    await preAuthorizeApplicant(token);
    const legacyRecords = await prisma.legacyData.findMany({
        where: {
            OR: [
                {
                    licenseNumber: {
                        contains: licenseNumber,
                        mode: 'insensitive',
                    },
                },
                {
                    oldLicenseNumber: {
                        contains: licenseNumber,
                        mode: 'insensitive',
                    },
                },
            ],
            applicantId: null,
            isDeleted: false,
        },
    });
    const allRecords = legacyRecords.map((data) => mapApplicationToFertilizerLegacyApplication(data));
    return allRecords;
};

export const updateLegacyFertilizerApplicant = async (
    id: string,
    applicantId: string,
    data: Partial<LegacyFertilizerDetails>,
    token: string
) => {
    console.log('UpdateFormData', data);

    await preAuthorizeForLegacy(token, Privilege.FERTILIZERS_LEGACY);
    const UpdateLegacyData = await prisma.legacyData.update({
        where: { id },
        data: {
            oldLicenseNumber: data.oldLicenseNumber,
            category: data.category as PrismaCategory,
            subCategory: data.subCategory,
            dateOfLicenseIssue: data.dateOfLicenseIssue,
            dateOfValidity: data.dateOfValidity,
            licenseData: JSON.parse(JSON.stringify(data.formData)),
            documentUpload: JSON.parse(JSON.stringify(data.documentUpload)),
            applicantId: applicantId,
            status: data.status,
        },
    });
    if (UpdateLegacyData.status === LegacyStatus.COMPLETED) {
        const license = await createLegacyLicense(JSON.parse(JSON.stringify(UpdateLegacyData)), token, true);
        // if (license) {
        //     await handleFertilizersFormGeneration(license, token, UpdateLegacyData.id, UpdateLegacyData.department, UpdateLegacyData.category as Category, UpdateLegacyData.subCategory as SubCategory);
        // }
    }
    return mapApplicationToFertilizerLegacyApplication(UpdateLegacyData);
};

export const getAllLegacyLicenseDataForApplicant = async (licenseNumber: string, token: string) => {
    try {
        await preAuthorizeApplicant(token);
        const legacyRecords = await prisma.legacyData.findMany({
            where: {
                OR: [
                    {
                        licenseNumber: {
                            contains: licenseNumber,
                            mode: 'insensitive',
                        },
                    },
                    {
                        oldLicenseNumber: {
                            contains: licenseNumber,
                            mode: 'insensitive',
                        },
                    },
                ],
                department: 'FERTILIZERS',
                isDeleted: false,
            },
        });
        const licenses = await prisma.license.findMany({
            where: {
                licenseNumber: {
                    contains: licenseNumber,
                    mode: 'insensitive',
                },
                isDeleted: false,
                applications: {
                    some: {
                        applicationForm: {
                            department: 'FERTILIZERS',
                        },
                    },
                },
            },
            include: {
                applications: {
                    include: {
                        applicationForm: true,
                    },
                },
            },
        });

        // Filter out legacy records that are already linked to an active license.
        // We prefer the Active License record (which shows 'N/A' for old license number) as requested.
        const legacyIdsInLicenses = new Set(
            licenses.map((l) => (l.licenseData as any)?.legacyId).filter((id) => id !== undefined && id !== null)
        );

        const filteredLegacyRecords = legacyRecords.filter((legacy) => !legacyIdsInLicenses.has(legacy.id));

        const allLegacyRecords = filteredLegacyRecords.map((data) => mapSearchLegacyDetails(data));
        const allLicenseRecords = licenses.map((data) => mapSearchLicenseDetails(data));

        return [...allLegacyRecords, ...allLicenseRecords];
    } catch (e) {
        console.log('failed to fetch all licenses', e);
    }
};

export async function handleFertilizersFormGeneration(
    license: any,
    token: string,
    legacyId: string,
    department: Department,
    category: Category,
    subCategory: SubCategory
) {
    let response;
    console.log("handlePesticidesForm loop - 0")
    if (department == Department.FERTILIZERS) {
        if (subCategory === SubCategory.MANUFACTURING_F_LICENSE) {

            response = await generateFLicense(license.id, legacyId, token, Type.NEW, null, false, true);
            console.log('response from the legacy license PDF generation', response);
        } else if (subCategory === SubCategory.MANUFACTURING_A2_LICENSE) {

            response = await generateA2License(license.id, token, legacyId, Type.NEW, null, false, true);
        } else if (category == Category.WHOLESALE) {

            response = await generateWholeSaleLicense(license.id, token, legacyId, Type.NEW, null, false, true);
        } else if (category == Category.RETAIL) {

            response = await generateReatilLicense(license.id, token, legacyId, Type.NEW, null, false, true);
        }
    }
    return response || '';
}