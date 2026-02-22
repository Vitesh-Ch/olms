import { NextRequest, NextResponse } from 'next/server';
import { FertilizersFandA2InspectionReport } from '@/actions/pdf-forms/fertilisers/reports/fertilizersFandA2InspectionReport';
import { ApplicationStatus } from '@/sharedinterfaces/applicationStatus/applicationStatus.interface';

export async function POST(req: NextRequest) {
    try {
        const authHeader = req.headers.get("Authorization");
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return NextResponse.json(
                { error: "Missing or invalid authorization header" }, 
                { status: 401 }
            );
        }

        const token = authHeader.split(" ")[1];
        const applicationStatus: ApplicationStatus = await req.json();
        
        if (!applicationStatus || !applicationStatus.id) {
            return NextResponse.json(
                { error: 'Application status is required' }, 
                { status: 400 }
            );
        }

        const result = await FertilizersFandA2InspectionReport(applicationStatus, token);
        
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
