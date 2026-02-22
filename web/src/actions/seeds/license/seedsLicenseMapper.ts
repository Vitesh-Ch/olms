import { SeedsDistrictFormData } from "@/sharedinterfaces/seeds/district/seedsDistrictFormData";
import { SeedsDistrictLicense } from "@/sharedinterfaces/seeds/license/seedsDistrictLicense.interface";
import { SeedsStateBothLicense } from "@/sharedinterfaces/seeds/license/seedsStateBothLicense.interface";
import { SeedsStateNonNotifiedLicense } from "@/sharedinterfaces/seeds/license/seedsStateNonNotifiedLicense.interface";
import { SeedsStateNotifiedLicense } from "@/sharedinterfaces/seeds/license/seedsStateNotifiedLicense.interface";
import { SeedsStateBothFormData } from "@/sharedinterfaces/seeds/state/both/seedsStateBothFormData.interface";
import { SeedsStateNonNotifiedFormData } from "@/sharedinterfaces/seeds/state/seedsStateNonNotifiedFormData";
import { SeedsStateNotifiedFormData } from "@/sharedinterfaces/seeds/state/seedsStateNotifiedFormData";
import { License } from "@prisma/client";


export function mapLicenseToSeedsDistrictLicense(license: License): SeedsDistrictLicense {
  return {
    id: license.id,
    licenseNumber: license.licenseNumber,
    applicantId: license.applicantId,
    licenseData: license.licenseData as unknown as SeedsDistrictFormData,
    isDeleted: license.isDeleted,
    createdTimeStamp: license.createdTimeStamp,
    updatedTimeStamp: license.updatedTimeStamp ?? undefined,
    validity: license.validity ?? undefined
  };
}

export function mapLicenseToSeedsStateBothLicense(license: License): SeedsStateBothLicense {
  return {
    id: license.id,
    licenseNumber: license.licenseNumber,
    applicantId: license.applicantId,
    licenseData: license.licenseData as unknown as SeedsStateBothFormData,
    isDeleted: license.isDeleted,
    createdTimeStamp: license.createdTimeStamp,
    updatedTimeStamp: license.updatedTimeStamp ?? undefined,
    validity: license.validity ?? undefined
  };
}

export function mapLicenseToSeedsStateNonNotifiedLicense(license: License): SeedsStateNonNotifiedLicense {
  return {
    id: license.id,
    licenseNumber: license.licenseNumber,
    applicantId: license.applicantId,
    licenseData: license.licenseData as unknown as SeedsStateNonNotifiedFormData,
    isDeleted: license.isDeleted,
    createdTimeStamp: license.createdTimeStamp,
    updatedTimeStamp: license.updatedTimeStamp ?? undefined,
    validity: license.validity ?? undefined
  };
}

export function mapLicenseToSeedsStateNotifiedLicense(license: License): SeedsStateNotifiedLicense {
  return {
    id: license.id,
    licenseNumber: license.licenseNumber,
    applicantId: license.applicantId,
    licenseData: license.licenseData as unknown as SeedsStateNotifiedFormData,
    isDeleted: license.isDeleted,
    createdTimeStamp: license.createdTimeStamp,
    updatedTimeStamp: license.updatedTimeStamp ?? undefined,
    validity: license.validity ?? undefined
  };
}
