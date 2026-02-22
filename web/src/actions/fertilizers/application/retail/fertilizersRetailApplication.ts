'use server'
import { preAuthorizeApplicant } from "@/actions/applicant/authorizeApplicant";
import { prisma } from "../../../../../lib/prisma";
import { findApplicationByID } from "@/actions/application/application";
import { mapApplicationTofertilizersRetailApplication } from "../../fertilizersApplicationMapper";
import { FormStatus } from "@prisma/client";
import { FertilizerRetailApplication } from "@/sharedinterfaces/fertilizers/retail/fertilizersRetailApplication.interface";

export const updateFertilizersRetailApplication = async (id: string, data: FertilizerRetailApplication, token: string) => {
    await preAuthorizeApplicant(token);
    const updatedApplication = await prisma.application.update({
        where: { id },
        data: {
            applicantId: data.applicantId,
            applicationFormId: data.applicationFormId,
            jurisdictionId: data.jurisdictionId,
            formData: JSON.parse(JSON.stringify(data.formData)),
            amendmentData: data.amendmentData ? JSON.parse(JSON.stringify(data.amendmentData)) : null,
            department: data.department,
            status: data.status as FormStatus,
            referenceNo: data.referenceNo,
            updatedTimeStamp: new Date(),
            isDeleted: data.isDeleted ?? false,
            renewalData: data.renewalData ? JSON.parse(JSON.stringify(data.renewalData)) : null
        }
    });
    return mapApplicationTofertilizersRetailApplication(updatedApplication);
};

export const findFertilizersRetailApplicationById = async (id: string, token: string) => {
    await preAuthorizeApplicant(token);
    const application = await findApplicationByID(id)
    return mapApplicationTofertilizersRetailApplication(application);
};
