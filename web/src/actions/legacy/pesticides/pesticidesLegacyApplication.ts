'use server';

import { LegacyPesticidesDetails } from '@/sharedinterfaces/legacy/legacy.interface';
import { SubCategory } from '@/sharedutilities/enum/type';
import { Category as PrismaCategory, Level, Department, Prisma } from '@prisma/client';
import { mapApplicationToPesticidesLegacyApplication } from './pesticidesLegacyApplicationMapper';
import { preAuthorizeForLegacy } from '@/actions/admin/authorizeAdmin';
import { Privilege } from '@/sharedinterfaces/auth/role.interface';
import { createApplicant, getApplicantByMobileNumber, updateApplicantById } from '@/actions/applicant/applicant';
import { prisma } from '../../../../lib/prisma';
import { initializeSmsGateway, SmsSender } from '@/actions/utils/sms/smsSender';
import { InsecticideFormData } from '@/sharedinterfaces/pesticides/insecticide/insecticideFormData.interface';
import { NonFumigationFormData } from '@/sharedinterfaces/pesticides/commericalNonFumigation/nonFumigationFormData.interface';
import { Filter } from '@/sharedinterfaces/filters/filter.interface';
import { Category } from '@/sharedutilities/enum/category';
import { LegacyStatus } from '@/sharedinterfaces/staff/staff.interface';
import { createLegacyLicense, updateLicensebyLicenseId } from '@/actions/license/license';
import { checkLicenseDuplication } from '@/actions/utils/generateRefNumber';
import { generateNonFormulationsFormIIIPreview } from '@/actions/pdf-forms/pesticides/district/nonFumigationform-III';
import { generateRetailFormulationsFormIIIPreview } from '@/actions/pdf-forms/pesticides/retail/form-III';
import { generatePesticidePCOFormIIIPreview } from '@/actions/pdf-forms/pesticides/commercialPco/pcoform-III';
import { generatePesticidesFormulationsFormIIIPreview } from '@/actions/pdf-forms/pesticides/manufacturing/formulationForm-III';
import { generateFormIIIForPesticidesMarketingLicense } from '@/actions/pdf-forms/pesticides/marketing/FormIIIForMarketing';
import { PesticidesNocFormBFormData } from '@/sharedinterfaces/pesticides/manufacturing/pesticidesNocFormBFormData.interface';
import { generateApprovedNocFormB } from '@/actions/pdf-forms/pesticides/manufacturing/approvedNocForm-B';
import { findApplicationByID } from '@/actions/application/application';
import { ApplicationStatus } from '@/sharedinterfaces/applicationStatus/applicationStatus.interface';
import { findLegacyDataById } from '@/actions/applicant/myLicense';
import { ERROR_MESSAGES } from '@/actions/utils/error/errorConstants';

const smsGateWayType = process.env.SMS_GATEWAY_TYPE || 'smsGateway';
const smsGateWay: SmsSender = initializeSmsGateway(smsGateWayType as 'smsGateway');

