import { NextRequest, NextResponse } from 'next/server';
import { sendError } from '@/actions/utils/error/sendError';
import { getSeasonalInspectionById, updateSeasonalInspection, deleteSeasonalInspection } from '@/actions/seasonal/seasonalInspections';
import { UpdateSeasonalInspectionRequest } from '@/actions/seasonal/types';
import { preAuthorizeForAdminOrStaff } from '@/actions/admin/authorizeAdmin';

export async function GET(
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

    if (!id) {
      return sendError('Inspection ID is required', 400);
    }

    const result = await getSeasonalInspectionById(id);

    if (!result) {
      return sendError('Seasonal inspection not found', 404);
    }

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    return sendError(
      error instanceof Error ? error.message : 'Server error',
      500
    );
  }
}

export async function PUT(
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
    const body: UpdateSeasonalInspectionRequest = await req.json();

    if (!id) {
      return sendError('Inspection ID is required', 400);
    }

    const result = await updateSeasonalInspection(id, body);

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    return sendError(
      error instanceof Error ? error.message : 'Server error',
      500
    );
  }
}

export async function DELETE(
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

    if (!id) {
      return sendError('Inspection ID is required', 400);
    }

    await deleteSeasonalInspection(id);

    return NextResponse.json({ message: 'Seasonal inspection deleted successfully' }, { status: 200 });
  } catch (error) {
    return sendError(
      error instanceof Error ? error.message : 'Server error',
      500
    );
  }
}

