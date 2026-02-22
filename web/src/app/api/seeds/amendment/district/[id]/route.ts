import { updateSeedsDistrictAmendment } from "@/actions/seeds/amendment/district/districtSeedsAmendment";
import { sendError } from "@/actions/utils/error/sendError";
import { NextRequest, NextResponse } from "next/server";

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
    try {
        const authHeader = req.headers.get("Authorization");
        if (!authHeader?.startsWith("Bearer ")) {
            return sendError("Missing or invalid authorization header", 401);
        }

        const token = authHeader.split(" ")[1];
        const param = await params;
        const id = param.id;
        if (!id) {
            return sendError("Missing required parameter: id", 400);
        }

        const requestData = await req.json();

        const result = await updateSeedsDistrictAmendment(id, requestData, token);

        return NextResponse.json(result, { status: 200 });
    } catch (error) {
        return sendError('Server error', 500);
    }
}
