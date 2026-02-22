'use server';

import {
    fetchAllLinkedLegacyIds,
} from '@/actions/misReports/helperPrisma';
import {
    FertilizerManufacturingFLicenseStatResponse,
    FertilizerManufacturingLicenseDetails,
    PaginatedFertilizerManufacturingLicenseDetails,
} from '@/sharedinterfaces/misReports/fertilizerManufacturingLicenseStats.interface';

import { extractFirmName } from '@/utils/licenseHelpers';
import { getDistrictName, getMandalName, getSubDivisionName } from '@/components/utils/helpers';
import { SubCategory } from '@/sharedutilities/enum/type';
import { Department } from '@/sharedutilities/enum/department';
import { Category } from '@/sharedutilities/enum/category';
import {
    getAllDistricts,
    getProcessedData,
    classifyLicense,
    extractAddressBasedOnPriority,
} from './utils/fertilizerLicenseHelpers';
import { MISReportFilters } from '@/sharedinterfaces/misReports/filters.interface';
import { FormStatus, Prisma } from '@prisma/client';
import { sub } from 'date-fns';
import { fetchLegacyFertilizerManufacturingLicenses } from '@/actions/misReports/helperPrisma';




export async function getFertilizerManufacturingFLicenseStats(
    department: Department,
    category: Category,
    subCategory: SubCategory
): Promise<FertilizerManufacturingFLicenseStatResponse[]> {
    try {
        const startTime = Date.now();
        console.log(`[API Start] getFertilizerManufacturingFLicenseStats at ${new Date(startTime).toISOString()}`);
        console.log(`Getting Stats: department=${department}, category=${category}, subCategory=${subCategory}`);

        const allDistricts = getAllDistricts();
        

        
        // 1b. Fetch ALL Linked Legacy IDs (Check ALL statuses to properly exclude turned-over legacy records)
        const allLinkedLicenses = await fetchAllLinkedLegacyIds(subCategory);
        const linkedLegacyIds = new Set(
            allLinkedLicenses
                .map((l: any) => (l.licenseData as any)?.legacyId)
                .filter((id: any) => !!id)
        );
        
        // 2. Fetch Legacy Records (Pure Legacy table data)
        const legacyRecords = await fetchLegacyFertilizerManufacturingLicenses(subCategory);
        console.log('legacyRecords', legacyRecords.length);
        console.log('legacyRecords numbers= ', legacyRecords.map((l: any) => l.licenseNumber));

        const validLegacyIdsSet = new Set(legacyRecords.map((l: any) => l.id)); // ALL valid legacy IDs for this type
        // 3. Deduplication: Filter out Legacy records that are linked in ANY license (Active/Cancelled/etc.)
        const uniqueLegacyRecords = legacyRecords.filter(
            (l: any) => !linkedLegacyIds.has(l.id)
        );
        
        const legacyIdsSet = new Set(uniqueLegacyRecords.map((l: any) => l.id)); // Pre-build Set from UNIQUE records

        // 4. Merge
        // Map Legacy records to a common structure that `classifyLicense` and the rest of the loop can handle
        // We'll treat Legacy records as having NO applications but having licenseData.
        const mappedLegacy = uniqueLegacyRecords.map(l => ({
            ...l,
            applications: [], // No apps for legacy
            status: 'APPROVED', // Assume approved
            validity: l.dateOfValidity, // Map Legacy validity
            // Ensure essential fields exist
        }));


        // 1. Fetch Active Licenses (With/Without Applications)
        const activeLicenses = await getProcessedData(subCategory);

        const combinedLicenses = [...activeLicenses, ...mappedLegacy];

        console.log(`[Stats] Active: ${activeLicenses.length}, Legacy: ${legacyRecords.length}, Unique Legacy: ${uniqueLegacyRecords.length}, Combined: ${combinedLicenses.length}`);

        // Initialize Map
        const statsMap = new Map<string, FertilizerManufacturingFLicenseStatResponse>();

        allDistricts.forEach((d) => {
            statsMap.set(d.code, {
                district_code: d.code,
                district_name: d.name,
                total_manufacturing_licenses: 0,
                npk_granulated_mixture_count: 0,
                ap_micronutrients_count: 0,
                other_states_micronutrients_count: 0,
            });
        });

        // 3. Aggregate Counts
        const processedLicenseIds = new Set<string>();

        const thirtyDaysAgo = sub(new Date(), { days: 30 });

        for (const license of combinedLicenses) {
            if (processedLicenseIds.has(license.id)) continue;
            processedLicenseIds.add(license.id);

            // Grace Period Logic: Validity Date + 30 Days >= Today
            // If license expired more than 30 days ago, exclude it.
            if (license.validity) {
                const validityDate = new Date(license.validity);
                if (validityDate < thirtyDaysAgo) continue;
            }

            const licenseData = license.licenseData as any;

            // 2. Type Identification (Strict Logic)
            // Priority: Latest Application > Legacy ID Link
            
            // 2. Type Identification (Strict Logic)
            const latestApp = license.applications?.[0];

            let isFLicense = false;

            if (latestApp) {
                // Case A: Strict Check on Latest Application
                const form = latestApp.applicationForm;
                if (
                    form?.department === 'FERTILIZERS' &&
                    form?.category === 'MANUFACTURING' &&
                    form?.subCategory === subCategory
                ) {
                    isFLicense = true;
                }
            } else {
                // Case B: No Applications (Orphan / Legacy Wrapper)
                const legacyId = (licenseData as any)?.legacyId;
                // Use validLegacyIdsSet (ALL valid legacy IDs) not legacyIdsSet (which excludes linked ones)
                // If legacyId is missing (Pure Legacy Record), check if the license.id itself is in the valid set.
                if ((legacyId && validLegacyIdsSet.has(legacyId)) || validLegacyIdsSet.has(license.id)) {
                    isFLicense = true;
                }
            }

            if (!isFLicense) {
                 continue; 
            }

            const {
                isNPK,
                isAPMicro,
                isOtherMicro,
            } = classifyLicense(license);

            // Use district from address
            const saleAddress = await extractAddressBasedOnPriority(licenseData);
            const districtCode = saleAddress?.district;

            if (districtCode && statsMap.has(districtCode)) {
                const stat = statsMap.get(districtCode)!;

                // Total always increments for a valid license, regardless of product details
                stat.total_manufacturing_licenses++;

                if (isNPK) stat.npk_granulated_mixture_count++;
                if (isAPMicro) stat.ap_micronutrients_count++;
                if (isOtherMicro) stat.other_states_micronutrients_count++;
            }
        }

        const stats = Array.from(statsMap.values()).sort((a, b) => a.district_name.localeCompare(b.district_name));
        
        const endTime = Date.now();
        console.log(`[API End] getFertilizerManufacturingFLicenseStats took ${endTime - startTime}ms`);
        
        return stats;
    } catch (error) {
        console.error('Error fetching fertilizer manufacturing stats:', error);
        throw new Error('Failed to fetch fertilizer manufacturing stats');
    }
}

