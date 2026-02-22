'use server'
import { preAuthorizeApplicant } from '@/actions/applicant/authorizeApplicant';
import { prisma } from "../../../../../lib/prisma";
import { mapApplicationToPesticidesTechnicalApplication } from '../../pesticideApplicationMapper';
import { findApplicationByID } from '@/actions/application/application';
import { PesticidesTechnicalApplication } from '@/sharedinterfaces/pesticides/manufacturing/pesticidesTechnicalApplication.interface';

export const updatePesticideTechnicalApplication = async (id: string, data: PesticidesTechnicalApplication, token: string) => {
    await preAuthorizeApplicant(token);
    try {
        const updatedApplication = await prisma.application.update({
            where: { id },
            data: {
                applicantId: data.applicantId,
                applicationFormId: data.applicationFormId,
                jurisdictionId: data.jurisdictionId,
                formData: JSON.parse(JSON.stringify(data.formData)),
                department: data.department,
                status: data.status,
                referenceNo: data.referenceNo,
                updatedTimeStamp: new Date(),
                isDeleted: data.isDeleted ?? false,
                existingLicenseId: data.existingLicenseId ? data.existingLicenseId : null,
            }
        });
        return mapApplicationToPesticidesTechnicalApplication(updatedApplication);
    } catch (error) {
        console.error("Update Error:", error);
        throw new Error("Failed to update application: " + (error instanceof Error ? error.message : ""));
    }

}

export const findPesticideTechnicalApplicationById = async (id: string, token: string) => {
    await preAuthorizeApplicant(token);
    const application = await findApplicationByID(id)
    return mapApplicationToPesticidesTechnicalApplication(application);
};
