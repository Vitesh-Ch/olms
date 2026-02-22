'use server';
import { createApplicant, getApplicantByMobileNumber, updateApplicantById } from './applicant';
import { Applicant } from '../../../../mobile/shared/interfaces/applicant/Applicant.interface';
import { setSessionVariables } from '../utils/rls/setSessionVariables';
import { Role } from '@/sharedinterfaces/auth/role.interface';
import { captchaVerification } from '../captcha/captchaVerification';
import { decryptAadhaar } from '@/sharedutilities/crypto/aadhaarCrypto';
import { generateOtp } from '../aadhaar/actions';

export async function registerApplicant(applicantData: Applicant, recaptchaToken: string) {
    try {
        await captchaVerification(recaptchaToken);

        // Check if applicant already exists before setting session or proceeding
        const existingApplicant = await getApplicantByMobileNumber(applicantData.mobileNumber);
        if (existingApplicant) {
            throw new Error(`User already exists with mobile number ${applicantData.mobileNumber}`);
        }

        // Set session variables only after confirming no existing user
        await setSessionVariables(Role.APPLICANT, undefined, applicantData.mobileNumber);

        // Decrypt and validate Aadhaar number
        const aadhaarNumber = decryptAadhaar(applicantData.aadharNumber);
        if (!aadhaarNumber) {
            throw new Error('Invalid Aadhaar number');
        }

        // Generate OTP
        const otpResponse = await generateOtp(aadhaarNumber);
        if (!otpResponse || otpResponse.ret !== 'y') {
            throw new Error(otpResponse?.errdesc || 'Failed to generate OTP');
        }

        return {
            txn: otpResponse.txn,
            status: 'otp_pending'
        };
    } catch (err) {
        console.error('Registration failed:', err);
        const errorMessage = err instanceof Error ? err.message : 'Registration failed';
        throw new Error(errorMessage);
    }
}


export async function updateRegisteredApplicant(id: string, applicantData: Applicant, recaptchaToken: string) {
    try {
        await captchaVerification(recaptchaToken);
        await setSessionVariables(Role.APPLICANT, id, applicantData.mobileNumber);

        const updatedApplicant = await updateApplicantById(id, applicantData);
        if (!updatedApplicant) {
            throw new Error(`Applicant update failed for ${applicantData.mobileNumber}`);
        }
        const aadhaarNumber = decryptAadhaar(applicantData.aadharNumber);
        let otpResponse = null;
        if (aadhaarNumber) {
            otpResponse = await generateOtp(aadhaarNumber);
        }
        return { applicant: updatedApplicant, txn: otpResponse?.txn };
    } catch (error: unknown) {
        throw new Error(error instanceof Error ? error.message : 'Update failed');
    }
}

export async function createApplicantAfterVerification(applicantData: Applicant) {
    try {
        await setSessionVariables(Role.APPLICANT, undefined, applicantData.mobileNumber);
        const newApplicant = await createApplicant(applicantData);

        if (!newApplicant) {
            throw new Error(`Applicant creation failed for ${applicantData.mobileNumber}`);
        }
        return { applicant: newApplicant, status: 'success' };
    } catch (error: unknown) {
        throw new Error(error instanceof Error ? error.message : 'Applicant creation failed');
    }
}
