import DocumentHubImplementation from "@/actions/documents/documentHubImplementation";
import { NextRequest, NextResponse } from "next/server";
import { sendError } from "@/actions/utils/error/sendError";

const documentImpl = new DocumentHubImplementation();

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader || !authHeader.startsWith("Bearer")) {
      return null;
    }
    const body = await req.json();
    const param = await params;
    const id = param.id;
    const token = authHeader.split(" ")[1];
    const result = await documentImpl.uploadDocuments(id, body, token);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { message: "Failed to upload documents" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return sendError("Missing or invalid authorization header", 401);
    }
    const param = await params;
    const filePath = param.id;
    const body = await req.json();
    const applicationId = body.applicationId;
    const applicationData = body.applicationData;
    const token = authHeader.split(" ")[1];
    if (!applicationId || !body) {
      return sendError("Missing required parameter: id", 400);
    }
    await documentImpl.deleteDocuments(filePath, applicationId, applicationData, body.isStaff, token);
    return NextResponse.json(
      { message: "File deleted successfully" },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Server error" },
      { status: 500 }
    );
  }
}