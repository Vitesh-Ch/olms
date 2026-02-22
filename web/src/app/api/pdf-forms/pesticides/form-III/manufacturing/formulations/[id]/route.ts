
import { sendError } from "@/actions/utils/error/sendError";
import { NextRequest, NextResponse } from "next/server";
import { FormPdfWithData } from "@/sharedinterfaces/additionalInterfaces/formPdfWithData.interface";
import { generatePesticidesFormulationsFormIIIPreview } from "@/actions/pdf-forms/pesticides/manufacturing/formulationForm-III";

export async function GET(req: NextRequest, { params }: { params: { id: string} }) {
    try {
        const {id } = await params;
        const authHeader = req.headers.get("Authorization");
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return sendError("Missing or invalid authorization header", 401);
        }
        const token = authHeader.split(" ")[1];
        if (!id) {
            return sendError("Missing required parameter: id", 400);
        }

        const result: FormPdfWithData = await generatePesticidesFormulationsFormIIIPreview(id, token);
        return NextResponse.json(result, { status: 200 });
    } catch (error) {
        return sendError(error instanceof Error ? error.message : 'Server error', 500);

    }
}