'use server';
import { Application, FormStatus, LegacyData, License } from '@prisma/client';
import { FormStatus as FormStatusEnum } from '@/sharedutilities/enum/formStatus';
import { prisma } from '../../../lib/prisma';
import { generateApplicationLicenseNumber, generateLegacyLicenseNumber } from '../utils/generateRefNumber';
import { InputJsonValue } from '@prisma/client/runtime/library';
import { preAuthorizeStaff } from '../staff/authorizeStaff';
import { LegacyDataType, SeedsFormDataType } from '@/sharedinterfaces/seeds/seedsTypes';
import { preAuthorizeForLegacy } from '../admin/authorizeAdmin';
import { Privilege } from '@/sharedinterfaces/auth/role.interface';
import { Department } from '@/sharedutilities/enum/department';
import {
    updateA2LicenseWithRenewalData,
    updateLicenseWithRenewalData,
    updateRetailLicenseWithRenewalData,
    updateWholesaleLicenseWithRenewalData,
} from '@/lib/fertilizerRenewalSync';
import {
    FertilizerManufacturingFLicenseRenewalApplication,
} from '@/sharedinterfaces/fertilizers/renewal/manufacturingFLicenseRenewal.interface';
import { FertilizersManufacturingFLicenseFormData } from '@/sharedinterfaces/fertilizers/manufacturing/fertilizerManufacturingFLicenseFormData';
import { FertilizersManufacturingA2LicenseFormData } from '@/sharedinterfaces/fertilizers/manufacturing/FertilizersManufacturingA2LicenseFormData';
import { findApplicationFormById } from '../applicationForm/applicationForm';
import { SubCategory, Type } from '@/sharedutilities/enum/type';
import { ManufacturingA2LicenseRenewalApplication } from '@/sharedinterfaces/fertilizers/renewal/manufacturingA2LicenseRenewal.interface';
import { ApplicationFormSearchParams } from '@/sharedinterfaces/additionalInterfaces/ApplicationFormSearchParams.interface';
import { preAuthorizeApplicant } from '../applicant/authorizeApplicant';
import { SeedsRenewalApplication } from '@/sharedinterfaces/seeds/renewal/renewalAmendment';
import { Level } from '@/sharedutilities/enum/level';
import { Category } from '@/sharedutilities/enum/category';
import { scheduleJobForSeedsLegacyMappingAlert } from '../cronJobSchedule/cronJobAction';
import { Kind } from '@/sharedinterfaces/additionalInterfaces/notifiedKind.interface';
import { NonNotifiedVarieties } from '@/sharedinterfaces/additionalInterfaces/nonNotifiedVarieties.interface';
import { SeedsDistrictFormData } from '@/sharedinterfaces/seeds/district/seedsDistrictFormData';
import { SourceCertificate } from '@/sharedinterfaces/additionalInterfaces/sourceCertificate.interface';
import { FertilizersWholesaleRenewalApplication } from '@/sharedinterfaces/fertilizers/renewal/fertilizersWholesaleRenewal.interface';
import { FertilizersWholesaleFormData } from '@/sharedinterfaces/fertilizers/wholesale/fertilizersWholesaleFormData.interface';
import { FertilizersRetailFormData } from '@/sharedinterfaces/fertilizers/retail/fertilizersRetailFormData.interface';
import { FertilizersRetailRenewalFormData } from '@/sharedinterfaces/fertilizers/renewal/fertilizersRetailRenewal.interface';

export const createLicense = async (level: string, application: Application, token: string) => {
    await preAuthorizeStaff(token);
    const updatedDate = new Date();
    const validity = new Date(updatedDate);
    validity.setFullYear(validity.getFullYear() + 5);
    validity.setDate(validity.getDate() - 1);

    const license = await prisma.license.create({
        data: {
            applicantId: application.applicantId,
            licenseData: application.formData as InputJsonValue,
            validity: validity, // added validity by default 5 years need to modify based on license type.
            licenseNumber: await generateApplicationLicenseNumber(application, updatedDate, level),
            status: FormStatus.IN_PROGRESS,
        },
    });
    if (license) {
        await prisma.application.update({
            where: { id: application.id },
            data: {
                existingLicenseId: license.id,
                // status: FormStatus.APPROVED,
            },
        });
    }
    return license;
};

