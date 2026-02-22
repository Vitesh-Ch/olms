import { generatePesticidesDealerSeasonalInspectionReport } from "@/actions/pdf-forms/pesticides/reports/seasonalInspections/pesticidesDealerSeasonalInspectionReport";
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
        
        const result = await generatePesticidesDealerSeasonalInspectionReport(data.id, data, token);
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
