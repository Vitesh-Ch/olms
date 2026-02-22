import { sendError } from "@/actions/utils/error/sendError";
import { NextRequest, NextResponse } from "next/server";
import { SubCategory } from "@/sharedutilities/enum/type";
import { updatepcoAmendment } from "@/actions/pesticides/amendment/pco/pcoAmendment";
import { updatePesticidesRetail } from "@/actions/pesticides/amendment/retail/pesticideRetail";

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string; subCategory: SubCategory } }
) {
  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return sendError("Missing or invalid authorization header", 401);
    }

    const token = authHeader.split(" ")[1];
    const param = await params;
    const id = param.id;
    const requestData = await req.json();
    // const searchParams = req.nextUrl.searchParams;

    if (!id) {
      return sendError("Missing required parameter: id", 400);
    }
    const result  =await updatePesticidesRetail(id,requestData,token);
  
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    return sendError(
      error instanceof Error ? error.message : "Server error",
      500
    );
  }
}
