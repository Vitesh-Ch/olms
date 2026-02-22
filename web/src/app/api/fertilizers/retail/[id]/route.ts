import { findFertilizersRetailApplicationById, updateFertilizersRetailApplication } from "@/actions/fertilizers/application/retail/fertilizersRetailApplication";
import { sendError } from "@/actions/utils/error/sendError";
import { FertilizerRetailApplication } from "@/sharedinterfaces/fertilizers/retail/fertilizersRetailApplication.interface";
import { NextRequest, NextResponse } from "next/server";

export async function PUT(
    req: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const authHeader = req.headers.get("Authorization");
        if (!authHeader?.startsWith("Bearer ")) {
            return sendError("Missing or invalid authorization header", 401);
        }

        const token = authHeader.split(" ")[1];
        const id = params.id;
        const requestData: FertilizerRetailApplication = await req.json();
        if (!id || !requestData) {
            return sendError("Missing required parameter: id", 400);
        }


        const result = await updateFertilizersRetailApplication(
            id,
            requestData,
            token
        );

        return NextResponse.json(result, { status: 200 });
    } catch (error) {
        return sendError("Server error", 500);
    }
}

export async function GET(
    req: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const authHeader = req.headers.get("Authorization");
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return sendError("Missing or invalid authorization header", 401);
        }

        const token = authHeader.split(" ")[1];
        const id = params.id;
        if (!id) {
            return sendError("Missing required parameter: id", 400);
        }
        const result = await findFertilizersRetailApplicationById(id, token);

        return NextResponse.json(result, { status: 200 });
    } catch (error) {
        return sendError("Server error", 500);
    }
}
