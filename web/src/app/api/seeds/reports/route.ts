import { createSeedsReports, findSeedReportsByCategory } from "@/actions/seeds/reports/seedsReports";
import { sendError } from "@/actions/utils/error/sendError";
import { ApplicationFormSearchParams } from "@/sharedinterfaces/additionalInterfaces/ApplicationFormSearchParams.interface";
import { NextRequest, NextResponse } from "next/server";


export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return sendError("Missing or invalid authorization header", 401);
    }

    const token = authHeader.split(" ")[1];
    const searchParams: ApplicationFormSearchParams = await req.json();

    const result = await createSeedsReports(searchParams, token);

    return NextResponse.json(result, { status: 201 });
  } catch (error: any) {
    return sendError(error.message || 'Server error', 500);
  }
}

export async function GET(req: NextRequest) {
  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return sendError("Missing or invalid authorization header", 401);
    }
    const token = authHeader.split(" ")[1];

    const reportType = req.nextUrl.searchParams.get("_searchParams[0][1]");
    const id = req.nextUrl.searchParams.get("_searchParams[1][1]");
    if (!reportType || !id) {
      return sendError("Missing required parameters: licenseId or reportType", 400);
    }
    const result = await findSeedReportsByCategory(reportType, token, id);
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    console.error("Server error:", error);
    return sendError("Server error", 500);
  }
}
