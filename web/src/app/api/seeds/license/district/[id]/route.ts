import { findSeedsDistrictLicenseById, updateSeedsDistrictLicense } from "@/actions/seeds/license/district/districtSeedsLicense";
import { sendError } from "@/actions/utils/error/sendError";
import { NextRequest, NextResponse } from "next/server";
import { SeedsDistrictLicense } from "@/sharedinterfaces/seeds/license/seedsDistrictLicense.interface"

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
    try {
        const authHeader = req.headers.get("Authorization");
        if (!authHeader?.startsWith("Bearer ")) {
            return sendError("Missing or invalid authorization header", 401);
        }

        const token = authHeader.split(" ")[1];
        const param = await params;
        const id = param.id;
        if (!id) {
            return sendError("Missing required parameter: id", 400);
        }

        console.log("Extracted ID:", id);
        const requestData: SeedsDistrictLicense = await req.json();

        const result = await updateSeedsDistrictLicense(id, requestData, token);

        return NextResponse.json(result, { status: 200 });
    } catch (error) {
        return sendError('Server error', 500);
    }
}

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
    try {
        const authHeader = req.headers.get("Authorization");
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return sendError("Missing or invalid authorization header", 401);
        }

        const token = authHeader.split(" ")[1];
        const param = await params;
        const id = param.id;
        console.log("Extracted ID:", id);
        if (!id) {
            return sendError("Missing required parameter: id", 400);
        }
        const result = await findSeedsDistrictLicenseById(id, token);

        return NextResponse.json(result, { status: 200 });

    } catch (error) {
        return sendError('Server error', 500);
    }
}