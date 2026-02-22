import { seedsInspectionReportPreview } from "@/actions/pdf-forms/seed/reports/inspectionReport";
import { ApplicationStatus } from "@/sharedinterfaces/applicationStatus/applicationStatus.interface";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
    try {
        const data: ApplicationStatus = await req.json();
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
        const result = await seedsInspectionReportPreview(data, token);
        if (result === undefined) {
            throw new Error("sError while generating PDF for Inspection Report");
        }
        const base64string = Buffer.from(result).toString('base64');

        return NextResponse.json(base64string, { status: 200 });
    } catch (error) {
        console.error("Error while generating PDF for Inspection Report", error);

        return NextResponse.json(
            { error: error instanceof Error ? error.message : "An internal server error occurred" },
            { status: 500 }
        );
    }
}
