import { NextResponse } from 'next/server';
import { getFileByUrl } from '@/actions/documents/uploadedImage';
import { findApplicationStatusById } from '@/actions/applicationStatus/applicationStatus';

export async function GET(req: Request, context: { params: { docs?: string } }) {
    const params = await context.params;
    const { searchParams } = new URL(req.url);
    const applicationId = searchParams.get('applicationId');
    if (!params?.docs || !applicationId) {
        return NextResponse.json({ error: 'Missing required parameters' }, { status: 400 });
    }

    try {
        const authHeader = req.headers.get('Authorization');
        if (!authHeader || !authHeader.startsWith('Bearer')) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }
        const token = authHeader.split(' ')[1];
        if (!token || token.trim() === '') {
            return NextResponse.json({ error: 'Unathorized' }, { status: 401 });
        }
        // validate the user
        let result = await findApplicationStatusById(applicationId, token);
        // console.log('Application status found:', result);
        const fileData = await getFileByUrl(params.docs, token);
        if (!fileData) {
            return NextResponse.json({ error: 'File not found' }, { status: 404 });
        }
        const { base64, contentType } = fileData;
        return NextResponse.json({
            base64,
            contentType,
            docs: params.docs,
        });
    } catch (error) {
        return NextResponse.json({ error: error instanceof Error ? error.message : 'Server error' }, { status: 500 });
    }
}
