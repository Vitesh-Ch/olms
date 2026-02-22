import { getSafeFilePath } from "@/actions/documents/uploadedImage";
import { generateVerifiedFormC } from "@/actions/pdf-forms/seed/form-C/verifiedFormC";
import { sendError } from "@/actions/utils/error/sendError";
import { createReadStream } from "fs";
import { stat } from "fs/promises";
import { NextRequest, NextResponse } from "next/server";
import { join } from "path";
import { Readable } from "stream";

export async function GET(req: NextRequest, context: { params: { id: string } }) {
    try {
        const { id } = context.params;
        const { searchParams } = new URL(req.url);
        const type = searchParams.get("type");
        const applicationId = searchParams.get("applicationId");
        const fileName = searchParams.get("fileName");
        const authHeader = req.headers.get("Authorization");
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return sendError("Missing or invalid authorization header", 401);
        }
        const token = authHeader.split(" ")[1];
        console.log("Received request for PDF generation", { id, applicationId, fileName, type });
        if (!id || !applicationId || !fileName || !type) {
            return sendError("Missing required parameters:", 400);
        }
        const fileUrl = await generateVerifiedFormC(id, applicationId, fileName, token, type);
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