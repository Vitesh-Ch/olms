'use server';
import { ApplicationFormSearchParams } from '@/sharedinterfaces/additionalInterfaces/ApplicationFormSearchParams.interface';
import { preAuthorizeApplicant } from '../applicant/authorizeApplicant';
import { findApplicationForm } from '../applicationForm/applicationForm';
import { getApplicantById } from '../applicant/applicant';
import { findLicenseByID } from '../license/license';
import { generateApplicationReferenceNumber } from '../utils/generateRefNumber';
import { prisma } from '../../../lib/prisma';
import { FormStatus } from '@prisma/client';
import { Department } from '@/sharedutilities/enum/department';
import { Category } from '@/sharedutilities/enum/category';
import { Level } from '@/sharedutilities/enum/level';
import { FormType, SubCategory, Type } from '@/sharedutilities/enum/type';
import { AmendmentSnapShot, AmendmentType, SeedsFormDataType } from '@/sharedinterfaces/seeds/seedsTypes';
import { ERROR_MESSAGES } from '../utils/error/errorConstants';
import { IdType } from '@/sharedutilities/enum/idType';
import { Application } from '@/sharedinterfaces/application/Application.interface';

export const createAmendment = async (searchParams: ApplicationFormSearchParams, token: string) => {
    await preAuthorizeApplicant(token);
    if (
        !searchParams.department ||
        !searchParams.level ||
        !searchParams.category ||
        !searchParams.type ||
        !searchParams.applicantId ||
        !searchParams.licenseId
    ) {
        throw new Error('Missing required search parameters');
    }
    const applicationForm = await findApplicationForm(searchParams);
    await getApplicantById(searchParams.applicantId);
    const license = await findLicenseByID(searchParams.licenseId);
    let referenceNo = '';
    if (searchParams.department !== Department.FERTILIZERS) {
        referenceNo = await generateApplicationReferenceNumber(searchParams);
    }
    const isFirstRenewal = await isRenewalApproved(searchParams.licenseId);
    (license.licenseData as unknown as SeedsFormDataType).isFirstRenewal = isFirstRenewal;
    return await prisma.application.create({
        data: {
            applicantId: searchParams.applicantId,
            applicationFormId: applicationForm.id,
            department: searchParams.department,
            formData: JSON.parse(JSON.stringify(license.licenseData)),
            status: FormStatus.IN_PROGRESS,
            existingLicenseId: searchParams.licenseId,
            referenceNo: referenceNo,
        },
    });
};

export const createAmendmentForLegacy = async (searchParams: ApplicationFormSearchParams, token: string) => {
    await preAuthorizeApplicant(token);
    if (
        !searchParams.department ||
        !searchParams.category ||
        !searchParams.type ||
        !searchParams.applicantId ||
        !searchParams.licenseId
    ) {
        throw new Error('Missing required search parameters');
    }
    if (searchParams.department !== Department.SEEDS) {
        if (searchParams.category === Category.MANUFACTURING || searchParams.category === Category.RETAIL) {
            searchParams.level = Level.STATE;
        } else if (
            searchParams.subCategory === SubCategory.WHOLESALE_DISTRICT ||
            searchParams.subCategory === SubCategory.WHOLESALE_DIVISIONAL ||
            searchParams.category === Category.INSECTICIDE_LICENSE ||
            searchParams.category === Category.COMMERCIAL_PCO_NON_FUMIGATION
        ) {
            searchParams.level = Level.DISTRICT;
        } else {
            searchParams.level = Level.STATE;
        }
    }
    let referenceNo = '';
    if (searchParams.department !== Department.FERTILIZERS) {
        referenceNo = await generateApplicationReferenceNumber(searchParams);
    }
    const res = await getApplicantById(searchParams.applicantId);
    const license = await findLicenseByID(searchParams.licenseId);
    // const referenceNo = await generateApplicationReferenceNumber(searchParams);
    const applicationForm = await findApplicationForm(searchParams);
    console.log(applicationForm, 'applicationForm');
    return await prisma.application.create({
        data: {
            applicantId: searchParams.applicantId,
            department: searchParams.department,
            applicationFormId: applicationForm.id,
            formData: JSON.parse(JSON.stringify(license.licenseData)),
            status: FormStatus.IN_PROGRESS,
            existingLicenseId: searchParams.licenseId,
            referenceNo: referenceNo,
        },
    });
};
export const checkforSubmittedAmendments = async (
    licenseId: string,
    firmType: string
): Promise<CheckAmendmentResult | undefined> => {
    if (!licenseId || !firmType) return;

    try {
        const applications = await prisma.application.findMany({
            where: {
                existingLicenseId: licenseId,
                isDeleted: false,
                status: 'SUBMITTED',
                applicationForm: {
                    type: 'AMENDMENT',
                },
            },
        });

        const duplicateFound = applications?.some((application) => {
            const amendment = application?.amendmentData as unknown as AmendmentSnapShot;
            return amendment?.firmType === firmType;
        });

        if (duplicateFound) {
            return {
                message: ERROR_MESSAGES.AMENDMENT_ALREADY_EXISTS(firmType),
            };
        } else {
            return;
        }
    } catch (error) {
        return {
            message: ERROR_MESSAGES.INTERNAL_CHECK_ERROR,
        };
    }
};

export interface CheckAmendmentResult {
    message: string;
    code?: string;
}

export const isRenewalApproved = async (licenseId: string) => {
    const application = await prisma.application.findFirst({
        where: {
            existingLicenseId: licenseId,
            isDeleted: false,
            status: FormStatus.APPROVED,
            applicationForm: {
                type: Type.RENEWAL,
            },
        },
    });
    if (application) {
        return false;
    }
    return true;
};

export const findAllInProgressAmendment = async (licenseId: string) => {
    const applications = await prisma.application.findMany({
        where: {
            existingLicenseId: licenseId,
            isDeleted: false,
            status: FormStatus.IN_PROGRESS,
            applicationForm: { type: Type.AMMENDMENT },
        },
    });
    return applications;
};
