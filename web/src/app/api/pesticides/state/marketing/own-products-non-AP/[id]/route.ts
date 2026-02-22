import { sendError } from "@/actions/utils/error/sendError";
import { NextRequest, NextResponse } from "next/server";
import { findPesticideMarketingOwnProductsNonApApplicationById, updatePesticideMarketingOwnProductsNonApApplication } from "@/actions/pesticides/state/marketing/own-products-non-AP/nonApPesticidesMarketing";
import { NonApPesticidesMarketingOwnProductsApplication } from "@/sharedinterfaces/pesticides/marketing/own-products-non-AP/nonApPesticidesMarketingOwnProductsApplication.interface";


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

        const requestData: NonApPesticidesMarketingOwnProductsApplication = await req.json();

        const result: NonApPesticidesMarketingOwnProductsApplication = await updatePesticideMarketingOwnProductsNonApApplication(id, requestData, token);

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
        const result: NonApPesticidesMarketingOwnProductsApplication = await findPesticideMarketingOwnProductsNonApApplicationById(id, token);

        return NextResponse.json(result, { status: 200 });

    }  catch (error: any) {
        return sendError(error.message || 'Server error', 500);
    }
}