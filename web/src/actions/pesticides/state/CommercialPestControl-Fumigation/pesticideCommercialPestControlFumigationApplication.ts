'use server'

import { preAuthorizeApplicant } from "@/actions/applicant/authorizeApplicant";
import { PesticidesFumigationApplication } from "../../../../../../mobile/shared/interfaces/pesticides/Fumigation/PesticidesFumigationApplication";
import { prisma } from "../../../../../lib/prisma";
import { mapApplicationToFumigationApplication } from "../../pesticideApplicationMapper";
import { findApplicationByID } from "@/actions/application/application";
import { checkforSubmittedAmendments } from "@/actions/amendment/amendment";
import { ERROR_MESSAGES } from "@/actions/utils/error/errorConstants";
export const updateFumigationApplication = async (
  id: string,
  data: PesticidesFumigationApplication,
  token: string
) => {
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
    const updateFumigationApplication = await prisma.application.update({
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
      },
    });
    return mapApplicationToFumigationApplication(updateFumigationApplication);
  } catch (error) {
    return {
      success: false,
      error: { message: ERROR_MESSAGES.APPLICATION_UPDATE_FAILED(error instanceof Error ? error.message : '') }
    };
  }
};

export const getFumigationApplication = async (id: string, token: string) => {
  await preAuthorizeApplicant(token);
  try {
    const application = await findApplicationByID(id);
    return mapApplicationToFumigationApplication(application);
  } catch (error) {
    console.error("Update Error:", error);
    throw new Error("Failed to get application: " + (error instanceof Error ? error.message : "")
    );
  }
};
