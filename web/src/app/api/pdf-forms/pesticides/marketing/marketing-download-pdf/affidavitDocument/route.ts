import { generateAffidavit } from "@/actions/pdf-forms/pesticides/marketing/marketingAffidavit";
import { sendError } from "@/actions/utils/error/sendError";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest,) {
    try {
        const result = await generateAffidavit();
        return NextResponse.json(result, { status: 200 });
    } catch (error) {
        return sendError(error instanceof Error ? error.message : 'Server error', 500);

    }
}