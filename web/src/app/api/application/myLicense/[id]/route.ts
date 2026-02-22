import { findAllForms } from "@/actions/applicant/myLicense";
import { sendError } from "@/actions/utils/error/sendError";
import { ApplicationFormSearchParams } from "@/sharedinterfaces/additionalInterfaces/ApplicationFormSearchParams.interface";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest,  { params }: { params: { id: string } }) {
    try {
        const authHeader = req.headers.get("Authorization");
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return sendError("Missing or invalid authorization header", 401);
        }

        const token = authHeader.split(" ")[1];
        const param = await params;
        const id = param.id;
        const result = await findAllForms(id,token);

        return NextResponse.json(result, { status: 200 });
    } catch (error) {
        return sendError( error instanceof Error ? error.message: 'Server error', 500);
    }
}