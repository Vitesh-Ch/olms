'use server';

import { updateApplicationById } from '@/actions/application/db/queries';
import { FormStatus } from '@/sharedutilities/enum/formStatus';
import { processApplicationStatusSmsForApplicant } from '../utils/sms/smsTemplateDetails';
import { findLicenseByID } from '../license/license';
import { Application } from '@prisma/client';
import { findApplicationFormById } from '../applicationForm/applicationForm';
import { generateFertilizerRefernceNumber } from '../sign/signWithOtp';
import { Department } from '@/sharedutilities/enum/department';

/**
 * Handles the submission of an amendment.
 *
 * @param {Object} application - The application document with formData and amendmentData properties.
 * @param {Object} registry - The registry of amendment handlers organized by category and firm type.
 * @param {boolean} [withSubCategory=false] - Whether to pass the subCategory to the handlers.
 *
 * @returns {Promise<boolean>} Resolves to true if the submission is successful, rejects if there is an error.
 */
export const processAmendmentSubmission = async (
    application: any,
    registry: Record<string, Record<string, Function>>,
    withSubCategory: boolean = false,
    isApproval: boolean = false
) => {
    if (!application?.id || !application.applicationFormId) return;
    const { formData, amendmentData } = application;
    const firmTypeRaw = amendmentData?.firmType
    const applicationForm = await findApplicationFormById(application.applicationFormId);
    const category = applicationForm.category;

    if (!amendmentData || !category || !firmTypeRaw) return;

    const firmTypes = Array.isArray(firmTypeRaw) ? firmTypeRaw : [firmTypeRaw];

    try {
        await firmTypes.reduce(async (prevPromise, type) => {
            await prevPromise;

            const handler = registry?.[category]?.[type];
            if (handler) {
                // @ts-ignore — handlers may accept different signatures
                return withSubCategory
                    ? handler(amendmentData, formData, applicationForm?.subCategory)
                    : handler(amendmentData, formData);
            }
        }, Promise.resolve());
        if (applicationForm.department == Department.FERTILIZERS) {
            await generateFertilizerRefernceNumber(application);
        }
        const applicationData = await updateApplicationById(application.id, {
            status: FormStatus.SUBMITTED,
            formData: JSON.parse(JSON.stringify(formData)),
            amendmentData: JSON.parse(JSON.stringify(amendmentData)),
        });
        const license = await findLicenseByID(application.existingLicenseId);
        if (!isApproval) {
            await processApplicationStatusSmsForApplicant(applicationData, applicationForm, license.licenseNumber);
        }
    } catch (e) {
        console.error((e as Error).message);
        throw e;
    }

    return true;
};
