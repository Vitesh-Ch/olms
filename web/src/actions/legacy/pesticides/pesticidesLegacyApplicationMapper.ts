import { Document } from "@/sharedinterfaces/document/document.interface";
import { LegacyPesticidesDetails } from "@/sharedinterfaces/legacy/legacy.interface";
import { PesticidesFormDataType } from "@/sharedinterfaces/seeds/seedsTypes";
import { LegacyStatus } from "@/sharedinterfaces/staff/staff.interface";
import { Category } from "@/sharedutilities/enum/category";
import { Department } from "@/sharedutilities/enum/department";
import { Level } from "@/sharedutilities/enum/level";
import { SubCategory } from "@/sharedutilities/enum/type";
import { LegacyData } from "@prisma/client";

export const mapApplicationToPesticidesLegacyApplication = (
    legacy: LegacyData
): LegacyPesticidesDetails => {

    return {
        id: legacy.id,
        category: legacy.category as Category,
        level: legacy.level as Level,
        department: legacy.department as Department,
        subCategory: legacy.subCategory as SubCategory | undefined,
        licenseNumber: legacy.licenseNumber ?? undefined,
        dateOfLicenseIssue: legacy.dateOfLicenseIssue ?? undefined,
        status:legacy.status as LegacyStatus,
        dateOfValidity: legacy.dateOfValidity ?? undefined, 
        licenseData: legacy.licenseData as unknown as PesticidesFormDataType,
        documentUpload: legacy.documentUpload as unknown as Document,
    };
};  