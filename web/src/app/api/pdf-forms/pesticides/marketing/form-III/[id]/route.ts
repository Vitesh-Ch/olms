import { generateFormIIIForPesticidesMarketingLicense } from "@/actions/pdf-forms/pesticides/marketing/FormIIIForMarketing";
import { sendError } from "@/actions/utils/error/sendError";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest, context: { params: Promise<{ id: string }> }) {
    try {
        const params = await context.params; // Await params to resolve the Promise
        const { id } = params; // Destructure id from resolved params

        if (!id) {
            return sendError("Missing required parameter: id", 400);
        }

        const authHeader = req.headers.get("Authorization");
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return sendError("Missing or invalid authorization header", 401);
        }
        const token = authHeader.split(" ")[1];

        const result = await generateFormIIIForPesticidesMarketingLicense(id, token);

        // If result is a JSON-serializable object, return as JSON
        return NextResponse.json(result, { status: 200 });
    } catch (error) {
        return sendError(error instanceof Error ? error.message : "Server error", 500);
    }
}