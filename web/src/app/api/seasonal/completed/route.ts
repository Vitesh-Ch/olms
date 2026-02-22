import { NextRequest, NextResponse } from 'next/server';
import { sendError } from '@/actions/utils/error/sendError';
import { fetchCompletedInspections } from '@/actions/seasonal/seasonalInspections';
import { preAuthorizeForAdminOrStaff } from '@/actions/admin/authorizeAdmin';
import { FetchCompletedInspectionsRequest } from '@/actions/seasonal/types';
import { Department, Category, Level } from '@prisma/client';

export async function GET(req: NextRequest) {
    try {
        const authHeader = req.headers.get('Authorization');
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return sendError('Missing or invalid authorization header', 401);
        }

        const token = authHeader.split(' ')[1];

        // Authorize staff or admin and get staff info
        const staff = await preAuthorizeForAdminOrStaff(token);

        // Extract optional query parameters
        // Parse directly from URL query string to handle axios URLSearchParams serialization issue
        const url = req.nextUrl.toString();
        const queryString = url.split('?')[1] || '';
        const urlSearchParams = new URLSearchParams(queryString);

        console.log('Raw query string:', queryString);
        console.log('Parsed searchParams:', Object.fromEntries(urlSearchParams.entries()));

        const filters: FetchCompletedInspectionsRequest = {};

        // Parse season/year filters
        if (urlSearchParams.has('seasonKey')) {
            filters.seasonKey = urlSearchParams.get('seasonKey') || undefined;
        } else {
            if (urlSearchParams.has('season')) {
                filters.season = urlSearchParams.get('season') || undefined;
            }
            if (urlSearchParams.has('year')) {
                const yearParam = urlSearchParams.get('year');
                if (yearParam) {
                    const year = parseInt(yearParam, 10);
                    if (!isNaN(year)) {
                        filters.year = year;
                    }
                }
            }
        }

        // Optional parameters for total count calculation
        const departmentParam = urlSearchParams.get('department');
        const categoryParam = urlSearchParams.get('category');
        const levelParam = urlSearchParams.get('level');

        const department = departmentParam ? (departmentParam as Department) : null;
        const category = categoryParam ? (categoryParam as Category) : null;
        const level = levelParam ? (levelParam as Level) : null;

        console.log('Parsed params - department:', department, 'category:', category, 'level:', level);

        const result = await fetchCompletedInspections(
            Object.keys(filters).length > 0 ? filters : undefined,
            staff.id,
            department || undefined,
            category || undefined,
            level || undefined
        );

        return NextResponse.json(result, { status: 200 });
    } catch (error) {
        return sendError(error instanceof Error ? error.message : 'Server error', 500);
    }
}
