import { getFumigationApplication, updateFumigationApplication } from "@/actions/pesticides/state/CommercialPestControl-Fumigation/pesticideCommercialPestControlFumigationApplication";
import { sendError } from "@/actions/utils/error/sendError";
import { PesticidesFumigationApplication } from "@/sharedinterfaces/pesticides/Fumigation/PesticidesFumigationApplication";
import { NextRequest, NextResponse } from "next/server";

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

        const requestData: PesticidesFumigationApplication = await req.json();

        const result: PesticidesFumigationApplication = await updateFumigationApplication(id, requestData, token);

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
        const result: PesticidesFumigationApplication = await getFumigationApplication(id, token);

        return NextResponse.json(result, { status: 200 });

    } catch (error: any) {
        return sendError(error.message || 'Server error', 500);
    }
}