import { NextRequest, NextResponse } from 'next/server';
import { findLicenseFormById } from '@/actions/applicant/myLicense';

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
    try {
        const authHeader = req.headers.get("Authorization");
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return NextResponse.json(
                { error: "Missing or invalid authorization header" },
                { status: 401 }
            );
        }


        const param = await params;
        const licenseId = param.id;

        if (!licenseId) {
            return NextResponse.json(
                { error: 'License ID is required' },
                { status: 400 }
            );
        }

        // Fetch license data using the existing web function
        const licenseData = await findLicenseFormById(licenseId);

        return NextResponse.json({
            success: true,
            data: licenseData
        });
    } catch (error) {
        return NextResponse.json(
            { error: error instanceof Error ? error.message : 'Server error' },
            { status: 500 }
        );
    }
}