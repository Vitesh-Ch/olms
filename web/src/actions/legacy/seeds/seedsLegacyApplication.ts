'use server';

import { Category, Department, FormStatus, Jurisdiction, Level, Prisma, Type } from '@prisma/client';
import { LegacySeedsDetails } from '@/sharedinterfaces/legacy/legacy.interface';
import { SubCategory } from '@/sharedutilities/enum/type';
import { prisma } from '../../../../lib/prisma';
import { mapApplicationToSeedsLegacyApplication } from './seedsLegacyApplicationMapper';
import { preAuthorizeForLegacy } from '@/actions/admin/authorizeAdmin';
import { Privilege } from '@/sharedinterfaces/auth/role.interface';
import { createApplicant, getApplicantByMobileNumber } from '@/actions/applicant/applicant';
import { checkLicenseDuplication } from '@/actions/utils/generateRefNumber';
import { ERROR_MESSAGES } from '@/actions/utils/error/errorConstants';
import { LegacyStatus } from '@/sharedinterfaces/staff/staff.interface';
import { createLegacyLicense } from '@/actions/license/license';
import { SeedsFormDataType } from '@/sharedinterfaces/seeds/seedsTypes';
import { update } from 'lodash';
import { Document } from '@/sharedinterfaces/document/document.interface';
export const createLegacySeed = async (data: LegacySeedsDetails, token: string) => {
    await preAuthorizeForLegacy(token, Privilege.SEEDS_LEGACY);
    const placeOfSale = data.licenseData.saleAddress;
    if (!placeOfSale || !placeOfSale.district || !placeOfSale.subDivision || !placeOfSale.mmc) {
        throw new Error('Place of Sale is required');
    }
    try {
        const licenseConfirmation = await checkLicenseDuplication(data.licenseNumber ?? '', data.department);
        data.licenseData.isLegacyLicense = false;
        data.licenseData.isFirstRenewal = false;
        if (!licenseConfirmation.success) {
            return {
                success: false,
                error: { message: licenseConfirmation?.error?.message ?? '' },
            };
        } else {
            console.log("dates@@@", data.dateOfLicenseIssue, data.dateOfValidity);
            const legacy = await prisma.legacyData.create({
                data: {
                    licenseNumber: data.licenseNumber,
                    department: data.department as Department,
                    category: data.category as Category,
                    level: data.level as Level,
                    subCategory: data.subCategory as SubCategory,
                    dateOfLicenseIssue: data.dateOfLicenseIssue,
                    dateOfValidity: data.dateOfValidity,
                    licenseData: JSON.parse(JSON.stringify(data.licenseData)),
                    documentUpload: JSON.parse(JSON.stringify(data.documentUpload)),
                    mandalCode: placeOfSale.mmc,
                    districtCode: placeOfSale.district,
                    divisionCode: placeOfSale.subDivision,
                    status: data.status,
                },
            });
            return mapApplicationToSeedsLegacyApplication(legacy);
        }
    } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code == 'P2002') {
            return {
                success: false,
                error: { message: ERROR_MESSAGES.LICENSE_NUMBER_ALREADY_EXISTS(data?.licenseNumber ?? '', data.department) },
            };
        }
        return {
            success: false,
            error: { message: ERROR_MESSAGES.SEEDS_LEGACY_FAILED(error instanceof Error ? error.message : 'Unknown error') },
        };
    }
};

