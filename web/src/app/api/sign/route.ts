import { signWithOtp, signWithOtpForStaff } from '@/actions/sign/signWithOtp';
import { sendError } from '@/actions/utils/error/sendError';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
    try {
        const authHeader = req.headers.get('Authorization');
        if (!authHeader?.startsWith('Bearer ')) {
            return sendError('Missing or invalid authorization header', 401);
        }

        const token = authHeader.split(' ')[1];

        const body = await req.json();
        console.log('body', body);
        let result;
        let applicationStatusId = body.isSeasonal ? null : body.applicationStatusId;
        if (body.isInspectionReport) {
            result = await signWithOtpForStaff(
                body.phoneNumber,
                applicationStatusId,
                token,
                body.submittedOtp,
                body.existingDoc,
                body.remarks,
                body.isInspectionReport,
                body.isSeasonal,
                body.seasonalInspectionId || body.applicationStatusId
            );
        } else {
            result = await signWithOtp(
                body.phoneNumber,
                body.applicationId,
                token,
                body.submittedOtp,
                body.isAmendment,
                body.isResponsiblePerson,
                body.selectedType,
                body.isReports,
                body.isFertilizersLegacy ?? undefined,
                body.applicantId ?? undefined,
                body.data ?? undefined
            );
        }

        if (!result) {
            return NextResponse.json({ success: false, message: 'OTP verification failed' }, { status: 400 });
        }

        return NextResponse.json(result, { status: 200 });
    } catch (error) {
        return sendError(error instanceof Error ? error.message : 'Server error', 500);
    }
}
