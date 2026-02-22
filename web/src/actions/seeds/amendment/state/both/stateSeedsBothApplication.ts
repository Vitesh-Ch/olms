'use server'
import { preAuthorizeApplicant } from "@/actions/applicant/authorizeApplicant";
import { SeedsStateBothApplication } from "@/sharedinterfaces/seeds/state/both/seedsStateBothApplication.interface";
import { prisma } from "../../../../../../lib/prisma";
import { mapApplicationToSeedsStateBothApplication } from "@/actions/seeds/seedsApplicationMapper";
import { checkforSubmittedAmendments } from "@/actions/amendment/amendment";

export const updateSeedsStateBothAmendment = async (id: string, data: SeedsStateBothApplication, token: string) => {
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
        return mapApplicationToSeedsStateBothApplication(updatedAmendment);
    } catch (error) {
        return {
            success: false,
            error: new Error("Failed to update application: " + (error instanceof Error ? error.message : "Unknown error"))
        };
    }
};
