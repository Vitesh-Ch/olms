import { FertilizerManufacturingA2LicenseApplication } from "@/sharedinterfaces/fertilizers/manufacturing/fertilizerManufacturingA2LicenseApplication.interface";
import { FertilizersManufacturingFLicenseApplication } from "@/sharedinterfaces/fertilizers/manufacturing/manufacturingFLicenseApplication.interface";
import { FertilizersWholesaleApplication } from "@/sharedinterfaces/fertilizers/wholesale/fertilizersWholesaleApplication.interface";
import { Department } from "@/sharedutilities/enum/department";
import { FormStatus } from "@/sharedutilities/enum/formStatus";
import { Application } from "@prisma/client";
import {FertilizerRetailApplication} from "@/sharedinterfaces/fertilizers/retail/fertilizersRetailApplication.interface"
import { FertilizerApplicationDataType } from "@/sharedinterfaces/seeds/seedsTypes";

export const mapApplicationTofertilizersManufacturingFLicense = async (
  application: Application
): Promise<FertilizersManufacturingFLicenseApplication> => {
  return {
    id: application.id,
    applicantId: application.applicantId,
    applicationFormId: application.applicationFormId ?? undefined,
    formData: JSON.parse(JSON.stringify(application.formData)),
    department: application.department as Department,
    status: application.status as FormStatus,
    referenceNo: application.referenceNo ?? "",
    createdTimeStamp: application.createdTimeStamp,
    updatedTimeStamp: application.updatedTimeStamp ?? undefined,
    amendmentData: JSON.parse(JSON.stringify(application.amendmentData)),
    isDeleted: application.isDeleted,
    renewalData: JSON.parse(JSON.stringify(application.renewalData)),
    existingLicenseId: application.existingLicenseId ?? undefined,
  };
};


export const mapApplicationTofertilizersManufacturingA2License = async (
  application: Application
): Promise<FertilizerManufacturingA2LicenseApplication> => {
  return {
    id: application.id,
    applicantId: application.applicantId,
    applicationFormId: application.applicationFormId ?? undefined,
    formData: JSON.parse(JSON.stringify(application.formData)),
    department: application.department as Department,
    status: application.status as FormStatus,
    referenceNo: application.referenceNo ?? "",
    createdTimeStamp: application.createdTimeStamp,
    updatedTimeStamp: application.updatedTimeStamp ?? undefined,
    amendmentData: JSON.parse(JSON.stringify(application.amendmentData)),
    isDeleted: application.isDeleted,
    renewalData: JSON.parse(JSON.stringify(application.renewalData)),
    existingLicenseId: application.existingLicenseId ?? undefined,
  };
};

export const mapApplicationTofertilizersManufacturingLicenseRenewal = async (
  application: Application
): Promise<FertilizerApplicationDataType> => {
  return {
    id: application.id,
    applicantId: application.applicantId,
    applicationFormId: application.applicationFormId ?? undefined,
    formData: JSON.parse(JSON.stringify(application.formData)),
    department: application.department as Department,
    status: application.status as FormStatus,
    referenceNo: application.referenceNo ?? "",
    createdTimeStamp: application.createdTimeStamp,
    updatedTimeStamp: application.updatedTimeStamp ?? undefined,
    renewalData: JSON.parse(JSON.stringify(application.renewalData)),
    isDeleted: application.isDeleted,
    existingLicenseId: application.existingLicenseId ?? undefined,
  };
};

export const mapApplicationTofertilizersWholesaleApplication = async (
  application: Application
): Promise<FertilizersWholesaleApplication> => {
  return {
    id: application.id,
    applicantId: application.applicantId,
    applicationFormId: application.applicationFormId ?? undefined,
    formData: JSON.parse(JSON.stringify(application.formData)),
    department: application.department as Department,
    status: application.status as FormStatus,
    referenceNo: application.referenceNo ?? "",
    createdTimeStamp: application.createdTimeStamp,
    updatedTimeStamp: application.updatedTimeStamp ?? undefined,
    isDeleted: application.isDeleted,
    amendmentData: JSON.parse(JSON.stringify(application.amendmentData)),
    renewalData: JSON.parse(JSON.stringify(application.renewalData)),
    existingLicenseId: application.existingLicenseId ?? undefined,
  };
};

export const mapApplicationTofertilizersRetailApplication = async (
  application: Application
): Promise<FertilizerRetailApplication> => {
  return {
    id: application.id,
    applicantId: application.applicantId,
    applicationFormId: application.applicationFormId ?? undefined,
    formData: JSON.parse(JSON.stringify(application.formData)),
    department: application.department as Department,
    status: application.status as FormStatus,
    referenceNo: application.referenceNo ?? "",
    createdTimeStamp: application.createdTimeStamp,
    updatedTimeStamp: application.updatedTimeStamp ?? undefined,
    isDeleted: application.isDeleted,
    amendmentData: JSON.parse(JSON.stringify(application.amendmentData)),
    renewalData: JSON.parse(JSON.stringify(application.renewalData)),
    existingLicenseId: application.existingLicenseId ?? undefined,
  };
};

export const mapApplicationTofertilizersAmendment = async (
  application: Application
): Promise<FertilizerApplicationDataType> => {
  return {
    id: application.id,
    applicantId: application.applicantId,
    applicationFormId: application.applicationFormId ?? undefined,
    formData: JSON.parse(JSON.stringify(application.formData)),
    department: application.department as Department,
    status: application.status as FormStatus,
    referenceNo: application.referenceNo ?? "",
    createdTimeStamp: application.createdTimeStamp,
    updatedTimeStamp: application.updatedTimeStamp ?? undefined,
    amendmentData: JSON.parse(JSON.stringify(application.amendmentData)),
    isDeleted: application.isDeleted,
    existingLicenseId: application.existingLicenseId ?? undefined,
  };
};