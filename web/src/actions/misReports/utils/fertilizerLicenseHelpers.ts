import {
    NPKGranulatedMixtureFertilizer,
    APMicroNutrients,
} from '@/sharedinterfaces/fertilizers/manufacturing/fertilizerManufacturingFLicenseFormData';
import { Address } from '@/sharedinterfaces/address/address.interface';
import DistrictsSub from '@/sharedlocations/districts-SubDivisions.json';
import { SubCategory } from '@/sharedutilities/enum/type';
import { Prisma } from '@prisma/client';
import { fetchFertilizerManufacturingLicensesWithDetails } from '@/actions/misReports/helperPrisma';

// Extract Enum Values for matching
export const npkCategories = Object.values(NPKGranulatedMixtureFertilizer);
export const apMicroCategories = Object.values(APMicroNutrients);

// Helper: Get all districts from JSON
export function getAllDistricts(): { code: string; name: string }[] {
    return DistrictsSub.districts.map((d: any) => ({
        code: d.code,
        name: d.name,
    }));
}

/**
 * Core Logic: Fetch and Process Data based on Request Filters
 * Fetches licenses and filters for APPROVED status.
 */
export async function getProcessedData(subCategory: SubCategory, whereClause?: Prisma.LicenseWhereInput) {
    const licenses = await fetchFertilizerManufacturingLicensesWithDetails(subCategory, whereClause);
    return licenses;
}




/**
 * Helper to check if a license matches the NPK category
 */
export function isNPK(licenseData: any): boolean {
    if (!Array.isArray(licenseData?.productWithInAPStore)) return false;

    return licenseData.productWithInAPStore.some(
        (item: any) =>
            typeof item?.category === 'string' &&
            item.category.toLowerCase().includes('npk')
    );
}

/**
 * Helper to check if a license matches the AP Micro category
 */
export function isAPMicro(licenseData: any): boolean {
    if (!Array.isArray(licenseData?.productWithInAPStore)) return false;

    return licenseData.productWithInAPStore.some(
        (item: any) =>
            typeof item?.category === 'string' &&
            item.category.toLowerCase().includes('micro')
    );
}

/**
 * Helper to check if a license matches the Other Micro category
 */
export function isOtherMicro(licenseData: any): boolean {
    if (!licenseData?.productWithOtherThanAP || !Array.isArray(licenseData.productWithOtherThanAP)) return false;
    return licenseData.productWithOtherThanAP.length > 0;
}

/**
 * Helper to centralize license classification logic
 */
export function classifyLicense(license: any) {
    const licenseData = license.licenseData as any;

    // Check product presence
    const hasInAP = Array.isArray(licenseData?.productWithInAPStore) && licenseData.productWithInAPStore.length > 0;
    const hasOtherMicro = isOtherMicro(licenseData);
    const hasAnyValidProduct = hasInAP || hasOtherMicro;

    return {
        hasAnyValidProduct,
        isNPK: isNPK(licenseData),
        isAPMicro: isAPMicro(licenseData),
        isOtherMicro: hasOtherMicro, // Alias for consistency
        licenseData
    };
}

/**
 * Helper to extract address based on User's strict priority list.
 * Priority: saleAddress -> addressOfManufacturingUnit -> premisesAddress -> salePointAddress -> manufacturingAddress
 */
export function extractAddressBasedOnPriority(licenseData: any): Address | undefined {
    if (!licenseData) return undefined;

    if (licenseData.saleAddress) return licenseData.saleAddress;
    if (licenseData.addressOfManufacturingUnit) return licenseData.addressOfManufacturingUnit;
    if (licenseData.premisesAddress) return licenseData.premisesAddress;
    if (licenseData.salePointAddress?.address) return licenseData.salePointAddress; // Handle nested address
    if (licenseData.manufacturingAddress) return licenseData.manufacturingAddress;
    if (licenseData.fertilizersQualificationPremisesInfo?.applicantPremises) return licenseData.fertilizersQualificationPremisesInfo.applicantPremises;

    return undefined;
}
