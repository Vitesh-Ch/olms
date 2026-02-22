import { findAllFertilizersCategories } from "@/actions/fertilizers/products/fertilizersProducts";
import { sendError } from "@/actions/utils/error/sendError";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
    req: NextRequest
) {
    try {
        const excludeImported = req.nextUrl.searchParams.get('excludeImported') === 'true';

        if (!excludeImported) {
            return sendError("Missing required parameter: id", 400);
        }
        const result = await findAllFertilizersCategories(excludeImported);

        return NextResponse.json(result, { status: 200 });
    } catch (error) {
        return sendError("Server error", 500);
    }
}
