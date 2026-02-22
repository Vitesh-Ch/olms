'use server'
import { preAuthorizeApplicant } from "@/actions/applicant/authorizeApplicant";
import { prisma } from "../../../../../../lib/prisma";
import { mapApplicationToSeedsStateNonNotifiedApplication } from "@/actions/seeds/seedsApplicationMapper";
import { SeedsStateNonNotifiedApplication } from "@/sharedinterfaces/seeds/state/seedsStateNonNotifiedApplication";
import { checkforSubmittedAmendments } from "@/actions/amendment/amendment";

export const updateSeedsStateNonNotifiedAmendment = async (id: string, data: SeedsStateNonNotifiedApplication, token: string) => {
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
        return mapApplicationToSeedsStateNonNotifiedApplication(updatedAmendment);
    } catch (error) {
        return {
            success: false,
            error: new Error("Failed to update application: " + (error instanceof Error ? error.message : ""))
        };
    }
};