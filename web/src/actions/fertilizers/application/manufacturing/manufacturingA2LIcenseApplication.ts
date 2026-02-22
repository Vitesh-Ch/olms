'use server'
import { preAuthorizeApplicant } from "@/actions/applicant/authorizeApplicant";
import { prisma } from "../../../../../lib/prisma";
import { findApplicationByID } from "@/actions/application/application";
import { mapApplicationTofertilizersManufacturingA2License, mapApplicationTofertilizersManufacturingFLicense } from "../../fertilizersApplicationMapper";
import { FormStatus } from "@/sharedutilities/enum/formStatus";
import {FertilizerManufacturingA2LicenseApplication} from '@/sharedinterfaces/fertilizers/manufacturing/fertilizerManufacturingA2LicenseApplication.interface'

export const updateFertilizersA2LicenseApplication = async (id: string, data: FertilizerManufacturingA2LicenseApplication, token: string) => {
    await preAuthorizeApplicant(token);
    const updatedApplication = await prisma.application.update({
        where: { id },
        data: {
            applicantId: data.applicantId,
            applicationFormId: data.applicationFormId,
            jurisdictionId: data.jurisdictionId,
            formData: JSON.parse(JSON.stringify(data.formData)),
            department: data.department,
            status: data.status,
            referenceNo: data.referenceNo,
            updatedTimeStamp: new Date(),
            isDeleted: data.isDeleted ?? false,
            renewalData: JSON.parse(JSON.stringify(data.renewalData)),
        }
    });
    return mapApplicationTofertilizersManufacturingA2License(updatedApplication);
};

export const findFertilizersA2LicenseApplicationById = async (id: string, token: string) => {
    await preAuthorizeApplicant(token);
    const application = await findApplicationByID(id)
    return mapApplicationTofertilizersManufacturingA2License(application);
};
