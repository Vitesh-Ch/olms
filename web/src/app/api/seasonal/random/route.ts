import { NextRequest, NextResponse } from 'next/server';
import { sendError } from '@/actions/utils/error/sendError';
import { pickRandomLicenseToSeaonalInspection } from '@/actions/seasonal/seasonalInspections';
import { RandomizeLicenseRequest } from '@/actions/seasonal/types';
import { preAuthorizeForAdminOrStaff } from '@/actions/admin/authorizeAdmin';

export async function POST(req: NextRequest) {
    try {
        const authHeader = req.headers.get('Authorization');
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return sendError('Missing or invalid authorization header', 401);
        }

        const token = authHeader.split(' ')[1];

        // Authorize staff or admin and get staff info
        const staff = await preAuthorizeForAdminOrStaff(token);

        const body: RandomizeLicenseRequest = await req.json();

        // Validate required fields
        if (!body.staffId || !body.department) {
            return sendError('staffId, department, and level are required', 400);
        }

        // Use staffId from body (or from token if not provided)
        const staffId = body.staffId || staff.id;

        const result = await pickRandomLicenseToSeaonalInspection({
            ...body,
            staffId,
        });
        console.log('result0909090099*************', result);
        return NextResponse.json(result, { status: 200 });
    } catch (error) {
        return sendError(error instanceof Error ? error.message : 'Server error', 500);
    }
}
