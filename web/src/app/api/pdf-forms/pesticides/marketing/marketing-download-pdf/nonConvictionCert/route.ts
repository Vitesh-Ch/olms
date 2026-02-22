
import { generateNonConvictionCertificate } from "@/actions/pdf-forms/pesticides/marketing/marketingNonConvictionCert";
import { sendError } from "@/actions/utils/error/sendError";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest,) {
    try {
        const result = await generateNonConvictionCertificate();
        return NextResponse.json(result, { status: 200 });
    } catch (error) {
        return sendError(error instanceof Error ? error.message : 'Server error', 500);

    }
}