export const createLegacyPesticides = async (data: LegacyPesticidesDetails, token: string, isSaved?: boolean) => {
    //create applicant
    await preAuthorizeForLegacy(token, Privilege.PESTICIDES_LEGACY);
    try {
        let placeOfSale;
        if (data.level == Level.DISTRICT) {
            if (data.category == Category.COMMERCIAL_PCO_NON_FUMIGATION) {
                const legacyData = data.licenseData as NonFumigationFormData;
                placeOfSale = legacyData.salePointAddress?.address;
            } else {
                const legacyData = data.licenseData as InsecticideFormData;
                placeOfSale = legacyData.salePointAddress?.address;
            }
            if (!isSaved) {
                if (!placeOfSale || !placeOfSale.district || !placeOfSale.subDivision || !placeOfSale.mmc) {
                    throw new Error('Place of Sale is required');
                }
            }
        }

        let applicant;
        applicant = await getApplicantByMobileNumber(data.licenseData.applicantDetails.mobileNumber);
        if (!applicant) {
            applicant = await createApplicant(data.licenseData.applicantDetails);
        }
        const licenseConfirmation = await checkLicenseDuplication(data.licenseNumber ?? '', data.department);
        if (!licenseConfirmation.success) {
            return {
                success: false, error: { message: licenseConfirmation?.error?.message ?? '' }
            }
        } else {
            const legacy = await prisma.legacyData.create({
                data: {
                    licenseNumber: data.licenseNumber,
                    department: data.department as Department,
                    category: data.category as PrismaCategory,
                    level: data.level as Level,
                    subCategory: data.subCategory as SubCategory,
                    dateOfLicenseIssue: data.dateOfLicenseIssue,
                    dateOfValidity: data.dateOfValidity ?? undefined,
                    licenseData: JSON.parse(JSON.stringify(data.licenseData)),
                    documentUpload: data.documentUpload ? JSON.parse(JSON.stringify(data.documentUpload)) : undefined,
                    applicantId: applicant?.id ?? undefined,
                    status: data.status,
                    mandalCode: placeOfSale?.mmc,
                    districtCode: placeOfSale?.district,
                    divisionCode: placeOfSale?.subDivision,
                },
            });
            let license;
            if (data.level == Level.DISTRICT && data.status === LegacyStatus.COMPLETED) {
                license = await createLegacyLicense(JSON.parse(JSON.stringify(legacy)), token);
            }
            console.log(license, "license - 1")
            if (license) {
                await handlePesticideFormGeneration(license, data, token, legacy.id);
            }
            if (applicant?.mobileNumber) {
                await smsGateWay.sendSmsForLegacyApplicant(applicant?.mobileNumber, legacy.id);
            }
            return mapApplicationToPesticidesLegacyApplication(legacy);
        }
    } catch (error) {
        return {
            success: false, error: { message: ERROR_MESSAGES.PESTICIDES_LEGACY_FAILED((error instanceof Error ? error.message : "Unknown error")) }
        }
    }
};

// Get all records including the pagination

export const getAllLegacyPesticides = async (filter: Filter, token: string) => {
    await preAuthorizeForLegacy(token, Privilege.PESTICIDES_LEGACY);
    const skip = (filter.page - 1) * filter.perPage;
    const whereCondition: Prisma.LegacyDataWhereInput = {
        isDeleted: false,
        department: Department.PESTICIDES,
    };
    // Apply filters based on provided parameters
    if (filter.mandal) whereCondition.mandalCode = filter.mandal;
    if (filter.district) whereCondition.districtCode = filter.district;
    if (filter.division) whereCondition.divisionCode = filter.division;
    if (filter.category) whereCondition.category = filter.category as PrismaCategory;
    if (filter.subCategory) whereCondition.level = filter.subCategory as Level;
    if (filter.firmName) {
        whereCondition.licenseData = {
            path: ['firmDetails', 'firmName'],
            string_contains: filter.firmName,
            mode: 'insensitive',
        };
    }
    const totalItems = await prisma.legacyData.findMany({
        where: whereCondition,
    });

    const getAllRecords = await prisma.legacyData.findMany({
        where: whereCondition,
        skip,
        take: filter.perPage,
        orderBy: { createdTimeStamp: 'desc' },
    });
    const allRecords = getAllRecords.map((data) => {
        return mapApplicationToPesticidesLegacyApplication(data);
    });

    return {
        data: allRecords,
        totalItems: totalItems.length,
        page: filter.page,
        perPage: filter.perPage,
        totalPages: Math.ceil(totalItems.length / filter.perPage),
    };
};

// Get by ID
export const getLegacyPesticidesById = async (id: string, token: string) => {
    await preAuthorizeForLegacy(token, Privilege.PESTICIDES_LEGACY);
    const data = await prisma.legacyData.findUnique({
        where: { id: id, isDeleted: false },
    });
    if (!data) {
        throw new Error('Data not found');
    }
    return mapApplicationToPesticidesLegacyApplication(data);
};

