'use server';
import { preAuthorizeApplicant } from '@/actions/applicant/authorizeApplicant';
import { prisma } from '../../../../../lib/prisma';

import { findApplicationByID } from '@/actions/application/application';
import { InsecticideApplication } from '@/sharedinterfaces/pesticides/insecticide/insecticideApplication.interface';
import { mapApplicationToInsecticideApplication } from '../../pesticideApplicationMapper';
import { checkforSubmittedAmendments } from '@/actions/amendment/amendment';
import { ERROR_MESSAGES } from '@/actions/utils/error/errorConstants';

export const updateInsecticideApplication = async (id: string, data: InsecticideApplication, token: string) => {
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
                amendmentData: JSON.parse(JSON.stringify(data.amendmentData)),
                department: data.department,
                status: data.status,
                referenceNo: data.referenceNo,
                updatedTimeStamp: new Date(),
                isDeleted: data.isDeleted ?? false,
            },
        });
        return mapApplicationToInsecticideApplication(updatedApplication);
    } catch (error) {
        return {
            success: false,
            error: { message: ERROR_MESSAGES.APPLICATION_UPDATE_FAILED(error instanceof Error ? error.message : '') }
        };
    }
};

export const findInsecticideApplicationById = async (id: string, token: string) => {
    await preAuthorizeApplicant(token);
    const application = await findApplicationByID(id);
    return mapApplicationToInsecticideApplication(application);
};
