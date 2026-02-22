'use server';
import { Gender, Privilege, Role, StaffDesignation, Status } from '@prisma/client';
import { prisma } from '../../../lib/prisma';
import { DesignationName, Staff } from '@/sharedinterfaces/staff/staff.interface';
import { Department } from '@/sharedutilities/enum/department';
import { staffMapper } from './staffMapper';
import { preAuthorizeForAdminOrStaff, preAuthorizeSuperAdmin } from '../admin/authorizeAdmin';
import { setSessionVariablesForSystem } from '../utils/rls/setSessionVariables';
import { preAuthorizeStaff } from './authorizeStaff';
import { vi } from 'date-fns/locale';
import { Prisma, PrismaClient } from '@prisma/client';

export const createStaff = async (staffData: Staff, token: string) => {
    await preAuthorizeSuperAdmin(token);

    if (!staffData.mobileNumber) {
        throw new Error('Mobile Number is required');
    }

    // Check for existing staff with same mobile number
    const existingStaff = await getStaffByMobileNumber(staffData.mobileNumber);
    if (existingStaff) {
        throw new Error(`User already exists with mobile number ${staffData.mobileNumber}`);
    }

    console.log('Preparing to create Staff with Data:', staffData);

    // Start transaction
    return await prisma.$transaction(async (tx) => {
        // 1️⃣ Create base staff record
        const { staffDesignations, ...staffFields } = staffData;
        console.log('Creating Staff with fields:', staffFields);
        const createdStaff = await tx.staff.create({
            data: {
                ...staffFields,
                photo: staffData.photo ? JSON.parse(JSON.stringify(staffData.photo)) : null,
                gender: staffData.gender as Gender,
                role: staffData.role as unknown as Role,
                privileges: staffData.privileges as unknown as Privilege[],
                status: staffData.status as Status,
                isDeleted: staffData.isDeleted || false,
                createdTimeStamp: staffData.createdTimeStamp || new Date(),
                updatedTimeStamp: staffData.updatedTimeStamp || new Date(),
            },
        });

        console.log('Staff created:', createdStaff.id);

        // 2️⃣ Handle staffDesignations if provided
        if (staffDesignations && staffDesignations.length > 0) {
            for (const sd of staffDesignations) {
                console.log('Processing staffDesignation:', sd);

                // Find or create Designation
                let existingDesignation = await tx.designation.findFirst({
                    where: {
                        designation: sd.designation?.designation,
                        department: sd.designation?.department as Department,
                        isDeleted: false,
                    },
                });

                if (!existingDesignation) {
                    existingDesignation = await tx.designation.create({
                        data: {
                            designation: sd.designation?.designation as DesignationName,
                            department: sd.designation?.department as Department,
                        },
                    });
                    console.log('Created new Designation:', existingDesignation);
                }

                // Find Jurisdiction (auto-skip if all jurisdiction codes are empty)
                let jurisdictionId: string | null = null;
                const j = sd.jurisdiction;

                // 1️⃣ CASE: All codes empty → STATE LEVEL
                const allCodesEmpty =
                    !j?.districtCode &&
                    !j?.divisionCode &&
                    !j?.mandalCode &&
                    (!j?.villageCodes || j.villageCodes.length === 0);

                if (allCodesEmpty) {
                    jurisdictionId = null; // State-level access
                } else {
                    // 2️⃣ START FALLBACK SEARCH
                    let existingJurisdiction = null;

                    // ---- LEVEL 1: Full match including village codes ----
                    if (j.villageCodes?.length) {
                        existingJurisdiction = await tx.jurisdiction.findFirst({
                            where: {
                                stateCode: j.stateCode,
                                districtCode: j.districtCode,
                                divisionCode: j.divisionCode ?? null,
                                mandalCode: j.mandalCode ?? null,
                                isDeleted: false,
                                villageCodes: { hasEvery: j.villageCodes },
                            },
                        });
                    }

                    // ---- LEVEL 2: No villageCodes → match up to mandal ----
                    if (!existingJurisdiction && j.mandalCode) {
                        existingJurisdiction = await tx.jurisdiction.findFirst({
                            where: {
                                stateCode: j.stateCode,
                                districtCode: j.districtCode,
                                divisionCode: j.divisionCode ?? null,
                                mandalCode: j.mandalCode ?? null,
                                isDeleted: false,
                            },
                        });
                    }

                    // ---- LEVEL 3: No mandalCode → match up to division ----
                    if (!existingJurisdiction && j.divisionCode) {
                        existingJurisdiction = await tx.jurisdiction.findFirst({
                            where: {
                                stateCode: j.stateCode,
                                districtCode: j.districtCode,
                                divisionCode: j.divisionCode ?? null,
                                isDeleted: false,
                            },
                        });
                    }

                    // ---- LEVEL 4: No divisionCode → match only district ----
                    if (!existingJurisdiction && j.districtCode) {
                        existingJurisdiction = await tx.jurisdiction.findFirst({
                            where: {
                                stateCode: j.stateCode,
                                districtCode: j.districtCode,
                                isDeleted: false,
                            },
                        });
                    }

                    // ---- LEVEL 5: No districtCode → get NULL jurisdiction row ----
                    if (!existingJurisdiction) {
                        existingJurisdiction = await tx.jurisdiction.findFirst({
                            where: {
                                stateCode: j.stateCode,
                                districtCode: null,
                                divisionCode: null,
                                mandalCode: null,
                                isDeleted: false,
                            },
                        });
                    }

                    // If STILL not found → error
                    if (!existingJurisdiction) {
                        throw new Error(`Jurisdiction not found for: ${JSON.stringify(j)}`);
                    }

                    jurisdictionId = existingJurisdiction.id;
                }


                // Avoid duplicate staffDesignation
                const alreadyExists = await tx.staffDesignation.findFirst({
                    where: {
                        staffId: createdStaff.id,
                        designationId: existingDesignation.id,
                        jurisdictionId: jurisdictionId,
                    },
                });

                if (!alreadyExists) {
                    await tx.staffDesignation.create({
                        data: {
                            staffId: createdStaff.id,
                            designationId: existingDesignation.id,
                            jurisdictionId: jurisdictionId,
                            createdTimeStamp: sd.createdTimeStamp || new Date(),
                            updatedTimeStamp: sd.updatedTimeStamp || new Date(),
                            isDeleted: sd.isDeleted || false,
                        },
                    });
                    console.log('Created StaffDesignation for staff:', createdStaff.id);
                } else {
                    console.log('Duplicate staffDesignation skipped:', alreadyExists.id);
                }
            }
        }

        // 3️⃣ Fetch final staff with relationships
        const finalStaff = await tx.staff.findUnique({
            where: { id: createdStaff.id },
            include: {
                staffDesignations: {
                    include: {
                        designation: true,
                        jurisdiction: true,
                    },
                },
            },
        });

        console.log('Final created Staff:', finalStaff);

        return staffMapper(finalStaff as unknown as Staff);
    });
};

