import { NextRequest, NextResponse } from 'next/server';
import { sendError } from '@/actions/utils/error/sendError';
import { getSeasonalInspectionReportPdfById } from '@/actions/seasonal/seasonalInspections';

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
    try {
        const authHeader = req.headers.get('Authorization');
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return sendError('Missing or invalid authorization header', 401);
        }

        const token = authHeader.split(' ')[1];


        const id = params.id;

        // Validate required fields
        if (!id) {
            return sendError('id required', 400);
        }

        const result = await getSeasonalInspectionReportPdfById(id, token);
        if (!result) {
            return sendError("Failed to retrieve PDF report", 500)
        }
        const base64String = result?.base64
        const contentType = result?.contentType

        return NextResponse.json({
            base64String,
            contentType
        }, { status: 200 });
    } catch (error) {
        return sendError(error instanceof Error ? error.message : 'Server error', 500);
    }
}
