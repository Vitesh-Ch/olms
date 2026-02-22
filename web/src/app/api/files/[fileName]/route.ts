import { NextResponse } from "next/server";
import { getFileByUrl } from "@/actions/documents/uploadedImage";

export async function GET(
  req: Request,
  context: { params: { fileName?: string } }
) {
  const params = await context.params;

  if (!params?.fileName) {
    return NextResponse.json(
      { error: "Filename is required" },
      { status: 400 }
    );
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader || !authHeader.startsWith("Bearer")) {
      return NextResponse.json(
      { error: 'Unauthorized' },
      { status: 401 })
    }
    const token = authHeader.split(" ")[1];
    if (!token || token.trim() === "") {
      return NextResponse.json( 
        { error: "Unathorized" },
        { status: 401 }
      );
    }
    console.log("filename:*************", params.fileName);
    const fileData = await getFileByUrl(params.fileName, token);
    if (!fileData) {
      return NextResponse.json({ error: "File not found" }, { status: 404 });
    }
    const { base64, contentType } = fileData;
    return NextResponse.json({
      base64,
      contentType,
      fileName: params.fileName,
    });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Server error" }, { status: 500 });
  }
}
