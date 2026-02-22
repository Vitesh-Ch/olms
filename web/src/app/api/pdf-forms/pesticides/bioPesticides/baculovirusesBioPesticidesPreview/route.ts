import { generateBaculovirusBioPesticidePreview } from "@/actions/pdf-forms/pesticides/bioPesticides/baculovirusesBioPesticidePreview";
import { BioPesticidesFormData } from "@/sharedinterfaces/pesticides/bioPesticides/bioPesticidesFormData.interface";
import { NextRequest, NextResponse } from "next/server";
 
export async function POST(req: NextRequest) {
    try {
        const data: BioPesticidesFormData = await req.json();
 
        if (!data) {
            return NextResponse.json(
                { error: "Missing required parameters" },
                { status: 400 }
            );
        }
 
        const result = await generateBaculovirusBioPesticidePreview(data);
 
        return NextResponse.json(result, { status: 200 });
    } catch (error) {
        console.error("Error while generating PDF", error);
 
        return NextResponse.json(
            { error: error instanceof Error ? error.message : "An internal server error occurred" },
            { status: 500 }
        );
    }
}