// update
export const updateLegacyPesticides = async (id: string, data: LegacyPesticidesDetails, token: string, isPreview?: Boolean) => {
    await preAuthorizeForLegacy(token, Privilege.PESTICIDES_LEGACY);
    const existingData = await prisma.legacyData.findUnique({ where: { id, isDeleted: false } });
    const applicantDetails = (existingData as unknown as LegacyPesticidesDetails)?.licenseData?.applicantDetails;
    // const application = await findLegacyDataById();
    console.log(data,"data in updateLegacy")
    const legacy = await prisma.legacyData.update({
        where: { id },
        data: {
            status: data.status,
            dateOfLicenseIssue: data.dateOfLicenseIssue,
            dateOfValidity: data.dateOfValidity,
            licenseData: data.licenseData ? JSON.parse(JSON.stringify(data.licenseData)) : existingData?.licenseData,
            documentUpload: data.documentUpload ? JSON.parse(JSON.stringify(data.documentUpload)) : {},
        },
    });
    let license;
    let url: string | undefined;
    console.log('legacy Update', legacy);
    if (legacy.status === LegacyStatus.COMPLETED || isPreview === true) {
        console.log('Update legacy license');
        license = await createLegacyLicense(JSON.parse(JSON.stringify(legacy)), token);
    }
    console.log(license, "above of handlePesticidesFormGeneration")
    if (license) {
        url = await handlePesticideFormGeneration(license, data, token, legacy.id);
    } 
    if (applicantDetails.mobileNumber != data.licenseData.applicantDetails.mobileNumber && legacy.applicantId) {
        // updating the applicant with new number
        updateApplicantById(legacy.applicantId, data.licenseData.applicantDetails);
        //sending sms for the applicant number.
        await smsGateWay.sendSmsForLegacyApplicant(data.licenseData.applicantDetails?.mobileNumber, legacy.id);
    }
    if(isPreview) {
        return url ?? '';
    }else {
        return mapApplicationToPesticidesLegacyApplication(legacy);
    }
};

export async function softDeletePesticidesLegacyData(
    id: string,
    token: string,
) {
    await preAuthorizeForLegacy(token, Privilege.PESTICIDES_LEGACY);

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

async function handlePesticideFormGeneration(
    license: any,
    data: LegacyPesticidesDetails,
    token: string,
    legacyId: string
) {
    let url;
    console.log("handlePesticidesForm loop - 0")
    if (data.department === Department.PESTICIDES) {
        if (data.category === Category.COMMERCIAL_PCO_NON_FUMIGATION) {
            console.log('non fumigation')
            url = await generateNonFormulationsFormIIIPreview(license.id, token, legacyId, true); // Household (Non-Fumigation)
        } else if (data.category === Category.INSECTICIDE_LICENSE) {
            console.log('insecticide license')
            url = await generateRetailFormulationsFormIIIPreview(license.id, token, legacyId, true); // Retail (Insecticide)
        } else if (data.category === Category.PCO) {
            url = await generatePesticidePCOFormIIIPreview(license.id, token, legacyId, true); // Commercial PCO-Fumigation
        } else if (
            data.category === Category.BIO_PESTICIDES ||
            (data.subCategory &&
                [
                    SubCategory.MANUFACTURING_PESTICIDE_FORMULATIONS,
                    SubCategory.BOTH_FORMULATIONS_AND_TECHNICALS,
                    SubCategory.MANUFACTURING_PESTICIDE_TECHNICALS,
                    SubCategory.LEAVE_LICENSE,
                ].includes(data.subCategory))
        ) {

            url = await generatePesticidesFormulationsFormIIIPreview(license.id, token, legacyId, true);
        } else if (data.category === Category.MARKETING) {
            console.log("marketing - 1", data)
            if (data.subCategory === SubCategory.OWN_PRODUCTS_WITH_IN_AP) {
                url = await generateFormIIIForPesticidesMarketingLicense(license.id, token, legacyId, true, SubCategory.OWN_PRODUCTS_WITH_IN_AP);
            } else if (data.subCategory === SubCategory.OWN_PRODUCTS_OTHER_THAN_AP) {
               url = await generateFormIIIForPesticidesMarketingLicense(license.id, token, legacyId, true, SubCategory.OWN_PRODUCTS_OTHER_THAN_AP);
            } else if (data.subCategory === SubCategory.OWN_PRODUCTS_AND_CO_MARKETING) {
                url = await generateFormIIIForPesticidesMarketingLicense(license.id, token, legacyId, true, SubCategory.OWN_PRODUCTS_AND_CO_MARKETING);
            } else {
                url = await generateFormIIIForPesticidesMarketingLicense(license.id, token, legacyId, true, SubCategory.OWN_PRODUCTS_MARKETING_BY_OTHERS);
            }
        } else if (data.subCategory === SubCategory.NOC_FORM_B) {
            const licenseData: PesticidesNocFormBFormData = JSON.parse(JSON.stringify(license.licenseData));
            licenseData.licenseDoc = licenseData.pdf;
            license.licenseData = JSON.parse(JSON.stringify(licenseData));
            await updateLicensebyLicenseId(license);
            url = await generateApprovedNocFormB(license.id, token, legacyId);
        }
    }
    return url || '';
}
