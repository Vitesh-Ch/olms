import { NextRequest, NextResponse } from 'next/server';
import { sendError } from '@/actions/utils/error/sendError';
import { updateSeasonalInspection } from '@/actions/seasonal/seasonalInspections';
import { preAuthorizeForAdminOrStaff } from '@/actions/admin/authorizeAdmin';

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return sendError('Missing or invalid authorization header', 401);
    }

    const token = authHeader.split(' ')[1];
    
    // Authorize staff or admin
    await preAuthorizeForAdminOrStaff(token);

    const { id } = await params;
    const body = await req.json();

    if (!id) {
      return sendError('Inspection ID is required', 400);
    }

    if (!body.status) {
      return sendError('status is required', 400);
    }

    const result = await updateSeasonalInspection(id, { status: body.status });

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    return sendError(
      error instanceof Error ? error.message : 'Server error',
      500
    );
  }
}

