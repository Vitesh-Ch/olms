"use server"

import { authenticateUser } from "@/actions/aadhaar/actions";
import { verifyApplicantForLogin } from "@/actions/applicant/login";
import { createApplicantAfterVerification } from "@/actions/applicant/register";
import { Applicant } from "@/sharedinterfaces/applicant/Applicant.interface";
import { decryptAadhaar } from "@/sharedutilities/crypto/aadhaarCrypto";
import { NextRequest, NextResponse } from 'next/server';

export async function PUT(next: Request) {
    const data = await next.json();
    const { aadharNumber, otp, txn, applicantData } = data;
    try {
        const aadhaarNo: string = decryptAadhaar(aadharNumber ?? '') ?? '';
        const isOtpVerified = await authenticateUser(aadhaarNo, otp ?? '', txn ?? '');
        if (!isOtpVerified || isOtpVerified.ret !== 'y') {
            throw new Error('Invalid or expired OTP');
        }
        let createResponse;
        if (applicantData) {
            createResponse = await createApplicantAfterVerification(applicantData as Applicant);
            if (createResponse.status !== 'success') {
                throw new Error('Applicant creation failed');
            }
        } else {
            throw new Error('Applicant data not found');
        }
        const { accessToken, refreshToken, userId, role } = await verifyApplicantForLogin(createResponse.applicant.mobileNumber, otp);

        return NextResponse.json({ success: true, accessToken, refreshToken, userId, role, message: 'Applicant created sucessfully' });
    } catch (error) {
        return NextResponse.json({ error: error instanceof Error ? error.message : 'Server error' }, { status: 500 });
    }
}