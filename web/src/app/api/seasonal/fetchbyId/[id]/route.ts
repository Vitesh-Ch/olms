import { NextRequest, NextResponse } from 'next/server';
import { sendError } from '@/actions/utils/error/sendError';
import { getSeasonalInspectionById } from '@/actions/seasonal/seasonalInspections';
import { preAuthorizeForAdminOrStaff } from '@/actions/admin/authorizeAdmin';
import { SeasonalInspection } from '@/sharedinterfaces/seasonal/seasonalInspection.interface';

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
    try {
        const authHeader = req.headers.get('Authorization');
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return sendError('Missing or invalid authorization header', 401);
        }

        const token = authHeader.split(' ')[1];

        await preAuthorizeForAdminOrStaff(token);

        const id = params.id;

        // Validate required fields
        if (!id) {
            return sendError('id, license_id and inspectionData are required', 400);
        }

        const result = await getSeasonalInspectionById(id);

        return NextResponse.json(result, { status: 200 });
    } catch (error) {
        return sendError(error instanceof Error ? error.message : 'Server error', 500);
    }
}
