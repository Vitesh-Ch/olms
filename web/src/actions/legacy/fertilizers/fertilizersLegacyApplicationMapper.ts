import { getFirmName } from '@/actions/utils/generateRefNumber';
import { Address } from '@/sharedinterfaces/address/address.interface';
import { Document } from '@/sharedinterfaces/document/document.interface';
import { LegacyFertilizerDetails } from '@/sharedinterfaces/legacy/legacy.interface';
import { FertilizerFormDataType } from '@/sharedinterfaces/seeds/seedsTypes';
import { LegacyStatus } from '@/sharedinterfaces/staff/staff.interface';
import { Category } from '@/sharedutilities/enum/category';
import { Department } from '@/sharedutilities/enum/department';
import { Level } from '@/sharedutilities/enum/level';
import { SubCategory } from '@/sharedutilities/enum/type';
import { LegacyData, License } from '@prisma/client';

export const mapApplicationToFertilizerLegacyApplication = (legacy: LegacyData): LegacyFertilizerDetails => {
    console.log('RETURNrEPONSE', legacy);
    return {
        id: legacy.id,
        oldLicenseNumber: legacy.oldLicenseNumber ?? undefined,
        category: legacy.category as Category,
        department: legacy.department as Department,
        subCategory: legacy.subCategory as SubCategory | undefined,
        licenseNumber: legacy.licenseNumber ?? undefined,
        dateOfLicenseIssue: legacy.dateOfLicenseIssue ?? undefined,
        dateOfValidity: legacy.dateOfValidity ?? undefined,
        formData: legacy.licenseData as unknown as FertilizerFormDataType,
        documentUpload: legacy.documentUpload as unknown as Document,
        createdTimeStamp: legacy.createdTimeStamp,
        updatedTimeStamp: legacy.updatedTimeStamp ?? undefined,
        status: legacy.status ? (legacy.status as LegacyStatus) : undefined,
    };
};
export interface LicenseData {
    licenseNumber: string | undefined;
    validity: Date | undefined;
    dateOfIssue: Date | undefined;
    licenseDoc: Document | undefined;
}

export interface SearchLicenseDetails {
    oldLicenseNumber: string | null;
    licenseNumber: string | null;
    firmName: string;
    category: Category;
    subCategory: SubCategory;
    district: string;
    subDivision: string;
    mandal: string;
    licenseIssueDate: Date;
    licenseValidity: Date;
    isExpired?: boolean
}

export const mapSearchLegacyDetails = (data: LegacyData): SearchLicenseDetails => {
    return {
        licenseNumber: data.licenseNumber,
        firmName: getFirmName(
            data.department,
            data.category as Category,
            data.subCategory as SubCategory,
            data.licenseData as unknown as FertilizerFormDataType,
            true
        ),
        oldLicenseNumber: data.oldLicenseNumber,
        category: data.category as Category,
        subCategory: data.subCategory as SubCategory,
        subDivision: data.divisionCode as string,
        district: data.districtCode as string,
        mandal: data.mandalCode as string,
        licenseIssueDate: data.dateOfLicenseIssue as Date,
        licenseValidity: data.dateOfValidity as Date,
        isExpired: new Date(data.dateOfValidity ?? '').setHours(0, 0, 0, 0) < new Date().setHours(0, 0, 0, 0)
    };
};

export const mapSearchLicenseDetails = (data: any): SearchLicenseDetails => {
    const form = data.applications[0].applicationForm;
    return {
        licenseNumber: data.licenseNumber,
        firmName: getFirmName(
            form.department,
            form.category as Category,
            form.subCategory as SubCategory,
            data.licenseData as unknown as FertilizerFormDataType
        ),
        oldLicenseNumber: 'N/A',
        category: form.category as Category,
        subCategory: form.subCategory as SubCategory,
        subDivision: data.divisionCode as string,
        district: (data.licenseData as FertilizerFormDataType).applicantAddress.district ?? '',
        mandal: (data.licenseData as FertilizerFormDataType).applicantAddress.mmc ?? '',
        licenseIssueDate: data.createdTimeStamp as Date,
        licenseValidity: data.validity as Date,
        isExpired: new Date(data.validity ?? '').setHours(0, 0, 0, 0) < new Date().setHours(0, 0, 0, 0)
    };
};
