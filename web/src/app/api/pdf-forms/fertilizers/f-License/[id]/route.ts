import { sendError } from "@/actions/utils/error/sendError";
import { NextRequest, NextResponse } from "next/server";
import { generateFLicensePDF } from "@/actions/pdf-forms/fertilisers/manufacturing/f-License";
import { Type } from "@/sharedutilities/enum/type";

export async function GET(req: NextRequest, { params }: { params: { id: string, type: Type } }) {
    try {
        const { id } = await params;
        const { searchParams } = new URL(req.url); // Extract query parameters
        const type = searchParams.get("type") as Type;
        if (!id || !type || !(type in Type)) {
            return sendError("Missing or invalid parameter: id or type", 400);
        }
        const authHeader = req.headers.get("Authorization");
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return sendError("Missing or invalid authorization header", 401);
        }
        const token = authHeader.split(" ")[1];
        const result = await generateFLicensePDF(id, token, type);
        return NextResponse.json(result, { status: 200 });

    } catch (error) {
        return sendError(error instanceof Error ? error.message : 'Server error', 500);

    }
}