export const getStaffById = async (id: string, token: string) => {
    await preAuthorizeForAdminOrStaff(token);
    const staff = await prisma.staff.findUnique({
        where: {
            id,
            isDeleted: false,
        },
        include: {
            staffDesignations: {
                include: {
                    designation: true,
                    jurisdiction: true,
                },
            },
        },
    });

    if (!staff) {
        throw new Error(`Staff with ID ${id} not found or is deleted`);
    }

    return staffMapper(staff as unknown as Staff);
};
export const getStaffProfileById = async (id: string, token: string) => {
    await preAuthorizeStaff(token);
    const staff = await prisma.staff.findUnique({
        where: {
            id,
            isDeleted: false,
        },
        include: {
            staffDesignations: {
                include: {
                    designation: true,
                    jurisdiction: true,
                },
            },
        },
    });

    if (!staff) {
        throw new Error(`Staff with ID ${id} not found or is deleted`);
    }

    return staffMapper(staff as unknown as Staff);
};

export const getStaffByStaffId = async (id: string, token?: string, tx: Prisma.TransactionClient | PrismaClient = prisma) => {
    // await setSessionVariablesForSystem();
    // // await preAuthorizeStaff(token)
    const staff = await tx.staff.findUnique({
        where: {
            id,
            isDeleted: false,
        },
    });
    return staff;
};
export const getStaffByStaffIds = async (ids: string[] | undefined) => {
    if (!ids) {
        return [];
    }
    await setSessionVariablesForSystem();
    // // await preAuthorizeStaff(token)
    const staff = await prisma.staff.findMany({
        where: {
            id: {
                in: ids,
            },
            isDeleted: false,
        },
    });
    return staff;
};

