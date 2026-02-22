import { BioPesticidesApplication } from "@/sharedinterfaces/pesticides/bioPesticides/bioPesticidesApplication.interface";
import { PesticidesFumigationApplication } from "@/sharedinterfaces/pesticides/Fumigation/PesticidesFumigationApplication";
import { PesticidesBothApplication } from "@/sharedinterfaces/pesticides/manufacturing/pesticdesBothApplication.interface";
import { PesticidesFormulationsApplication } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesFormulationsApplication.interface";
import { PesticidesLeaveLicenseApplcation } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesLeaveLicenseApplcation.interface";
import { PesticidesNocFormBApplication } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesNocFormBApplication.interface";
import { PesticidesTechnicalApplication } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesTechnicalApplication.interface";
import { PesticideCoMarketingApplication } from "@/sharedinterfaces/pesticides/marketing/co-marketing/PesticideCoMarketingApplication.interface";
import { ApPesticideMarketingOwnProductsApplication } from "@/sharedinterfaces/pesticides/marketing/own-products-AP/ApPesticideMarketingOwnProductsApplication.interface";
import { PesticideMarketingByOthersApplication } from "@/sharedinterfaces/pesticides/marketing/own-products-marketing-by-others/PesticideMarketingByOthersApplication.interface";
import { NonApPesticidesMarketingOwnProductsApplication } from "@/sharedinterfaces/pesticides/marketing/own-products-non-AP/nonApPesticidesMarketingOwnProductsApplication.interface";
import { Department } from "@/sharedutilities/enum/department";
import { FormStatus } from "@/sharedutilities/enum/formStatus";
import { Application } from "@prisma/client";
import { InsecticideApplication } from "@/sharedinterfaces/pesticides/insecticide/insecticideApplication.interface"
import { NonFumigationApplication } from "@/sharedinterfaces/pesticides/commericalNonFumigation/nonFumigationApplication.interface";
import { PesticidesApplication, PesticidesFormDataType } from "@/sharedinterfaces/seeds/seedsTypes";
import {PesticidesReportApplication, PesticidesReportsData} from "@/sharedinterfaces/pesticides/reports/pesticidesReportApplication.interface";
export const mapApplicationToPesticideFormulationsApplication = async (
  application: Application
): Promise<PesticidesFormulationsApplication> => {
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
    existingLicenseId: application.existingLicenseId ?? undefined,
    isDeleted: application.isDeleted,
    amendmentData: JSON.parse(JSON.stringify(application.amendmentData))
  };
};

export const mapApplicationToPesticidesTechnicalApplication = async (
  application: Application
): Promise<PesticidesTechnicalApplication> => {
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
    existingLicenseId: application.existingLicenseId ?? undefined,
    isDeleted: application.isDeleted,
    amendmentData: JSON.parse(JSON.stringify(application.amendmentData))
  };
};

export const mapApplicationToPesticidesBothApplication = async (
  application: Application
): Promise<PesticidesBothApplication> => {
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
    existingLicenseId: application.existingLicenseId ?? undefined,
    isDeleted: application.isDeleted,
    amendmentData: JSON.parse(JSON.stringify(application.amendmentData))
  };
};

// Pesticides Marketing Mapper methods

export const mapApplicationToPesticideCoMarketingApplication = async (
  application: Application
): Promise<PesticideCoMarketingApplication> => {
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
    existingLicenseId: application.existingLicenseId ?? undefined,
    isDeleted: application.isDeleted,
    amendmentData: JSON.parse(JSON.stringify(application.amendmentData))
  };
};

export const mapApplicationToPesticideMarketingOwnProductsApplication = async (
  application: Application
): Promise<ApPesticideMarketingOwnProductsApplication> => {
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
    existingLicenseId: application.existingLicenseId ?? undefined,
    isDeleted: application.isDeleted,
    amendmentData: JSON.parse(JSON.stringify(application.amendmentData))
  };
};

export const mapApplicationToPesticideMarketingNonApApplication = async (
  application: Application
): Promise<NonApPesticidesMarketingOwnProductsApplication> => {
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
    existingLicenseId: application.existingLicenseId ?? undefined,
    isDeleted: application.isDeleted,
    amendmentData: JSON.parse(JSON.stringify(application.amendmentData))
  };
};

export const mapApplicationToPesticideMarketingByOthersApplication = async (
  application: Application
): Promise<PesticideMarketingByOthersApplication> => {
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
    existingLicenseId: application.existingLicenseId ?? undefined,
    isDeleted: application.isDeleted,
    amendmentData: JSON.parse(JSON.stringify(application.amendmentData))
  };
};

