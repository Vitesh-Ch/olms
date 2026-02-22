'use server';
import { Privilege } from '@/sharedinterfaces/auth/role.interface';
import { Prisma, PrismaClient } from '@prisma/client';
import { prisma } from '../../../lib/prisma';
import { preAuthorizeAdmin, preAuthorizeForLegacy } from '../admin/authorizeAdmin';
import { preAuthorizeStaff } from './authorizeStaff';

export const getStaffJurisdictionByStaffId = async (staffId: string) => {

    const staffDesignation = await prisma.staffDesignation.findFirst({
        where: {
            staffId: staffId,
            isDeleted: false,
        },
        include: {
            jurisdiction: true,
        }
    });
    if (!staffDesignation || !staffDesignation.jurisdiction) {
        return null;
    }
    return staffDesignation.jurisdiction;
}

export const getStaffJurisdictionsByStaffId = async (staffId: string) => {

    const staffDesignations = await prisma.staffDesignation.findMany({
        where: {
            staffId: staffId,
            isDeleted: false,
        },
        include: {
            jurisdiction: true,
        }
    });
    if (!staffDesignations) {
        return null;
    }
    return staffDesignations
        .filter((designation) => designation.jurisdiction != null)
        .map((designation) => designation.jurisdiction);
}

export const getJurisdictions = async (districtCode: string, divisionCode: string, mandalCode: string, villageCodes?: string[]) => {
    const districtJurisdiction = await prisma.jurisdiction.findFirst({
        where: {
            districtCode: districtCode,
            divisionCode: null,
            mandalCode: null,
            isDeleted: false,
        },
    });
    const divisionJurisdiction = await prisma.jurisdiction.findFirst({
        where: {
            districtCode: districtCode,
            divisionCode: divisionCode,
            mandalCode: null,
            isDeleted: false,
        },
    });

    let villageJurisdiction = null;
    let mandalJurisdiction = null;

    if (villageCodes && villageCodes.length > 0) {
        villageJurisdiction = await prisma.jurisdiction.findFirst({
            where: {
                districtCode,
                divisionCode,
                mandalCode,
                villageCodes: {
                    hasSome: villageCodes,
                },
                isDeleted: false,
            },
        });
    }

    if (!villageJurisdiction) {
        mandalJurisdiction = await prisma.jurisdiction.findFirst({
            where: {
                districtCode,
                divisionCode,
                mandalCode,
                isDeleted: false,
            },
        });
    }
    return {
        districtJurisdiction: districtJurisdiction,
        divisionJurisdiction: divisionJurisdiction,
        mandalJurisdiction: mandalJurisdiction,
        villageJurisdiction: villageJurisdiction,
    };
}

export const getMandalJurisdiction = async (districtCode: string, divisionCode: string, mandalCode: string, villageCodes?: string[]) => {
    let res = null;

    if (villageCodes && villageCodes.length > 0) {
        res = await prisma.jurisdiction.findFirst({
            where: {
                districtCode,
                divisionCode,
                mandalCode,
                villageCodes: {
                    hasSome: villageCodes,
                },
                isDeleted: false,
            },
        });
    }

    if (!res) {
        res = await prisma.jurisdiction.findFirst({
            where: {
                districtCode,
                divisionCode,
                mandalCode,
                isDeleted: false,
            },
        });
    }

    return res;
};
export const getDivisionJurisdiction = async (districtCode: string, divisionCode: string) => {
    return await prisma.jurisdiction.findFirst({
        where: {
            districtCode: districtCode,
            divisionCode: divisionCode,
            mandalCode: null,
            isDeleted: false,
        }
    })
}

export const getStaffByDesignationAndJurisdiction = async (designationIds: string[] | string, jurisdictionId?: string) => {
    console.log('Getting staff for designationId and jurisdictionId:', designationIds, jurisdictionId);
    const designationIdArray = Array.isArray(designationIds)
        ? designationIds
        : [designationIds];
    let res = await prisma.staffDesignation.findMany({
        where: {
            designationId: {
                in: designationIdArray
            },
            jurisdictionId: jurisdictionId ?? null,
            isDeleted: false
        }
    })
    console.log('Staff found for designationId and jurisdictionId:***************', res);
    return res;
}

export const getMandalCodesByDivisionCode = async (divisionCode: string) => {
    return await prisma.jurisdiction.findMany({
        where: {
            divisionCode: divisionCode,
            isDeleted: false,
        }
    })
}

export const getDivisionAndMandalCodes = async (districtCode: string) => {
    return await prisma.jurisdiction.findMany({
        where: {
            districtCode: districtCode,
            isDeleted: false,
        }
    })
}

export const getAllJurisdictionCodes = async () => {
    return await prisma.jurisdiction.findMany({
        where: {
            isDeleted: false,
        }
    })
}

export const getJurisdictionsDataByStaffId = async (staffId: string, type: string, token: string) => {
    if (type === 'pesticides') {
        await preAuthorizeForLegacy(token, Privilege.PESTICIDES_LEGACY)
    } else if (type === 'Fertilizers') {
        await preAuthorizeForLegacy(token, Privilege.FERTILIZERS_LEGACY)
    }
    const jurisdiction = await getStaffJurisdictionByStaffId(staffId)
    if (!jurisdiction) {
        return await getAllJurisdictionCodes()
    }
    if (jurisdiction.mandalCode) {
        return []
    } else if (jurisdiction.divisionCode) {
        return await getMandalCodesByDivisionCode(jurisdiction.divisionCode)
    } else if (jurisdiction.districtCode) {
        return await getDivisionAndMandalCodes(jurisdiction.districtCode)
    }
}


export const getStaffDesignationByStaffId = async (staffId: string) => {
    const staffDesignations = await prisma.staffDesignation.findMany({
        where: {
            staffId: staffId,
            isDeleted: false,
        },
        include: {
            jurisdiction: true,
            designation: true
        }
    });
    if (!staffDesignations) {
        return null;
    }
    return staffDesignations.map((sd) => ({
        designation: sd.designation.designation,
        jurisdiction: sd.jurisdiction,
    }));
}
export const getStaffDesignationByDesignationId = async (designationId: string, tx: Prisma.TransactionClient | PrismaClient = prisma) => {
    const staffDesignations = await tx.staffDesignation.findMany({
        where: {
            designationId: designationId,
            isDeleted: false,
        },
        include: {
            jurisdiction: true,
            designation: true,
            staff: true
        }
    });
    if (!staffDesignations) {
        return null;
    }
    return staffDesignations
}