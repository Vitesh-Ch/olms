import { NextRequest, NextResponse } from 'next/server';
import { MISReportFilters } from '@/shared/interfaces/misReports/filters.interface';
import { sendError } from '@/actions/utils/error/sendError';
import { getEmployeeSLAReport } from '@/actions/misReports/employeeSla';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../auth/[...nextauth]/route';
import { Role } from '@/sharedinterfaces/auth/role.interface';

export async function POST(req: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || (session.user.role !== Role.ADMIN && session.user.role !== Role.STAFF)) {
            return sendError('Unauthorized', 401);
        }

        const body = await req.json();
        const filters: MISReportFilters = body;

        const result = await getEmployeeSLAReport(filters, session.accessToken);

        return NextResponse.json(result, { status: 200 });
    } catch (error) {
        console.error('Error fetching SLA Stats:', error);
        return sendError('Internal Server Error', 500);
    }
}
