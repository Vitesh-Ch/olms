import { sendError } from "@/actions/utils/error/sendError";
import { NextRequest, NextResponse } from "next/server";
import { generateReatilLicense } from "@/actions/pdf-forms/fertilisers/license/Retail";
import {Type} from "@/sharedutilities/enum/type";
export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
    try {
        const { id } = params; // Extract id from dynamic route
        const { searchParams } = new URL(req.url);
        const applicationId = searchParams.get("applicationId"); // Extract applicationId from query params

        if (!applicationId) {
            return sendError("Missing applicationId in query parameters", 400);
        }

        const authHeader = req.headers.get("Authorization");
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return sendError("Missing or invalid authorization header", 401);
        }

        const token = authHeader.split(" ")[1];
        const result = await generateReatilLicense(id,token, applicationId);
        if (result) {
            return NextResponse.json('successfully generated', { status: 200 });
        } else {

            return NextResponse.json('failed to generate', { status: 200 });
        }
    } catch (error) {
        return sendError(error instanceof Error ? error.message : "Server error", 500);
    }
}