'use server'
import { preAuthorizeApplicant } from "@/actions/applicant/authorizeApplicant";
import { prisma } from "../../../../../../lib/prisma";
import { findLicenseByID } from "@/actions/license/license";
import { SeedsStateBothLicense } from "@/sharedinterfaces/seeds/license/seedsStateBothLicense.interface";
import { mapLicenseToSeedsStateBothLicense } from "../../seedsLicenseMapper";
import { preAuthorizeStaff } from "@/actions/staff/authorizeStaff";

export const updateSeedsStateBothLicense = async (id: string, data: SeedsStateBothLicense, token: string) => {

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
    return mapLicenseToSeedsStateBothLicense(updatedLicense);
};

export const findSeedsStateBothLicenseById = async (id: string, token: string) => {
    await preAuthorizeStaff(token);
    const license = await findLicenseByID(id)
    return mapLicenseToSeedsStateBothLicense(license);

};
