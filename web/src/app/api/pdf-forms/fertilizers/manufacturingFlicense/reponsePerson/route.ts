import { generateFertilizerResponsiblePersonPreview } from "@/actions/pdf-forms/fertilisers/FertilizerResponsiblePersonPreivew";
import { NextRequest, NextResponse } from "next/server";
 
export async function POST(req: NextRequest) {
    try {
        const data = await req.json();
        const result = await generateFertilizerResponsiblePersonPreview( await data);
      return new NextResponse(result, {
        status: 200,
        headers: {
          'Content-Type': 'application/pdf',
          'Content-Length': result.length.toString(),
        },
      });
    } catch (error) {
        console.error("Error while generating PDF for Responsible Person", error);
        return NextResponse.json(
            { error: error instanceof Error ? error.message : "An internal server error occurred" },
            { status: 500 }
        );
    }
}