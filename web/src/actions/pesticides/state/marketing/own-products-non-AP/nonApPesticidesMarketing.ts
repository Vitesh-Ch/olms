'use server'

import { preAuthorizeApplicant } from '@/actions/applicant/authorizeApplicant';
import { findApplicationByID } from '@/actions/application/application';
import { prisma } from '../../../../../../lib/prisma';
import { mapApplicationToPesticideMarketingNonApApplication } from '../../../pesticideApplicationMapper';
import { NonApPesticidesMarketingOwnProductsApplication } from '@/sharedinterfaces/pesticides/marketing/own-products-non-AP/nonApPesticidesMarketingOwnProductsApplication.interface'

export const updatePesticideMarketingOwnProductsNonApApplication = async (id: string, data: NonApPesticidesMarketingOwnProductsApplication, token: string) => {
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
                 amendmentData: JSON.parse(JSON.stringify(data.amendmentData)),
            }
        });
        return mapApplicationToPesticideMarketingNonApApplication(updatedApplication);
    } catch (error) {
        console.error("Update Error:", error);
        throw new Error("Failed to update application: " + (error instanceof Error ? error.message : ""));
    }

}

export const findPesticideMarketingOwnProductsNonApApplicationById = async (id: string, token: string) => {
    await preAuthorizeApplicant(token);
    const application = await findApplicationByID(id)
    return mapApplicationToPesticideMarketingNonApApplication(application);
};
