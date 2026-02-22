'use server'

import { preAuthorizeApplicant } from '@/actions/applicant/authorizeApplicant';
import { findApplicationByID } from '@/actions/application/application';
import { prisma } from '../../../../../../lib/prisma';
import { ApPesticideMarketingOwnProductsApplication } from "../../../../../../../mobile/shared/interfaces/pesticides/marketing/own-products-AP/ApPesticideMarketingOwnProductsApplication.interface"
import { mapApplicationToPesticideMarketingOwnProductsApplication } from '../../../pesticideApplicationMapper';

export const updatePesticideMarketingOwnProductsApplication = async (id: string, data: ApPesticideMarketingOwnProductsApplication, token: string) => {
    await preAuthorizeApplicant(token);
    try {
        const updatedApplication = await prisma.application.update({
            where: { id },
            data: {
                applicantId: data.applicantId,
                applicationFormId: data.applicationFormId,
                jurisdictionId: data.jurisdictionId,
                formData: JSON.parse(JSON.stringify(data.formData)),
                amendmentData: JSON.parse(JSON.stringify(data.amendmentData)),
                department: data.department,
                status: data.status,
                referenceNo: data.referenceNo,
                updatedTimeStamp: new Date(),
                isDeleted: data.isDeleted ?? false,
                existingLicenseId: data.existingLicenseId ? data.existingLicenseId : null,
            }
        });
        return mapApplicationToPesticideMarketingOwnProductsApplication(updatedApplication);
    } catch (error) {
        console.error("Update Error:", error);
        throw new Error("Failed to update application: " + (error instanceof Error ? error.message : ""));
    }

}

export const findPesticideMarketingOwnProductsApplicationById = async (id: string, token: string) => {
    await preAuthorizeApplicant(token);
    const application = await findApplicationByID(id)
    return mapApplicationToPesticideMarketingOwnProductsApplication(application);
};
