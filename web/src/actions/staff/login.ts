'use server';
import { LoginType } from '@/sharedinterfaces/staff/staff.interface';
import { Role } from '../../../../mobile/shared/interfaces/auth/role.interface';
import { generateAccessAndRefreshTokens } from '../auth/Jwttoken';
import { setSessionVariables, setSessionVariablesForStaff } from '../utils/rls/setSessionVariables';
import { getStaffByMobileNumber, getStaffByUsername, getStaffByUsernameAndPswd } from './staff';
import { prisma } from '../../../lib/prisma';
import { sendOtp, verifyOtp } from '../auth/otp';
import { captchaVerification } from '../captcha/captchaVerification';
import { Role as PrismaRole } from '@prisma/client';

export const checkStaffAndSendOtp = async (mobileNumber: string) => {
    // try {
    //   await captchaVerification(recaptchaToken);
    // } catch (error: unknown) {
    //   throw new Error('Invalid Captcha Verification')
    // }
    await setSessionVariables(Role.STAFF, undefined, mobileNumber);
    const staff = await getStaffByMobileNumber(mobileNumber);

    if (!staff) {
        throw new Error('Invalid User Login');
    }
    await sendOtp(mobileNumber, staff.name || '');
};

export const verifyStaffForLogin = async (
    mobileNumberOrUsername: string,
    otpOrPswd: string,
    loginType: LoginType,
    recaptchaToken?: string
) => {
    if (!mobileNumberOrUsername || !otpOrPswd) {
        throw new Error(loginType === LoginType.OTP ? 'OTP code is required.' : 'Password is required.');
    }

    let staff;

    if (loginType === LoginType.OTP) {
        // Fetch staff by mobile number
        console.log('Fetching Staff by Mobile Number: if OTP', mobileNumberOrUsername);
        staff = await getStaffByMobileNumber(mobileNumberOrUsername);
        console.log('Fetched Staff 1:', staff);
        if (!staff) {
            throw new Error('Invalid mobile number.');
        }

        // Verify OTP
        const isOtpVerified = await verifyOtp(mobileNumberOrUsername, otpOrPswd);
        if (!isOtpVerified) {
            throw new Error('Invalid or expired OTP.');
        }

        // Set session variables after validation
        await setSessionVariables(Role.STAFF, undefined, mobileNumberOrUsername);
    } else if (loginType === LoginType.USERNAME_PASSWORD) {
        console.log('Fetching Staff by Username: if Username/Password', mobileNumberOrUsername);
        // if (!recaptchaToken) {
        //     throw new Error('Captcha Verification is Required');
        // }
        // try {
        //     await captchaVerification(recaptchaToken);
        // } catch (error: unknown) {
        //     throw new Error('Invalid Captcha Verification');
        // }
        staff = await getStaffByUsername(mobileNumberOrUsername);
        console.log('Fetched Staff 2:', staff);
        if (!staff) {
            throw new Error('Invalid username/password');
        }
        const valiadStaff = await getStaffByUsernameAndPswd(mobileNumberOrUsername, otpOrPswd);
        console.log('Validated Staff 3:', valiadStaff);
        if (!valiadStaff) {
            throw new Error('Invalid username or password.');
        }

        // Set session variables after validation
        await setSessionVariablesForStaff(Role.STAFF, undefined, undefined, undefined, mobileNumberOrUsername);
    } else {
        throw new Error('Invalid login type.');
    }

    await prisma.staff.update({
        where: {
            id: staff.id,
            isDeleted: false,
            role: PrismaRole.STAFF,
        },
        data: {
            lastLoginTime: new Date(),
        },
    });
    return generateAccessAndRefreshTokens(
        staff.id ?? '',
        Role.STAFF,
        staff.name ?? 'Unknown',
        staff.privileges ?? [],
        staff.username ?? '',
        (staff as any).designations ?? [],
        staff.lastLoginTime ?? undefined
    );
};
