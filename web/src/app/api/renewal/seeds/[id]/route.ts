import {
    findPesticideAmendmentApplicationById,
    updatePesticideRenewalApplication,
  } from "@/actions/renewal/pesticides/pesticideRenewal";
import { findSeedsRenewalApplicationById, updateSeedsRenewalApplication } from "@/actions/renewal/seeds/seedsRenewal";
  import { sendError } from "@/actions/utils/error/sendError";
  import { PesticidesApplication, SeedsApplicationType } from "@/sharedinterfaces/seeds/seedsTypes";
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
      const { id } = await params;
      if (!id) {
        return sendError("Missing required parameter: id", 400);
      }
  
      const requestData: SeedsApplicationType = await req.json();
  
      const result: SeedsApplicationType =
        await updateSeedsRenewalApplication(id, requestData, token);
  
      return NextResponse.json(result, { status: 200 });
    } catch (error: any) {
      return sendError(error.message || "Server error", 500);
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
      const { id } = await params;
      if (!id) {
        return sendError("Missing required parameter: id", 400);
      }
      const result: SeedsApplicationType =
        await findSeedsRenewalApplicationById(id, token);
  
      return NextResponse.json(result, { status: 200 });
    } catch (error: any) {
      return sendError(error.message || "Server error", 500);
    }
  }
  