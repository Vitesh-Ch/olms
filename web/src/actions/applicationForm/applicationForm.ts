"use server";
import { prisma } from '../../../lib/prisma';
import { ApplicationForm, WorkFlow } from '../../../../mobile/shared/interfaces/applicationForm/applicationForm.interface'
import { ApplicationFormSearchParams } from '../../../../mobile/shared/interfaces/additionalInterfaces/ApplicationFormSearchParams.interface'
import { Category, Department, Type } from '@prisma/client';
import { preAuthorizeSuperAdmin } from '../admin/authorizeAdmin';
import { preAuthorizeApplicant } from '../applicant/authorizeApplicant';

export const createApplicationForm = async (data: ApplicationForm) => {
    return await prisma.applicationForm.create({
        data: {
            name: data.name,
            department: data.department,
            level: data.level,
            category: data.category as Category,
            subCategory: data.subCategory,
            type: data.type as Type,
            flowConfig: structuredClone(JSON.stringify(data.flowConfig)),
            version: data.version,
            isDeleted: data.isDeleted ?? false
        }
    });
};

export const findApplicationForm = async (searchParams: ApplicationFormSearchParams) => {
    const { department, level, category, subCategory, type, amendmentType } = searchParams;

    const applicationForm = await prisma.applicationForm.findFirst({
        where: {
            department,
            level,
            category: category as Category,
            type: type as Type,
            isDeleted: false,
            ...(subCategory && { subCategory }),
            ...(amendmentType && { amendmentType })
        },
    });

    if (!applicationForm) {
        throw new Error("Application form not found");
    }

    return applicationForm as unknown as ApplicationForm;
};

export const findApplicationFormById = async (id: string) => {
    const applicationForm = await prisma.applicationForm.findUnique({
        where: {
            id: id
        },
    });

    if (!applicationForm) {
        throw new Error("Application form not found");
    }

    return applicationForm as unknown as ApplicationForm;
};

export const findApplicationForms = async (department: Department, token: string) => {
    await preAuthorizeSuperAdmin(token)

    const applicationForms = await prisma.applicationForm.findMany({
        where: {
            department: department,
            isDeleted: false
        },
    });

    if (!applicationForms) {
        return []
    }

    return applicationForms as unknown as ApplicationForm[];
};

export const updateApplicationFormById = async (id: string, flowConfig: WorkFlow, token: string) => {
    await preAuthorizeSuperAdmin(token)
    const updatedApplicationForm = await prisma.applicationForm.update({
        where: {
            id: id
        },
        data: {
            flowConfig: JSON.parse(JSON.stringify(flowConfig)),
        }
    });

    if (!updatedApplicationForm) {
        throw new Error("Application form not found");
    }

    return updatedApplicationForm as unknown as ApplicationForm;
};


export const findApplicationFormsByApplicationIds = async (applicationIds: string[]) => {
    const applicationForms = await prisma.applicationForm.findMany({
        where: {
            id: { in: applicationIds },
            isDeleted: false
        },
    });

    return applicationForms ?? [];
}

export const getApplicationFormById = async (id: string, token: string) => {
    await preAuthorizeApplicant(token)
    const applicationForm = await prisma.applicationForm.findUnique({
        where: {
            id: id
        },
    });

    if (!applicationForm) {
        throw new Error("Application form not found");
    }

    return applicationForm as unknown as ApplicationForm;
};