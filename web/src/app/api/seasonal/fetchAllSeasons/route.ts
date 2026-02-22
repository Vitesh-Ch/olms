import { NextRequest, NextResponse } from 'next/server';
import { sendError } from '@/actions/utils/error/sendError';
import { fetchAllInspectionSeasons } from '@/actions/seasonal/seasonalInspections';
import { preAuthorizeForAdminOrStaff } from '@/actions/admin/authorizeAdmin';
import { Department, Category, Level, FormStatus } from '@prisma/client';

function parseEnumValue<E extends Record<string, any>>(enumObj: E, value?: string | null): E[keyof E] | undefined {
  if (!value) return undefined;
  // Accept exact enum key (e.g. "SEEDS") or lower/upper-case variants
  const key = Object.keys(enumObj).find(k => k.toLowerCase() === value.toLowerCase());
  return key ? (enumObj as any)[key] : undefined;
}

export async function GET(req: NextRequest) {
  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return sendError('Missing or invalid authorization header', 401);
    }

    const token = authHeader.split(' ')[1];

    // Authorize staff or admin and get staff info (you can use staff info later if needed)
    const staff = await preAuthorizeForAdminOrStaff(token);

    // Extract optional query parameters
    const searchParams = req.nextUrl.searchParams;

    // Build filter object matching fetchAllInspectionSeasons signature
    const filters: {
      department?: Department;
      category?: Category;
      level?: Level;
      status?: FormStatus;
      // If you later add season/year filtering to fetchAllInspectionSeasons, include them here
    } = {};

    // parse enum query params safely
    const deptParam = searchParams.get('department');
    const catParam = searchParams.get('category');
    const levelParam = searchParams.get('level');
    const statusParam = searchParams.get('status');

    const department = parseEnumValue(Department, deptParam);
    const category = parseEnumValue(Category, catParam);
    const level = parseEnumValue(Level, levelParam);
    const status = parseEnumValue(FormStatus, statusParam);

    if (department) filters.department = department;
    if (category) filters.category = category;
    if (level) filters.level = level;
    if (status) filters.status = status;

    // If you want season/year/seasonKey filtering later, read from query params and attach to `filters`
    // e.g. filters.season = searchParams.get('season') || undefined;

    const result = await fetchAllInspectionSeasons(
      Object.keys(filters).length > 0 ? filters : undefined
    );

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    return sendError(
      error instanceof Error ? error.message : 'Server error',
      500
    );
  }
}
