'use server'
import { preAuthorizeApplicant } from '@/actions/applicant/authorizeApplicant';
import { prisma } from "../../../../../lib/prisma";
import { mapApplicationToBioPesticidesApplication } from '../../pesticideApplicationMapper';
import { findApplicationByID } from '@/actions/application/application';
import { BioPesticidesApplication } from '@/sharedinterfaces/pesticides/bioPesticides/bioPesticidesApplication.interface';
import { checkforSubmittedAmendments } from '@/actions/amendment/amendment';
import { ERROR_MESSAGES } from '@/actions/utils/error/errorConstants';

export const updateBioPesticidesApplication = async (id: string, data: BioPesticidesApplication, token: string) => {
    await preAuthorizeApplicant(token);
    try {
        if (data.amendmentData) {
            const isAmendmentSubmitted = await checkforSubmittedAmendments(data.existingLicenseId ?? '', data.amendmentData?.firmType ?? '');
            if (isAmendmentSubmitted?.message) {
                return {
                    success: false, error: { message: isAmendmentSubmitted.message }
                }
            }
        }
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
                amendmentData: JSON.parse(JSON.stringify(data.amendmentData)),
            }
        });
        return mapApplicationToBioPesticidesApplication(updatedApplication);
    } catch (error) {
        return {
            success: false,
            error: { message: ERROR_MESSAGES.APPLICATION_UPDATE_FAILED(error instanceof Error ? error.message : '') }
        };
    }
}

export const findBioPesticidesApplicationById = async (id: string, token: string) => {
    await preAuthorizeApplicant(token);
    const application = await findApplicationByID(id)
    return mapApplicationToBioPesticidesApplication(application);
};
