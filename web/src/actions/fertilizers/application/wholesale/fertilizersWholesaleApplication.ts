'use server'
import { preAuthorizeApplicant } from "@/actions/applicant/authorizeApplicant";
import { prisma } from "../../../../../lib/prisma";
import { findApplicationByID } from "@/actions/application/application";
import { mapApplicationTofertilizersWholesaleApplication } from "../../fertilizersApplicationMapper";
import { FertilizersWholesaleApplication } from '@/sharedinterfaces/fertilizers/wholesale/fertilizersWholesaleApplication.interface'
import { FormStatus } from "@prisma/client";

export const updateFertilizersWholesaleApplication = async (id: string, data: FertilizersWholesaleApplication, token: string) => {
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
    return mapApplicationTofertilizersWholesaleApplication(updatedApplication);
};

export const findFertilizersWholesaleApplicationById = async (id: string, token: string) => {
    await preAuthorizeApplicant(token);
    const application = await findApplicationByID(id)
    return mapApplicationTofertilizersWholesaleApplication(application);
};
