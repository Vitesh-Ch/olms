import { generatePesticidesManufacturingFormulationsPreview, isEmpty } from "@/actions/pdf-forms/pesticides/manufacturingFormulations";
import { PesticideFormulations } from "@/sharedinterfaces/pesticides/manufacturing/pesticideFormulations.interface";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
    try {
        const data: PesticideFormulations = await req.json();
        console.log("data from front end:*****&&&&&&####", data);


        if (!data || data == undefined || await isEmpty(data)) {
            return NextResponse.json(
                { error: "Missing required parameters" },
                { status: 400 }
            );
        }

        const result = await generatePesticidesManufacturingFormulationsPreview(await data);

        return NextResponse.json(result, { status: 200 });
    } catch (error) {
        console.error("Error while generating PDF", error);

        return NextResponse.json(
            { error: error instanceof Error ? error.message : "An internal server error occurred" },
            { status: 500 }
        );
    }
}
