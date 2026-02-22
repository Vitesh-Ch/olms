import { getLegacyFertilizerById } from "@/actions/legacy/fertilizers/fertilizersLegacyApplication";
import { sendError } from "@/actions/utils/error/sendError";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest, context: { params: { id: string } }) {
    try {
        const authHeader = req.headers.get("Authorization");
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return sendError("Missing or invalid authorization header", 401);
        }
        const token = authHeader.split(" ")[1];
        const { id } = await context.params;
        if (!id) {
            return sendError("Missing required parameters: id", 400);
        }
        const result = await getLegacyFertilizerById(id, token);
        return NextResponse.json(result, { status: 200 });
    } catch (error) {
        console.error("Server error:", error);
        return sendError("Server error", 500);
    }
}