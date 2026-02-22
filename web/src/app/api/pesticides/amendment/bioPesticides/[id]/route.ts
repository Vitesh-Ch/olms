import { sendError } from "@/actions/utils/error/sendError";
import { NextRequest, NextResponse } from "next/server";
import { SubCategory } from "@/sharedutilities/enum/type";
import { updateSeedsStateNotifiedAmendment } from "@/actions/seeds/amendment/state/notified/stateNotifiedSeedsApplication";
import { updateSeedsStateNonNotifiedAmendment } from "@/actions/seeds/amendment/state/non-notified/stateNonNotifiedSeedsApplication";
import { updateSeedsStateBothAmendment } from "@/actions/seeds/amendment/state/both/stateSeedsBothApplication";
import { updateManufacturingFormulation } from "@/actions/pesticides/amendment/manufacturing/formulation/manufacturingFormulationAmendment";
import { updateManufacturingTechnicals } from "@/actions/pesticides/amendment/manufacturing/technicals/manufacturingTechnicalsAmendment";
import { updateManufacturingBoth } from "@/actions/pesticides/amendment/manufacturing/both/manufacturingBothAmendment";
import { updateManufacturingLeaveLicense } from "@/actions/pesticides/amendment/manufacturing/leaveLicense/manufacturingLeaveLicenseAmendment";
import { updateManufacturingNOCFormB } from "@/actions/pesticides/amendment/manufacturing/nocFormB/manufacturingNOCFormBAmendment";
import { updateBioPesticide } from "@/actions/pesticides/amendment/bioPesticides/bioPesticides";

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
    const result = await updateBioPesticide(id, requestData, token);
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    return sendError(
      error instanceof Error ? error.message : "Server error",
      500
    );
  }
}
