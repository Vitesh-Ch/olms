import { getApplicantProfileById, updateApplicantProfileById } from "@/actions/applicant/applicant";
import { sendError } from "@/actions/utils/error/sendError";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
    try {
        const authHeader = req.headers.get("Authorization");
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return sendError("Missing or invalid authorization header", 401);
        }

        const token = authHeader.split(" ")[1];
        const id = params.id;
        if (!id) {
            return sendError("Missing required Parameters", 400);
        }

        const result = await getApplicantProfileById(id, token);

        return NextResponse.json(result, { status: 200 });
    } catch (error) {
        return sendError(error instanceof Error ? error.message : 'Server error', 500);
    }
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
    const applicant = await req.json();
    try {
        const authHeader = req.headers.get("Authorization");
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return sendError("Missing or invalid authorization header", 401);
        }

        const token = authHeader.split(" ")[1];
        const id = params.id;
        if (!id || !applicant) {
            return sendError("Missing required Parameters", 400);
        }
        const updatedApplicant = await updateApplicantProfileById(id, token, applicant);
        return NextResponse.json(updatedApplicant, { status: 200 });
    } catch (error) {
        return NextResponse.json({ error: error instanceof Error ? error.message : 'Error updating applicant' }, { status: 500 });
    }
}
