import { preAuthorizeApplicant } from "@/actions/applicant/authorizeApplicant";
import { generatePaymentReceiptPdf } from "@/actions/pdf-forms/payment/paymentPdf";
import { sendError } from "@/actions/utils/error/sendError";
import { ChallanDetails } from "@/sharedinterfaces/additionalInterfaces/challanDetails.interface";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest, context: { params: { id: string } }) {
    try {
        const { id } = context.params;
        const authHeader = req.headers.get("Authorization");
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return sendError("Missing or invalid authorization header", 401);
        }
        const token = authHeader.split(" ")[1];
        await preAuthorizeApplicant(token);
        const data: ChallanDetails = await req.json();
        if (!id || !data) {
            return sendError("Missing required parameters", 400);
        }
        const result = await generatePaymentReceiptPdf(id, data);
        const base64string = Buffer.from(result).toString('base64');
        return NextResponse.json(base64string, { status: 200 });
    } catch (error) {
        return sendError(error instanceof Error ? error.message : 'Server error', 500);

    }
}
