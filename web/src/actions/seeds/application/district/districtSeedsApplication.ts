"use server";

import { preAuthorizeApplicant } from "@/actions/applicant/authorizeApplicant";
import { preAuthorizeStaff } from "@/actions/staff/authorizeStaff";
import { verifyJwt } from "@/actions/auth/Jwttoken";
import { Role } from "@/sharedinterfaces/auth/role.interface";
import { SeedsDistrictApplication } from "@/sharedinterfaces/seeds/district/seedsDistrictApplication.interface";
import { mapApplicationToSeedsDistrictApplication } from "../../seedsApplicationMapper";
import { prisma } from "../../../../../lib/prisma";
import { findApplicationByID } from "@/actions/application/application";

export const updateSeedsDistrictApplication = async (id: string, data: SeedsDistrictApplication, token: string) => {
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
    return mapApplicationToSeedsDistrictApplication(updatedApplication);
};

export const findSeedsDistrictApplicationById = async (id: string, token: string) => {
    const decoded = await verifyJwt(token);
    if (decoded.role === Role.STAFF) {
        await preAuthorizeStaff(token);
    } else {
        await preAuthorizeApplicant(token);
    }
    const application = await findApplicationByID(id)
    return mapApplicationToSeedsDistrictApplication(application);
};
