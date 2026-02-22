import { sendError } from "@/actions/utils/error/sendError";
import { NextRequest, NextResponse } from "next/server";
import { SubCategory } from "@/sharedutilities/enum/type";
import { updateSeedsStateNotifiedAmendment } from "@/actions/seeds/amendment/state/notified/stateNotifiedSeedsApplication";
import { updateSeedsStateNonNotifiedAmendment } from "@/actions/seeds/amendment/state/non-notified/stateNonNotifiedSeedsApplication";
import { updateSeedsStateBothAmendment } from "@/actions/seeds/amendment/state/both/stateSeedsBothApplication";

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
    if (subCategory === SubCategory.NOTIFIED) {
      result = await updateSeedsStateNotifiedAmendment(
        id,
        requestData,
        token
      );
    } else if (subCategory === SubCategory.NON_NOTIFIED) {
      result = await updateSeedsStateNonNotifiedAmendment(
        id,
        requestData,
        token
      );
    } else if (subCategory === SubCategory.BOTH) {
      result = await updateSeedsStateBothAmendment(id, requestData, token);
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
