'use server'
import { preAuthorizeApplicant } from "@/actions/applicant/authorizeApplicant";
import { prisma } from "../../../../../../lib/prisma";
import { findLicenseByID } from "@/actions/license/license";
import { SeedsStateNotifiedLicense } from "@/sharedinterfaces/seeds/license/seedsStateNotifiedLicense.interface";
import { mapLicenseToSeedsStateNotifiedLicense } from "../../seedsLicenseMapper";
import { preAuthorizeStaff } from "@/actions/staff/authorizeStaff";


export const updateSeedsStateNotifiedLicense = async (id: string, data: SeedsStateNotifiedLicense, token: string) => {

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
    return mapLicenseToSeedsStateNotifiedLicense(updatedLicense);
};

export const findSeedsStateNotifiedLicenseById = async (id: string, token: string) => {
    await preAuthorizeStaff(token);
    const license = await findLicenseByID(id)
    return mapLicenseToSeedsStateNotifiedLicense(license);

};