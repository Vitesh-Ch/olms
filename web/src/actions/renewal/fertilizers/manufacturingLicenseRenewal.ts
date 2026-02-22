'use server';
import { preAuthorizeApplicant } from "@/actions/applicant/authorizeApplicant";
import { FertilizerApplicationDataType } from "@/sharedinterfaces/seeds/seedsTypes";
import { prisma } from "../../../../lib/prisma";
import { findApplicationByID } from "@/actions/application/application";
import { mapApplicationTofertilizersManufacturingLicenseRenewal } from "@/actions/fertilizers/fertilizersApplicationMapper";

export const updateFertilizerLicenseRenewalApplication = async (id: string, data: FertilizerApplicationDataType, token: string) => {
    
    await preAuthorizeApplicant(token);
    const updatedRenewalData = await prisma.application.update({
        where: { id: id },
        data: {
            applicantId: data.applicantId,
            jurisdictionId: data.jurisdictionId,
            formData: data.formData ? JSON.parse(JSON.stringify(data.formData)) : {},
            department: data.department,
            status: data.status,
            referenceNo: data.referenceNo,
            renewalData:data.renewalData ? JSON.parse(JSON.stringify(data.renewalData)): {},
            updatedTimeStamp: new Date(),
            isDeleted: data.isDeleted ?? false
        }
    });
     return mapApplicationTofertilizersManufacturingLicenseRenewal(updatedRenewalData);
};

export const findFertilizersRenewalApplicationById = async (id: string, token: string) => {
    await preAuthorizeApplicant(token);
    const application = await findApplicationByID(id);
    return mapApplicationTofertilizersManufacturingLicenseRenewal(application);
};

