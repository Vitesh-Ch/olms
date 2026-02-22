"use server";

import { preAuthorizeApplicant } from "@/actions/applicant/authorizeApplicant";
import { preAuthorizeStaff } from "@/actions/staff/authorizeStaff";
import { verifyJwt } from "@/actions/auth/Jwttoken";
import { Role } from "@/sharedinterfaces/auth/role.interface";
import { SeedsStateBothApplication } from "@/sharedinterfaces/seeds/state/both/seedsStateBothApplication.interface";
import { prisma } from "../../../../../../lib/prisma";
import { mapApplicationToSeedsStateBothApplication } from "@/actions/seeds/seedsApplicationMapper";
import { findApplicationByID } from "@/actions/application/application";

export const updateSeedsStateBothApplication = async (id: string, data: SeedsStateBothApplication, token: string) => {

    const decoded = await verifyJwt(token);
    if (decoded.role === Role.STAFF) {
        await preAuthorizeStaff(token);
    } else {
        await preAuthorizeApplicant(token);
    }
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
            isDeleted: data.isDeleted ?? false
        }
    });
    return mapApplicationToSeedsStateBothApplication(updatedApplication);
};

export const findSeedsStateBothApplicationById = async (id: string, token: string) => {
    const decoded = await verifyJwt(token);
    if (decoded.role === Role.STAFF) {
        await preAuthorizeStaff(token);
    } else {
        await preAuthorizeApplicant(token);
    }
    const application = await findApplicationByID(id)
    return mapApplicationToSeedsStateBothApplication(application);
};
