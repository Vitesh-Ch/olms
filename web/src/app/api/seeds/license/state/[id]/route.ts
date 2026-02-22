  import { findSeedsStateBothLicenseById, updateSeedsStateBothLicense } from "@/actions/seeds/license/state/both/stateSeedsBothLicense";
import { findSeedsStateNonNotifiedLicenseById, updateSeedsStateNonNotifiedLicense } from "@/actions/seeds/license/state/non-notified/stateNonNotifiedSeedsLicense";
import { findSeedsStateNotifiedLicenseById, updateSeedsStateNotifiedLicense } from "@/actions/seeds/license/state/notified/stateNotifiedSeedsLicense";
import { sendError } from "@/actions/utils/error/sendError";
import { SubCategory } from "@/sharedutilities/enum/type";
import { NextRequest, NextResponse } from "next/server";
import { SeedsStateNotifiedLicense } from "@/sharedinterfaces/seeds/license/seedsStateNotifiedLicense.interface"
import { SeedsStateNonNotifiedLicense } from "@/sharedinterfaces/seeds/license/seedsStateNonNotifiedLicense.interface"
import { SeedsStateBothLicense } from "@/sharedinterfaces/seeds/license/seedsStateBothLicense.interface"

  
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
      let requestData:
        | SeedsStateNotifiedLicense
        | SeedsStateNonNotifiedLicense
        | SeedsStateBothLicense;
      const param = await params;
      const id = param.id;
      const searchParams = req.nextUrl.searchParams;
      const subCategory = searchParams.get("_searchParams[1][1]");
      if (!id) {
        return sendError("Missing required parameter: id", 400);
      }
      let result = null;
      if (subCategory === SubCategory.NOTIFIED) {
        requestData = (await req.json()) as SeedsStateNotifiedLicense;
        result = await updateSeedsStateNotifiedLicense(
          id,
          requestData,
          token
        );
      } else if (subCategory === SubCategory.NON_NOTIFIED) {
        requestData = (await req.json()) as SeedsStateNonNotifiedLicense;
        result = await updateSeedsStateNonNotifiedLicense(
          id,
          requestData,
          token
        );
      } else if (subCategory === SubCategory.BOTH) {
        requestData = (await req.json()) as SeedsStateBothLicense;
        result = await updateSeedsStateBothLicense(id, requestData, token);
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
  
  export async function GET(
    req: NextRequest,
    { params }: { params: { id: string; subCategory: string } }
  ) {
    try {
      const authHeader = req.headers.get("Authorization");
      if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return sendError("Missing or invalid authorization header", 401);
      }
  
      const token = authHeader.split(" ")[1];
      const param = await params;
      const id = param.id;
      const searchParams = req.nextUrl.searchParams;
      const subCategory = searchParams.get("_searchParams[1][1]");
      let result = null;
      if (id) {
        if (subCategory === SubCategory.NOTIFIED) {
          result = await findSeedsStateNotifiedLicenseById(id, token);
        } else if (subCategory === SubCategory.NON_NOTIFIED) {
          result = await findSeedsStateNonNotifiedLicenseById(id, token);
        } else if (subCategory === SubCategory.BOTH) {
          result = await findSeedsStateBothLicenseById(id, token);
        } else {
          return sendError("invalid params", 401);
        }
        return NextResponse.json(result, { status: 200 });
      }
    } catch (error) {
      return sendError(
        error instanceof Error ? error.message : "Server error",
        500
      );
    }
  }
  