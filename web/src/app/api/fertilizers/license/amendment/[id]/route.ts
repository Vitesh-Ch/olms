import { getAllLegacyLicenseDataForApplicant } from "@/actions/legacy/fertilizers/fertilizersLegacyApplication";
import { generateFLicenseAmendtments } from "@/actions/pdf-forms/fertilisers/amendments/F-licenseAmendments";
import { generateFLicense } from "@/actions/pdf-forms/fertilisers/license/F-License";
import { sendError } from "@/actions/utils/error/sendError";
import { Type } from "@/sharedutilities/enum/type";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest,
    { params }: { params: { id: string } }) {
    try {
        //id: string, appLicenseId: string, token: string, type?: Type
        const id = params.id
        if (!id) {
            return sendError("Missing required parameter: id", 400);
        }
        const authHeader = req.headers.get("Authorization");
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return sendError("Missing or invalid authorization header", 401);
        }
        const token = authHeader.split(" ")[1];
        console.log('request from postman', req);
        // Extract query parameters
        const appLicenseId = req.nextUrl.searchParams.get("appLicenseId") as string;
        const result = await generateFLicenseAmendtments(id, appLicenseId, token);
        return NextResponse.json(result, { status: 200 });
    } catch (error) {
        console.error("Server error:", error);
        return sendError("Server error", 500);
    }
}
