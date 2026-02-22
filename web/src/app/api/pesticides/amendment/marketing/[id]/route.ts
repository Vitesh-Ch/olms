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
import { updateOwnProductAP } from "@/actions/pesticides/amendment/marketing/own-Product-AP/marketingProductOwnAP";
import { updateOwnProductNonAP } from "@/actions/pesticides/amendment/marketing/own-Product-non-AP/marketingProductOtherAP";
import { updateCoMarketing } from "@/actions/pesticides/amendment/marketing/co-marketing/CoMarketing";
import { updateMarketingByOthers } from "@/actions/pesticides/amendment/marketing/own-Products-marketingByOthers/marketingByOthers";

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
    if (subCategory === SubCategory.OWN_PRODUCTS_WITH_IN_AP) {
      result = await updateOwnProductAP(id, requestData, token);
    } else if (subCategory === SubCategory.OWN_PRODUCTS_OTHER_THAN_AP) {
      result = await updateOwnProductNonAP(id, requestData, token);
    } else if (subCategory === SubCategory.OWN_PRODUCTS_AND_CO_MARKETING) {
      result = await updateCoMarketing(id, requestData, token);
    } else if (subCategory === SubCategory.OWN_PRODUCTS_MARKETING_BY_OTHERS) {
      result = await updateMarketingByOthers(id, requestData, token);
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
