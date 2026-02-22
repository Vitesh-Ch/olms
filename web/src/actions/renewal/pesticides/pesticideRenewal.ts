'use server';
import { preAuthorizeApplicant } from "@/actions/applicant/authorizeApplicant";
import { PesticidesApplication } from "@/sharedinterfaces/seeds/seedsTypes";
import { prisma } from "../../../../lib/prisma";
import { mapApplicationToPesticidesRenewal } from "@/actions/pesticides/pesticideApplicationMapper";
import { findApplicationByID } from "@/actions/application/application";

export const updatePesticideRenewalApplication = async (id: string, data: PesticidesApplication, token: string) => {
    
    await preAuthorizeApplicant(token);
    const updatedAmendment = await prisma.application.update({
        where: { id: id },
        data: {
            applicantId: data.applicantId,
            jurisdictionId: data.jurisdictionId,
            formData:  JSON.parse(JSON.stringify(data.formData ?? {})),
            department: data.department,
            status: data.status,
            referenceNo: data.referenceNo,
            renewalData:  JSON.parse(JSON.stringify(data.renewalData ?? {})),
            updatedTimeStamp: new Date(),
            isDeleted: data.isDeleted ?? false
        }
    });
     return mapApplicationToPesticidesRenewal(updatedAmendment);
};

export const findPesticideRenewalApplicationById = async (id: string, token: string) => {
    await preAuthorizeApplicant(token);
    const application = await findApplicationByID(id)
    const mappedApplication = mapApplicationToPesticidesRenewal(application)
    return mappedApplication;
};

