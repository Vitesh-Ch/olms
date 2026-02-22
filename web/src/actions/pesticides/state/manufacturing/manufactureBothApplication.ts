'use server'

import { preAuthorizeApplicant } from '@/actions/applicant/authorizeApplicant';
import { prisma } from "../../../../../lib/prisma";
import { PesticidesBothApplication } from '@/sharedinterfaces/pesticides/manufacturing/pesticdesBothApplication.interface'
import { findApplicationByID } from '@/actions/application/application';
import { mapApplicationToPesticidesBothApplication } from '../../pesticideApplicationMapper';

export const updatePesticideBothApplication = async (id: string, data: PesticidesBothApplication, token: string) => {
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
        return mapApplicationToPesticidesBothApplication(updatedApplication);
    } catch (error) {
        console.error("Update Error:", error);
        throw new Error("Failed to update application: " + (error instanceof Error ? error.message : ""));
    }

}

export const findPesticideBothApplicationById = async (id: string, token: string) => {
    await preAuthorizeApplicant(token);
    const application = await findApplicationByID(id)
    return mapApplicationToPesticidesBothApplication(application);
};
