import { SeedsDistrictApplication } from "@/sharedinterfaces/seeds/district/seedsDistrictApplication.interface";
import { SeedsDistrictFormData } from "@/sharedinterfaces/seeds/district/seedsDistrictFormData";
import { SeedsStateNotifiedApplication } from "@/sharedinterfaces/seeds/state/seedsStateNotifiedApplication.interface";
import { SeedsStateNotifiedFormData } from "@/sharedinterfaces/seeds/state/seedsStateNotifiedFormData";
import { FormStatus as FStatus } from '../../../../mobile/shared/utilities/enum/formStatus'
import { SeedsStateNonNotifiedApplication } from '@/sharedinterfaces/seeds/state/seedsStateNonNotifiedApplication';
import { Application } from "@prisma/client";
import { Department } from '@/sharedutilities/enum/department';
import { SeedsStateNonNotifiedFormData } from "@/sharedinterfaces/seeds/state/seedsStateNonNotifiedFormData";
import { SeedsStateBothApplication } from "@/sharedinterfaces/seeds/state/both/seedsStateBothApplication.interface";
import { SeedsStateBothFormData } from "@/sharedinterfaces/seeds/state/both/seedsStateBothFormData.interface";
import { DistrictAmendmentType, StateAmendmentType } from "@/sharedinterfaces/seeds/amendment/amendment.interface";
import { SeedsReportsApplication } from "@/sharedinterfaces/seeds/reports/SeedsReportsApplication.interface";
import { SeedsReportsData } from "@/sharedinterfaces/seeds/reports/SeedsReportsData";
import { FormDataType, SeedsApplicationType, SeedsFormDataType } from "@/sharedinterfaces/seeds/seedsTypes";
import { SeedsRenewalApplication } from "@/sharedinterfaces/seeds/renewal/renewalAmendment";

export const mapApplicationToSeedsDistrictApplication = (
    application: Application
): SeedsDistrictApplication => {

    return {
        id: application.id,
        applicantId: application.applicantId,
        applicationFormId: application.applicationFormId ?? undefined,
        applicationForm: application.applicationForm,
        formData: application.formData as unknown as SeedsDistrictFormData,
        department: application.department as Department,
        status: application.status as FStatus,
        referenceNo: application.referenceNo ?? undefined,
        amendmentData: application.amendmentData as unknown as DistrictAmendmentType ?? undefined,
        existingLicenseId: application.existingLicenseId ?? undefined,
        createdTimeStamp: application.createdTimeStamp,
        renewalData: application.renewalData ?? {} as SeedsRenewalApplication,
        updatedTimeStamp: application.updatedTimeStamp ?? undefined,
        isDeleted: application.isDeleted ?? false
    };
};

export const mapApplicationToSeedsStateNotifiedApplication = async (
    application: Application
): Promise<SeedsStateNotifiedApplication> => {
    return {
        id: application.id,
        applicantId: application.applicantId,
        applicationFormId: application.applicationFormId ?? undefined,
        applicationForm: application.applicationForm,
        formData: application.formData as unknown as SeedsStateNotifiedFormData,
        department: application.department as Department,
        status: application.status as FStatus,
        referenceNo: application.referenceNo ?? undefined,
        amendmentData: application.amendmentData as unknown as StateAmendmentType ?? undefined,
        existingLicenseId: application.existingLicenseId ?? undefined,
        createdTimeStamp: application.createdTimeStamp,
        updatedTimeStamp: application.updatedTimeStamp ?? undefined,
        renewalData: application.renewalData ?? {} as SeedsRenewalApplication,
        isDeleted: application.isDeleted ?? false
    };
};

export const mapApplicationToSeedsStateNonNotifiedApplication = async (
    application: Application
): Promise<SeedsStateNonNotifiedApplication> => {
    return {
        id: application.id,
        applicantId: application.applicantId,
        applicationFormId: application.applicationFormId ?? undefined,
        applicationForm: application.applicationForm,
        formData: application.formData as unknown as SeedsStateNonNotifiedFormData,
        department: application.department as Department,
        status: application.status as FStatus,
        referenceNo: application.referenceNo ?? undefined,
        amendmentData: application.amendmentData as unknown as StateAmendmentType ?? undefined,
        existingLicenseId: application.existingLicenseId ?? undefined,
        createdTimeStamp: application.createdTimeStamp,
        updatedTimeStamp: application.updatedTimeStamp ?? undefined,
        renewalData: application.renewalData ?? {} as SeedsRenewalApplication,
        isDeleted: application.isDeleted ?? false
    };
};

export const mapApplicationToSeedsStateBothApplication = async (
    application: Application
): Promise<SeedsStateBothApplication> => {
    return {
        id: application.id,
        applicantId: application.applicantId,
        applicationFormId: application.applicationFormId ?? undefined,
        applicationForm: application.applicationForm,
        formData: application.formData as unknown as SeedsStateBothFormData,
        department: application.department as Department,
        status: application.status as FStatus,
        referenceNo: application.referenceNo ?? undefined,
        amendmentData: application.amendmentData as unknown as StateAmendmentType ?? undefined,
        existingLicenseId: application.existingLicenseId ?? undefined,
        createdTimeStamp: application.createdTimeStamp,
        updatedTimeStamp: application.updatedTimeStamp ?? undefined,
        renewalData: application.renewalData ?? {} as SeedsRenewalApplication,
        isDeleted: application.isDeleted ?? false
    };
};

export const mapApplicationToSeedsReportsApplication = (
    application: Application
): SeedsReportsApplication => {
    return {
        id: application.id,
        applicantId: application.applicantId,
        applicationFormId: application.applicationFormId ?? undefined,
        formData: application.formData as unknown as SeedsFormDataType,
        department: application.department as Department,
        status: application.status as FStatus,
        referenceNo: application.referenceNo ?? undefined,
        createdTimeStamp: application.createdTimeStamp,
        updatedTimeStamp: application.updatedTimeStamp ?? undefined,
        reportsData: application.reportsData as unknown as SeedsReportsData,
        isDeleted: application.isDeleted ?? false
    };
};


export const mapApplicationToSeedsRenewalApplication = (
    application: Application
): SeedsApplicationType => {
    return {
        id: application.id,
        applicantId: application.applicantId,
        applicationFormId: application.applicationFormId ?? undefined,
        applicationForm: application.applicationForm,
        formData: JSON.parse(JSON.stringify(application.formData)),
        department: application.department as Department,
        status: application.status as FStatus,
        referenceNo: application.referenceNo ?? undefined,
        createdTimeStamp: application.createdTimeStamp,
        updatedTimeStamp: application.updatedTimeStamp ?? undefined,
        renewalData: JSON.parse(JSON.stringify(application.renewalData)),
        isDeleted: application.isDeleted ?? false
    };
};