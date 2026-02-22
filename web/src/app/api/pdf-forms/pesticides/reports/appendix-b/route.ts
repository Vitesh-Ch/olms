import { appendixB } from "@/actions/pdf-forms/pesticides/reports/appendix-b";
import { sendError } from "@/actions/utils/error/sendError";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
    try {
        if (!req.body) {
            return sendError("Request body is null", 400);
        }
        const requestBody = JSON.parse(await new Response(req.body).text());
        if (
            typeof requestBody !== "object" ||
            !Array.isArray(requestBody.insecticideDetails)
        ) {
            return sendError("Request body must be an object with an 'insecticideDetails' array", 400);
        }
        const authHeader = req.headers.get("Authorization");
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return sendError("Missing or invalid authorization header", 401);
        }
        const token = authHeader.split(" ")[1];

        const result = await appendixB(requestBody, token);
        const base64string = Buffer.from(result).toString("base64");
        return NextResponse.json(base64string, { status: 200 });
    } catch (error) {
        return sendError(error instanceof Error ? error.message : 'Server error', 500);
    }
}