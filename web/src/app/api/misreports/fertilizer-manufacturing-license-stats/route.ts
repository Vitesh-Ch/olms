import { NextRequest, NextResponse } from 'next/server';
import { getFertilizerManufacturingFLicenseStats, getFertilizerManufacturingFLicenseDetails } from '@/actions/misReports/fertilizerManufacturingLicenseStats';
import { getFertilizerManufacturingA2LicenseStats, getFertilizerManufacturingA2LicenseDetails } from '@/actions/misReports/fertilizerManufacturingA2LicenseStats';
import { sendError } from '@/actions/utils/error/sendError';
import { SubCategory } from '@/sharedutilities/enum/type';
import { MISReportFilters } from '@/sharedinterfaces/misReports/filters.interface';



export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const department = body.department;
        const category = body.category;
        const subCategory: SubCategory = body.subCategory || SubCategory.MANUFACTURING_F_LICENSE;

        // Determine Drill-down request
        const districtCode = body.districtCode;
        const reportType = body.reportType; // 'NPK', 'AP_MICRO', 'OTHER_MICRO', 'TOTAL'
        const isDrillDown = !!(districtCode && reportType);

        // Pagination Parameters
        const page = body.page ? parseInt(body.page) : 1;
        const limit = body.limit ? parseInt(body.limit) : 10;

        console.log(`API Request: subCategory=${subCategory}, isDrillDown=${isDrillDown}, page=${page}, limit=${limit}`);

        if (subCategory === SubCategory.MANUFACTURING_A2_LICENSE) {
            if (isDrillDown) {
                if (!districtCode || !reportType) {
                    return sendError("District Code and Report Type are required for drill-down", 400);
                }


                const payload: MISReportFilters = {
                    department,
                    page,
                    limit,
                    districtCode,
                    mandalCode: body.mandalCode, 
                    subDivisionCode: body.subDivisionCode,
                    searchText: body.searchText
                };

                const data = await getFertilizerManufacturingA2LicenseDetails(
                    payload,
                    subCategory,
                    reportType
                );
                return NextResponse.json(data, { status: 200 });
            } else {
                const data = await getFertilizerManufacturingA2LicenseStats(
                    department,
                    category,
                    subCategory
                );
                return NextResponse.json(data, { status: 200 });
            }
        } else {
            // Default to F License (or check strictly for MANUFACTURING_F_LICENSE)
            if (isDrillDown) {
                if (!districtCode || !reportType) {
                    return sendError("District Code and Report Type are required for drill-down", 400);
                }
                const payload: MISReportFilters = {
                    department,
                    page,
                    limit,
                    districtCode,
                }
                const data = await getFertilizerManufacturingFLicenseDetails(
                    payload,
                    subCategory,
                    reportType
                );
                return NextResponse.json(data, { status: 200 });
            } else {
                const data = await getFertilizerManufacturingFLicenseStats(
                    department,
                    category,
                    subCategory
                );
                return NextResponse.json(data, { status: 200 });
            }
        }

    } catch (error: any) {
        console.error("Error fetching fertilizer manufacturing F stats:", error);
        return sendError("Failed to fetch manufacturing stats", 500);
    }
}
