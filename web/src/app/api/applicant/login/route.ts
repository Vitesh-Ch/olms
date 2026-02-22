import { NextRequest, NextResponse } from 'next/server';
import { checkApplicantAndSendOtp, verifyApplicantForLogin } from '@/actions/applicant/login';

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        await checkApplicantAndSendOtp(body.phoneNumber, body.recaptchaToken);
        return NextResponse.json({ success: true, message: 'OTP sent successfully' });
    } catch (error) {
        return NextResponse.json({ error: error instanceof Error ? error.message : 'Server error' }, { status: 500 });
    }
}

// PUT: OTP Verification Endpoint
export async function PUT(req: NextRequest) {
    try {
        const body = await req.json();
        const { accessToken, refreshToken, userId, role } = await verifyApplicantForLogin(body.phoneNumber, body.otp);
        return NextResponse.json({ success: true, accessToken, refreshToken,userId,role });
    } catch (error) {
        return NextResponse.json({ error: error instanceof Error ? error.message : 'Server error' }, { status: 500 });
    }
}
