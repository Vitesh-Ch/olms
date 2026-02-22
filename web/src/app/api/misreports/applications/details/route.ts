import { NextRequest, NextResponse } from 'next/server';
import { getApplicationsByStatusDetail } from '@/actions/misReports/misReports';
import { MISReportFilters } from '@/shared/interfaces/misReports/filters.interface';
import { sendError } from '@/actions/utils/error/sendError';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../../auth/[...nextauth]/route';
import { Role } from '@/sharedinterfaces/auth/role.interface';

export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || (session.user.role !== Role.ADMIN && session.user.role !== Role.STAFF)) {
            return sendError('Unauthorized', 401);
        }

        const body = await request.json();
        const payload: MISReportFilters = body;

        const result = await getApplicationsByStatusDetail(payload, session.accessToken);
        return NextResponse.json(result, { status: 200 });

    } catch (error) {
        console.error("Error fetching application details:", error);
        return sendError("Failed to fetch application details", 500);
    }
}
