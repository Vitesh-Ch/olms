'use server';

import { setSystemRole } from '../utils/rls/setSessionVariables';
import { Prisma, PrismaClient } from '@prisma/client';
import { prisma } from '../../../lib/prisma';
import { parseISO } from 'date-fns';
import { MISReportFilters } from '@/shared/interfaces/misReports/filters.interface';
import { SLAFactory } from './sla/factory';
import { DesignationName } from '@/shared/interfaces/staff/staff.interface';
import { getDesignationByName } from '../staff/designation';
import { getStaffDesignationByDesignationId } from '../staff/staffDesignation';
import { extractFirmName } from '../../utils/licenseHelpers';
import { employeeData, EmployeeSLAApplicationList } from '@/sharedinterfaces/misReports/employeeSLA.interface';
import { ApplicationForm } from '@/sharedinterfaces/applicationForm/applicationForm.interface';
import { ActionsTaken } from '@/sharedinterfaces/applicationStatus/applicationStatus.interface';
import { Application } from '@/sharedinterfaces/application/Application.interface';
import { preAuthorizeForAdminOrStaff } from '../admin/authorizeAdmin';

// List of all expected categories per department to ensure they appear in the UI
const KNOWN_CATEGORIES: Record<string, string[]> = {
    FERTILIZERS: [
        'MANUFACTURING_F_LICENSE',
        'MANUFACTURING_A2_LICENSE',
        'WHOLESALE_STATE',
        'WHOLESALE_DISTRICT',
        'WHOLESALE_DIVISIONAL',
        'PRIVATE_RETAIL',
        'Cooperative & State marketing federation',
        'Farmer producer Organizations (FPOs)',
        'RSKs'
    ],
    PESTICIDES: ['MANUFACTURING', 'BIO PESTICIDES', 'MARKETING', 'PCO-FUMIGATION', 'INSECTICIDE LICENSE', 'COMMERCIAL PCO NON FUMIGATION'],
    SEEDS: ['STATE', 'DISTRICT'],
};

export const findJurisdictionsByCodes = async (districtCode: string | undefined, divisionCode: string | undefined, mandalCode: string | undefined, tx: Prisma.TransactionClient | PrismaClient = prisma) => {
    return await tx.jurisdiction.findFirst({
        where: {
            districtCode: districtCode || null,
            divisionCode: divisionCode || null,
            mandalCode: mandalCode || null,
            isDeleted: false,
        },
    });
};

