import { getSafeFilePath } from "@/actions/documents/uploadedImage";
import { sendError } from "@/actions/utils/error/sendError";
import { stat } from "fs/promises";
import { NextRequest, NextResponse } from "next/server";
import { join } from "path";
import { createReadStream } from "fs";
import { Readable } from "stream";
import { generateStateBothFormB } from "@/actions/pdf-forms/seed/form-B/state/stateBothFormB";
import { generateStateNonNotifiedFormB } from "@/actions/pdf-forms/seed/form-B/state/stateNonNotifiedFormB";
import { generateStateNotifiedFormB } from "@/actions/pdf-forms/seed/form-B/state/stateNotifiedFormB";

// Define a type for the params to improve type safety
interface RouteParams {
    params: {
        id: string;
    };
}

export async function GET(req: NextRequest, { params }: RouteParams) {
    try {
        const { id } = params;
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

        // Generate PDF file URL
        const fileUrl = await generateStateNotifiedFormB(id, token);
        if (!fileUrl) {
            return sendError("Failed to generate PDF", 500);
        }

        // Get safe file path
        let filePath = await getSafeFilePath(fileUrl);

        try {
            // Verify file existence
            await stat(filePath);
        } catch {
            const oldUploadDir = process.env.OLD_UPLOAD_DIR;
            if (!oldUploadDir) {
                return sendError("File not found", 404);
            }

            filePath = join(oldUploadDir, fileUrl);

            try {
                await stat(filePath);
            } catch {
                return sendError("File not found", 404);
            }
        }

        // Create file stream
        const fileStream = createReadStream(filePath);

        // Set response headers
        const headers = {
            "Content-Type": "application/pdf",
            "Content-Disposition": `inline; filename="${encodeURIComponent(fileUrl.split("/").pop() || "document.pdf")}"`,
            "Content-Security-Policy": "frame-ancestors 'self'",
        };

        return new NextResponse(Readable.toWeb(fileStream) as ReadableStream, {
            status: 200,
            headers,
        });

    } catch (error) {
        console.error("Error in GET /api/pdf:", error);
        return sendError(
            error instanceof Error ? error.message : "Internal server error",
            500
        );
    }
}