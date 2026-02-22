import { NextRequest, NextResponse } from 'next/server';
import { godownReports } from '@/actions/pdf-forms/fertilisers/reports/equipmentsReports/godownReorts';
import { GodownInspectionReport } from '@/sharedinterfaces/fertilizers/reports/fertilizerInspectionReport.interface';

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
        const body = await req.json();
        const { id, godowns } = body;
        
        if (!id || !godowns || !Array.isArray(godowns)) {
            return NextResponse.json(
                { error: 'Application status ID and godowns array are required' }, 
                { status: 400 }
            );
        }

        const result = await godownReports(id, token, godowns as GodownInspectionReport[]);
        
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
