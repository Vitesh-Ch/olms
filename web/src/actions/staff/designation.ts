'use server';
import { DesignationName } from "@/sharedinterfaces/staff/staff.interface";
import { Department, Designation } from "@prisma/client";
import { prisma } from '../../../lib/prisma';
import { Prisma, PrismaClient } from '@prisma/client';

export const getDesignationByNameAndDept = async (designationName: DesignationName, department: Department) => {

    const designation = await prisma.designation.findFirst({
        where: {
            designation: designationName,
            department: department,
            isDeleted: false,
        }
    });
    if (!designation) {
        throw new Error("Designation Not Found");
    }
    return designation;
}

export const getDesignationByName = async (
    designationName: DesignationName,
    department?: Department,
    tx: Prisma.TransactionClient | PrismaClient = prisma
): Promise<Designation[]> => {
    const normalizedInput = designationName.toLowerCase().replace(/\s+/g, '');

    const allDesignations = await tx.designation.findMany({
        where: { isDeleted: false }
    });

    // Filter by normalized name
    const matchedByName = allDesignations.filter(d =>
        d.designation.toLowerCase().replace(/\s+/g, '') === normalizedInput
    );

    if (matchedByName.length === 0) {
        throw new Error("Designation Not Found");
    }

    // If department is provided => return [ALL, department-record]
    if (department) {
        const result: typeof matchedByName = [];

        const allDept = matchedByName.find(d => d.department === 'ALL');
        const specificDept = matchedByName.find(d => d.department === department);

        if (allDept) result.push(allDept);
        if (specificDept) result.push(specificDept);

        if (result.length === 0) {
            throw new Error("Designation Not Found");
        }

        return result;
    }

    // If no department passed => return all matches (ALL + any departments)
    return matchedByName;
};

export const getDesignationAndStaffByJurisdictionId = async (
    jurisdictionId: string,
    designationIds: string[]
) => {
    const staffDesignation = await prisma.staffDesignation.findFirst({
        where: {
            jurisdictionId,
            isDeleted: false,
            designationId: {
                in: designationIds, // only the two you pass
            },
        },
        include: {
            designation: true,
            staff: true,
        },
    });

    // returns OBJECT or null
    return staffDesignation;
};

// export const getDesignationAndStaffByJurisdictionId = async (jurisdictionId: string, designationId?: string) =>{
//     console.log("Getting designation and staff for jurisdictionId:", jurisdictionId, "and designationId:", designationId);
//  let  staffDesignation = await prisma.staffDesignation.findFirst({
//     where: {
//         jurisdictionId: jurisdictionId,
//          ...(designationId && { designationId }),
//         isDeleted: false,   
//     },
//     include: {
//         designation: true,
//         staff: true,
//     },
//  })
//  console.log("staffDesignation **********************",staffDesignation);
//  return staffDesignation;
// }

export const matchDesignation = async (
    staffDesignationByJuris: any,
    designation: any
) => {
    const staffDes = staffDesignationByJuris.designation;

    const matchedDesignation = designation.find(
        (d: any) =>
            d.designation === staffDes.designation &&
            d.department === staffDes.department
    ) || null;
    console.log('matchedDesignation in matchDesignation', matchedDesignation);
    return matchedDesignation;

};

export const getDesignationById = async (id: string, tx: Prisma.TransactionClient | PrismaClient = prisma) => {

    const designation = await tx.designation.findUnique({
        where: {
            id,
            isDeleted: false,
        }
    });
    if (!designation) {
        throw new Error("Designation Not Found");
    }
    return designation;
}

export const getDesignationsByDepartment = async (department: Department) => {
    const designations = await prisma.designation.findMany({
        where: {
            OR: [
                { department: department },
                { department: 'ALL' },
            ],
            isDeleted: false,
        },
    });

    if (!designations || designations.length === 0) {
        throw new Error("Designations Not Found for Department");
    }

    return designations.map(d => d.designation);
};