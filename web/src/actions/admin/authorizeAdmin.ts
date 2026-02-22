import { Privilege, Role } from "@/sharedinterfaces/auth/role.interface";
import { verifyJwt } from "../auth/Jwttoken";
import { getAdminById } from "./admin";
import { setSessionVariablesForAdmin } from "../utils/rls/setSessionVariables";
import { preAuthorizeStaff } from "../staff/authorizeStaff";
import { preAuthorizeApplicant } from "../applicant/authorizeApplicant";
import { Applicant, Staff } from "@prisma/client";

import { Prisma, PrismaClient } from "@prisma/client";
import { prisma } from "../../../lib/prisma";

export const preAuthorizeAdmin = async (token: string, tx: Prisma.TransactionClient | PrismaClient = prisma) => {
    const jwtDecodedAdmin = await verifyJwt(token)
    console.log(jwtDecodedAdmin, "jwt")
    if (jwtDecodedAdmin.role !== Role.ADMIN) {
        throw new Error(`Access denied for ${jwtDecodedAdmin.role}. Only 'Admin' role with 'Super' privelege is allowed.`);
    }
    await setSessionVariablesForAdmin(Role.ADMIN, undefined, jwtDecodedAdmin.userId, undefined, tx);
    const admin = await getAdminById(jwtDecodedAdmin.userId);

    if (!admin || !admin.username || admin.privileges.length === 0) {
        throw new Error('Access denied.');
    }
    await setSessionVariablesForAdmin(Role.ADMIN, admin.privileges as Privilege[], admin.id, admin.username || undefined, tx);
    return admin;
};

export const preAuthorizeSuperAdmin = async (token: string, tx: Prisma.TransactionClient | PrismaClient = prisma) => {
    const jwtDecodedAdmin = await verifyJwt(token)
    if (jwtDecodedAdmin.role !== Role.ADMIN) {
        throw new Error(`Access denied for ${jwtDecodedAdmin.role}. Only 'Admin' role with 'Super' privelege is allowed.`);
    }
    await setSessionVariablesForAdmin(Role.ADMIN, undefined, jwtDecodedAdmin.userId, undefined, tx);
    const admin = await getAdminById(jwtDecodedAdmin.userId);

    if (!admin || !admin.privileges.includes(Privilege.SUPER) || !admin.username || admin.privileges.length === 0) {
        throw new Error('Access denied.');
    }
    await setSessionVariablesForAdmin(Role.ADMIN, admin.privileges as Privilege[], admin.id, admin.username || undefined, tx);
    return admin;
};

export const preAuthorizeLegacyAdmin = async (token: string, privelege: Privilege, tx: Prisma.TransactionClient | PrismaClient = prisma) => {
    const jwtDecodedAdmin = await verifyJwt(token)
    if (jwtDecodedAdmin.role !== Role.ADMIN) {
        throw new Error(`Access denied for ${jwtDecodedAdmin.role}. Only 'Admin' role with 'Super' privelege is allowed.`);
    }
    await setSessionVariablesForAdmin(Role.ADMIN, [privelege], jwtDecodedAdmin.userId, undefined, tx);
    const admin = await getAdminById(jwtDecodedAdmin.userId);

    if (!admin || !admin.privileges.includes(privelege) || !admin.username || admin.privileges.length === 0) {
        throw new Error('Access denied.');
    }
    await setSessionVariablesForAdmin(Role.ADMIN, admin.privileges as Privilege[], admin.id, admin.username || undefined, tx);
    return admin;
};

export const preAuthorizeForLegacy = async (token: string, privelege: Privilege, tx: Prisma.TransactionClient | PrismaClient = prisma) => {
    const jwtDecoded = await verifyJwt(token)
    if (jwtDecoded.role !== Role.ADMIN && jwtDecoded.role !== Role.STAFF && jwtDecoded.role !== Role.APPLICANT) {
        throw new Error(`Access denied for ${jwtDecoded.role}. Role ${jwtDecoded.role} is not allowed.`);
    }
    let user
    if (jwtDecoded.role === Role.ADMIN) {
        user = await preAuthorizeLegacyAdmin(token, privelege, tx);
    } else if (jwtDecoded.role === Role.STAFF) {
        user = await preAuthorizeStaff(token, tx);
    } else {
        user = await preAuthorizeApplicant(token)
    }
    return { userId: (user as Staff | Applicant)?.id, role: jwtDecoded.role }
}

export const preAuthorizeForAdminOrStaff = async (token: string, tx: Prisma.TransactionClient | PrismaClient = prisma) => {
    const jwtDecoded = await verifyJwt(token)
    if (jwtDecoded.role !== Role.ADMIN && jwtDecoded.role !== Role.STAFF) {
        throw new Error(`Access denied for ${jwtDecoded.role}. Role ${jwtDecoded.role} is not allowed.`);
    }
    if (jwtDecoded.role === Role.ADMIN) {
        return await preAuthorizeAdmin(token, tx);
    } else {
        return await preAuthorizeStaff(token, tx);
    }
}

export const preAuthorizeForDocUpload = async (token: string) => {
    const jwtDecoded = await verifyJwt(token)
    if (jwtDecoded.role !== Role.ADMIN && jwtDecoded.role !== Role.STAFF && jwtDecoded.role !== Role.APPLICANT) {
        throw new Error(`Access denied for ${jwtDecoded.role}. Role ${jwtDecoded.role} is not allowed.`);
    }
    let user
    if (jwtDecoded.role === Role.ADMIN) {
        user = await preAuthorizeAdmin(token);
    } else if (jwtDecoded.role === Role.STAFF) {
        user = await preAuthorizeStaff(token);
    } else {
        user = await preAuthorizeApplicant(token)
    }
    return { userId: (user as Staff | Applicant)?.id, role: jwtDecoded.role }
}