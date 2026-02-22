'use server';

import { 
    fetchAllLinkedLegacyIds,
    fetchLegacyFertilizerManufacturingLicenses
} from '@/actions/misReports/helperPrisma';
import { SubCategory } from '@/sharedutilities/enum/type';
import { Department } from '@/sharedutilities/enum/department';
import { Category } from '@/sharedutilities/enum/category';
import { extractFirmName } from '@/utils/licenseHelpers';
import { getDistrictName, getMandalName, getSubDivisionName } from '@/components/utils/helpers';
import {
    FertilizerManufacturingA2LicenseStatResponse
} from '../../../../mobile/shared/interfaces/misReports/fertilizerManufacturingA2LicenseStats.interface';

import { sub } from 'date-fns';
import {
    PaginatedFertilizerManufacturingLicenseDetails,
    FertilizerManufacturingLicenseDetails
} from '../../../../mobile/shared/interfaces/misReports/fertilizerManufacturingLicenseStats.interface';
import {
    getAllDistricts, 
    getProcessedData, 
    extractAddressBasedOnPriority,
} from './utils/fertilizerLicenseHelpers';
import { MISReportFilters } from "@/sharedinterfaces/misReports/filters.interface";
import { FormStatus, Prisma } from '@prisma/client';


// Map product names to explicit interface keys
function getColumnKeyFromProductName(name: string): keyof FertilizerManufacturingA2LicenseStatResponse | null {
    if (!name) return null;
    const lowerName = name.toLowerCase();

    // 1. Bio Stimulants Aggregation
    if (lowerName.includes('bio stimulants')) {
        return 'bio_stimulants_count';
    }

    // 2. Explicit Mapping for other distinct types
    
    // Specific edge cases or complex names
    if (name === '100% Water-soluble Complex Fertilizers') return 'water_soluble_complex_fertilizers_count';
    if (name === '100% Water Soluble Mixture Fertilizers') return 'water_soluble_mixture_fertilizers_count';
    if (name === 'Non Edible De-oiled Cake Fertilizer') return 'non_edible_de_oiled_cake_fertilizer_count';
    if (name === 'Straight Micro-Nutrients') return 'straight_micro_nutrients_count';

    // General Pattern Fallback: "Liquid Fertilizers" -> "liquid_fertilizers_count"
    // Remove special chars like %, -, &
    let key = lowerName
        .replace(/%/g, '') 
        .replace(/&/g, '')
        .replace(/-/g, ' ') 
        .trim()
        .replace(/\s+/g, '_'); // Replace spaces with _
    
    key = key + '_count';

    // Validate if this key exists in our known list (optional but swift for now)
    return key as keyof FertilizerManufacturingA2LicenseStatResponse;
}


/**
 * Fetch A2 License Statistics
 * Aggregates data by district and product type.
 * Special Logic: "Bio Stimulants" products are grouped into a single column.
 */
