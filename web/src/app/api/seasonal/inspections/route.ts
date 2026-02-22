import { NextRequest, NextResponse } from 'next/server';
import { sendError } from '@/actions/utils/error/sendError';
import { listSeasonalInspections, createSeasonalInspection } from '@/actions/seasonal/seasonalInspections';
import { ListSeasonalInspectionsRequest, CreateSeasonalInspectionRequest } from '@/actions/seasonal/types';
import { preAuthorizeForAdminOrStaff } from '@/actions/admin/authorizeAdmin';
import { Department, Category, Level } from '@prisma/client';

export async function GET(req: NextRequest) {
  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return sendError('Missing or invalid authorization header', 401);
    }

    const token = authHeader.split(' ')[1];
    
    // Authorize staff or admin
    const staff = await preAuthorizeForAdminOrStaff(token);

    // Extract query parameters
    const searchParams = req.nextUrl.searchParams;
    const filters: ListSeasonalInspectionsRequest = {
      staffId: searchParams.get('staffId') || staff.id,
      status: searchParams.get('status') || undefined,
      department: searchParams.get('department') as Department || undefined,
      category: searchParams.get('category') as Category || undefined,
      level: searchParams.get('level') as Level || undefined,
      seasonKey: searchParams.get('seasonKey') || undefined,
      limit: searchParams.get('limit') ? parseInt(searchParams.get('limit')!, 10) : undefined,
      offset: searchParams.get('offset') ? parseInt(searchParams.get('offset')!, 10) : undefined,
    };

    const result = await listSeasonalInspections(filters);

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    return sendError(
      error instanceof Error ? error.message : 'Server error',
      500
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return sendError('Missing or invalid authorization header', 401);
    }

    const token = authHeader.split(' ')[1];
    
    // Authorize staff or admin
    const staff = await preAuthorizeForAdminOrStaff(token);

    const body: CreateSeasonalInspectionRequest = await req.json();

    // Validate required fields
    if (!body.licenseId) {
      return sendError('licenseId is required', 400);
    }

    const result = await createSeasonalInspection(body, staff.id);

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    return sendError(
      error instanceof Error ? error.message : 'Server error',
      500
    );
  }
}

