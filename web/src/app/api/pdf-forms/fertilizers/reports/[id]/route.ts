import { getSafeFilePath } from "@/actions/documents/uploadedImage";
import { generateDistrictFormB } from "@/actions/pdf-forms/seed/form-B/district/districtFormB";
import { sendError } from "@/actions/utils/error/sendError";
import { stat } from "fs/promises";
import { NextRequest, NextResponse } from "next/server";
import { join } from "path";
import { createReadStream } from "fs";
import { Readable } from "stream";
import { signReportsDigitally } from "@/actions/pdf-forms/fertilisers/reports/digitalSignReports/signReportsDigitally";
import { Document } from "@/sharedinterfaces/document/document.interface";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        const authHeader = req.headers.get("authorization");

        // Validate authorization header
        if (!authHeader?.startsWith("Bearer ")) {
            return sendError("Missing or invalid authorization header", 401);
        }

        const token = authHeader.split(" ")[1];

        // Validate ID
        if (!id) {
            return sendError("Missing required parameter: id", 400);
        }

        // Parse request body
        const body = await req.json();
        const { existingDoc, remarks } = body;

        // Validate request body
        if (!existingDoc || !existingDoc.url) {
            return sendError("Missing required document data", 400);
        }

        // Generate PDF file URL
        const result = await signReportsDigitally(id, existingDoc, remarks ?? "", token);
        
        return NextResponse.json(result, { status: 200 });
    } catch (error) {
        console.error("Error in POST /api/pdf-forms/fertilizers/reports:", error);
        return sendError(
            error instanceof Error ? error.message : "Internal server error",
            500
        );
    }
}