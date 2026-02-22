'use server'
import { preAuthorizeApplicant } from '@/actions/applicant/authorizeApplicant';
import { prisma } from "../../../../../lib/prisma";
import { mapApplicationToPesticideFormulationsApplication } from '../../pesticideApplicationMapper';
import { findApplicationByID } from '@/actions/application/application';
import { PesticidesFormulationsApplication } from '@/sharedinterfaces/pesticides/manufacturing/pesticidesFormulationsApplication.interface';

export const updatePesticideFormulationsApplication = async (id: string, data: PesticidesFormulationsApplication, token: string) => {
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
        return mapApplicationToPesticideFormulationsApplication(updatedApplication);
    } catch (error) {
        console.error("Update Error:", error);
        throw new Error("Failed to update application: " + (error instanceof Error ? error.message : ""));
    }

}

export const findPesticideFormulationsApplicationById = async (id: string, token: string) => {
    await preAuthorizeApplicant(token);
    const application = await findApplicationByID(id)
    return mapApplicationToPesticideFormulationsApplication(application);
};
