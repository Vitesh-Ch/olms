import { findPesticideNocFormBApplicationById, updatePesticideNocFormBApplication } from "@/actions/pesticides/state/manufacturing/nocFormBApplication";
import { sendError } from "@/actions/utils/error/sendError";
import { PesticidesNocFormBApplication } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesNocFormBApplication.interface";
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

        const requestData: PesticidesNocFormBApplication = await req.json();

        const result: PesticidesNocFormBApplication = await updatePesticideNocFormBApplication(id, requestData, token);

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
        const result: PesticidesNocFormBApplication = await findPesticideNocFormBApplicationById(id, token);

        return NextResponse.json(result, { status: 200 });

    } catch (error: any) {
        return sendError(error.message || 'Server error', 500);
    }
}