export async function getFertilizerManufacturingFLicenseDetails(
    misFilters: MISReportFilters,
    subCategory: SubCategory,
    reportType: string
): Promise<PaginatedFertilizerManufacturingLicenseDetails> {
    try {
        // Default page and limit if not provided
        const page = misFilters.page ?? 1;
        const limit = misFilters.limit ?? 10;
        
        const startTime = Date.now();
        console.log(`[API Start] getFertilizerManufacturingFLicenseDetails at ${new Date(startTime).toISOString()}`);

        const whereClause: Prisma.LicenseWhereInput = {
            isDeleted: false,
            status: FormStatus.APPROVED,
        };

        if (reportType !== 'TOTAL' && reportType !== 'NPK' && reportType !== 'AP_MICRO' && reportType !== 'OTHER_MICRO') {
            return { data: [], totalCount: 0, page, limit };
        }

        if (!misFilters.districtCode) return { data: [], totalCount: 0, page, limit };

        console.log(
            `Fetching Details for District: ${misFilters.districtCode}, Report: ${reportType}, Page: ${page}, Limit: ${limit}`
        );

        let fieldToCheck = '';
        let codeToCheck = '';

        if (misFilters.mandalCode) {
            fieldToCheck = 'mmc';
            codeToCheck = misFilters.mandalCode;
        } else if (misFilters.subDivisionCode) {
            // Check if subdivision code is valid (not 'undefined' string)
            if (misFilters.subDivisionCode !== 'undefined') {
                fieldToCheck = 'subDivision';
                codeToCheck = misFilters.subDivisionCode;
            } else {
                // Fallback to district if subdivision is undefined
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
        // Note: We need to apply the same `extraWhere` (mandal/district filters) to Legacy fetch if possible
        // The `whereClause` constructed above uses `licenseData` paths which are compatible with LegacyData too.
        // FIX: Remove 'status' from whereClause as LegacyData uses ApplicationStageStatus (or null), not FormStatus.
        const legacyWhereClause = { ...whereClause };
        delete (legacyWhereClause as any).status; 
        
        const legacyRecords = await fetchLegacyFertilizerManufacturingLicenses(subCategory, legacyWhereClause as any);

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

        const validLegacyIdsSet = new Set(legacyRecords.map((l: any) => l.id)); // ALL valid legacy IDs for this type
        const uniqueLegacyIdsSet = new Set(uniqueLegacyRecords.map((l: any) => l.id)); // Only Unlinked/Orphaned Legacy IDs

        console.log(`[Details] Active: ${activeLicenses.length}, Legacy: ${legacyRecords.length}, Unique Legacy: ${uniqueLegacyRecords.length}`);

        // 4. Map Legacy Data to match Active License structure for consistent processing
        const mappedLegacy = uniqueLegacyRecords.map(l => ({
            ...l,
            applications: [],
            status: 'APPROVED',
            validity: l.dateOfValidity, // Map Legacy validity
            // Ensure applicant is null or mapped if existing
            applicant: (l as any).applicant || null,
        }));

        const validLicenses = [...activeLicenses, ...mappedLegacy];

        console.log('getFertilizerManufacturingFLicenseDetails Combined:', validLicenses.length);
        // console.log('getFertilizerManufacturingFLicenseDetails validLicenses', validLicenses.length);
        // console.log('getFertilizerManufacturingFLicenseDetails validLicenses =', validLicenses.map((l: any) => l.licenseNumber));

        const legacyIdsSet = new Set(uniqueLegacyRecords.map((l: any) => l.id)); // Pre-build Set for O(1) lookup

        if (validLicenses.length === 0) {
            console.warn(`[F-License Details] No licenses found after DB fetch.`);
            return { data: [], totalCount: 0, page, limit };
        }

        // Filter Logic (In-Memory to preserve business logic)
        let filteredResults: FertilizerManufacturingLicenseDetails[] = [];
        const processedLicenseIds = new Set<string>();

        // Logging Counters
        const stats = {
            skippedExpired: 0,
            skippedTypeMismatch: 0,
            skippedRetailPollution: 0,
            skippedDistrictMismatch: 0,
            skippedProductCheck: 0,
            includedLegacy: 0,
            includedInProgresOnly: 0,
        };

        // Initialize thresholds outside loop
        const thirtyDaysAgo = sub(new Date(), { days: 30 });

        // Filter Logic (In-Memory to preserve strict business logic)
        for (const licenseObj of validLicenses) {
            const license = licenseObj as any; 
            
            if (license.status !== 'APPROVED') continue;

            if (processedLicenseIds.has(license.id)) continue;
            processedLicenseIds.add(license.id);

            // 1. Grace Period Logic: Validity Date + 30 Days >= Today
            // Computed outside loop
            if (license.validity) {
                const validityDate = new Date(license.validity);
                if (validityDate < thirtyDaysAgo) {
                    stats.skippedExpired++;
                    // console.log(`[Skip] Expired: ${license.licenseNumber} (Valid: ${license.validity})`);
                    continue;
                }
            }

            const licenseData = license.licenseData as any;

            // 2. Type Identification (Strict Logic)
            // 2. Type Identification (Strict Logic)
            const latestApp = license.applications?.[0];

            let isFLicense = false;

            if (latestApp) {
                 const form = latestApp.applicationForm;
                 if (
                     form?.department === 'FERTILIZERS' &&
                     form?.category === 'MANUFACTURING' &&
                     form?.subCategory === subCategory
                 ) {
                     isFLicense = true;
                 }
            } else {
                 const legacyId = (licenseData as any)?.legacyId;
                 // Use validLegacyIdsSet (ALL valid legacy IDs) not legacyIdsSet
                 // If legacyId is missing (Pure Legacy Record), check if the license.id itself is in the valid set.
                 if ((legacyId && validLegacyIdsSet.has(legacyId)) || validLegacyIdsSet.has(license.id)) {
                     isFLicense = true;
                     // Only count as "Included Legacy" if it was actually pulled from the Legacy Table (i.e., exists in uniqueLegacyIdsSet)
                     if (uniqueLegacyIdsSet.has(license.id)) {
                         stats.includedLegacy++;
                     }
                 }
            }

        
            if (!isFLicense) {
                stats.skippedTypeMismatch++;
                continue; // Skip if not F-License
            }

            const {
                hasAnyValidProduct,
                isNPK,
                isAPMicro,
                isOtherMicro,
            } = classifyLicense(license);

            // 3. District Check using Priority Extraction
            const address = extractAddressBasedOnPriority(licenseData);
            const district = address?.district;
            const mandal = address?.mmc;
            const subDivision = address?.subDivision;

            // We use the district extracted from address. If missing or mismatch, we exclude it.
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

            if (reportType !== 'TOTAL') {
                 // Removed hasInProgressOnly check. If License is Approved, we show it.
                 // Trust the License Data for product details.
                 
                 if (!hasAnyValidProduct) { stats.skippedProductCheck++; continue; }
                 if (reportType === 'NPK' && !isNPK) { stats.skippedProductCheck++; continue; }
                 if (reportType === 'AP_MICRO' && !isAPMicro) { stats.skippedProductCheck++; continue; }
                 if (reportType === 'OTHER_MICRO' && !isOtherMicro) { stats.skippedProductCheck++; continue; }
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
                // Use the app's actual category/subCategory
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
                // Fallback for Legacy Licenses with NO Applications
                departmentVal = 'FERTILIZERS';
                categoryVal = 'MANUFACTURING';
                subCategoryVal = subCategory;
                typeVal = 'LEGACY';
                approvedBy = 'LEGACY';
                // Try to get issue date from legacy record if available
                if ((license as any).dateOfLicenseIssue) {
                    // It's a raw legacy record
                }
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

        console.log(`[F-License Details] Summary for District ${misFilters.districtCode}:`);
        console.log(`- Fetched: ${validLicenses.length}`);
        console.log(`- Filtered (Total Valid): ${filteredResults.length}`);
        console.log(`- Skipped (Expired): ${stats.skippedExpired}`);
        console.log(`- Skipped (Type Mismatch/Not ${subCategory}): ${stats.skippedTypeMismatch}`);
        
        console.log(`- Skipped (District Mismatch): ${stats.skippedDistrictMismatch}`);
        console.log(`- Skipped (Product Checks): ${stats.skippedProductCheck}`);
        console.log(`- Included (Legacy/Orphan using Structure): ${stats.includedLegacy}`);
        console.log(`- Included (Only In-Progress Apps): ${stats.includedInProgresOnly}`);

        // Sort for Continuity (Deterministic Ordering)
        filteredResults.sort((a, b) => {
            const dateA = a.dateOfIssue ? new Date(a.dateOfIssue).getTime() : 0;
            const dateB = b.dateOfIssue ? new Date(b.dateOfIssue).getTime() : 0;
            if (dateA !== dateB) {
                return dateB - dateA; // Descending by Date of Issue
            }
            return a.licenseNumber.localeCompare(b.licenseNumber); // Fallback to License Number
        });

        if (misFilters.searchText && filteredResults.length > 0) {
            const search = misFilters.searchText.toLowerCase().trim();
            filteredResults = filteredResults.filter(
                (r) =>
                    (r.firmName || '').toLowerCase().includes(search) ||
                    (r.licenseNumber || '').toLowerCase().includes(search) ||
                    (r.approvedBy || '').toLowerCase().includes(search)
            );
        }

        // console.log("filteredResults", filteredResults);
        // Pagination Logic
        const totalCount = filteredResults.length;
        const startIndex = (page - 1) * limit;
        const endIndex = startIndex + limit;
        const paginatedData = filteredResults.slice(startIndex, endIndex);

        console.log(
            `Pagination Result: Total=${totalCount}, Start=${startIndex}, End=${endIndex}, Returned=${paginatedData.length}`
        );

        const endTime = Date.now();
        console.log(`[API End] getFertilizerManufacturingFLicenseDetails took ${endTime - startTime}ms`);
   
        return {
            data: paginatedData,
            totalCount: totalCount,
            page: page,
            limit: limit,
        };
    } catch (error) {
        console.error('Error fetching distinct details:', error);
        throw new Error('Failed to fetch manufacturing license details');
    }
}
