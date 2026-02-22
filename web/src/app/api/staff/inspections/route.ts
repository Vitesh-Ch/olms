import { NextRequest, NextResponse } from 'next/server';
import { findInspectionsForStaff } from '@/actions/applicationStatus/applicationStatus';

export async function GET(req: NextRequest) {
    try {
        const authHeader = req.headers.get("Authorization");
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return NextResponse.json(
                { error: "Missing or invalid authorization header" }, 
                { status: 401 }
            );
        }

        const token = authHeader.split(" ")[1];
        const staffId = req.nextUrl.searchParams.get('staffId');
        
        if (!staffId) {
            return NextResponse.json(
                { error: 'Staff ID is required' }, 
                { status: 400 }
            );
        }

        const inspections = await findInspectionsForStaff(staffId, token);
        
        return NextResponse.json({ 
            success: true, 
            data: inspections 
        });
    } catch (error) {
        return NextResponse.json(
            { error: error instanceof Error ? error.message : 'Server error' }, 
            { status: 500 }
        );
    }
}