export async function getFertilizerManufacturingA2LicenseStats(
    department: Department,
    category: Category,
    subCategory: SubCategory
): Promise<FertilizerManufacturingA2LicenseStatResponse[]> {
    try {
        const startTime = Date.now();
        console.log(`[API Start] getFertilizerManufacturingA2LicenseStats at ${new Date(startTime).toISOString()}`);
        console.log(`[A2 Stats] Starting fetch for Department: ${department}, SubCategory: ${subCategory}`);

        const allDistricts = getAllDistricts();

        // 1. Fetch Active Licenses
        const activeLicenses = await getProcessedData(subCategory);

         // 2. Fetch Legacy Records (Pure Legacy table data)
         const legacyRecords = await fetchLegacyFertilizerManufacturingLicenses(subCategory);

        const validLegacyIdsSet = new Set(legacyRecords.map((l: any) => l.id)); // ALL valid legacy IDs for this type
        // 3. Deduplication: Fetch ALL Linked Legacy IDs (Check ALL statuses to properly exclude turned-over legacy records)
        const allLinkedLicenses = await fetchAllLinkedLegacyIds(subCategory);
        const linkedLegacyIds = new Set(
            allLinkedLicenses
                .map((l: any) => (l.licenseData as any)?.legacyId)
                .filter((id: any) => !!id)
        );

        const uniqueLegacyRecords = legacyRecords.filter(
            (l: any) => !linkedLegacyIds.has(l.id)
        );

        // 4. Merge
        const mappedLegacy = uniqueLegacyRecords.map(l => ({
             ...l,
             applications: [], 
             status: 'APPROVED', 
             validity: l.dateOfValidity, // Map Legacy validity
        }));

        const uniqueLegacyIdsSet = new Set(uniqueLegacyRecords.map((l: any) => l.id)); // Only Unlinked/Orphaned Legacy IDs
         const combinedLicenses = [...activeLicenses, ...mappedLegacy];
        
        console.log(`[A2 Stats] Active: ${activeLicenses.length}, Legacy: ${legacyRecords.length}, Unique Legacy: ${uniqueLegacyRecords.length}, Combined: ${combinedLicenses.length}`);

        // Initialize Map with 0 counts for all districts
        const statsMap = new Map<string, FertilizerManufacturingA2LicenseStatResponse>();
        
        allDistricts.forEach((d) => {
            const initialStat: FertilizerManufacturingA2LicenseStatResponse = {
                district_code: d.code,
                district_name: d.name,
                total_licenses: 0,
                // Explicitly initialize all columns to 0
                bio_stimulants_count: 0,
                water_soluble_complex_fertilizers_count: 0,
                water_soluble_mixture_fertilizers_count: 0,
                beneficial_element_fertilizer_count: 0,
                bio_fertilizers_count: 0,
                customized_fertilizer_count: 0,
                fortified_fertilizers_count: 0,
                liquid_fertilizers_count: 0,
                nano_fertilizers_count: 0,
                non_edible_de_oiled_cake_fertilizer_count: 0,
                organic_fertilizers_count: 0,
                provisional_fertilizers_count: 0,
                straight_micro_nutrients_count: 0,
                straight_nitrogenous_fertilizers_count: 0,
                straight_phosphorus_fertilizers_count: 0,
                straight_potassium_fertilizers_count: 0,
                straight_sulphur_fertilizers_count: 0,
            };
            statsMap.set(d.code, initialStat);
        });

        const processedLicenseIds = new Set<string>();
        const thirtyDaysAgo = sub(new Date(), { days: 30 });

        for (const licenseObj of combinedLicenses) {

            const license = licenseObj as any;

            if (license.status !== 'APPROVED') continue;
            // Deduplicate licenses by ID
            if (processedLicenseIds.has(license.id)) continue;
            processedLicenseIds.add(license.id);

            // 1. Grace Period Logic: Validity Date + 30 Days >= Today
            if (license.validity) {
                const validityDate = new Date(license.validity);
                if (validityDate < thirtyDaysAgo) continue;
            }

            const licenseData = license.licenseData as any;

            // 2. Type Identification (Strict Logic matching F-License)
            const latestApp = license.applications?.[0]; // Applications are sorted DESC by updatedTimeStamp
            let isA2License = false;

            if (latestApp) {
                // Case A: Latest Application decides the type
                const form = latestApp.applicationForm;
                if (
                    form?.department === 'FERTILIZERS' &&
                    form?.category === 'MANUFACTURING' &&
                    form?.subCategory === subCategory
                ) {
                    isA2License = true;
                }
            } else {
                // Case B: Orphan/Legacy
                const legacyData = license.licenseData as any;
                const legacyId = legacyData?.legacyId;
                // Use validLegacyIdsSet (ALL valid legacy IDs) not legacyIdsSet
                // If legacyId is missing (Pure Legacy Record), check if the license.id itself is in the valid set.
                if ((legacyId && validLegacyIdsSet.has(legacyId)) || validLegacyIdsSet.has(license.id)) {
                    isA2License = true;
                }
            }

            if (!isA2License) continue; // Skip if not A2-License

            // 3. District Check using Priority Extraction
            const address = extractAddressBasedOnPriority(licenseData);
            const distCode = address?.district; // Use priority extraction

            if (distCode && statsMap.has(distCode)) {
                const stat = statsMap.get(distCode)!; // Non-null assertion as we initialized all districts
                stat.total_licenses++;

                const productDetails = licenseData.productDetails;
                if (Array.isArray(productDetails)) {
                     const seenColumnsForLicense = new Set<string>();
                     
                     for (const product of productDetails) {
                         const productName = product.nameOfProduct;
                         if (!productName) continue;

                         const key = getColumnKeyFromProductName(productName);
                         if (!key) continue;
                         
                         // Prevent double counting the same column for a single license
                         if (!seenColumnsForLicense.has(key)) {
                             seenColumnsForLicense.add(key);
                             
                             // Safe increment with type check (though strict init handles it)
                             if (typeof stat[key] === 'number') {
                                 (stat[key] as number)++;
                             }
                         }
                     }
                }
            }
        }

        const stats = Array.from(statsMap.values()).sort((a, b) => a.district_name.localeCompare(b.district_name));
        
        console.log(`[A2 Stats] Completed aggregation for ${stats.length} districts.`);
        const endTime = Date.now();
        console.log(`[API End] getFertilizerManufacturingA2LicenseStats took ${endTime - startTime}ms`);

        return stats;

    } catch (error) {
        console.error('[A2 Stats] Error fetching stats:', error);
        throw new Error('Failed to fetch A2 stats');
    }
}

