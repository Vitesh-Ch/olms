import { NextRequest, NextResponse } from 'next/server';
import { FertilizersRetailInspectionReport } from '@/actions/pdf-forms/fertilisers/reports/fertilizersRetailInspectionReport';
import { ApplicationStatus } from '@/sharedinterfaces/applicationStatus/applicationStatus.interface';

export async function PUT(req: NextRequest) {
    try {
        const authHeader = req.headers.get("Authorization");
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return NextResponse.json(
                { error: "Missing or invalid authorization header" },
                { status: 401 }
            );
        }

        const token = authHeader.split(" ")[1];
        const id = req.nextUrl.searchParams.get("id");


        if (!id) {
            return NextResponse.json(
                { error: 'Application status ID is required' },
                { status: 400 }
            );
        }

        const result = await FertilizersRetailInspectionReport(id, token);

        return NextResponse.json({
            success: true,
            data: result
        });
    } catch (error) {
        return NextResponse.json(
            { error: error instanceof Error ? error.message : 'Server error' },
            { status: 500 }
        );
    }
}
