'use server'
import { getUserByUsername } from "../admin/admin";
import { setSessionVariablesForAdmin } from "../utils/rls/setSessionVariables";
import { prisma } from "../../../lib/prisma";
import { getStaffByMobileNumber } from "../staff/staff";
import { Role } from "@/sharedinterfaces/auth/role.interface";
import { preAuthorizeForAdminOrStaff } from "../admin/authorizeAdmin";
import { captchaVerification } from "../captcha/captchaVerification";
import { verifyOtp } from "../auth/otp";

export const resetPassword = async (username: string, newPassword: string, role: Role) => {
    // Use raw SQL to hash the password with pgcrypto
    await setSessionVariablesForAdmin(role, undefined, undefined, username);
    const user = await getUserByUsername(username);
    if (!user) {
        throw new Error("User not found");
    }
    const hashedPasswordResult = await prisma.$queryRaw<{ hash: string }[]>`
    SELECT crypt(${newPassword}, gen_salt('bf', 8)) AS hash
  `;
    const hashedPassword = hashedPasswordResult[0].hash;

    // Use Prisma ORM to create the staff record
    const createdStaff = await prisma.staff.update({
        where: {
            id: user.id
        },
        data: {
            ...user,
            password: hashedPassword,
            photo: user.photo ? user.photo as any : null,
        },
    });

    return createdStaff;
}

export const checkUserByUsernameAndSendOtp = async (username: string, recaptchaToken: string) => {
    try {
        await captchaVerification(recaptchaToken);
    } catch (error: unknown) {
        throw new Error('Invalid Captcha Verification')
    }
    const user = await getUserByUsername(username);
    if (!user) {
        throw new Error("User not found");
    }
    if (!user.mobileNumber) {
        throw new Error("Mobile number not found to send Otp");
    }
    // await sendOtp(user.mobileNumber, user.name || '');
    return user;
};

export const verifyUserForResetPassword = async (
    mobilenumber: string,
    otp: string) => {
    let staff = await getStaffByMobileNumber(mobilenumber)

    if (!staff) {
        throw new Error("Invalid User Login");
    }
        const isOtpVerified = await verifyOtp(mobilenumber, otp);
        if (!isOtpVerified) {
            throw new Error('Invalid or expired OTP');
        }
};

export const changePassword = async (userId: string, oldPassword: string, newPassword: string, token: string) => {
    // Use raw SQL to hash the password with pgcrypto
    await preAuthorizeForAdminOrStaff(token);
    const user = await prisma.staff.findUnique({
        where: {
            id: userId,
            isDeleted: false,
        },
    });
    if (!user) {
        throw new Error("User not found");
    }

    const result = await prisma.$queryRaw<{ id: number; username: string; mobileNumber: string | null }[]>`
    SELECT id, username, "mobile_number"
    FROM "staff"
    WHERE username = ${user.username}
    AND password = crypt(${oldPassword}, password)
  `;

    if (result.length == 0 && oldPassword !== user.password) {
        throw new Error("Old password is incorrect");
    }
    if (oldPassword === newPassword) {
        throw new Error("New password cannot be the same as the old password");
    }
    const hashedPasswordResult = await prisma.$queryRaw<{ hash: string }[]>`
    SELECT crypt(${newPassword}, gen_salt('bf', 8)) AS hash
  `;
    const hashedPassword = hashedPasswordResult[0].hash;

    // Use Prisma ORM to create the staff record
    const createdStaff = await prisma.staff.update({
        where: {
            id: user.id
        },
        data: {
            ...user,
            password: hashedPassword,
            photo: user.photo ? user.photo as any : null,
        },
    });

    return 'Password changed successfully';
}