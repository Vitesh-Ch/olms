import { generateFertilizersSnapshotPdf } from "@/actions/pdf-forms/fertilisers/snapshots/f-licenseSnapshot";
import { sendError } from "@/actions/utils/error/sendError";
import { FertilizerLicenseType } from "@/sharedutilities/enum/fertilizerLicense";
import { Type } from "@/sharedutilities/enum/type";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest, context: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await context.params;
        const { searchParams } = new URL(req.url);
        const type = searchParams.get("type") as Type;
        const licenseType = searchParams.get("licenseType") as FertilizerLicenseType;
        const authHeader = req.headers.get("Authorization");
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return sendError("Missing or invalid authorization header", 401);
        }
        const token = authHeader.split(" ")[1];
        if (!id || !type || !(type in Type)) {
            return sendError("Missing required parameters", 400);
        }
        const result = await generateFertilizersSnapshotPdf(id, type, licenseType, token);
        const base64string = Buffer.from(result).toString('base64');
        return NextResponse.json(base64string, { status: 200 });
    } catch (error) {
        return sendError(error instanceof Error ? error.message : 'Server error', 500);

    }
}
