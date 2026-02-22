"use server"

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
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }
    const body = await req.json();
    const param = await params;
    const id = param.id;
    const searchParams = req.nextUrl.searchParams;
    const token = authHeader.split(" ")[1];
    const result = await documentImpl.legacyUploadDocuments(id, body, token);
    return NextResponse.json(result);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Failed to upload documents";
    return NextResponse.json(
      { error: errorMessage },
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
    const pathParams = await params;
    const filePath = pathParams.id;
    const token = authHeader.split(" ")[1];
    if (!filePath) {
      return sendError("Missing required parameter: id", 400);
    }
    await documentImpl.legacyDeleteDocuments(filePath, token);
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
