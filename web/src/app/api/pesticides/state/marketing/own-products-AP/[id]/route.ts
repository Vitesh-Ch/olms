import { sendError } from "@/actions/utils/error/sendError";
import { NextRequest, NextResponse } from "next/server";
import { findPesticideMarketingOwnProductsApplicationById, updatePesticideMarketingOwnProductsApplication } from "@/actions/pesticides/state/marketing/own-products-AP/ApPesticideMarketingOwnProducts";
import { ApPesticideMarketingOwnProductsApplication } from "@/sharedinterfaces/pesticides/marketing/own-products-AP/ApPesticideMarketingOwnProductsApplication.interface";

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

        const requestData: ApPesticideMarketingOwnProductsApplication = await req.json();

        const result: ApPesticideMarketingOwnProductsApplication = await updatePesticideMarketingOwnProductsApplication(id, requestData, token);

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
        const result: ApPesticideMarketingOwnProductsApplication = await findPesticideMarketingOwnProductsApplicationById(id, token);

        return NextResponse.json(result, { status: 200 });

    }  catch (error: any) {
        return sendError(error.message || 'Server error', 500);
    }
}