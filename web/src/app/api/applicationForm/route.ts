import { createApplicationForm } from '@/actions/applicationForm/applicationForm';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
    try {
        const requestData = await req.json();

        const result = await createApplicationForm(requestData);

        return NextResponse.json({
            result,
            message: "application created successfully",
        }, {
            status: 201
        });
    } catch (error) {
        return NextResponse.json({ error: error instanceof Error ? error.message : 'Server error' }, { status: 500 });
    }
}