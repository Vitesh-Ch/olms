import { registerApplicant, updateRegisteredApplicant } from '@/actions/applicant/register';
import { NextResponse, NextRequest } from 'next/server';

export async function POST(req: NextRequest) {
    const  applicant = await req.json();
    try {
        const newApplicant = await registerApplicant(applicant, applicant.recaptcha);
        return NextResponse.json(newApplicant, { status: 201 });
    } catch (error) {
        return NextResponse.json({ error: error instanceof Error ? error.message : 'Error creating applicant' }, { status: 500 });
    }
}

export async function PUT(req: NextRequest) {
    const { id, applicant } = await req.json();
    try {
        const updatedApplicant = await updateRegisteredApplicant(id, applicant,applicant.recaptcha);
        return NextResponse.json(updatedApplicant, { status: 200 });
    } catch (error) {
        return NextResponse.json({ error: error instanceof Error ? error.message : 'Error updating applicant' }, { status: 500 });
    }
}