export const getStaff = async (token: string) => {
    await preAuthorizeSuperAdmin(token);

    const staff = await prisma.staff.findMany({
        where: {
            isDeleted: false,
        },
        include: {
            staffDesignations: {
                include: {
                    designation: true,
                    jurisdiction: true,
                },
            },
        },
    });

    return staff.map((staffMember) => staffMapper(staffMember as unknown as Staff));
};

export const getStaffByUsernameAndPswd = async (username: string, password: string) => {
    let staff;
    const result = await prisma.$queryRaw<{ id: number; username: string; mobileNumber: string | null }[]>`
    SELECT id, username, "mobile_number"
    FROM "staff"
    WHERE username = ${username}
    AND password = crypt(${password}, password)
  `;
    if (result.length == 0) {
        staff = await prisma.staff.findUnique({
            where: {
                username: username,
                password: password,
                role: Role.STAFF,
                isDeleted: false,
            },
        });
    } else {
        staff = result[0];
    }
    return staff;
};


export const getStaffByMobileNumber = async (mobileNumber: string) => {
    const staff = await prisma.staff.findUnique({
        where: {
            mobileNumber: mobileNumber,
            isDeleted: false,
        },
    });

    if (!staff) {
        console.log("No staff found for mobile:", mobileNumber);
        return null;
    }

    const staffDesignations = await prisma.staffDesignation.findMany({
        where: {
            staffId: staff.id,
            isDeleted: false,
        },
        include: {
            designation: true,
            jurisdiction: true,
        },
    });

    // Extract only designation names
    const designationsArray = staffDesignations.map(
        (sd) => sd.designation.designation
    );

    return {
        ...staff,
        designations: designationsArray, // same output format as getStaffByUsername
    };
};


export const getStaffByUsername = async (username: string) => {
    const staff = await prisma.staff.findUnique({
        where: {
            username: username,
            isDeleted: false,
            role: Role.STAFF,
        },
    });

    if (!staff) {
        console.log("No staff found for username:", username);
        return null;
    }

    // console.log('Fetched Staff by Username:', staff);

    const staffDesignations = await prisma.staffDesignation.findMany({
        where: {
            staffId: staff.id,
            isDeleted: false,
        },
        include: {
            designation: true,
            jurisdiction: true,
        },
    });

    // console.log('Fetched Designations for Staff:', staffDesignations);

    // Extract only designation objects
    const designationsArray = staffDesignations.map(sd => sd.designation.designation);

    // console.log('Mapped Designations Array:', designationsArray);

    // Attach designations array to the staff object
    return {
        ...staff,
        designations: designationsArray
    };
};