export const mapApplicationToPesticideNocFormBApplication = async (
  application: Application
): Promise<PesticidesNocFormBApplication> => {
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
    existingLicenseId: application.existingLicenseId ?? undefined,
    isDeleted: application.isDeleted,
  };
};

export const mapApplicationToPesticidesLeaveLicenseApplcation = async (
  application: Application
): Promise<PesticidesLeaveLicenseApplcation> => {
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
    existingLicenseId: application.existingLicenseId ?? undefined,
    isDeleted: application.isDeleted,
    amendmentData: JSON.parse(JSON.stringify(application.amendmentData))
  };
};

export const mapApplicationToFumigationApplication = async (
  application: Application
): Promise<PesticidesFumigationApplication> => {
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
    existingLicenseId: application.existingLicenseId ?? undefined,
    isDeleted: application.isDeleted,
    amendmentData: JSON.parse(JSON.stringify(application.amendmentData))
  };
};

export const mapApplicationToBioPesticidesApplication = async (
  application: Application
): Promise<BioPesticidesApplication> => {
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
    existingLicenseId: application.existingLicenseId ?? undefined,
    isDeleted: application.isDeleted,
    amendmentData: JSON.parse(JSON.stringify(application.amendmentData))
  };
};

export const mapApplicationToInsecticideApplication = async (
  application: Application
): Promise<InsecticideApplication> => {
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
    existingLicenseId: application.existingLicenseId ?? undefined,
    isDeleted: application.isDeleted,
    amendmentData: JSON.parse(JSON.stringify(application.amendmentData))
  };
};

export const mapApplicationToNonFumigationApplication = async (
  application: Application
): Promise<NonFumigationApplication> => {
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
    existingLicenseId: application.existingLicenseId ?? undefined,
    isDeleted: application.isDeleted,
    amendmentData: JSON.parse(JSON.stringify(application.amendmentData)),
    renewalData: JSON.parse(JSON.stringify(application.renewalData)),
  };
};

export const mapApplicationToPesticidesMarketingOwnAP = async (
  application: Application
): Promise<ApPesticideMarketingOwnProductsApplication> => {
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
    amendmentData: JSON.parse(JSON.stringify(application.amendmentData))
  };
};

export const mapApplicationToPesticidesMarketingOtherAP = async (
  application: Application
): Promise<NonApPesticidesMarketingOwnProductsApplication> => {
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
    amendmentData: JSON.parse(JSON.stringify(application.amendmentData))
  };
};

export const mapApplicationToPesticidesMarketingCoMarketing = async (
  application: Application
): Promise<PesticideCoMarketingApplication> => {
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
    amendmentData: JSON.parse(JSON.stringify(application.amendmentData))
  };
};

export const mapApplicationToPesticidesMarketingOthers = async (
  application: Application
): Promise<PesticideCoMarketingApplication> => {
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
    amendmentData: JSON.parse(JSON.stringify(application.amendmentData))
  };
};

export const mapApplicationToPesticideFumigation = async (
  application: Application
): Promise<PesticidesFumigationApplication> => {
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
    amendmentData: JSON.parse(JSON.stringify(application.amendmentData))
  };
};

export const mapApplicationToBioPesticide = async (
  application: Application
): Promise<BioPesticidesApplication> => {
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
    amendmentData: JSON.parse(JSON.stringify(application.amendmentData))
  };
};

export const mapApplicationToInsecticide = async (
  application: Application
): Promise<InsecticideApplication> => {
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
    amendmentData: JSON.parse(JSON.stringify(application.amendmentData))
  };
};

export const mapApplicationToPesticidesRenewal = async (
  application: Application
): Promise<PesticidesApplication> => {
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
    renewalData: JSON.parse(JSON.stringify(application.renewalData)),
  };
};

export const mapApplicationToPesticidesReportsApplication = (
    application: Application
): PesticidesReportApplication => {
    return {
        id: application.id,
        applicantId: application.applicantId,
        applicationFormId: application.applicationFormId ?? undefined,
        formData: application.formData as unknown as PesticidesFormDataType,
        department: application.department as Department,
        status: application.status as FormStatus,
        referenceNo: application.referenceNo ?? undefined,
        createdTimeStamp: application.createdTimeStamp,
        updatedTimeStamp: application.updatedTimeStamp ?? undefined,
        reportsData: application.reportsData as unknown as PesticidesReportsData,
        isDeleted: application.isDeleted ?? false
    };
};