/**
 * Fetch A2 License Details (Drill-down)
 * Filters by District and Report Type (Product Category).
 * Supports Pagination.
 */
export async function getFertilizerManufacturingA2LicenseDetails(
    misFilters: MISReportFilters,
    subCategory: SubCategory,
    reportType: string // This matches the column key, e.g., 'nano_fertilizers_and_bio_stimulants_count'
): Promise<PaginatedFertilizerManufacturingLicenseDetails> {
    try {
        const page = misFilters.page ?? 1;
        const limit = misFilters.limit ?? 10;
        
        const startTime = Date.now();
        console.log(`[API Start] getFertilizerManufacturingA2LicenseDetails at ${new Date(startTime).toISOString()}`);
        console.log(`[A2 Details] Request: District=${misFilters.districtCode}, ReportType=${reportType}, Page=${page}, Limit=${limit}`);

        if (!misFilters.districtCode) return { data: [], totalCount: 0, page, limit };

        // Build Where Clause for Location Filtering (Prisma Level)
        // This reduces redundancy by fetching ONLY relevant district data from DB
        const whereClause: Prisma.LicenseWhereInput = {
            isDeleted: false,
            status: FormStatus.APPROVED,
        };

        let fieldToCheck = '';
        let codeToCheck = '';

        if (misFilters.mandalCode) {
            fieldToCheck = 'mmc';
            codeToCheck = misFilters.mandalCode;
        } else if (misFilters.subDivisionCode) {
            if (misFilters.subDivisionCode !== 'undefined') {
                fieldToCheck = 'subDivision';
                codeToCheck = misFilters.subDivisionCode;
            } else {
                fieldToCheck = 'district';
                codeToCheck = misFilters.districtCode;
            }
        } else if (misFilters.districtCode) {
            fieldToCheck = 'district';
            codeToCheck = misFilters.districtCode;
        }

        if (fieldToCheck && codeToCheck) {
             const jsonPathFilters: Prisma.LicenseWhereInput[] = [
                { licenseData: { path: ['saleAddress', fieldToCheck], equals: codeToCheck } },
                { licenseData: { path: ['premisesAddress', fieldToCheck], equals: codeToCheck } },
                { licenseData: { path: ['addressOfManufacturingUnit', fieldToCheck], equals: codeToCheck } },
                { licenseData: { path: ['salePointAddress', 'address', fieldToCheck], equals: codeToCheck } },
                { licenseData: { path: ['mainManufactureUnitDetails', fieldToCheck], equals: codeToCheck } },
                { licenseData: { path: ['manufacturingAddress', fieldToCheck], equals: codeToCheck } },
                { licenseData: { path: ['fertilizersQualificationPremisesInfo', 'applicantPremises', fieldToCheck], equals: codeToCheck } },
            ];
            whereClause.AND = [{ OR: jsonPathFilters }];
        }

        // 1. Fetch Active Licenses
        const activeLicenses = await getProcessedData(subCategory, whereClause);
        
        // 2. Fetch Legacy Records (Pure Legacy table data)
        // FIX: Remove 'status' from whereClause as LegacyData uses ApplicationStageStatus (or null), not FormStatus.
        const legacyWhereClause = { ...whereClause };
        delete (legacyWhereClause as any).status;

        const legacyRecords = await fetchLegacyFertilizerManufacturingLicenses(subCategory, legacyWhereClause as any);

        const validLegacyIdsSet = new Set(legacyRecords.map((l: any) => l.id)); // ALL valid legacy IDs for this type
        // 3. Deduplication: Fetch ALL Linked Legacy IDs to prevent showing Cancelled/Other licenses as Legacy
        const allLinkedLicenses = await fetchAllLinkedLegacyIds(subCategory);
        const linkedLegacyIds = new Set(
            allLinkedLicenses
                .map((l: any) => (l.licenseData as any)?.legacyId)
                .filter((id: any) => !!id)
        );

        const uniqueLegacyRecords = legacyRecords.filter(
            (l: any) => !linkedLegacyIds.has(l.id)
        );

        // 4. Merge
        const mappedLegacy = uniqueLegacyRecords.map(l => ({
            ...l,
            applications: [], 
            status: 'APPROVED', 
            validity: l.dateOfValidity, // Map Legacy validity
            applicant: (l as any).applicant || null,
        }));

        const validLicenses = [...activeLicenses, ...mappedLegacy];
        const uniqueLegacyIdsSet = new Set(uniqueLegacyRecords.map((l: any) => l.id)); // Only Unlinked/Orphaned Legacy IDs

        if (validLicenses.length === 0) {
            console.warn(`[A2 Details] No licenses found after DB fetch.`);
            return { data: [], totalCount: 0, page, limit };
        }
        
        console.log(`[A2 Details] Active: ${activeLicenses.length}, Legacy: ${legacyRecords.length}, Unique Legacy: ${uniqueLegacyRecords.length}, Combined: ${validLicenses.length}`);

        let filteredResults: FertilizerManufacturingLicenseDetails[] = [];
        const processedLicenseIds = new Set<string>();

        // Logging Counters
        const stats = {
            skippedExpired: 0,
            skippedTypeMismatch: 0,
            skippedDistrictMismatch: 0,
            skippedReportTypeMismatch: 0,
            includedLegacy: 0,
            includedInProgresOnly: 0,
        };

        const thirtyDaysAgo = sub(new Date(), { days: 30 });

        for (const licenseObj of validLicenses) {
            const license = licenseObj as any;

            if (license.status !== 'APPROVED') continue;

            if (processedLicenseIds.has(license.id)) continue;
            processedLicenseIds.add(license.id);

            // 1. Grace Period Logic
            if (license.validity) {
                const validityDate = new Date(license.validity);
                // thirtyDaysAgo is already calculated outside loop (wait, I need to make sure it is)
                // Actually it was inside in original, I will assume I need to move it out or just rely on new valid code
                if (validityDate < thirtyDaysAgo) {
                    stats.skippedExpired++;
                    continue;
                }
            }

            const licenseData = license.licenseData as any;

            // 2. Type Identification (Strict Logic matching F-License)
            const latestApp = license.applications?.[0];
            let isA2License = false;

            if (latestApp) {
                const form = latestApp.applicationForm;
                if (
                    form?.department === 'FERTILIZERS' &&
                    form?.category === 'MANUFACTURING' &&
                    form?.subCategory === subCategory
                ) {
                    isA2License = true;
                }
            } else {
                const legacyId = (licenseData as any)?.legacyId;
                // Use validLegacyIdsSet (ALL valid legacy IDs) not legacyIdsSet
                // If legacyId is missing (Pure Legacy Record), check if the license.id itself is in the valid set.
                if ((legacyId && validLegacyIdsSet.has(legacyId)) || validLegacyIdsSet.has(license.id)) {
                    isA2License = true;
                    // Only count as "Included Legacy" if it was actually pulled from the Legacy Table (i.e., exists in uniqueLegacyIdsSet)
                    if (uniqueLegacyIdsSet.has(license.id)) {
                        stats.includedLegacy++;
                    }
                }
            }

            if (!isA2License) {
                stats.skippedTypeMismatch++;
                continue; 
            }
            
            // 3. District Check using Priority Extraction
            const address = extractAddressBasedOnPriority(licenseData);
            const district = address?.district; // extraction
            const mandal = address?.mmc;
            const subDivision = address?.subDivision;

            // Strict District Check
            if (district !== misFilters.districtCode) {
                stats.skippedDistrictMismatch++;
                continue;
            }

            // 4. Report Type Filter
            // In-Progress Fallback: If Latest App is In-Progress (not Approved), show in Total Only.
            
            const hasApprovedApp = latestApp?.status === 'APPROVED';
            const hasAnyApp = !!latestApp;
            const hasInProgressOnly = hasAnyApp && !hasApprovedApp;

            if (hasInProgressOnly) stats.includedInProgresOnly++;

            if (hasInProgressOnly && reportType !== 'total_licenses') {
                // Previously we skipped here. Now we ALLOW it because the License itself is Approved.
                // We trust the License Data products.
                // console.log("Has InProgress, but allowed due to Valid License Status");
            }

            let matchesReportType = false;
            
            if (reportType === 'total_licenses') {
                 matchesReportType = true;
            } else {
                 // Check if this license has the relevant product for the requested column
                 const productDetails = licenseData.productDetails;
                 if (Array.isArray(productDetails)) {
                     for (const product of productDetails) {
                         const productName = product.nameOfProduct;
                         const key = getColumnKeyFromProductName(productName);
                         // If the product maps to the requested reportType key, include it
                         if (key === reportType) {
                             matchesReportType = true;
                             break;
                         }
                     }
                 }
            }

            if (!matchesReportType) {
                stats.skippedReportTypeMismatch++;
                 continue;
            }

            // Define 'app' for downstream logic
            // Strictly use latestApp. If it's legacy/orphan, latestApp is undefined.
            const app = latestApp;

            let approvedBy = 'LEGACY';
            let departmentVal = '';
            let categoryVal = '';
            let subCategoryVal = '';
            let levelVal = '';
            let typeVal = '';

            if (app) {
                departmentVal = app.applicationForm?.department || 'FERTILIZERS';
                categoryVal = app.applicationForm?.category || 'MANUFACTURING';
                subCategoryVal = app.applicationForm?.subCategory || subCategory;
                levelVal = app.applicationForm?.level || '';
                typeVal = app.applicationForm?.type || '';

                const lastProcessedStatus = app.applicationStatuses?.find((s: any) => s.processedBy);

                if (lastProcessedStatus && lastProcessedStatus.processedBy) {
                    const staffName = lastProcessedStatus.processedBy.name;
                    const designation = lastProcessedStatus.processedBy.staffDesignations?.[0]?.designation?.designation;
                    if (staffName && designation) {
                        approvedBy = `${staffName},${designation}`;
                    }
                }
            } else {
                 // Legacy Fallback
                departmentVal = 'FERTILIZERS';
                categoryVal = 'MANUFACTURING';
                subCategoryVal = subCategory;
                typeVal = 'LEGACY';
                approvedBy = 'LEGACY';
            }

            const firmName = extractFirmName(licenseData) || 'N/A';
            const distName = getDistrictName(district) || district || '';

            filteredResults.push({
                applicationId: app?.id || '',
                licenseNumber: license.licenseNumber || '',
                firmName: firmName,
                district: distName,
                subdivision: getSubDivisionName(district || '', subDivision) || '',
                mandal: getMandalName(district || '', mandal || '') || '',
                dateOfIssue: license.createdTimeStamp ? new Date(license.createdTimeStamp).toISOString() : '',
                validityDate: license.validity ? new Date(license.validity).toISOString() : '',
                approvedBy: approvedBy as string,
                status: license.status as string,
                department: departmentVal,
                category: categoryVal,
                subCategory: subCategoryVal,
                level: levelVal,
                type: typeVal,
                licenseDocument: (licenseData as any)?.licenseDoc || {},
            });
        }

        console.log(`[A2 Details] Summary for District ${misFilters.districtCode}:`);
        console.log(`- Fetched: ${validLicenses.length}`);
        console.log(`- Filtered (Total Valid): ${filteredResults.length}`);
        console.log(`- Skipped (Expired): ${stats.skippedExpired}`);
        console.log(`- Skipped (Type Mismatch/Not A2): ${stats.skippedTypeMismatch}`);

        console.log(`- Skipped (District Mismatch): ${stats.skippedDistrictMismatch}`);
        console.log(`- Skipped (Report Type Mismatch): ${stats.skippedReportTypeMismatch}`);
        console.log(`- Included (Legacy/Orphan using Structure): ${stats.includedLegacy}`);
        console.log(`- Included (Only In-Progress Apps): ${stats.includedInProgresOnly}`);

        // 4. Deterministic Sort
        filteredResults.sort((a, b) => {
             const dateA = a.dateOfIssue ? new Date(a.dateOfIssue).getTime() : 0;
             const dateB = b.dateOfIssue ? new Date(b.dateOfIssue).getTime() : 0;
             if (dateA !== dateB) return dateB - dateA;
             return a.licenseNumber.localeCompare(b.licenseNumber);
        });

        // 5. Text Search
        if (misFilters.searchText && filteredResults.length > 0) {
            const search = misFilters.searchText.toLowerCase().trim();
            filteredResults = filteredResults.filter(
                (r) =>
                    (r.firmName || '').toLowerCase().includes(search) ||
                    (r.licenseNumber || '').toLowerCase().includes(search)
            );
        }

        // 6. Pagination
        const totalCount = filteredResults.length;
        const startIndex = (page - 1) * limit;
        const endIndex = startIndex + limit;
        const paginatedData = filteredResults.slice(startIndex, endIndex);

        console.log(`[A2 Details] Returning ${paginatedData.length} records. (Total Match: ${totalCount})`);

        const endTime = Date.now();
        console.log(`[API End] getFertilizerManufacturingA2LicenseDetails took ${endTime - startTime}ms`);

        return {
            data: paginatedData,
            totalCount,
            page,
            limit
        };

    } catch (error) {
        console.error('[A2 Details] Error fetching details:', error);
        throw new Error('Failed to fetch A2 details');
    }
}
