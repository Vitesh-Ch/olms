import { Application as StaffApplication } from '@/sharedinterfaces/application/Application.interface';
import { ApplicationForm as StaffApplicationForm } from '@/sharedinterfaces/applicationForm/applicationForm.interface';
import { LegacyPesticidesDetails } from '@/sharedinterfaces/legacy/legacy.interface';
import { Form } from '@/sharedinterfaces/license/myLicense.interface';
import {
    AmendmentApplicationType,
    AmendmentDataType,
    AmendmentType,
    ApplicationFormDataType,
} from '@/sharedinterfaces/seeds/seedsTypes';
import { Category } from '@/sharedutilities/enum/category';
import { Department } from '@/sharedutilities/enum/department';
import { FormStatus } from '@/sharedutilities/enum/formStatus';
import { Level } from '@/sharedutilities/enum/level';
import { FormType, SubCategory, Type } from '@/sharedutilities/enum/type';
import { Application, ApplicationForm, License } from '@prisma/client';
import { SeedsFormDataType } from '@/sharedinterfaces/seeds/seedsTypes';
import { unknown } from 'zod';
import { SeedsPersonResponsible } from '@/sharedinterfaces/person/person.interface';
import { de, is } from 'date-fns/locale';
import { sub } from 'date-fns';
import { findLicenseByID } from '../license/license';
import { FertilizersRetailFormData } from '@/sharedinterfaces/fertilizers/retail/fertilizersRetailFormData.interface';
export const mapApplicationToForm = (
    application: Application,
    level: Level,
    category: Category,
    subCategory: SubCategory,
    applicationForm?: ApplicationForm,
    remarks?: string
): Form => {
    let applicationSubCategory;
    if (applicationForm?.department === Department.FERTILIZERS) {
        if (category === Category.WHOLESALE) {
            applicationSubCategory = JSON.parse(JSON.stringify(application.formData)).wholesaleLicenseType;
        } else if (category === Category.RETAIL) {
            applicationSubCategory = JSON.parse(JSON.stringify(application.formData)).retailLicenseType;
        }
    }
    return {
        id: application.id,
        number: application.referenceNo ?? '',
        lastUpdatedDate: application.updatedTimeStamp ?? application.createdTimeStamp,
        level: level,
        department: application.department as Department,
        status: application.status as FormStatus,
        type: application.amendmentData ? FormType.AMENDMENT : FormType.APPLICATION,
        category: category,
        subCategory: applicationSubCategory ?? subCategory,
        amendmentType: getLicenseType(application, applicationForm),
        companyName: getCompanyName(
            application?.formData,
            application?.department as Department,
            category,
            applicationSubCategory ?? subCategory,
            level
        ),
        remarks: remarks,
    };
};

export const getLicenseType = (application: Application, applicationForm?: ApplicationForm) => {
    const data = application.amendmentData as unknown as AmendmentType;
    if (
        !data ||
        (Array.isArray(data) && data.every((item) => !item)) ||
        (typeof data === 'object' && !Array.isArray(data) && Object.keys(data).length === 0)
    ) {
        return applicationForm?.type;
    } else {
        return `${applicationForm?.type} (${data.firmType})`;
    }
};

export const mapLicenseToForm = (
    license: License,
    department: Department,
    level: Level,
    category: Category,
    subCategory: SubCategory,
    validity?: Date,
    isCancelledLicense?: boolean,
    isLegacy?: boolean,
    isApplicationReturned?: boolean,
    isLegacyLicense?: boolean,
    isRenewalAvailable?: boolean
): Form => {
    let retailSubCategory;
    if (department === Department.FERTILIZERS) {
        if (category === Category.WHOLESALE) {
            retailSubCategory = JSON.parse(JSON.stringify(license.licenseData)).wholesaleLicenseType;
        } else if (category === Category.RETAIL) {
            retailSubCategory = JSON.parse(JSON.stringify(license.licenseData)).retailLicenseType;
        }
    }
    return {
        id: license.id,
        number: license.licenseNumber,
        lastUpdatedDate: license.updatedTimeStamp ?? license.createdTimeStamp,
        level: level,
        department: department,
        status: license.status as FormStatus,
        type: FormType.LICENSE,
        category: category,
        subCategory: retailSubCategory ?? subCategory,
        validity: validity ? validity : undefined,
        isCancellationOfLicense: isCancelledLicense,
        isLegacy: isLegacy,
        companyName: getCompanyName(license?.licenseData, department, category, retailSubCategory ?? subCategory, level),
        isApplicationReturned: isApplicationReturned ?? false,
        isLegacyLicense: isLegacyLicense,
        isRenewalAvailable: isRenewalAvailable
    };
};

export const mapLegacyLicenseToForm = (legacyLicense: LegacyPesticidesDetails): Form => {
    let retailSubCategory;
    if (legacyLicense.department === Department.FERTILIZERS) {
        if (legacyLicense.category === Category.WHOLESALE) {
            retailSubCategory = JSON.parse(JSON.stringify(legacyLicense.licenseData)).wholesaleLicenseType;
        } else if (legacyLicense.category === Category.RETAIL) {
            retailSubCategory = JSON.parse(JSON.stringify(legacyLicense.licenseData)).retailLicenseType;
        }
    }
    return {
        id: legacyLicense.id ?? '',
        number: legacyLicense.licenseNumber ?? '',
        lastUpdatedDate: legacyLicense.updatedTimeStamp ?? legacyLicense.createdTimeStamp,
        level: legacyLicense.level,
        department: legacyLicense.department,
        status: (legacyLicense.status as unknown as FormStatus) ?? FormStatus.PENDING,
        type: FormType.LEGACY,
        category: legacyLicense.category,
        subCategory: retailSubCategory ?? legacyLicense.subCategory,
        companyName: getCompanyName(
            legacyLicense?.licenseData,
            legacyLicense?.department,
            legacyLicense?.category,
            retailSubCategory ?? legacyLicense.subCategory,
        ),
    };
};

