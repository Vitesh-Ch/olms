import { NextRequest, NextResponse } from 'next/server';
import { sendError } from '@/actions/utils/error/sendError';
import { refreshAccessToken } from '@/actions/token/refreshAccessToken';

export async function POST(req: NextRequest) {
    try {
        const authHeader = req.headers.get("Authorization");
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return sendError("Missing or invalid authorization header", 401);
        }
        const token = authHeader.split(" ")[1];
        const accessToken = await refreshAccessToken(token);
        return NextResponse.json(accessToken, { status: 201 });
    } catch (error) {
        return sendError('Server error', 500);
    }
}