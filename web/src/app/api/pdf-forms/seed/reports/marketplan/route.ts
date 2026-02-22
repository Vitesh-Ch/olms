import { seedsMarketPlanPreview } from "@/actions/pdf-forms/seed/reports/marketplan";
import { SeedsReportsData } from "@/sharedinterfaces/seeds/reports/SeedsReportsData";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
    try {
        const data: SeedsReportsData = await req.json();

        if (!data) {
            return NextResponse.json(
                { error: "Missing required parameters" },
                { status: 400 }
            );
        }

        const result = await seedsMarketPlanPreview(data);
        const base64string = Buffer.from(result).toString('base64');

        return NextResponse.json(base64string, { status: 200 });
    } catch (error) {
        console.error("Error while generating PDF for Responsible Person", error);

        return NextResponse.json(
            { error: error instanceof Error ? error.message : "An internal server error occurred" },
            { status: 500 }
        );
    }
}
