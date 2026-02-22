import { getAllLegacyLicenseDataForApplicant } from "@/actions/legacy/fertilizers/fertilizersLegacyApplication";
import { sendError } from "@/actions/utils/error/sendError";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
    try {
        const authHeader = req.headers.get("Authorization");
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return sendError("Missing or invalid authorization header", 401);
        }
        const token = authHeader.split(" ")[1];
        console.log('request from postman', req);
        const licenseNumber = req.nextUrl.searchParams.get("licenseNumber");
        if (!licenseNumber) {
            return sendError("Missing required parameters: licenseNumber", 400);
        }
        const result = await getAllLegacyLicenseDataForApplicant(licenseNumber, token);
        return NextResponse.json(result, { status: 200 });
    } catch (error) {
        console.error("Server error:", error);
        return sendError("Server error", 500);
    }
}