// Get all records with pagination
export const getAllLegacySeeds = async (page: number, perPage: number, token: string, searchTerm?: string) => {
    await preAuthorizeForLegacy(token, Privilege.SEEDS_LEGACY);

    const skip = (page - 1) * perPage;

    const baseWhere = {
        isDeleted: false,
        department: Department.SEEDS,
    };

    let whereClause: any = baseWhere;

    if (searchTerm?.trim()) {
        const q = searchTerm.trim();
        const lowerQ = q.toLowerCase();

        const orConditions: any[] = [
            {
                licenseNumber: {
                    contains: q,
                    mode: 'insensitive',
                },
            },
            {
                licenseData: {
                    path: ['firmDetails', 'firmName'],
                    string_contains: q,
                    mode: 'insensitive'
                },
            },
        ];

        if ('approved'.includes(lowerQ) || 'completed'.includes(lowerQ)) {
            orConditions.push({ status: { equals: LegacyStatus.COMPLETED } });
        }

        if ('pending'.includes(lowerQ)) {
            orConditions.push({ status: { equals: LegacyStatus.PENDING } });
        }

        whereClause = {
            AND: [
                baseWhere,
                {
                    OR: orConditions,
                },
            ],
        };
    }

    const totalFilteredItems = await prisma.legacyData
        .findMany({
            where: whereClause,
            select: { id: true },
        })
        .then((rows) => rows.length);

    const records = await prisma.legacyData.findMany({
        where: whereClause,
        skip,
        take: perPage,
        orderBy: { createdTimeStamp: 'desc' },
    });

    const data = records.map((data) => {
        return mapApplicationToSeedsLegacyApplication(data);
    });
    const totalPages = Math.ceil(totalFilteredItems / perPage);

    return {
        data,
        totalItems: totalFilteredItems,
        page,
        perPage,
        totalPages,
    };
};

// Get by ID
export const getLegacySeedById = async (id: string, token: string) => {
    await preAuthorizeForLegacy(token, Privilege.SEEDS_LEGACY);
    const data = await prisma.legacyData.findUnique({
        where: { id, isDeleted: false },
    });
    if (!data) {
        throw new Error('Data not found');
    }
    return mapApplicationToSeedsLegacyApplication(data);
};

export const updateLegacySeed = async (id: string, data: Partial<LegacySeedsDetails>, token: string) => {
    await preAuthorizeForLegacy(token, Privilege.SEEDS_LEGACY);
    let applicant;
    if (data.licenseData?.applicantDetails) {
        applicant = await getApplicantByMobileNumber(data.licenseData.applicantDetails.mobileNumber);
        if (!applicant) {
            applicant = await createApplicant(data.licenseData.applicantDetails);
        }
    }

    const UpdateLegacyData = await prisma.legacyData.update({
        where: { id },
        data: {
            licenseNumber: data.licenseNumber,
            dateOfLicenseIssue: data.dateOfLicenseIssue,
            dateOfValidity: data.dateOfValidity,
            licenseData: JSON.parse(JSON.stringify(data.licenseData)),
            documentUpload: JSON.parse(JSON.stringify(data.documentUpload)),
            status: data.status,
            applicantId: applicant?.id ?? undefined,
        },
    });
    if (UpdateLegacyData.status === LegacyStatus.COMPLETED) {
        (UpdateLegacyData.licenseData as unknown as SeedsFormDataType).isLegacyLicense = true;
        (UpdateLegacyData.licenseData as unknown as SeedsFormDataType).isFirstRenewal = false;
        // (UpdateLegacyData.licenseData as unknown as SeedsFormDataType).licenseDoc = {} as Document//initilization of license doc previously it is undefined
        (UpdateLegacyData.licenseData as unknown as SeedsFormDataType).licenseDoc = JSON.parse(JSON.stringify(UpdateLegacyData.documentUpload)) as Document
        console.log('license data afert adding the license doc', JSON.stringify(UpdateLegacyData.licenseData, null, 2))
        await createLegacyLicense(JSON.parse(JSON.stringify(UpdateLegacyData)), token, false);
    }
    return UpdateLegacyData as unknown as LegacySeedsDetails;
};

export async function softDeleteLegacyData(id: string, token: string) {
    await preAuthorizeForLegacy(token, Privilege.SEEDS_LEGACY);
    const licenseRecord = await prisma.license.findFirst({
        where: {
            licenseData: {
                path: ['legacyId'],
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

export const checkLegacyAmendment = async (id: string) => {
    const applications = await prisma.application.findMany({
        where: {
            existingLicenseId: id,
            isDeleted: false,
            applicationForm: {
                type: Type.AMENDMENT,
            },
            status: FormStatus.APPROVED,
        },
    });
    if (applications.length > 0) {
        return true;
    }
    return false;
};
