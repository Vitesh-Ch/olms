import { generateResponsiblePersonPreview } from "@/actions/pdf-forms/responsible-person/responsiblePerson";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
    try {
        const data = await req.json();
        const searchParams = req.nextUrl.searchParams;
        const firmName = searchParams.get("_searchParams[0][1]");
        const saleaddress = searchParams.get("_searchParams[1][1]");

        if (!data || !firmName || !saleaddress) {
            return NextResponse.json(
                { error: "Missing required parameters" },
                { status: 400 }
            );
        }

        const addressObj = JSON.parse(saleaddress);
        const result = await generateResponsiblePersonPreview(firmName, await data, addressObj);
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
