import { preAuthorizeApplicant } from '@/actions/applicant/authorizeApplicant';
import { findLicenseByID } from '@/actions/license/license';
import { sendError } from '@/actions/utils/error/sendError';
import { NextResponse, NextRequest } from 'next/server';

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
    try {
        const authHeader = req.headers.get("Authorization");
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return sendError("Missing or invalid authorization header", 401);
        }

        const token = authHeader.split(" ")[1];
        const param = await params;
        const id = param.id;
        await preAuthorizeApplicant(token);
        const result = await findLicenseByID(id);

        return NextResponse.json(result, { status: 200 });
    } catch (error) {
        return sendError( error instanceof Error ? error.message: 'Server error', 500);
    }
}