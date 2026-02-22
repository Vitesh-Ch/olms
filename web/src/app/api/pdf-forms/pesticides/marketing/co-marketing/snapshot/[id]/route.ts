import { coMarketingPdfSnapshot } from "@/actions/pdf-forms/pesticides/marketing/coMarketingSnapShot";
import { otherThanApPdfSnapshot } from "@/actions/pdf-forms/pesticides/marketing/otherThanApSnapShot";
import { sendError } from "@/actions/utils/error/sendError";
import { NextRequest, NextResponse } from "next/server";
import path from "path";
import fs from 'fs';


export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
    try {
        const { id } = await params;
        const authHeader = req.headers.get("Authorization");
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return sendError("Missing or invalid authorization header", 401);
        }
        const token = authHeader.split(" ")[1];
        if (!id) {
            return sendError("Missing required parameter: id", 400);
        }
        const result: Buffer = await coMarketingPdfSnapshot(id, token);
        const base64string = Buffer.from(result).toString('base64');
        return NextResponse.json(base64string, { status: 200 });
    } catch (error) {
        return sendError(error instanceof Error ? error.message : 'Server error', 500);

    }
}
