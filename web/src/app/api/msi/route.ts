"use server"

import { fetchFertilizerLicenses, getGroupedRetailLicenses, getGroupedWholesaleLicenses, getLicensesProcessedRecords, getLicenseValidityRecords, getManufacturingA2LicensesRecords, getManufacturingFLicensesRecords, getTotalFertilizersLicensesRecords, } from "@/actions/misReports/fertilizersMISReports";
import { getGroupedHouseHoldLicenses, getGroupedMarketingLicenses, getGroupedPesticideLicenses, getGroupedPesticidesManufacturingApplications, getPesticidesRetailDealersReports } from "@/actions/misReports/pesticidesMISReports";
import { getGroupedMarketPlanReports, getGroupedProductionPlanReports, getMarketPlanRecords, getSeedsFormDReportDetails, getSeedsStateFormDReportDetails, getSubmittedSeedsApplications } from "@/actions/misReports/seedsMISReports";
import { getGroupedDistrictFirmCrops, getGroupedFormDReports, getGroupedLicenses, getGroupedValidAndExpiredLicenses } from "@/actions/misReports/seedsMISReports";
import { NextRequest, NextResponse } from "next/server";


export async function GET() {
    try {
        const result = await getMarketPlanRecords();
        return NextResponse.json(result, { status: 200 });
    } catch (error) {
        console.error('Error fetching grouped licenses:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}