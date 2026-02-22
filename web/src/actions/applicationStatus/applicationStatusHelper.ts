'use server';
import { Application, ApplicationStageStatus, Department, Designation, FormStatus, Jurisdiction, Level } from '@prisma/client';
import { prisma } from '../../../lib/prisma';
import { Action, ApplicationForm, Step, WorkFlow } from '@/sharedinterfaces/applicationForm/applicationForm.interface';
import { preAuthorizeStaff } from '../staff/authorizeStaff';
import { ActionsTaken, ApplicationStatus, StepStatus } from '@/sharedinterfaces/applicationStatus/applicationStatus.interface';


export const updatePendingParentInspectionForStaff = async (staffId: string, token: string) => {
    await preAuthorizeStaff(token);

    const applicationStatuses = await prisma.applicationStatus.findMany({
        where: {
            processedById: staffId,
            isDeleted: false,
            AND: [
                {
                    actionTaken: {
                        path: ['status'],
                        equals: StepStatus.INSPECTION_COMPLETED,
                    },
                },
                {
                    NOT: {
                        actionTaken: {
                            path: ['actions'],
                            array_contains: Action.CHILD_INSPECT,
                        },
                    },
                },
                { status: ApplicationStageStatus.PENDING },
            ],
        },
    });

    if (!applicationStatuses || applicationStatuses.length === 0) {
        return;
    }

    for (const record of applicationStatuses) {
        await prisma.applicationStatus.update({
            where: { id: record.id },
            data: {
                status: ApplicationStageStatus.COMPLETED,
                actionTaken: {
                    ...(record.actionTaken as Record<string, any>),
                    status: StepStatus.FORWARDED,
                },
            },
        });
    }
};

export const findAndUpdateParentInspectionByCompletedChilds = async (staffId: string) => {
    // 2. Find & update parent in one go
    const parent = await prisma.applicationStatus.findFirst({
        where: {
            processedById: staffId,
            isDeleted: false,
            status: ApplicationStageStatus.PENDING,
            NOT: {
                actionTaken: {
                    path: ['actions'],
                    array_contains: Action.CHILD_INSPECT,
                },
            },
        }
    });

    if (!parent) {
        return;
    }

    // Update timestamp in same flow
    return prisma.applicationStatus.update({
        where: { id: parent.id },
        data: {
            updatedTimeStamp: new Date(),
        },
    });
}