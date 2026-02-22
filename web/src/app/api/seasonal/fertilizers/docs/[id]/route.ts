import { NextRequest, NextResponse } from 'next/server';
import { sendError } from '@/actions/utils/error/sendError';
import { getFertilizersSeasonalDocsWithInspectionData } from '@/actions/seasonal/seasonalInspections';

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
    try {
        const authHeader = req.headers.get('Authorization');
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return sendError('Missing or invalid authorization header', 401);
        }

        const token = authHeader.split(' ')[1];

        const id = params.id;

        // Validate required fields
        if (!id || !token) {
            return sendError('id or token required', 400);
        }

        const result = await getFertilizersSeasonalDocsWithInspectionData(id, token);

        return NextResponse.json(result, { status: 200 });
    } catch (error) {
        return sendError(error instanceof Error ? error.message : 'Server error', 500);
    }
}
