import { generateFertilizersWholesaleRetailSeasonalInspectionReport } from "@/actions/pdf-forms/fertilisers/reports/seasonalInspections/fertilizersWholesaleRetailSeasonalInspectionReport";
import { SeasonalInspection } from "@/sharedinterfaces/seasonal/seasonalInspection.interface";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
    try {
        const data: SeasonalInspection = await req.json();
        if (!data) {
            return NextResponse.json(
                { error: "Missing required parameters" },
                { status: 400 }
            );
        }
        
        const authHeader = req.headers.get("Authorization");
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            throw new Error("Missing or invalid authorization header");
        }
        const token = authHeader.split(" ")[1];
        
        // This API handles both dealer reports and processing/packing unit reports
        // The function automatically detects the type based on verificationData structure
        const result = await generateFertilizersWholesaleRetailSeasonalInspectionReport(data.id, data, token);
        if (result === undefined) {
            throw new Error("Error while generating PDF for Seasonal Inspection Report");
        }
       

        return NextResponse.json(result, { status: 200 });
    } catch (error) {
        console.error("Error while generating PDF for Seasonal Inspection Report", error);

        return NextResponse.json(
            { error: error instanceof Error ? error.message : "An internal server error occurred" },
            { status: 500 }
        );
    }
}