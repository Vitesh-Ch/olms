'use server'
import { preAuthorizeApplicant } from "@/actions/applicant/authorizeApplicant";
import { prisma } from "../../../../../../lib/prisma";
import { findLicenseByID } from "@/actions/license/license";
import { SeedsStateNonNotifiedLicense } from "@/sharedinterfaces/seeds/license/seedsStateNonNotifiedLicense.interface";
import { mapLicenseToSeedsStateNonNotifiedLicense } from "../../seedsLicenseMapper";
import { preAuthorizeStaff } from "@/actions/staff/authorizeStaff";

export const updateSeedsStateNonNotifiedLicense = async (id: string, data: SeedsStateNonNotifiedLicense, token: string) => {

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
    return mapLicenseToSeedsStateNonNotifiedLicense(updatedLicense);
};

export const findSeedsStateNonNotifiedLicenseById = async (id: string, token: string) => {
    await preAuthorizeStaff(token);
    const license = await findLicenseByID(id)
    return mapLicenseToSeedsStateNonNotifiedLicense(license);

};