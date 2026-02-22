import { sendError } from "@/actions/utils/error/sendError";
import { NextRequest, NextResponse } from "next/server";
import { PesticideMarketingByOthersApplication } from "@/sharedinterfaces/pesticides/marketing/own-products-marketing-by-others/PesticideMarketingByOthersApplication.interface";
import { findPesticideMarketingByOthersApplicationById, updatePesticideMarketingByOthersApplication } from "@/actions/pesticides/state/marketing/own-products-marketing-by-others/pesticideMarketingByOthersApplication";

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

        const requestData: PesticideMarketingByOthersApplication = await req.json();

        const result: PesticideMarketingByOthersApplication = await updatePesticideMarketingByOthersApplication(id, requestData, token);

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
        const result: PesticideMarketingByOthersApplication = await findPesticideMarketingByOthersApplicationById(id, token);

        return NextResponse.json(result, { status: 200 });

    }  catch (error: any) {
        return sendError(error.message || 'Server error', 500);
    }
}