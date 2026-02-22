import { findAllFertilizersCategories, getGradesBySubCategoryId } from "@/actions/fertilizers/products/fertilizersProducts";
import { sendError } from "@/actions/utils/error/sendError";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
    req: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const id = params.id
        if (!id) {
            return sendError("Missing required parameter: id", 400);
        }
        const result = await getGradesBySubCategoryId(id);

        return NextResponse.json(result, { status: 200 });
    } catch (error) {
        return sendError("Server error", 500);
    }
}
