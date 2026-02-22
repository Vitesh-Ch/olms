import { NextRequest, NextResponse } from "next/server";
import { generateResolutionForAuthorization } from "@/actions/pdf-forms/pesticides/marketing/marketingResolution";
import { sendError } from "@/actions/utils/error/sendError";
import { generateOfficeAndDepotDetails } from "@/actions/pdf-forms/pesticides/marketing/marketingOfficeAddress";

export async function GET(req: NextRequest,) {
    try{
        const result = await generateOfficeAndDepotDetails();
        return NextResponse.json(result,{status : 200})
    } catch(error) {
        return sendError(error instanceof Error ? error.message : 'Server error', 500 )

    }

}