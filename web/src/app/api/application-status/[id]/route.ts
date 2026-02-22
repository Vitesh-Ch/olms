import { NextRequest, NextResponse } from 'next/server';
import { findApplicationStatusById, updateApplicationStatusById } from '@/actions/applicationStatus/applicationStatus';
import { ApplicationStatus } from '@/sharedinterfaces/applicationStatus/applicationStatus.interface';

export async function PUT(
    req: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const authHeader = req.headers.get("Authorization");
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return NextResponse.json(
                { error: "Missing or invalid authorization header" },
                { status: 401 }
            );
        }

        const token = authHeader.split(" ")[1];
        const { id } = await params;

        if (!id) {
            return NextResponse.json(
                { error: 'Application status ID is required' },
                { status: 400 }
            );
        }

        const body = await req.json();
        const { applicationStatus, isChildInspection } = body;

        if (!applicationStatus) {
            return NextResponse.json(
                { error: 'Application status data is required' },
                { status: 400 }
            );
        }

        const result = await updateApplicationStatusById(id, applicationStatus, token, isChildInspection);

        if (result && 'success' in result && !result.success) {
            return NextResponse.json(
                { error: result.error?.message || 'Update failed' },
                { status: 400 }
            );
        }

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

export async function GET(
    req: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const authHeader = req.headers.get("Authorization");
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return NextResponse.json(
                { error: "Missing or invalid authorization header" },
                { status: 401 }
            );
        }

        const token = authHeader.split(" ")[1];
        const { id } = await params;

        if (!id) {
            return NextResponse.json(
                { error: 'Application status ID is required' },
                { status: 400 }
            );
        }

        const result = await findApplicationStatusById(id, token);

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