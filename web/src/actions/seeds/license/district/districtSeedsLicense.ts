'use server'
import { preAuthorizeApplicant } from "@/actions/applicant/authorizeApplicant";
import { prisma } from "../../../../../lib/prisma";
import { findLicenseByID } from "@/actions/license/license";
import { SeedsDistrictLicense } from "@/sharedinterfaces/seeds/license/seedsDistrictLicense.interface";
import { mapLicenseToSeedsDistrictLicense } from "../seedsLicenseMapper";
import { preAuthorizeStaff } from "@/actions/staff/authorizeStaff";

export const updateSeedsDistrictLicense = async (id: string, data: SeedsDistrictLicense, token: string) => {
    await preAuthorizeStaff(token);
    const updatedLicense = await prisma.license.update({
        where: { id },
        data: {
            applicantId: data.applicantId,
            licenseData: JSON.parse(JSON.stringify(data.licenseData)),
            licenseNumber: data.licenseNumber,
            updatedTimeStamp: new Date(),
            isDeleted: data.isDeleted ?? false
        }
    });
    return mapLicenseToSeedsDistrictLicense(updatedLicense);
};

export const findSeedsDistrictLicenseById = async (id: string, token: string) => {
    await preAuthorizeStaff(token);
    const license = await findLicenseByID(id)
    return mapLicenseToSeedsDistrictLicense(license);
};
