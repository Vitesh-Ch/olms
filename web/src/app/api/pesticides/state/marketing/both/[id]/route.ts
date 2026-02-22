import { sendError } from "@/actions/utils/error/sendError";
import { NextRequest, NextResponse } from "next/server";
import { findPesticideCoMarketingApplicationById, updatePesticideCoMarketingApplication } from "@/actions/pesticides/state/marketing/co-marketing/pesticideCoMarketingApplication";
import { PesticideCoMarketingApplication } from "@/sharedinterfaces/pesticides/marketing/co-marketing/PesticideCoMarketingApplication.interface";

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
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

        const requestData: PesticideCoMarketingApplication = await req.json();

        const result: PesticideCoMarketingApplication = await updatePesticideCoMarketingApplication(id, requestData, token);

        return NextResponse.json(result, { status: 200 });
    } catch (error: any) {
        return sendError(error.message || 'Server error', 500);
    }
}

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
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
        const result: PesticideCoMarketingApplication = await findPesticideCoMarketingApplicationById(id, token);

        return NextResponse.json(result, { status: 200 });

    }  catch (error: any) {
        return sendError(error.message || 'Server error', 500);
    }
}