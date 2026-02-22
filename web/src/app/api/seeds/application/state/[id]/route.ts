import {
    findSeedsStateNotifiedApplicationById,
    updateSeedsStateNotifiedApplication,
  } from "@/actions/seeds/application/state/notified/stateNotifiedSeedsApplication";
  import { sendError } from "@/actions/utils/error/sendError";
  import { SeedsStateNotifiedApplication } from "@/sharedinterfaces/seeds/state/seedsStateNotifiedApplication.interface";
  import { NextRequest, NextResponse } from "next/server";
  import {
    findSeedsStateNonNotifiedApplicationById,
    updateSeedsStateNonNotifiedApplication,
  } from "@/actions/seeds/application/state/non-notified/stateNonNotifiedSeedsApplication";
  import { SeedsStateNonNotifiedApplication } from "@/sharedinterfaces/seeds/state/seedsStateNonNotifiedApplication";
  import { SeedsStateBothApplication } from "@/sharedinterfaces/seeds/state/both/seedsStateBothApplication.interface";
  import {
    findSeedsStateBothApplicationById,
    updateSeedsStateBothApplication,
  } from "@/actions/seeds/application/state/both/stateSeedsBothApplication";
  import { SubCategory } from "@/sharedutilities/enum/type";
  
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
        | SeedsStateNotifiedApplication
        | SeedsStateNonNotifiedApplication
        | SeedsStateBothApplication;
      const param = await params;
      const id = param.id;
      const searchParams = req.nextUrl.searchParams;
      const subCategory = searchParams.get("_searchParams[1][1]");
      if (!id) {
        return sendError("Missing required parameter: id", 400);
      }
      let result = null;
      if (subCategory === SubCategory.NOTIFIED) {
        requestData = (await req.json()) as SeedsStateNotifiedApplication;
        result = await updateSeedsStateNotifiedApplication(
          id,
          requestData,
          token
        );
      } else if (subCategory === SubCategory.NON_NOTIFIED) {
        requestData = (await req.json()) as SeedsStateNonNotifiedApplication;
        result = await updateSeedsStateNonNotifiedApplication(
          id,
          requestData,
          token
        );
      } else if (subCategory === SubCategory.BOTH) {
        requestData = (await req.json()) as SeedsStateBothApplication;
        result = await updateSeedsStateBothApplication(id, requestData, token);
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
          result = await findSeedsStateNotifiedApplicationById(id, token);
        } else if (subCategory === SubCategory.NON_NOTIFIED) {
          result = await findSeedsStateNonNotifiedApplicationById(id, token);
        } else if (subCategory === SubCategory.BOTH) {
          result = await findSeedsStateBothApplicationById(id, token);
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
  