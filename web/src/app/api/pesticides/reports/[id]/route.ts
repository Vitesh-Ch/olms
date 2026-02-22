import { findPesticidesReportsById, updatePesticideReports } from "@/actions/pesticides/reports/pesticidesReport";
import { sendError } from "@/actions/utils/error/sendError";
import { PesticidesReportApplication } from "@/sharedinterfaces/pesticides/reports/pesticidesReportApplication.interface";
import { NextRequest, NextResponse } from "next/server";

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return sendError("Missing or invalid authorization header", 401);
    }

    const token = authHeader.split(" ")[1];
    const param = await params;
    const id = param.id;
    if (!id) {
      return sendError("Missing required parameter: id", 400);
    }

    const requestData: PesticidesReportApplication = await req.json();

    const result = await updatePesticideReports(id, requestData, token);

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    return sendError("Server error", 500);
  }
}

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return sendError("Missing or invalid authorization header", 401);
    }

    const token = authHeader.split(" ")[1];
    const param = await params;
    const id = param.id;
    if (!id) {
      return sendError("Missing required parameter: id", 400);
    }
    const result = await findPesticidesReportsById(id, token);

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    return sendError("Server error", 500);
  }
}
