'use server'
import { preAuthorizeApplicant } from "@/actions/applicant/authorizeApplicant";
import { prisma } from "../../../../lib/prisma";
import { FertilizerApplicationDataType } from "@/sharedinterfaces/seeds/seedsTypes";
import { mapApplicationTofertilizersAmendment } from "../fertilizersApplicationMapper";
import { findApplicationByID } from "@/actions/application/application";


export const updateFertilizersManufacturingAmendment = async (id: string, data: FertilizerApplicationDataType, token: string) => {
    await preAuthorizeApplicant(token);
    const updatedAmendment = await prisma.application.update({
        where: { id: id },
        data: {
            applicantId: data.applicantId,
            jurisdictionId: data.jurisdictionId,
            formData: JSON.parse(JSON.stringify(data.formData)),
            department: data.department,
            status: data.status,
            referenceNo: data.referenceNo,
            amendmentData: data.amendmentData ? JSON.parse(JSON.stringify(data.amendmentData)) : null,
            updatedTimeStamp: new Date(),
            isDeleted: data.isDeleted ?? false
        }
    });
     return mapApplicationTofertilizersAmendment(updatedAmendment);
};

export const findFertilizersAmendmentLicenseApplicationById = async (id: string, token: string) => {
    await preAuthorizeApplicant(token);
    const application = await findApplicationByID(id)
    return mapApplicationTofertilizersAmendment(application);
};