import { NextRequest, NextResponse } from 'next/server';
import { checkStaffAndSendOtp, verifyStaffForLogin } from '@/actions/staff/login';
import { LoginType } from '@/sharedinterfaces/staff/staff.interface';

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { mobileNumber, username, password, loginType } = body;
        console.log('Received staff login request%%%%:', body);
        console.log('Received staff login request: credentials&&&& ', mobileNumber, username, password, loginType);
        // Handle OTP Login (mobile number based)
        if (loginType === LoginType.OTP) {
            if (!mobileNumber) {
                return NextResponse.json({ error: 'Mobile number and recaptcha token are required' }, { status: 400 });
            }

            await checkStaffAndSendOtp(mobileNumber);

            return NextResponse.json({
                success: true,
                message: 'OTP sent successfully',
            });
        }

        // Handle Username/Password login
        if (loginType === LoginType.USERNAME_PASSWORD) {
            console.log('inside username password&&&&&&');
            if (!username || !password) {

                console.log('inside username ad passworderrore password&&&&&&', username, password);
                return NextResponse.json({ error: 'Username, password and recaptcha token are required' }, { status: 400 });
            }

            const tokens = await verifyStaffForLogin(username, password, LoginType.USERNAME_PASSWORD);

            return NextResponse.json({
                success: true,
                message: 'Login successful',
                tokens,
            });
        }

        return NextResponse.json({ error: 'Invalid login type' }, { status: 400 });
    } catch (error) {
        return NextResponse.json({ error: error instanceof Error ? error.message : 'Server error' }, { status: 500 });
    }
}
