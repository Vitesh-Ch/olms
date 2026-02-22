import { getAllLegacyDataForApplicant, updateLegacyFertilizerApplicant } from "@/actions/legacy/fertilizers/fertilizersLegacyApplication";
import { sendError } from "@/actions/utils/error/sendError";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
    try {
        const authHeader = req.headers.get("Authorization");
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return sendError("Missing or invalid authorization header", 401);
        }
        const token = authHeader.split(" ")[1];
        const licenseNumber = req.nextUrl.searchParams.get("_searchParams[0][1]");

        if (!licenseNumber) {
            return sendError("Missing required parameters: licenseNumber", 400);
        }
        const result = await getAllLegacyDataForApplicant(licenseNumber, token);
        return NextResponse.json(result, { status: 200 });
    } catch (error) {
        console.error("Server error:", error);
        return sendError("Server error", 500);
    }
}

export async function PUT(req: NextRequest) {
    try {
        const authHeader = req.headers.get("Authorization");
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return sendError("Missing or invalid authorization header", 401);
        }
        const token = authHeader.split(" ")[1];
        // const { id } = context.params;
        const data = await req.json();
        const searchParams = req.nextUrl.searchParams;
        const id = searchParams.get("id");
        const applicantId = searchParams.get("applicantId");


        if (!id || !applicantId || !data) {
            return sendError("Missing required parameters", 400);
        }
        const result = await updateLegacyFertilizerApplicant(id, applicantId, data, token);
        return NextResponse.json(result, { status: 200 });
    } catch (error) {
        console.error("Server error:", error);
        return sendError("Server error", 500);
    }
}