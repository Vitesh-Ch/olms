import { sendError } from "@/actions/utils/error/sendError";
import { NextRequest, NextResponse } from "next/server";
import { FormPdfWithData } from "@/sharedinterfaces/additionalInterfaces/formPdfWithData.interface";
import { FertilizerLicenseType } from "@/sharedutilities/enum/fertilizerLicense";
import { FertilizersA2LicenseFinalPreview } from "@/actions/pdf-forms/fertilisers/manufacturing/A-2-LicenseFinalPreview";
import { Type } from "@/sharedutilities/enum/type";

export async function GET(req: NextRequest, context: { params: { id: string } }) {
    try {
        const { id } = context.params;
        const { searchParams } = new URL(req.url);
        const licenseType = searchParams.get("licenseType") as FertilizerLicenseType | null;
        const type = searchParams.get("type") as Type | null;

        if (!id) {
            return sendError("Missing parameter: id", 400);
        }

        if (!licenseType || !(licenseType in FertilizerLicenseType)) {
            return sendError("Missing or invalid parameter: licenseType", 400);
        }

        if (!type || !(type in Type)) {
            return sendError("Missing or invalid parameter: type", 400);
        }

        const authHeader = req.headers.get("Authorization");
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return sendError("Missing or invalid authorization header", 401);
        }
        const token = authHeader.split(" ")[1];

        const result: FormPdfWithData = await FertilizersA2LicenseFinalPreview(id, token, licenseType, type);
        return NextResponse.json(result, { status: 200 });

    } catch (error) {
        return sendError(error instanceof Error ? error.message : "Server error", 500);
    }
}