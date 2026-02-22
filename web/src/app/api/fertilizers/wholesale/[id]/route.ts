import {
    findFertilizersA2LicenseApplicationById,
    updateFertilizersA2LicenseApplication,
} from "@/actions/fertilizers/application/manufacturing/manufacturingA2LIcenseApplication";
import { findFertilizersWholesaleApplicationById, updateFertilizersWholesaleApplication } from "@/actions/fertilizers/application/wholesale/fertilizersWholesaleApplication";
import { sendError } from "@/actions/utils/error/sendError";
import { FertilizerManufacturingA2LicenseApplication } from "@/sharedinterfaces/fertilizers/manufacturing/fertilizerManufacturingA2LicenseApplication.interface";
import { FertilizersWholesaleApplication } from "@/sharedinterfaces/fertilizers/wholesale/fertilizersWholesaleApplication.interface";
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
        const param = await params;
        const id = param.id;
        const requestData: FertilizersWholesaleApplication = await req.json();
        if (!id || !requestData) {
            return sendError("Missing required parameter: id", 400);
        }


        const result = await updateFertilizersWholesaleApplication(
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
        const param = await params;
        const id = param.id;
        if (!id) {
            return sendError("Missing required parameter: id", 400);
        }
        const result = await findFertilizersWholesaleApplicationById(id, token);

        return NextResponse.json(result, { status: 200 });
    } catch (error) {
        return sendError("Server error", 500);
    }
}
