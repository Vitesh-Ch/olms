import { sendError } from "@/actions/utils/error/sendError";
import { NextRequest, NextResponse } from "next/server";
import { amendmentPesticidesWithInAp } from "@/actions/pdf-forms/pesticides/amendments/with-in-AP/inclusionOfInsecticidesPreviewPdf";

export async function GET(req: NextRequest, { params }: { params: { id: string, type: string } }) {
    try {
        const { id } = await params;
        const type = req.nextUrl.searchParams.get('type')
        const authHeader = req.headers.get("Authorization");
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return sendError("Missing or invalid authorization header", 401);
        }
        const token = authHeader.split(" ")[1];
        if (!id) {
            return sendError("Missing required parameter: id", 400);
        }
        const result = await amendmentPesticidesWithInAp(id, token, type ?? '');
        const base64string = Buffer.from(result).toString('base64');
        return NextResponse.json(base64string, { status: 200 });
    } catch (error) {
        return sendError(error instanceof Error ? error.message : 'Server error', 500);

    }
}
