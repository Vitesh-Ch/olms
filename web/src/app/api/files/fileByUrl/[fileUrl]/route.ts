import { NextRequest, NextResponse } from 'next/server';
import { getSafeFilePath, getContentType } from '@/actions/documents/uploadedImage';
import { stat } from 'fs/promises';
import fs from 'fs';
import { join } from 'path';
import { preAuthorizeForDocUpload } from '@/actions/admin/authorizeAdmin';
import { Readable } from 'stream';
import { encodeRFC5987 } from '@/components/utils/helpers';
export async function GET(req: NextRequest, context: { params: { fileUrl: string } }) {
    const { fileUrl } = await context.params;

    if (!fileUrl) {
        return new NextResponse('Filename is required', { status: 400 });
    }
    
    try {
        // console.log('User authorized:', user);
        const authHeader = req.headers.get("Authorization");
        console.log('authHeader:', authHeader, fileUrl);
        if (!authHeader || !authHeader.startsWith("Bearer")) {
          return NextResponse.json(
          { error: 'Unauthorized' },
          { status: 401 })
        }
        const token = authHeader.split(" ")[1];
        console.log('token after split:', token);
        if (!token || token.trim() === "") {
          return NextResponse.json( 
            { error: "Unathorized" },
            { status: 401 }
          );
        }
        let user = await preAuthorizeForDocUpload(token);
        console.log('User authorized:****', user);
        let filePath = await getSafeFilePath(fileUrl);
        console.log('filePath:****', filePath);
        try {
            await stat(filePath);
        } catch (err) {
            const oldUploadDir = process.env.OLD_UPLOAD_DIR;
            if (!oldUploadDir) {
                return new NextResponse('File not found', { status: 404 });
            }
            filePath = join(oldUploadDir, fileUrl);
            await stat(filePath);
        }

        const contentType = fileUrl.endsWith('.pdf') ? 'application/pdf' : await getContentType(fileUrl);
        const fileStream = fs.createReadStream(filePath);
        const encodedFilename = encodeRFC5987(fileUrl);
        const contentDisposition = `inline; filename*=UTF-8''${encodedFilename}`;
        return new NextResponse(Readable.toWeb(fileStream) as any, {
            status: 200,
            headers: {
                'Content-Type':contentType,
                'Content-Disposition': contentDisposition,
                'Content-Security-Policy': "frame-ancestors 'self'",
            },
        });
    } catch (error: any) {
        console.error(`Error serving file ${fileUrl}:`, error);
        return new NextResponse('Server error', { status: 500 });
    }
}
