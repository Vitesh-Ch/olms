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
    const searchParams = req.nextUrl.searchParams;
    const subCategory = searchParams.get("_searchParams[1][1]");

    if (!id) {
      return sendError("Missing required parameter: id", 400);
    }
    let result = null;
    if (subCategory === SubCategory.MANUFACTURING_PESTICIDE_FORMULATIONS) {
      result = await updateManufacturingFormulation(id, requestData, token);
    } else if (subCategory === SubCategory.MANUFACTURING_PESTICIDE_TECHNICALS) {
      result = await updateManufacturingTechnicals(id, requestData, token);
    } else if (subCategory === SubCategory.BOTH_FORMULATIONS_AND_TECHNICALS) {
      result = await updateManufacturingBoth(id, requestData, token);
    } else if (subCategory === SubCategory.NOC_FORM_B) {
      result = await updateManufacturingNOCFormB(id, requestData, token);
    } else if (subCategory === SubCategory.LEAVE_LICENSE) {
      result = await updateManufacturingLeaveLicense(id, requestData, token);
    } else {
      return sendError("invalid params", 401);
    }
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    return sendError(
      error instanceof Error ? error.message : "Server error",
      500
    );
  }
}
