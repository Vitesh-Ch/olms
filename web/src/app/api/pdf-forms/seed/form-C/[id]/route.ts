import { getSafeFilePath } from "@/actions/documents/uploadedImage";
import { generateRenewalFormC } from "@/actions/pdf-forms/seed/form-C/formC";
import { sendError } from "@/actions/utils/error/sendError";
import { createReadStream } from "fs";
import { stat } from "fs/promises";
import { NextRequest, NextResponse } from "next/server";
import { join } from "path";
import { Readable } from "stream";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        const type = req.nextUrl.searchParams.get("type");
        const applicationId = req.nextUrl.searchParams.get("applicationId");

        const authHeader = req.headers.get("Authorization");
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return sendError("Missing or invalid authorization header", 401);
        }
        const token = authHeader.split(" ")[1];

        if (!id || !type || !applicationId) {
            return sendError("Missing required parameters", 400);
        }

        console.log("Received request for PDF generation", { id, type, applicationId });
        const fileUrl = await generateRenewalFormC(id, token, type, applicationId);
        console.log("Generated file URL:", fileUrl);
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