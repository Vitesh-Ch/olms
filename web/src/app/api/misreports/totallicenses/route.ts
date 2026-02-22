import { NextRequest, NextResponse } from 'next/server';
import { fetchTotalLicenses } from '@/actions/misReports/misReports';
import { sendError } from '@/actions/utils/error/sendError';
import { MISReportFilters } from '@/sharedinterfaces/misReports/filters.interface';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../auth/[...nextauth]/route';
import { Role } from '@/sharedinterfaces/auth/role.interface';

export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || (session.user.role !== Role.ADMIN && session.user.role !== Role.STAFF)) {
            return sendError('Unauthorized', 401);
        }
        const body = await request.json();
        const payload: MISReportFilters = body;
        // const authHeader = request.headers.get("authorization");
        // // Validate authorization header
        // if (!authHeader?.startsWith("Bearer ")) {
        //     return sendError("Missing or invalid authorization header", 401);
        // }

        // const token = authHeader.split(" ")[1];
        const result = await fetchTotalLicenses(payload, session.accessToken);

        return NextResponse.json(result, { status: 200 });
    } catch (error) {
        console.error("Error fetching total licenses:", error);
        return sendError("Failed to fetch total licenses", 500);
    }
}