export const getEmployeeSLAReport = async (filters: MISReportFilters, token: string): Promise<employeeData[] | EmployeeSLAApplicationList[]> => {
    const {
        department,
        staffDesignation,
        districtCode,
        subDivisionCode,
        mandalCode,
        fromDate,
        toDate,
        category: filterCategories,
        slaStatus,
        fetchListOfLicenses,
    } = filters;
    if (!token) throw new Error("Unauthorized");
    await preAuthorizeForAdminOrStaff(token);
    return setSystemRole(async (tx) => {
        console.log(`[SLA_REPORT_START] Generating for Dept: ${department}, Role: ${staffDesignation}, Location: ${districtCode}/${subDivisionCode}/${mandalCode}`);

        if (!staffDesignation) {
            console.log('[SLA_ERROR] No Staff Designation provided, returning empty.');
            return [];
        }

        const whereClause: Prisma.ApplicationStatusWhereInput = {
            isDeleted: false,
            application: {
                applicationForm: {
                    department: department,
                },
            },
        };
        if (fromDate && toDate) {
            whereClause.createdTimeStamp = {
                gte: fromDate ? (typeof fromDate === 'string' ? parseISO(fromDate) : fromDate) : undefined,
                lte: toDate ? (typeof toDate === 'string' ? parseISO(toDate) : toDate) : undefined,
            };
        }
        const jurisdiction = await findJurisdictionsByCodes(districtCode, subDivisionCode, mandalCode, tx);
        console.log(jurisdiction, 'jurisdiction');
        const designations = await getDesignationByName(staffDesignation as DesignationName, department, tx);
        const staffDesignations = await getStaffDesignationByDesignationId(designations[0].id, tx);
        console.log(staffDesignations?.length, 'staffDesignations');
        const staff = staffDesignations?.find((staffDesignation) => staffDesignation.jurisdictionId === jurisdiction?.id)?.staff;
        console.log(`[SLA_STAFF] Resolved Staff ID: ${staff?.id} for Designation ID: ${designations[0]?.id}`);

        const andConditions: Prisma.ApplicationStatusWhereInput[] = [{ processedById: staff?.id }];

        whereClause.AND = andConditions;

        const applicationStatusList = await tx.applicationStatus.findMany({
            where: whereClause,
            select: {
                stepNumber: true,
                createdTimeStamp: true,
                updatedTimeStamp: true,
                status: true,
                actionTaken: true,
                application: {
                    select: {
                        id: true,
                        referenceNo: true,
                        formData: true,
                        applicationForm: {
                            select: {
                                id: true,
                                name: true,
                                flowConfig: true,
                                category: true,
                                subCategory: true,
                                department: true,
                                type: true,
                                level: true,
                            }
                        }
                    },
                },
            },
        });
        console.log(applicationStatusList.length, 'applicationStatusList ');
        console.log(`[SLA_DATA] Found ${applicationStatusList.length} application status records to process.`);

        const deptCategories = KNOWN_CATEGORIES[department] || [];
        const stats: Record<string, { withinSLA: number; beyondSLA: number }> = {};

        for (const cat of deptCategories) {
            stats[cat] = { withinSLA: 0, beyondSLA: 0 };
        }
        console.log(stats, 'stats66716');

        // Get the correct handler for the department
        const handler = SLAFactory.getHandler(department);
        console.log(`Using SLA Handler for department: ${department}`);

        let processedCount = 0;
        let skippedCount = 0;

        for (const record of applicationStatusList) {
            if (!record.application) {
                skippedCount++;
                continue;
            }
            // console.log(`[DEBUG_REC] ID: ${record.application.id} | Step: ${record.stepNumber} | Form: ${record.application.applicationForm?.name} | Created: ${record.createdTimeStamp}`);


            let slaLimit: number | null | undefined = null;
            // 1. Dynamic SLA from Flow Config
            const applicationForm: ApplicationForm = record.application.applicationForm as unknown as ApplicationForm;
            const flow = applicationForm.flowConfig;

            if (flow && flow.steps) {
                // Find step matching the current stepNumber
                // Assuming record.stepNumber corresponds to step.stepNumber (string match)
                const step = flow.steps.find((s) => s.stepNumber === record.stepNumber);
                if (step && step.timeline) {
                    slaLimit = Number(step.timeline);
                    // console.log(`Dynamic SLA found: ${slaLimit} days for step ${record.stepNumber}`);
                }
            }

            const category = handler.determineCategory(record.application);

            if (!staffDesignation) {
                skippedCount++;
                continue;
            }

            // 2. Fallback to Hardcoded SLA if dynamic not found
            if (slaLimit === null || slaLimit === undefined || isNaN(slaLimit)) {
                // Pass stepNumber (parsed as integer) to handle multi-step designations (e.g. DAO Step 2 vs Step 6)
                slaLimit = handler.getSLALimit(staffDesignation, category, parseInt(record.stepNumber || '0', 10));
            }

            if (slaLimit === null || slaLimit === undefined) {
                // console.log(`[SLA_SKIP] No SLA Limit found. AppID: ${record.application.id}, Cat: ${category}, Step: ${record.stepNumber}`);
                skippedCount++;
                continue;
            }

            processedCount++;

            const created = new Date(record.createdTimeStamp);

            // Logic 2: Calculate Time Taken
            let endTime = new Date(); // Default to NOW (for PENDING)

            // console.log('record.status =', record.status);
            if (record.status === 'COMPLETED' && record.updatedTimeStamp) {
                endTime = new Date(record.updatedTimeStamp);
            }

            const daysTaken = Math.ceil((endTime.getTime() - created.getTime()) / (1000 * 60 * 60 * 24));
            console.log(`Days taken: ${daysTaken}`);
            const isBeyond = daysTaken > slaLimit;

            // Determine the Display Name (Key for Stats)
            let statKey = category;

            // SPECIAL CASE: For Fertilizer Retail, usage the exact textual value from DB as requested
            if (department === 'FERTILIZERS' && category.startsWith('RETAIL')) {
                const fd = record.application.formData as any;
                const rawType = fd?.retailLicenseType || fd?.businessDetails?.retailType;
                if (rawType) {
                    statKey = rawType; // Use "Cooperative...", "FPO...", etc. directly
                }
            } else if (department === 'PESTICIDES' && category === 'PCO') {
                statKey = 'PCO-FUMIGATION';
            }

            console.log(`[SLA_ITEM] AppID: ${record.application.id} | Step: ${record.stepNumber} | Cat: ${category} -> Key: ${statKey} | SLA: ${slaLimit} | Days: ${daysTaken} | Status: ${isBeyond ? 'BEYOND' : 'WITHIN'}`);

            // Initialize stats bucket if new key
            if (!stats[statKey]) {
                stats[statKey] = { withinSLA: 0, beyondSLA: 0 };
            }

            if (isBeyond) {
                stats[statKey].beyondSLA++;
            } else {
                stats[statKey].withinSLA++;
            }
        }

        console.log(`[SLA_REPORT_END] Completed. Processed: ${processedCount}, Skipped: ${skippedCount}`);
        console.log('[SLA_STATS] Final Counts:', JSON.stringify(stats, null, 2));

        // Format Result for UI
        const result = Object.entries(stats).map(([category, data]) => {
            const total = data.withinSLA + data.beyondSLA;
            const percentageVal = total > 0 ? ((data.withinSLA / total) * 100).toFixed(1) : '0.0';

            return {
                category: category.replace(/_/g, ' '),
                withinSLA: data.withinSLA,
                beyondSLA: data.beyondSLA,
                percentage: `${percentageVal}%`,
            } as unknown as employeeData;
        });


        if (fetchListOfLicenses) {
            const detailedResults: EmployeeSLAApplicationList[] = [];
            let index = 1;

            for (const record of applicationStatusList) {
                console.log(`[DETAILS_REC] ID: ${record.application.id} | Step: ${record.stepNumber} | Form: ${record.application.applicationForm?.name} | Created: ${record.createdTimeStamp}`);
                if (!record.application) continue;

                const cat = handler.determineCategory(record.application);


                // Determine the Display Name (Same logic as above stats loop)
                let statKey = cat;
                if (department === 'FERTILIZERS' && cat.startsWith('RETAIL')) {
                    const fd = record.application.formData as any;
                    const rawType = fd?.retailLicenseType || fd?.businessDetails?.retailType;
                    if (rawType) {
                        statKey = rawType;
                    }
                } else if (department === 'PESTICIDES' && cat === 'PCO') {
                    statKey = 'PCO-FUMIGATION';
                }

                // Filter by Category if provided (Compare against the Display Key)
                if (filterCategories && filterCategories.length > 0) {
                    // Check if current category matches any of the requested categories
                    const formattedStatKey = statKey.replace(/_/g, ' ');
                    const formattedCat = cat.replace(/_/g, ' ');
                    if (!filterCategories.includes(statKey) && !filterCategories.includes(formattedStatKey) &&
                        !filterCategories.includes(cat) && !filterCategories.includes(formattedCat)) continue;
                }

                // Recalculate SLA (reusing logic would be better but for now inline is safe as it's simple)
                if (!staffDesignation) continue;

                let slaLimit: number | null | undefined = null;
                // 1. Dynamic SLA from Flow Config
                const applicationForm: ApplicationForm = record.application.applicationForm as unknown as ApplicationForm;
                const flow = applicationForm.flowConfig;

                if (flow && flow.steps) {
                    const step = flow.steps.find((s) => s.stepNumber === record.stepNumber);
                    if (step && step.timeline) {
                        slaLimit = Number(step.timeline);
                    }
                }

                // 2. Fallback to Hardcoded SLA
                if (slaLimit === null || slaLimit === undefined || isNaN(slaLimit)) {
                    slaLimit = handler.getSLALimit(staffDesignation, cat, parseInt(record.stepNumber || '0', 10));
                }

                if (slaLimit === null || slaLimit === undefined) continue;

                const created = new Date(record.createdTimeStamp);

                let endTime = new Date();
                if (record.status === 'COMPLETED' && record.updatedTimeStamp) {
                    endTime = new Date(record.updatedTimeStamp);
                }

                const daysTaken = Math.ceil((endTime.getTime() - created.getTime()) / (1000 * 60 * 60 * 24));
                const isBeyond = daysTaken > slaLimit;

                const currentStatus = isBeyond ? 'BEYOND_SLA' : 'WITHIN_SLA';

                // Filter by SLA Status if provided
                if (slaStatus && slaStatus !== currentStatus) continue;

                const firmName = extractFirmName(record.application.formData) || 'N/A';
                console.log(`Extracted firm name: ${firmName} from application ID: ${record.application.id}`);
                const referenceNo = (record.application as unknown as Application).referenceNo || 'N/A';
                const statusStr = record.actionTaken
                    ? (record.actionTaken as unknown as ActionsTaken).status || record.actionTaken
                    : (record as any).status || 'N/A';
                const typeStr = (record.application.applicationForm as unknown as ApplicationForm).type || 'N/A';

                // Basic Search Filter
                if (filters.searchText) {
                    const searchLower = filters.searchText.toLowerCase();
                    const matchesFirm = firmName.toLowerCase().includes(searchLower);
                    const matchesRef = referenceNo.toLowerCase().includes(searchLower);
                    const matchesStatus = String(statusStr).toLowerCase().includes(searchLower);
                    const matchesType = String(typeStr).toLowerCase().startsWith(searchLower);

                    if (!matchesFirm && !matchesRef && !matchesStatus && !matchesType) continue;
                }

                // Map to required format
                detailedResults.push({
                    slNo: index++,
                    category: statKey, // Use the proper display key
                    applicationId: record.application.id,
                    referenceNo: referenceNo,
                    firmName: firmName,
                    type: typeStr,
                    submittedDate: record.createdTimeStamp,
                    latestDate: record.updatedTimeStamp,
                    status: statusStr,
                });
            }
            console.log("[DETAILS_ITEM] AppID:", detailedResults);
            return detailedResults;
        }

        return result;
    });
};