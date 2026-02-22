"use server";
import { preAuthorizeApplicant } from "@/actions/applicant/authorizeApplicant";
import { prisma } from "../../../../../lib/prisma";
import { findApplicationByID } from "@/actions/application/application";
import { FertilizersManufacturingFLicenseApplication } from "@/sharedinterfaces/fertilizers/manufacturing/manufacturingFLicenseApplication.interface";
import { mapApplicationTofertilizersManufacturingFLicense } from "../../fertilizersApplicationMapper";
import { FormStatus } from "@prisma/client";
export const updateFertilizersFLicenseApplication = async (
  id: string,
  data: FertilizersManufacturingFLicenseApplication,
  token: string
) => {
  await preAuthorizeApplicant(token);
  const updatedApplication = await prisma.application.update({
    where: { id },
    data: {
      applicantId: data.applicantId,
      applicationFormId: data.applicationFormId,
      jurisdictionId: data.jurisdictionId,
      formData: JSON.parse(JSON.stringify(data.formData)),
      department: data.department,
      status: data.status as FormStatus,
      referenceNo: data.referenceNo,
      updatedTimeStamp: new Date(),
      isDeleted: data.isDeleted ?? false,
      amendmentData: JSON.parse(JSON.stringify(data.amendmentData)),
      renewalData: JSON.parse(JSON.stringify(data.renewalData)),
    },
  });
  return mapApplicationTofertilizersManufacturingFLicense(updatedApplication);
};

export const findFertilizersFLicenseApplicationById = async (
  id: string,
  token: string
) => {
  await preAuthorizeApplicant(token);
  const application = await findApplicationByID(id);
  return mapApplicationTofertilizersManufacturingFLicense(application);
};
