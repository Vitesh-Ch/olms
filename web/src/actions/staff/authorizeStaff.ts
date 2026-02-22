import { Privilege, Role } from "@/sharedinterfaces/auth/role.interface";
import { verifyJwt } from "../auth/Jwttoken";
import { fetchStaffById, getStaffByStaffId } from "./staff";
import { setSessionVariables, setSessionVariablesForStaff } from "../utils/rls/setSessionVariables";
import { Prisma, PrismaClient } from "@prisma/client";
import { prisma } from "../../../lib/prisma";

export const preAuthorizeStaff = async (token: string, tx: Prisma.TransactionClient | PrismaClient = prisma) => {
    const jwtDecodedAdmin = await verifyJwt(token)
    if (jwtDecodedAdmin.role !== Role.STAFF) {
        throw new Error(`Access denied for ${jwtDecodedAdmin.role}. Only 'Staff' role is allowed.`);
    }
    await setSessionVariables(Role.STAFF, jwtDecodedAdmin.userId, undefined, tx);
    const staff = await fetchStaffById(jwtDecodedAdmin.userId);
    if (!staff) {
        throw new Error('Access denied.');
    }
    await setSessionVariablesForStaff(Role.STAFF, staff.privileges as Privilege[], staff.id, undefined, staff.username || undefined, tx);
    return staff;
};