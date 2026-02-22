'use server'
import { preAuthorizeApplicant } from "@/actions/applicant/authorizeApplicant";
import { prisma } from "../../../../../../lib/prisma";
import { mapApplicationToPesticideFormulationsApplication, mapApplicationToPesticidesTechnicalApplication } from "@/actions/pesticides/pesticideApplicationMapper";
import { PesticidesTechnicalApplication } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesTechnicalApplication.interface";
import { checkforSubmittedAmendments } from "@/actions/amendment/amendment";
import { ERROR_MESSAGES } from "@/actions/utils/error/errorConstants";


export const updateManufacturingTechnicals = async (id: string, data: PesticidesTechnicalApplication, token: string) => {
    try {
        await preAuthorizeApplicant(token);
        if (data.amendmentData) {
            const isAmendmentSubmitted = await checkforSubmittedAmendments(data.existingLicenseId ?? '', data.amendmentData?.firmType ?? '');
            if (isAmendmentSubmitted?.message) {
                return {
                    success: false, error: { message: isAmendmentSubmitted.message }
                }
            }
        }
        const updatedAmendment = await prisma.application.update({
            where: { id: id },
            data: {
                applicantId: data.applicantId,
                jurisdictionId: data.jurisdictionId,
                formData: JSON.parse(JSON.stringify(data.formData)),
                department: data.department,
                status: data.status,
                referenceNo: data.referenceNo,
                amendmentData: JSON.parse(JSON.stringify(data.amendmentData)),
                updatedTimeStamp: new Date(),
                isDeleted: data.isDeleted ?? false
            }
        });
        return mapApplicationToPesticidesTechnicalApplication(updatedAmendment);
    }
    catch (error) {
        return {
            success: false,
            error: { message: ERROR_MESSAGES.APPLICATION_UPDATE_FAILED(error instanceof Error ? error.message : '') }
        };
    }
};