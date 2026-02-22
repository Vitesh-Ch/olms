'use server';
import { preAuthorizeApplicant } from "@/actions/applicant/authorizeApplicant";
import { PesticidesApplication, SeedsApplicationType, SeedsFormDataType } from "@/sharedinterfaces/seeds/seedsTypes";
import { prisma } from "../../../../lib/prisma";
import { mapApplicationToPesticidesRenewal } from "@/actions/pesticides/pesticideApplicationMapper";
import { findApplicationByID } from "@/actions/application/application";
import { mapApplicationToSeedsRenewalApplication } from "@/actions/seeds/seedsApplicationMapper";
import { ApplicationFormSearchParams } from "@/sharedinterfaces/additionalInterfaces/ApplicationFormSearchParams.interface";
import { Department } from "@/sharedutilities/enum/department";
import { isRenewalApproved } from "@/actions/amendment/amendment";
import { findApplicationForm } from "@/actions/applicationForm/applicationForm";
import { getApplicantById } from "@/actions/applicant/applicant";
import { findLicenseByID } from "@/actions/license/license";
import { generateApplicationReferenceNumber } from "@/actions/utils/generateRefNumber";
import { FormStatus, Type } from "@prisma/client";

export const updateSeedsRenewalApplication = async (id: string, data: SeedsApplicationType, token: string) => {
    
    await preAuthorizeApplicant(token);
    const updatedAmendment = await prisma.application.update({
        where: { id: id },
        data: {
            applicantId: data.applicantId,
            jurisdictionId: data.jurisdictionId,
            formData: JSON.parse(JSON.stringify(data.formData)),
            department: data.department,
            status: data.status,
            referenceNo: data.referenceNo,
            renewalData: JSON.parse(JSON.stringify(data.renewalData)),
            updatedTimeStamp: new Date(),
            isDeleted: data.isDeleted ?? false
        }
    });
     return mapApplicationToSeedsRenewalApplication(updatedAmendment);
};

export const findSeedsRenewalApplicationById = async (id: string, token: string) => {
    await preAuthorizeApplicant(token);
    const application = await findApplicationByID(id)
    return mapApplicationToSeedsRenewalApplication(application);
};

export const createRenewal = async (searchParams: ApplicationFormSearchParams, token: string) => {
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
    if (searchParams.department === Department.SEEDS) {
        const lastUpdatedAmendment = await findLastUpdatedRenewal(searchParams.licenseId);
        if (lastUpdatedAmendment) {
            return lastUpdatedAmendment;
        }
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


export const findLastUpdatedRenewal = async (licenseId: string) => {
    const application = await prisma.application.findFirst({
        where: {
            existingLicenseId: licenseId,
            isDeleted: false,
            status: FormStatus.IN_PROGRESS,
            applicationForm: {
                type: Type.RENEWAL,
            }
        },
        include: {
            applicationForm: true,
        },
        orderBy: {
            createdTimeStamp: 'desc',
        }
    });
    return application;
}

export const findLastUpdatedAmendment = async (licenseId: string) => {
    const application = await prisma.application.findFirst({
        where: {
            existingLicenseId: licenseId,
            isDeleted: false,
            status: FormStatus.IN_PROGRESS,
            applicationForm: {
                type: Type.AMENDMENT,
            }
        },
        include: {
            applicationForm: true,
        },
        orderBy: {
            createdTimeStamp: 'desc',
        }
    });
    return application;
}