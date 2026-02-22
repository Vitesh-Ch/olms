import { findAllOtherSubcategories } from "@/actions/fertilizers/products/fertilizersProducts";
import { sendError } from "@/actions/utils/error/sendError";
import { NextResponse } from "next/server";
 
export async function GET() {
    try {
        const result = await findAllOtherSubcategories();
        return NextResponse.json(result, { status: 200 });
    } catch (error) {
        return sendError("Server error", 500);
    }
}