export const mapApplicationToStaffApplication = (
    application: Application,
    applicationForm: ApplicationForm
): StaffApplication => {
    return {
        id: application.id,
        applicantId: application.applicantId,
        applicationFormId: application.applicationFormId ?? undefined,
        formData: application.formData as unknown as ApplicationFormDataType,
        department: application.department as Department,
        status: application.status as unknown as FormStatus,
        referenceNo: application.referenceNo ?? undefined,
        createdTimeStamp: application.createdTimeStamp,
        applicationForm: applicationForm as unknown as StaffApplicationForm,
        amendmentData: application.amendmentData as unknown as AmendmentApplicationType,
        renewalData: JSON.parse(JSON.stringify(application.renewalData)),
        updatedTimeStamp: application.updatedTimeStamp ?? undefined,
        isDeleted: application.isDeleted ?? false,
        existingLicenseId: application.existingLicenseId ?? undefined,
    };
};

export const getCompanyName = (
    formData: any,
    department: Department,
    category: Category,
    subCategory: SubCategory,
    level?: Level
): string => {
    switch (department) {
        case Department.PESTICIDES:
            switch (category) {
                case Category.MANUFACTURING:
                    switch (subCategory) {
                        case SubCategory.MANUFACTURING_PESTICIDE_TECHNICALS:
                        case SubCategory.MANUFACTURING_PESTICIDE_FORMULATIONS:
                        case SubCategory.BOTH_FORMULATIONS_AND_TECHNICALS:
                        case SubCategory.LEAVE_LICENSE:
                            return formData?.firmDetails?.firmName ?? '';
                        case SubCategory.NOC_FORM_B:
                            return formData?.firmDetails?.firmName ?? formData?.nocDetails?.manufacturingUnitName ?? '';
                        default:
                            return '';
                    }

                case Category.BIO_PESTICIDES:
                    return formData?.firmDetails?.firmName ?? '';

                case Category.PCO:
                    return formData?.firmDetails?.firmName ?? formData?.fumigationFirmDetails?.firmName ?? '';

                case Category.INSECTICIDE_LICENSE:
                    return formData?.firmDetails?.firmName ?? formData?.insecticideFirmDetails?.firmName ?? '';

                case Category.COMMERCIAL_PCO_NON_FUMIGATION:
                    return formData?.firmDetails?.firmName ?? formData?.nonFumigationFirmDetails?.firmName ?? '';

                case Category.MARKETING:
                    switch (subCategory) {
                        case SubCategory.OWN_PRODUCTS_AND_CO_MARKETING:
                            return formData?.firmDetails?.firmName ?? formData?.mainManufactureUnitDetails?.firmName ?? '';
                        case SubCategory.OWN_PRODUCTS_WITH_IN_AP:
                            return (
                                formData?.firmDetails?.firmName ??
                                (Array.isArray(formData?.ownManufactureUnitDetails)
                                    ? formData.ownManufactureUnitDetails[0]?.firmName
                                    : '') ??
                                ''
                            );
                        case SubCategory.OWN_PRODUCTS_OTHER_THAN_AP:
                            return formData?.firmDetails?.firmName ?? formData?.mainManufactureUnitDetails?.firmName ?? '';
                        case SubCategory.OWN_PRODUCTS_MARKETING_BY_OTHERS:
                            return formData?.firmDetails?.firmName ?? formData?.mainManufacturingUnitWithinAp?.firmName ?? '';
                        default:
                            return '';
                    }
                default:
                    return '';
            }

        case Department.SEEDS:
            switch (level) {
                case Level.STATE:
                    switch (subCategory) {
                        case SubCategory.NOTIFIED:
                        case SubCategory.NON_NOTIFIED:
                        case SubCategory.BOTH:
                            return formData?.firmDetails?.firmName ?? '';
                        default:
                            return '';
                    }

                case Level.DISTRICT:
                    return formData?.firmDetails?.firmName ?? '';

                default:
                    return '';
            }

        case Department.FERTILIZERS:
            switch (category) {
                case Category.MANUFACTURING:
                    switch (subCategory) {
                        case SubCategory.MANUFACTURING_A2_LICENSE:
                            return formData?.firmDetails?.firmName ?? formData?.businessDetails?.nameOfConcern ?? '';
                        case SubCategory.MANUFACTURING_F_LICENSE:
                            return formData?.firmDetails?.firmName ?? formData?.firmName ?? '';
                        default:
                            return '';
                    }

                case Category.RETAIL:
                case Category.WHOLESALE:
                    return formData?.firmDetails?.firmName ?? formData?.businessDetails?.nameOfConcern ?? '';

                default:
                    return '';
            }

        default:
            return '';
    }
};
