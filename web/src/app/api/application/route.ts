import { createApplication } from '@/actions/application/application';
import { NextRequest, NextResponse } from 'next/server';
import { ApplicationFormSearchParams } from '../../../../../mobile/shared/interfaces/additionalInterfaces/ApplicationFormSearchParams.interface';
import { sendError } from '@/actions/utils/error/sendError';

export async function POST(req: NextRequest) {
    try {
        const authHeader = req.headers.get("Authorization");
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return sendError("Missing or invalid authorization header", 401);
        }

        const token = authHeader.split(" ")[1];
        const searchParams: ApplicationFormSearchParams = await req.json();

        const result = await createApplication(searchParams, token);
        return NextResponse.json(result, { status: 201 });
    } catch (error: any) {
        return sendError(error.message || 'Server error', 500);
    }
}
