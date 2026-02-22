// src/app/api/e-sign/setup/route.ts
import { findApplicationStatusById } from '@/actions/applicationStatus/applicationStatus';
import { preAuthorizeStaff } from '@/actions/staff/authorizeStaff';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
    try {
        const { token, espTxnID } = await req.json();
        console.log('iff setup redirect');
        if (!token || !espTxnID) {
            return NextResponse.json({ error: 'Missing required data' }, { status: 400 });
        }
        let result = await preAuthorizeStaff(token);
        console.log(result, 'result ********');
        try {
            const applicationStatus = await findApplicationStatusById(espTxnID, token);
            console.log(applicationStatus?.processedById, 'applicationStatus processed by ID****', result.id, 'result id ********');
            if (!applicationStatus || applicationStatus?.processedById !== result.id) {
                return NextResponse.json({ error: 'Access Denied' }, { status: 401 });
            }

        } catch (error) {
            console.log(error);
            return NextResponse.json({ error: 'Access Denied' }, { status: 401 });
        }
        const response = NextResponse.json({ success: true });
        console.log(response, 'response ***************** In SetUp');
        // Set secure cookie before eSign flow
        response.cookies.set('jwt', token, {
            path: '/',
            secure: true,
            httpOnly: true,
            sameSite: 'none',
        });
        console.log('Cookie set successfully in setup route', response);
        return response;
    } catch (error) {
        console.log(error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }

}
 