import { prisma } from '@/prisma/prisma';
import { Prisma } from '@prisma/client';

type ApplicationUpdatableFields = Prisma.ApplicationUpdateInput;

export const updateApplicationById = async (id: string, dataToBeUpdated: Partial<ApplicationUpdatableFields>) => {
    if (!Object.keys(dataToBeUpdated).length) {
        throw new Error('No valid fields provided for update.');
    }

    return await prisma.application.update({
        where: { id: id },
        data: dataToBeUpdated,
    });
};
