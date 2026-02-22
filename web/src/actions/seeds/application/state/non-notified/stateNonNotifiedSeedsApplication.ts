"use server";

import { preAuthorizeApplicant } from "@/actions/applicant/authorizeApplicant";
import { preAuthorizeStaff } from "@/actions/staff/authorizeStaff";
import { verifyJwt } from "@/actions/auth/Jwttoken";
import { Role } from "@/sharedinterfaces/auth/role.interface";
import { SeedsStateNonNotifiedApplication } from "@/sharedinterfaces/seeds/state/seedsStateNonNotifiedApplication";
import { prisma } from "../../../../../../lib/prisma";
import { mapApplicationToSeedsStateNonNotifiedApplication } from "@/actions/seeds/seedsApplicationMapper";
import { findApplicationByID } from "@/actions/application/application";
import { findLicenseByID } from "@/actions/license/license";

export const updateSeedsStateNonNotifiedApplication = async (
  id: string,
  data: SeedsStateNonNotifiedApplication,
  token: string
) => {
  const decoded = await verifyJwt(token);
  if (decoded.role === Role.STAFF) {
      await preAuthorizeStaff(token);
  } else {
      await preAuthorizeApplicant(token);
  }
  const updateApplication = await prisma.application.update({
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
    },
  });
  return mapApplicationToSeedsStateNonNotifiedApplication(updateApplication);
};

export const findSeedsStateNonNotifiedApplicationById = async (
  id: string,
  token: string
) => {
  const decoded = await verifyJwt(token);
  if (decoded.role === Role.STAFF) {
      await preAuthorizeStaff(token);
  } else {
      await preAuthorizeApplicant(token);
  }
  const application = await findApplicationByID(id);
  return mapApplicationToSeedsStateNonNotifiedApplication(application);
};

export const findSeedsLicenseById = async (id: string, token: string) => {
  const decoded = await verifyJwt(token);
  if (decoded.role === Role.STAFF) {
      await preAuthorizeStaff(token);
  } else {
      await preAuthorizeApplicant(token);
  }
  const application = await findLicenseByID(id);
  return application;
};
