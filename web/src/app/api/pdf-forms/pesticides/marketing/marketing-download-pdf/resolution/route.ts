import { NextRequest, NextResponse } from "next/server";
import { generateResolutionForAuthorization } from "@/actions/pdf-forms/pesticides/marketing/marketingResolution";
import { sendError } from "@/actions/utils/error/sendError";

export async function GET(req: NextRequest,) {
    try{
        const result = await generateResolutionForAuthorization();
        return NextResponse.json(result,{status : 200})
    } catch(error) {
        return sendError(error instanceof Error ? error.message : 'Server error', 500 )

    }

}