import { Jurisdiction } from "@/sharedinterfaces/address/jurisdiction.interface";
import { Privilege, Role } from "@/sharedinterfaces/auth/role.interface";
import { Document } from "@/sharedinterfaces/document/document.interface";
import { DesignationName, Gender, LoginType, Staff, StaffDesignation, Status } from "@/sharedinterfaces/staff/staff.interface";
import { Department } from "@/sharedutilities/enum/department";
import { Designation, Staff as PrismaStaff, StaffDesignation as PrismaStaffDesignation } from "@prisma/client";

export const maptoStaff = (
    staff: PrismaStaff,
    staffDesignation: StaffDesignation,
    designation: Designation
): Staff => {
    return {
        id: staff.id,
        name: staff.name,
        gender: staff.gender as unknown as Gender,
        empId: staff.empId,
        address: staff.address ?? undefined,
        email: staff.email ?? undefined,
        mobileNumber: staff.mobileNumber ?? undefined,
        dob: staff.dob ?? undefined,
        photo: staff.photo as unknown as Document,
        designationId: staffDesignation?.designationId,
        designation: designation.designation,
        department: designation.department as unknown as Department,
        status: staff.status as unknown as Status,
        officialEmail: staff.officialEmail ?? undefined,
        username: staff.username ?? undefined,
        password: staff.password ?? undefined,
        role: staff.role as unknown as Role,
        privileges: staff.privileges as unknown as Privilege[],
        loginType: staff.loginType as unknown as LoginType,
        isDeleted: staff.isDeleted,
        createdTimeStamp: staff.createdTimeStamp,
        updatedTimeStamp: staff.updatedTimeStamp ?? undefined,
    };
};

export const staffMapper = (
    staff: Staff,
): Staff => {
    return {
        id: staff.id,
        name: staff.name,
        gender: staff.gender as unknown as Gender,
        empId: staff.empId,
        address: staff.address ?? undefined,
        email: staff.email ?? undefined,
        mobileNumber: staff.mobileNumber ?? undefined,
        dob: staff.dob ?? undefined,
        photo: staff.photo as unknown as Document,
        status: staff.status as unknown as Status,
        officialEmail: staff.officialEmail ?? undefined,
        username: staff.username ?? undefined,
        designationId: staff?.designationId,
        designation: staff.designation,
        department: staff.department as unknown as Department,
        password: staff.password ?? undefined,
        role: staff.role as unknown as Role,
        privileges: staff.privileges as unknown as Privilege[],
        loginType: staff.loginType as unknown as LoginType,
        isDeleted: staff.isDeleted ?? false,
        createdTimeStamp: staff.createdTimeStamp,
        updatedTimeStamp: staff.updatedTimeStamp ?? undefined,
        staffDesignations: (staff.staffDesignations ?? []).map((sd) => ({
            id: sd.id,
            staffId: sd.staffId,
            designationId: sd.designationId,
            jurisdictionId: sd.jurisdictionId ?? undefined,
            createdTimeStamp: sd.createdTimeStamp,
            updatedTimeStamp: sd.updatedTimeStamp ?? undefined,
            isDeleted: sd.isDeleted ?? false,
            designation: sd.designation
                ? {
                    id: sd.designation.id,
                    department: sd.designation.department as unknown as Department,
                    designation: sd.designation.designation as DesignationName,
                    isDeleted: sd.designation.isDeleted ?? false,
                    createdTimeStamp: sd.designation.createdTimeStamp,
                    updatedTimeStamp: sd.designation.updatedTimeStamp ?? undefined,
                }
                : undefined,
            jurisdiction: sd.jurisdiction
                ? {
                    stateCode: sd.jurisdiction.stateCode ?? undefined,
                    districtCode: sd.jurisdiction.districtCode ?? undefined,
                    divisionCode: sd.jurisdiction.divisionCode ?? undefined,
                    mandalCode: sd.jurisdiction.mandalCode ?? undefined,
                    villageCodes: sd.jurisdiction.villageCodes ?? undefined,
                    createdTimeStamp: sd.jurisdiction.createdTimeStamp ?? undefined,
                    updatedTimeStamp: sd.jurisdiction.updatedTimeStamp ?? undefined,
                }
                : undefined,
        })),
    };
};