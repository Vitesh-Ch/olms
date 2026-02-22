import { NextRequest, NextResponse } from 'next/server';
import { equipmentReports } from '@/actions/pdf-forms/fertilisers/reports/equipmentsReports/equipmentReport';
import { ApplicationStatus } from '@/sharedinterfaces/applicationStatus/applicationStatus.interface';
import { EquipmentReportKey } from '@/sharedinterfaces/seeds/seedsTypes';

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
        const { applicationStatus, type } = body;
        
        if (!applicationStatus || !type) {
            return NextResponse.json(
                { error: 'Application status and equipment type are required' }, 
                { status: 400 }
            );
        }

        const result = await equipmentReports(applicationStatus, token, type as EquipmentReportKey);
        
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
