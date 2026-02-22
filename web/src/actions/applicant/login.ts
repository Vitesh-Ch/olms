'use server';
import { Role } from '../../../../mobile/shared/interfaces/auth/role.interface';
import { generateAccessAndRefreshTokens } from '../auth/Jwttoken';
import { setSessionVariables } from '../utils/rls/setSessionVariables';
import { sendOtp, verifyOtp } from '../auth/otp';
import { prisma } from "../../../lib/prisma";
import { getApplicantByMobileNumber } from './applicant';
import { captchaVerification } from '../captcha/captchaVerification';

export const checkApplicantAndSendOtp = async (phoneNumber: string, recaptchaToken: string, isResend: boolean = false) => {
  if (!isResend) {
    try {
      await captchaVerification(recaptchaToken);
    } catch (error: unknown) {
      throw new Error('Invalid Captcha Verification')
    }
  }
  await setSessionVariables(Role.APPLICANT, undefined, phoneNumber);
  const applicant = await getApplicantByMobileNumber(phoneNumber);

  if (!applicant) {
    throw new Error('Invalid User Login');
  }
  // await sendOtp(phoneNumber, applicant.fullName || '');
};

export const verifyApplicantForLogin = async (phoneNumber: string, submittedOtp: string, isLogin?: boolean) => {
  await setSessionVariables(Role.APPLICANT, undefined, phoneNumber);
  if (!submittedOtp) {
    throw new Error('OTP code is required.');
  }
  const applicant = await getApplicantByMobileNumber(phoneNumber);

  if (!applicant) {
    throw new Error('Invalid User Login');
  }
  // if (isLogin) {
  //   const isOtpVerified = await verifyOtp(phoneNumber, submittedOtp);

  //   if (!isOtpVerified) {
  //     throw new Error('Invalid or expired OTP');
  //   }
  // }

  const userId = applicant.id;
  await prisma.applicant.update({
    where: {
      id: userId,
      isDeleted: false,
    },
    data: {
      lastLoginTime: new Date(),
    },
  })

  return generateAccessAndRefreshTokens(userId, Role.APPLICANT, applicant.fullName || '', undefined, undefined,undefined, applicant.lastLoginTime ?? undefined);
};
