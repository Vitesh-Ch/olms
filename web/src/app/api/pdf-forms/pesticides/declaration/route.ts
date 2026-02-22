import { generatePesticidesManufacturingDeclarationPreview } from "@/actions/pdf-forms/pesticides/manufacturingDeclaration";
import { DeclarationDetails } from "@/sharedinterfaces/pesticides/manufacturing/declarationDetails.interface";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
    try {
       
        let body=await req.json();
        // console.log("body",body.data)
        const data: DeclarationDetails[] =body.data;
        // console.log("data",data);
        const filename=body.filename;


        if (!data) {
            return NextResponse.json(
                { error: "Missing required parameters" },
                { status: 400 }
            );
        }

        const result = await generatePesticidesManufacturingDeclarationPreview(data,filename);

        const base64string = Buffer.from(result).toString('base64');
        return NextResponse.json(base64string, { status: 200 });
    } catch (error) {
        console.error("Error while generating PDF", error);

        return NextResponse.json(
            { error: error instanceof Error ? error.message : "An internal server error occurred" },
            { status: 500 }
        );
    }
}
