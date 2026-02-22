import { findHistoryForLicense } from "@/actions/applicant/myLicense";
import { getForm_A_PDf } from "@/actions/license/downloadHistory";
import { sendError } from "@/actions/utils/error/sendError";
import { AmendmentType } from "@/sharedinterfaces/seeds/seedsTypes";
import { FormStatus } from "@/sharedutilities/enum/formStatus";
import { Level } from "@/sharedutilities/enum/level";
import { SubCategory } from "@/sharedutilities/enum/type";
import { NextRequest, NextResponse } from "next/server";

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
    const id = req.nextUrl.searchParams.get("_searchParams[0][1]");
    const subCategory = req.nextUrl.searchParams.get("_searchParams[1][1]");
    const level = req.nextUrl.searchParams.get("_searchParams[2][1]");
    const formStatus = req.nextUrl.searchParams.get("_searchParams[3][1]");
    const amendmentType = req.nextUrl.searchParams.get("_searchParams[4][1]");
    const result = await getForm_A_PDf(
      id as string,
      level as Level,
      formStatus as FormStatus,
      amendmentType as string,
      subCategory as SubCategory,
      token
    );

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    return sendError(error instanceof Error ? error.message : "Server error",500);
  }
}