import { NextRequest, NextResponse } from 'next/server';
import { sendError } from '@/actions/utils/error/sendError';
import { submitSeasonalInspection } from '@/actions/seasonal/seasonalInspections';
import { preAuthorizeForAdminOrStaff } from '@/actions/admin/authorizeAdmin';
import { SeasonalInspection } from '@/sharedinterfaces/seasonal/seasonalInspection.interface';
import { preAuthorizeStaff } from '@/actions/staff/authorizeStaff';
import { FormStatus } from '@/sharedutilities/enum/formStatus';

export async function PUT(
    req: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const authHeader = req.headers.get('Authorization');
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return sendError('Missing or invalid authorization header', 401);
        }

        const token = authHeader.split(' ')[1];

        // Authorize staff or admin and get staff info
        const staff = await preAuthorizeStaff(token);

        const body: SeasonalInspection = await req.json();

        const id = params.id;

        // Validate required fields
        if (!id || !body|| !body.inspectionData) {
            return sendError('id, license_id and inspectionData are required', 400);
        }

        const result = await submitSeasonalInspection(id, body, staff.id);

        return NextResponse.json(result, { status: 200 });
    } catch (error) {
        return sendError(
            error instanceof Error ? error.message : 'Server error',
            500
        );
    }
}