export const createFertilizerLicense = async (level: string, application: Application, token: string) => {
    await preAuthorizeStaff(token);
    const updatedDate = new Date();
    const validity = new Date(updatedDate);
    validity.setFullYear(validity.getFullYear() + 5);

    const license = await prisma.license.create({
        data: {
            applicantId: application.applicantId,
            licenseData: application.formData as InputJsonValue,
            validity: validity, // added validity by default 5 years need to modify based on license type.
            licenseNumber: await generateApplicationLicenseNumber(application, updatedDate, level),
            status: FormStatus.IN_PROGRESS,
        },
    });
    if (license) {
        await prisma.application.update({
            where: { id: application.id },
            data: {
                existingLicenseId: license.id,
                //status: FormStatus.APPROVED
            },
        });
    }
    return license;
};

export const updateLicense = async (
    application: Application,
    token: string,
    isRenewal?: boolean,
    isFertilizerFlicense?: boolean
) => {
    await preAuthorizeStaff(token);
    const formData = application?.formData as unknown as SeedsFormDataType;
    if (!application.existingLicenseId) {
        throw new Error('Existing License Not Found');
    }
    const license = await findLicenseByID(application?.existingLicenseId);
    console.log('license in update *********************', license);
    // if (!license.validity) {
    //     throw new Error('Validity not found');
    // }
    const applicationForm = await findApplicationFormById(application.applicationFormId);

    const validity = license.validity ? new Date(license.validity) : null;
    console.log('validity before update *********************', validity);
    if (validity && applicationForm.department !== Department.FERTILIZERS) {
        validity.setFullYear(validity.getFullYear() + 5);
    }
    console.log('validity after update *********************', validity);
    // const applicationForm = await findApplicationFormById(application.applicationFormId);

    // Handle fertilizer F license renewal data synchronization
    let updatedLicenseData: InputJsonValue;
    if (isRenewal && isFertilizerFlicense && application.renewalData) {
        try {
            const originalLicenseData = license.licenseData as unknown as FertilizersManufacturingFLicenseFormData;
            const renewalData = application.renewalData as unknown as FertilizerManufacturingFLicenseRenewalApplication;

            // Sync the renewal data with original license data
            const syncedData = await updateLicenseWithRenewalData(originalLicenseData, renewalData.renewalFormData);
            updatedLicenseData = JSON.parse(JSON.stringify(syncedData))
        } catch (error) {
            console.error('Error syncing fertilizer renewal data:', error);
            throw new Error(`Failed to sync renewal data: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    } else if (isRenewal && application.renewalData) {
        let isA2License = applicationForm.subCategory === SubCategory.MANUFACTURING_A2_LICENSE;
        let isFertilizersWholesale = applicationForm.category === Category.WHOLESALE && applicationForm.department === Department.FERTILIZERS;
        let isFertilizersRetail = applicationForm.category === Category.RETAIL && applicationForm.department === Department.FERTILIZERS;
        const originalLicenseData = license.licenseData as unknown as FertilizersManufacturingA2LicenseFormData;
        if (isA2License) {
            const renewalData = (application.renewalData as unknown as ManufacturingA2LicenseRenewalApplication).renewalFormData;

            // Sync the renewal data with original license data
            const syncedData = await updateA2LicenseWithRenewalData(originalLicenseData, renewalData);
            updatedLicenseData = syncedData as unknown as InputJsonValue;
        } else if (isFertilizersWholesale) {
            const wholesaleLicenseData: FertilizersWholesaleFormData = JSON.parse(JSON.stringify(license.licenseData))
            const renewalData = (application.renewalData as unknown as FertilizersWholesaleRenewalApplication).renewalFormData;
            const syncedData = await updateWholesaleLicenseWithRenewalData(wholesaleLicenseData, renewalData);
            updatedLicenseData = syncedData as unknown as InputJsonValue;
        } else if (isFertilizersRetail) {
            const retailLicenseData: FertilizersRetailFormData = JSON.parse(JSON.stringify(license.licenseData))
            const renewalData: FertilizersRetailRenewalFormData = JSON.parse(JSON.stringify(application.renewalData)).renewalFormData;
            const syncedData = await updateRetailLicenseWithRenewalData(retailLicenseData, renewalData);
            updatedLicenseData = syncedData as unknown as InputJsonValue;

        }
        else if (applicationForm.department === Department.SEEDS) {
            const renewalData = (application.renewalData as unknown as SeedsRenewalApplication).formData;
            //const syncedRenewalDataWithLicense = updateSeedsRenewalData(originalLicenseData, renewalData);
            const licenseData = (license.licenseData as unknown as SeedsFormDataType);
            renewalData.legacyId = licenseData.legacyId;
            renewalData.isFirstRenewal = licenseData.isFirstRenewal;
            renewalData.isLegacyLicense = licenseData.isLegacyLicense;
            updatedLicenseData = renewalData as unknown as InputJsonValue;
        } else {
            updatedLicenseData = isRenewal ? (license.licenseData as InputJsonValue) : (application.formData as InputJsonValue);
        }
    } else {
        // For non-renewal or non-fertilizer F license, use existing logic
        updatedLicenseData = isRenewal ? (license.licenseData as InputJsonValue) : (application.formData as InputJsonValue);
    }
    const updatedlicense = await prisma.license.update({
        where: {
            id: license.id,
            isDeleted: false,
        },
        data: {
            applicantId: application.applicantId,
            licenseData: updatedLicenseData,
            validity: isRenewal ? validity : license.validity,
        },
    });
    if (updatedlicense) {
        await prisma.application.update({
            where: { id: application.id },
            data: {
                existingLicenseId: license.id,
                status: FormStatus.SUBMITTED,
            },
        });
    }
    return updatedlicense;
};
export const updateExistingNewLicense = async (application: Application, license: License) => {
    try {
        const updatedDate = new Date();
        const validity = new Date(updatedDate);
        validity.setFullYear(validity.getFullYear() + 5);
        validity.setDate(validity.getDate() - 1);
        const updatedlicense = await prisma.license.update({
            where: {
                id: license.id,
                isDeleted: false,
            },
            data: {
                applicantId: application.applicantId,
                licenseData: JSON.parse(JSON.stringify(application.formData)),
                validity: validity,
                createdTimeStamp: updatedDate,
                updatedTimeStamp: updatedDate,
            },
        });
        if (updatedlicense) {
            await prisma.application.update({
                where: { id: application.id },
                data: {
                    existingLicenseId: license.id,
                    status: FormStatus.SUBMITTED,
                },
            });
        }
        return updatedlicense;
    } catch (error) {
        console.log('Error updating existing license', error)
        throw error;
    }
}

export const createLicenseTemporarly = async (level: string, application: Application) => {
    const validity = new Date();
    validity.setFullYear(validity.getFullYear() + 5);
    const license = await prisma.license.create({
        data: {
            applicantId: application.applicantId,
            licenseData: application.formData as InputJsonValue,
            licenseNumber: await generateApplicationLicenseNumber(application, new Date(), level),
            validity: validity,
        },
    });
    if (license) {
        await prisma.application.update({
            where: { id: application.id },
            data: { existingLicenseId: license.id, status: FormStatus.APPROVED },
        });
    }
    return license;
};

export const findLicenseByID = async (id: string) => {
    const license = await prisma.license.findUnique({
        where: { id, isDeleted: false },
        include: { applications: { include: { applicationForm: true } } },
    });
    if (!license) {
        throw new Error('License not found');
    }
    return license;
};

export const findLicenseByApplicationId = async (applicationId: string, token?: string) => {
    if (token) {
        await preAuthorizeStaff(token);
    }
    const license = await prisma.license.findFirst({
        where: {
            applications: {
                some: {
                    id: applicationId,
                },
            },
            isDeleted: false,
        },
        include: {
            applications: {
                include: {
                    applicationForm: true,
                },
            },
        },
    });

    if (!license) {
        throw new Error('License not found');
    }
    return license;
};

export const isLateFeeRenewalByLicenseId = async (
  licenseId: string
): Promise<boolean> => {
  const license = await findLicenseByID(licenseId);

  if (!license.validity) {
    throw new Error('License validity date is missing');
  }

  const validity = new Date(license.validity);
  if (isNaN(validity.getTime())) {
    throw new Error('Invalid license validity date');
  }

  // Normalize validity date to UTC date-only (00:00:00)
  const validityUTC = Date.UTC(
    validity.getUTCFullYear(),
    validity.getUTCMonth(),
    validity.getUTCDate()
  );

  // Current date in UTC (date-only)
  const now = new Date();
  const currentUTC = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate()
  );

  const GRACE_PERIOD_DAYS = 30;
  const GRACE_PERIOD_MS = GRACE_PERIOD_DAYS * 24 * 60 * 60 * 1000;

  const gracePeriodEndUTC = validityUTC + GRACE_PERIOD_MS;

  return currentUTC > validityUTC && currentUTC <= gracePeriodEndUTC;
};

export const updateLicensebyLicenseId = async (license: License, status: FormStatus = FormStatus.APPROVED) => {
    const upadtedlicense = await prisma.license.update({
        where: {
            id: license.id,
            isDeleted: false,
        },
        data: {
            licenseData: license.licenseData as InputJsonValue,
            status
        },
    });
    return upadtedlicense;
};

export const getLicensesExpiringInDays = async (startDate: Date, endDate: Date) => {
    return await prisma.license.findMany({
        where: {
            validity: {
                gte: startDate,
                lte: endDate,
            },
        },
    });
};

export const getLicensesByGraceDayOffset = async (offsetInDays: number) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const targetValidityDate = new Date(today);
    targetValidityDate.setDate(today.getDate() - offsetInDays);

    return await prisma.license.findMany({
        where: {
            validity: {
                equals: targetValidityDate,
            },
        },
    });
};

export const getLicensesAfterGracePeriod = async () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const graceCutoffDate = new Date(today);
    graceCutoffDate.setDate(today.getDate() - 30);

    const licenses = await prisma.license.findMany({
        where: {
            validity: {
                lt: graceCutoffDate,
            },
            applications: {
                some: {
                    applicationForm: {
                        department: 'FERTILIZERS',
                    },
                },
            },
        },
    });

    return licenses;
};

export const createLegacyLicense = async (data: LegacyDataType, token: string, isFertilizers?: boolean) => {
    await preAuthorizeForLegacy(token, Privilege.PESTICIDES_LEGACY);
    console.log(data, 'data in createLegacyLicense');
    const exsitingLicense = await prisma.license.findFirst({
        where: {
            licenseData: {
                path: ['legacyId'],
                equals: data.id,
            },
        },
    });
    console.log(exsitingLicense, 'exsitingLicense - 11');
    if (exsitingLicense !== null) {
        console.log('if Loop exsitingLicense');
        let licenseData = JSON.parse(JSON.stringify(data.licenseData));
        if (licenseData) {
            licenseData.legacyId = data.id;
        }
        const updated = await prisma.license.update({
            where: {
                id: exsitingLicense.id,
            },
            data: {
                licenseData: licenseData as unknown as InputJsonValue,
                validity: data.dateOfValidity,
            },
        });
        return updated;
    } else {
        let validity;
        if (data.department === Department.SEEDS) {
            validity = data.dateOfValidity;
        } else {
            // For legacy fertilizers, use the original validity date as-is (don't add 5 years)
            validity = data.dateOfValidity || new Date();
            // Only add 5 years if dateOfValidity is not provided (shouldn't happen for legacy)
            if (!data.dateOfValidity) {
                validity.setFullYear(validity.getFullYear() + 5);
            }
        }
        let licenseData = JSON.parse(JSON.stringify(data.licenseData));
        if (licenseData) {
            licenseData.legacyId = data.id;
        }
        console.log(licenseData, 'licenseDatalicenseData');
        data.licenseData = JSON.parse(JSON.stringify(licenseData)); // update licenseData
        let licenseNumber;
        if (isFertilizers) {
            licenseNumber = data.licenseNumber;
        } else {
            licenseNumber = await generateLegacyLicenseNumber(JSON.parse(JSON.stringify(data)) as LegacyData);
        }
        const isPesticides: boolean = data.department === Department.PESTICIDES;
        const license = await prisma.license.create({
            data: {
                applicantId: data.applicantId ?? '',
                licenseData: JSON.parse(JSON.stringify(data.licenseData)) as InputJsonValue,
                validity: validity, // added validity by default 5 years need to modify based on license type.
                licenseNumber: licenseNumber ?? '',
                isDeleted: false,
                createdTimeStamp: isPesticides && data.dateOfLicenseIssue
                    ? new Date(data.dateOfLicenseIssue)
                    : data.dateOfLicenseIssue ?? new Date(),
            },
        });
        if (license) {
            await scheduleJobForSeedsLegacyMappingAlert(data?.licenseNumber ?? '', license);
        }
        return license;
    }
};

export const findLicenseByLicenseNumber = async (number: string) => {
    const license = await prisma.license.findFirst({
        where: { licenseNumber: number, isDeleted: false },
        include: { applications: { include: { applicationForm: true } } },
    });

    if (!license) {
        throw new Error('License not found');
    }

    return license;
};

export const getFertilizersDraftLicenses = async (
    applicationForm: ApplicationFormSearchParams,
    token: string
): Promise<ApplicationFormSearchParams[]> => {
    if (!applicationForm?.category) {
        return [];
    }

    await preAuthorizeApplicant(token);

    const applications = await prisma.application.findMany({
        where: {
            isDeleted: false,
            status: FormStatus.IN_PROGRESS,
        },
        include: {
            applicationForm: true,
        },
    });

    const filteredApplications = applications.filter((app) => {
        const form = app.applicationForm;
        if (!form) return false;

        return (
            form.department === applicationForm.department &&
            form.category === applicationForm.category &&
            form.type === applicationForm.type &&
            (!applicationForm.subCategory || form.subCategory === applicationForm.subCategory) &&
            (!applicationForm.level || form.level === applicationForm.level)
        );
    });

    // Map to DraftLicense[]
    return filteredApplications.map((app) => ({
        id: app.id,
        companyName: (app.formData as any)?.firmDetails?.firmName ?? (app.formData as any)?.businessDetails?.nameOfConcern ?? '',
        category: app.applicationForm?.category as Category ?? '',
        subCategory: app.applicationForm?.subCategory as SubCategory ?? '',
        status: app.status as FormStatusEnum | undefined,
        lasteUpdate: app.updatedTimeStamp ?? app.createdTimeStamp,
        level: app.applicationForm?.level as Level ?? '',
        type: app.applicationForm?.type as Type ?? '',
        department: app.applicationForm?.department as Department,
        referenceNo: app.referenceNo ?? "",
        applicantId: app.applicantId,
    }));
};


export const updateValidityForLicense = async (licenseId: string, validity: Date) => {
    const license = await prisma.license.update({
        where: { id: licenseId },
        data: { validity: validity },
    });
    return license;
};


export const searchSeedsLicensesByLicenseNumberOrFirmName = async (searchTerm: string, token: string): Promise<any[]> => {
    await preAuthorizeApplicant(token);

    const trimmed = searchTerm.trim();
    if (!trimmed) return [];

    const result: any[] = [];
    const seenLicenseNumbers = new Set<string>();

    const extractCrops = (
        formData: SeedsFormDataType,
        category: Category,
        subCategory: SubCategory,
        level: Level
    ): Array<{ name: string; varieties: string[] }> => {
        const crops: { name: string; varieties: string[] }[] = [];

        if (category === Category.MARKETING) {
            if (subCategory === SubCategory.NOTIFIED) {
                (formData?.notifiedKinds || []).forEach((k: Kind) => {
                    if (k.crop && k.variety) {
                        crops.push({ name: k.crop, varieties: [k.variety] });
                    }
                });
            } else if (subCategory === SubCategory.NON_NOTIFIED) {
                (formData?.nonNotifiedVarieties || []).forEach((v: NonNotifiedVarieties) => {
                    const crop = v.NameOfCrop;
                    const variety = v.nameOfVariety;
                    if (crop && variety) {
                        const existing = crops.find((c) => c.name === crop);
                        if (existing) {
                            existing.varieties.push(variety);
                        } else {
                            crops.push({ name: crop, varieties: [variety] });
                        }
                    }
                });
            } else if (subCategory === SubCategory.BOTH) {
                const cropMap = new Map<string, string[]>();

                (formData?.notifiedKinds || []).forEach((k: Kind) => {
                    if (k.crop && k.variety) {
                        const arr = cropMap.get(k.crop) || [];
                        arr.push(k.variety);
                        cropMap.set(k.crop, arr);
                    }
                });

                (formData?.nonNotifiedVarieties || []).forEach((v: NonNotifiedVarieties) => {
                    const crop = v.NameOfCrop;
                    const variety = v.nameOfVariety;
                    if (crop && variety) {
                        const arr = cropMap.get(crop) || [];
                        arr.push(variety);
                        cropMap.set(crop, arr);
                    }
                });

                cropMap.forEach((varieties, name) => {
                    crops.push({ name, varieties });
                });
            }
        } else if (level === Level.DISTRICT) {
            ((formData as SeedsDistrictFormData)?.sourceCertificateDetails || []).forEach((s: SourceCertificate) => {
                if (s.cropKind) {
                    s.cropKind.forEach((crop) => {
                        crops.push({ name: crop, varieties: [''] });
                    });
                }
            });
        }

        return crops;
    };

    const activeLicenses = await prisma.license.findMany({
        where: {
            isDeleted: false,
            applications: {
                some: {
                    isDeleted: false,
                    applicationForm: {
                        department: Department.SEEDS,
                        level: Level.STATE,
                    },
                },
            },
            OR: [
                { licenseNumber: { contains: trimmed, mode: 'insensitive' } },
                {
                    licenseData: {
                        path: ['firmDetails', 'firmName'],
                        string_contains: trimmed,
                        mode: 'insensitive',
                    },
                },
            ],
        },
        include: {
            applications: {
                where: { isDeleted: false },
                include: { applicationForm: true },
                take: 1,
            },
        },
    });

    for (const lic of activeLicenses) {
        if (!lic.licenseNumber || seenLicenseNumbers.has(lic.licenseNumber)) continue;
        seenLicenseNumbers.add(lic.licenseNumber);

        const app = lic.applications[0];
        const formData = (app?.formData as unknown as SeedsFormDataType) ?? (lic.licenseData as unknown as SeedsFormDataType);
        const category = app?.applicationForm?.category as Category;
        const subCategory = app?.applicationForm?.subCategory as SubCategory;
        const level = app?.applicationForm?.level as Level;

        const firmName = (lic.licenseData as unknown as SeedsFormDataType)?.firmDetails?.firmName ?? '';
        const crops = extractCrops(formData, category, subCategory, level);

        result.push({
            id: lic.id,
            licenseNumber: lic.licenseNumber,
            firmName,
            saleAddress: (lic.licenseData as unknown as SeedsFormDataType)?.saleAddress ?? null,
            category,
            subCategory,
            validity: lic.validity,
            source: 'active' as const,
            crops,
            application: {
                id: app?.id,
                formData,
                status: app?.status,
                referenceNo: app?.referenceNo,
            },
        });
    }

    const legacyData = await prisma.legacyData.findMany({
        where: {
            department: Department.SEEDS,
            level: Level.STATE,
            isDeleted: false,
            OR: [
                { licenseNumber: { contains: trimmed, mode: 'insensitive' } },
                { oldLicenseNumber: { contains: trimmed, mode: 'insensitive' } },
                {
                    licenseData: {
                        path: ['firmDetails', 'firmName'],
                        string_contains: trimmed,
                        mode: 'insensitive',
                    },
                },
            ],
        },
    });

    for (const legacy of legacyData) {
        const licenseNumber = legacy.licenseNumber;
        if (licenseNumber && seenLicenseNumbers.has(licenseNumber)) continue;
        if (licenseNumber) seenLicenseNumbers.add(licenseNumber);

        const data = typeof legacy.licenseData === 'string' ? JSON.parse(legacy.licenseData) : legacy.licenseData;
        const firmName = data?.firmDetails?.firmName ?? null;
        const crops = extractCrops(data, legacy.category as Category, legacy.subCategory as SubCategory, legacy.level as Level);

        result.push({
            id: legacy.id,
            licenseNumber,
            oldLicenseNumber: legacy.oldLicenseNumber,
            firmName,
            saleAddress: data?.saleAddress ?? null,
            category: legacy.category,
            subCategory: legacy.subCategory,
            validity: legacy.dateOfValidity,
            source: 'legacy' as const,
            crops,
            application: {
                formData: data,
                status: 'APPROVED',
                referenceNo: licenseNumber,
            },
        });
    }

    return result;
};