export const updateStaffById = async (id: string, updatedData: Partial<Staff>, token: string) => {
    await preAuthorizeForAdminOrStaff(token);
    console.log('Updating Staff ID:', id, 'with Data:', JSON.stringify(updatedData, null, 2));

    return await prisma.$transaction(async (tx) => {
        const { staffDesignations, ...staffFields } = updatedData;

        // 1️⃣ Update basic staff fields
        let updatedStaff;
        if (Object.keys(staffFields).length > 0) {
            if (staffFields.status === 'IN_ACTIVE') {
                staffFields.status = 'INACTIVE' as any;
                staffFields.isDeleted = true;

                // 🔹 Also mark all related staffDesignations as deleted
                await tx.staffDesignation.updateMany({
                    where: { staffId: id },
                    data: { isDeleted: true },
                });
                console.log('Marked all staffDesignations as deleted for staff:', id);
            }
            updatedStaff = await tx.staff.update({
                where: { id },
                data: staffFields as StaffDesignation,
            });
        }

        // 2️⃣ Handle StaffDesignations (add or remove)
        if (staffDesignations) {
            console.log('Incoming staffDesignations:', staffDesignations);

            // Fetch existing designations from DB
            const existingDesignations = await tx.staffDesignation.findMany({
                where: { staffId: id },
            });
            console.log('Existing staffDesignations in DB:', existingDesignations);

            // Extract IDs from incoming data
            const incomingIds = staffDesignations.filter((sd) => sd.id).map((sd) => sd.id);

            // Identify removed designations (HARD DELETE)
            const removedDesignations = existingDesignations.filter((existing) => !incomingIds.includes(existing.id));

            for (const removed of removedDesignations) {
                await tx.staffDesignation.delete({
                    where: { id: removed.id },
                });
                console.log('Hard deleted staffDesignation:', removed.id);
            }

            // Add new designations
            for (const sd of staffDesignations) {
                const { designation, jurisdiction } = sd;

                if (!designation?.designation || !designation?.department) continue;

                // Find or create Designation
                let existingDesignation = await tx.designation.findFirst({
                    where: {
                        designation: designation.designation,
                        department: designation.department as Department,
                        isDeleted: false,
                    },
                });
                // console.log('Existing Designation found:', existingDesignation);
                if (!existingDesignation) {
                    existingDesignation = await tx.designation.create({
                        data: {
                            designation: designation.designation,
                            department: designation.department as Department,
                        },
                    });
                }

                // Find Jurisdiction
                let jurisdictionId: string | null = null;
                const j = sd.jurisdiction;

                // If all codes except state are empty → treat as state-level
                const allCodesEmpty = !j?.districtCode && !j?.divisionCode && !j?.mandalCode;

                if (allCodesEmpty) {
                    jurisdictionId = null;
                } else {
                    // Build strict match filter
                    const whereClause: any = {
                        stateCode: j?.stateCode,
                        districtCode: j?.districtCode || null,
                        divisionCode: j?.divisionCode || null,
                        mandalCode: j?.mandalCode || null,
                        isDeleted: false,
                    };
                    if (j.villageCodes && j?.villageCodes?.length > 0) {
                        whereClause.villageCodes = {
                            hasSome: j.villageCodes,
                        };
                    }
                    console.log('Searching Jurisdiction with exact codes:', whereClause);
                    let existingJurisdiction = await tx.jurisdiction.findFirst({
                        where: whereClause,
                    });

                    if (!existingJurisdiction) {
                        throw new Error(`Jurisdiction not found for exact codes: ${JSON.stringify(whereClause)}`);
                    }

                    if (existingJurisdiction && j?.villageCodes && j.villageCodes.length > 0) {
                        const updatedJurisdiction = await tx.jurisdiction.update({
                            where: { id: existingJurisdiction.id },
                            data: {
                                villageCodes: j.villageCodes,
                            },
                        });
                        existingJurisdiction = updatedJurisdiction;
                    }
                    console.log('Existing Jurisdiction found *******************:', existingJurisdiction);
                    jurisdictionId = existingJurisdiction.id;
                }
                // Prevent duplicate before creating
                if (sd.id) {
                    await tx.staffDesignation.update({
                        where: { id: sd.id },
                        data: {
                            designationId: existingDesignation.id,
                            jurisdictionId,
                        },
                    });
                } else {
                    const alreadyExists = await tx.staffDesignation.findFirst({
                        where: {
                            staffId: id,
                            designationId: existingDesignation.id,
                            jurisdictionId,
                        },
                    });

                    if (!alreadyExists) {
                        await tx.staffDesignation.create({
                            data: {
                                staffId: id,
                                designationId: existingDesignation.id,
                                jurisdictionId,
                            },
                        });
                    }
                }
            }
        }

        // 3️⃣ Fetch final staff with active designations
        const finalStaff = await tx.staff.findUnique({
            where: { id },
            include: {
                staffDesignations: {
                    include: {
                        designation: true,
                        jurisdiction: true,
                    },
                },
            },
        });

        console.log('Final Staff after update:', JSON.stringify(finalStaff, null, 2));
        return staffMapper(finalStaff as unknown as Staff);
    });
};
export const updateStaffProfileById = async (id: string, updatedData: Staff, token: string) => {
    await preAuthorizeForAdminOrStaff(token);
    const existingStaff = await prisma.staff.findUnique({
        where: {
            id,
            isDeleted: false,
        },
    });

    if (!existingStaff) {
        throw new Error(`Staff with ID ${id} not found or is deleted`);
    }

    const updatedStaff = await prisma.staff.update({
        where: {
            id,
            isDeleted: false,
        },
        data: {
            ...existingStaff,
            gender: updatedData.gender as Gender,
            photo: JSON.parse(JSON.stringify(existingStaff?.photo)),
            name: updatedData.name,
            dob: updatedData.dob,
            email: updatedData.email,
        },
    });

    return staffMapper(updatedStaff as unknown as Staff);
};

export const fetchStaffById = async (id: string) => {
    return await prisma.staff.findUnique({
        where: {
            id,
            isDeleted: false,
        },
    });
};
