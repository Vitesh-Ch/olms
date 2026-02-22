'use server'

import { prisma } from "../../../lib/prisma";
import { Department } from "../dashboard/types";
import { setSystemRole } from "../utils/rls/setSessionVariables";
import { FormStatus, Level, Prisma, ApplicationStageStatus, ApplicationStatus } from "@prisma/client";
import { FormStatus as SharedFormStatus } from "@/shared/utilities/enum/formStatus";
import { sub } from "date-fns";
import { MISReportFilters, MISStatus } from "@/shared/interfaces/misReports/filters.interface";
import { extractFirmName } from "../../utils/licenseHelpers";
import { reportData, StatusReport } from "@/shared/interfaces/misReports/statusReport.interface";
import { ValidityEnum } from "@/sharedutilities/enum/validityEnum";
import { TotalApplications, TotalApplicationsDetails } from "@/shared/interfaces/misReports/totalApplications.interface";
import { Category } from "@/sharedutilities/enum/category";
import { Address } from "@/sharedinterfaces/address/address.interface";
import { TotalLicenses, licenseViewDetails } from "@/shared/interfaces/misReports/totalLicenses.interface";
import { getStaffById } from "../staff/staff";
import { findLegacyDataById } from "../applicant/myLicense";
import { getDistrictName, getMandalName, getSubDivisionName } from '@/components/utils/helpers';
import { preAuthorizeForAdminOrStaff } from "../admin/authorizeAdmin";
import { Document } from "@/sharedinterfaces/document/document.interface";
import { Type } from "@/sharedutilities/enum/type";
import { ActionsTaken } from "@/sharedinterfaces/applicationStatus/applicationStatus.interface";
import { getAllApplicantsByIds } from "../applicant/applicant";

const RetailLicenseTypeMapping: Record<string, string> = {
    'PRIVATE_RETAIL': 'PRIVATE_RETAIL',
    'CO_OPERATIVE_SOCIETY': 'Cooperative & State marketing federation',
    'FPO': 'Farmer producer Organizations (FPOs)',
    'RSK': 'RSKs',
};

const ReverseRetailLicenseTypeMapping: Record<string, string> = {
    'PRIVATE_RETAIL': 'PRIVATE_RETAIL',
    'Cooperative & State marketing federation': 'CO_OPERATIVE_SOCIETY',
    'Farmer producer Organizations (FPOs)': 'FPO',
    'RSKs': 'RSK',
};

const FertilizersSortOrder = [
    'MANUFACTURING_F_LICENSE',
    'MANUFACTURING_A2_LICENSE',
    'WHOLESALE_STATE',
    'WHOLESALE_DISTRICT',
    'WHOLESALE_DIVISIONAL',
    'PRIVATE_RETAIL',
    'CO_OPERATIVE_SOCIETY',
    'FPO',
    'RSK',
];

const PesticidesSortOrder = [
    'MANUFACTURING',
    'BIO PESTICIDES',
    'MARKETING',
    'PCO FUMIGATION',
    'INSECTICIDE LICENSE',
    'COMMERCIAL PCO NON FUMIGATION',
];

const SeedsSortOrder = [
    'CSL',
    'DSL'
];
interface LatestApplicationStatus {
    id: string;
    applicationId: string;
    actionTaken: Prisma.JsonValue;
    createdTimeStamp: Date;
    updatedTimeStamp: Date | null;
    processedBy: {
        name: string;
    } | null;
    application?: any;
}
/**
 * Determines the category of an application based on its department and form data.
 */
function determineApplicationCategory(app: any): string {
    const appDept = app.applicationForm.department;
    let catKey = 'Unknown';

    if (appDept === 'SEEDS') {
        const level = app.applicationForm.level;
        if (level === 'STATE') catKey = 'CSL';
        else if (level === 'DISTRICT') catKey = 'DSL';
        else catKey = level;
    } else if (appDept === 'FERTILIZERS') {
        const formData = app.formData as any;
        const retailType = formData?.retailLicenseType;
        if (retailType && ReverseRetailLicenseTypeMapping[retailType]) {
            catKey = ReverseRetailLicenseTypeMapping[retailType];
        } else {
            catKey = app.applicationForm.subCategory;
        }
    } else if (appDept === 'PESTICIDES') {
        catKey = app.applicationForm.category;
    } else {
        catKey = app.applicationForm.subCategory || 'Other';
    }

    return catKey;
}

/**
 * Maps the raw action/status to the MISStatus enum.
 */
function mapToMISStatus(actionTaken: ActionsTaken): MISStatus | null {
    const rawStatus = (actionTaken?.status || '').toUpperCase();

    if (rawStatus === 'APPROVED') {
        return MISStatus.SANCTIONED;
    } else if (['RETURN_TO_APPLICANT', 'RETURN TO APPLICANT', 'RETURNED'].includes(rawStatus)) {
        return MISStatus.RETURNED;
    } else if (rawStatus === 'REJECTED') {
        return MISStatus.REJECTED;
    } else if (['PENDING', 'INSPECTION_PENDING', 'INSPECTION_COMPLETED', 'RECEIVED', 'FORWARDED', 'RETURN TO MAO'].includes(rawStatus)) {
        return MISStatus.IN_PROCESS;
    } else if (['SUBMITTED', 'APPLIED'].includes(rawStatus)) {
        return MISStatus.APPLIED;
    }

    return null;
}

/**
 * Fetches the latest application statuses based on filters.
 */
async function fetchLatestApplicationStatuses(tx: Prisma.TransactionClient, filters: MISReportFilters) {
    const { fromDate, toDate, department, districtCode, subDivisionCode, mandalCode, type, category } = filters;

    // Base Application Filters
    const applicationWhere: Prisma.ApplicationWhereInput = {
        isDeleted: false,
        department: department,
    };

    if (type && type.length > 0) {
        applicationWhere.applicationForm = {
            type: { in: type as any }
        };
    }

    // Logic for category filtering (Prisma-level)
    if (department === 'SEEDS') {
        if (category && category.length > 0) {
            const levels: any[] = [];
            category.forEach(c => {
                if (c === 'CSL') levels.push('STATE');
                else if (c === 'DSL') levels.push('DISTRICT');
                else levels.push(c);
            });
            const currentAppForm = applicationWhere.applicationForm as Prisma.ApplicationFormWhereInput || {};
            applicationWhere.applicationForm = {
                ...currentAppForm,
                level: { in: levels }
            };
        }
    } else if (department === 'PESTICIDES') {
        if (category && category.length > 0) {
            const currentAppForm = applicationWhere.applicationForm as Prisma.ApplicationFormWhereInput || {};
            applicationWhere.applicationForm = {
                ...currentAppForm,
                category: { in: category as any }
            };
        }
    }

    // Jurisdiction Filtering using FormData Paths
    let fieldToCheck = '';
    let codeToCheck = '';

    if (mandalCode) {
        fieldToCheck = 'mmc';
        codeToCheck = String(mandalCode);
    } else if (subDivisionCode) {
        fieldToCheck = 'subDivision';
        codeToCheck = subDivisionCode;
    } else if (districtCode) {
        fieldToCheck = 'district';
        codeToCheck = districtCode;
    }

    if (fieldToCheck && codeToCheck) {
        const jsonPathFilters: Prisma.ApplicationWhereInput[] = [
            { formData: { path: ['saleAddress', fieldToCheck], equals: codeToCheck } },
            { formData: { path: ['premisesAddress', fieldToCheck], equals: codeToCheck } },
            { formData: { path: ['addressOfManufacturingUnit', fieldToCheck], equals: codeToCheck } },
            { formData: { path: ['salePointAddress', 'address', fieldToCheck], equals: codeToCheck } },
            { formData: { path: ['mainManufactureUnitDetails', fieldToCheck], equals: codeToCheck } },
            { formData: { path: ['manufacturingAddress', fieldToCheck], equals: codeToCheck } },
        ];

        applicationWhere.AND = [
            { OR: jsonPathFilters }
        ];
    }

    // ApplicationStatus Filters
    const statusWhere: Prisma.ApplicationStatusWhereInput = {
        isDeleted: false,
        application: applicationWhere,
    };

    if (fromDate || toDate) {
        const dateFilter: Prisma.DateTimeFilter = {};
        if (fromDate && !String(fromDate).startsWith('$')) dateFilter.gte = new Date(fromDate);
        if (toDate && !String(toDate).startsWith('$')) dateFilter.lte = new Date(toDate);
        if (dateFilter.gte || dateFilter.lte) statusWhere.createdTimeStamp = dateFilter;
    }

    // Fetch Application Statuses (WITHOUT application details to save size)
    const statuses = await tx.applicationStatus.findMany({
        where: statusWhere,
        select: {
            id: true,
            applicationId: true,
            actionTaken: true,
            createdTimeStamp: true,
            updatedTimeStamp: true,
            processedBy: {
                select: {
                    name: true,
                }
            },
        },
        orderBy: {
            createdTimeStamp: 'desc'
        }
    });
    console.log(statuses.length, 'statuses123221111');

    // Filter Latest Status per Application
    const latestStatusMap = new Map<string, LatestApplicationStatus>();
    const appIds = new Set<string>();

    for (const status of statuses) {
        if (!latestStatusMap.has(status.applicationId)) {
            // We'll attach the application object later
            latestStatusMap.set(status.applicationId, { ...status });
            appIds.add(status.applicationId);
        }
    }

    // Fetch Application Details only for the unique applications
    if (appIds.size > 0) {
        const applications = await tx.application.findMany({
            where: {
                id: { in: Array.from(appIds) }
            },
            select: {
                id: true,
                referenceNo: true,
                createdTimeStamp: true,
                updatedTimeStamp: true,
                existingLicenseId: true,
                department: true,
                applicationForm: {
                    select: {
                        department: true,
                        level: true,
                        subCategory: true,
                        category: true,
                        type: true,
                    }
                },
                applicant: {
                    select: {
                        mobileNumber: true,
                    }
                },
                license: {
                    select: {
                        licenseNumber: true,
                    }
                },
            }
        });

        const appMap = new Map(applications.map(app => [app.id, app]));

        for (const [appId, status] of latestStatusMap.entries()) {
            if (appMap.has(appId)) {
                status.application = appMap.get(appId);
            } else {
                // Remove statuses where application data is missing (should not happen)
                latestStatusMap.delete(appId);
            }
        }
    }

    return latestStatusMap;
}

export async function extractSaleAddress(licenseData: unknown): Promise<Address | null> {
    const data = JSON.parse(JSON.stringify(licenseData));

    // Try different possible address field names
    let saleAddress;

    if (data?.saleAddress) {
        saleAddress = data.saleAddress;
    } else if (data?.addressOfManufacturingUnit) {
        saleAddress = data.addressOfManufacturingUnit;
    } else if (data?.premisesAddress) {
        saleAddress = data.premisesAddress;
    } else if (data?.salePointAddress) {
        const salePoint = data.salePointAddress;
        saleAddress = salePoint.address;
    } else if (data?.manufacturingAddress) {
        saleAddress = data.manufacturingAddress;
    }

    return saleAddress
}

export interface PaginatedLicenseResponse {
    data: licenseViewDetails[];
    meta: {
        total: number;
        page?: number;
        limit?: number;
    }
}

export const fetchTotalLicenses = async (payload: MISReportFilters, token: string): Promise<TotalLicenses | PaginatedLicenseResponse> => {
    if (!token) {
        throw new Error("Unauthorized: Restrict Access");
    }
    await preAuthorizeForAdminOrStaff(token);

    const { districtCode, subDivisionCode, mandalCode, validity, department, category, fetchListOfLicenses = false, searchText, page, limit } = payload;
    console.log("payload", payload)
    return setSystemRole(async (tx) => {
        const whereClause: Prisma.LicenseWhereInput = {
            isDeleted: false,
            status: FormStatus.APPROVED,
        };

        // Filter by Validity
        const now = new Date();
        const thirtyDaysAgo = sub(now, { days: 30 });

        if (validity === ValidityEnum.VALID) {
            whereClause.validity = {
                gte: now,
            };
        } else if (validity === ValidityEnum.GRACE_PERIOD) {
            whereClause.validity = {
                lte: now,
                gte: thirtyDaysAgo,
            };
        } else if (validity === ValidityEnum.EXPIRED) {
            whereClause.validity = {
                lt: thirtyDaysAgo,
            };
        }

        // Filter by Address (Jurisdiction)
        let fieldToCheck = '';
        let codeToCheck = '';

        if (mandalCode) {
            fieldToCheck = 'mmc';
            codeToCheck = mandalCode;
        } else if (subDivisionCode) {
            fieldToCheck = 'subDivision';
            codeToCheck = subDivisionCode;
        } else if (districtCode) {
            fieldToCheck = 'district';
            codeToCheck = districtCode;
        }

        if (fieldToCheck && codeToCheck) {
            const jsonPathFilters: Prisma.LicenseWhereInput[] = [
                { licenseData: { path: ['saleAddress', fieldToCheck], equals: codeToCheck } },
                { licenseData: { path: ['premisesAddress', fieldToCheck], equals: codeToCheck } },
                { licenseData: { path: ['addressOfManufacturingUnit', fieldToCheck], equals: codeToCheck } },
                { licenseData: { path: ['salePointAddress', 'address', fieldToCheck], equals: codeToCheck } },
                { licenseData: { path: ['mainManufactureUnitDetails', fieldToCheck], equals: codeToCheck } },
                { licenseData: { path: ['manufacturingAddress', fieldToCheck], equals: codeToCheck } },
            ];

            whereClause.AND = [
                { OR: jsonPathFilters }
            ];
        }

        const applicationFormFilters: any = {
            isDeleted: false
        };

        if (department && department !== Department.ALL) {
            applicationFormFilters.department = department;
        }

        if (category && category.length > 0) {
            if (department === 'SEEDS') {
                const mappedCategories = category.map(c => {
                    if (c === 'CSL') return 'STATE';
                    if (c === 'DSL') return 'DISTRICT';
                    return c;
                });

                // Check if category values are valid Levels
                const levels: Level[] = mappedCategories.filter((c: string) => Object.values(Level).includes(c as Level)) as Level[];
                if (levels.length > 0) {
                    applicationFormFilters.level = { in: levels };
                }
            } else if (department === 'FERTILIZERS') {
                const retailTypes: string[] = [];
                const subCategories: string[] = [];

                for (const cat of category) {
                    if (RetailLicenseTypeMapping[cat]) {
                        retailTypes.push(RetailLicenseTypeMapping[cat]);
                    } else {
                        subCategories.push(cat);
                    }
                }

                const orConditions: Prisma.LicenseWhereInput[] = [];

                if (retailTypes.length > 0) {
                    orConditions.push({
                        AND: [
                            {
                                OR: retailTypes.map(rt => ({
                                    licenseData: { path: ['retailLicenseType'], equals: rt }
                                }))
                            },
                        ]
                    });
                }

                if (subCategories.length > 0) {
                    orConditions.push({
                        applications: {
                            some: {
                                applicationForm: {
                                    department: 'FERTILIZERS',
                                    subCategory: { in: subCategories },
                                    isDeleted: false
                                },
                                isDeleted: false
                            }
                        }
                    });
                }

                if (orConditions.length > 0) {
                    if (!whereClause.AND) whereClause.AND = [];
                    if (!Array.isArray(whereClause.AND)) whereClause.AND = [whereClause.AND];
                    (whereClause.AND as Prisma.LicenseWhereInput[]).push({ OR: orConditions });
                }
            } else if (department === 'PESTICIDES') {
                applicationFormFilters.category = { in: category };
            } else {
                applicationFormFilters.subCategory = { in: category };
            }
        }

        whereClause.applications = {
            some: {
                applicationForm: applicationFormFilters,
                isDeleted: false,
            },
        };

        const legacyWhereClause: Prisma.LegacyDataWhereInput = {
            isDeleted: false,
        };

        if (department && department !== Department.ALL) {
            legacyWhereClause.department = department;
        }

        if (validity === ValidityEnum.VALID) {
            legacyWhereClause.dateOfValidity = { gte: now };
        } else if (validity === ValidityEnum.GRACE_PERIOD) {
            legacyWhereClause.dateOfValidity = { lt: now, gte: thirtyDaysAgo };
        } else if (validity === ValidityEnum.EXPIRED) {
            legacyWhereClause.dateOfValidity = { lt: thirtyDaysAgo };
        }

        if (mandalCode) legacyWhereClause.mandalCode = mandalCode;
        else if (subDivisionCode) legacyWhereClause.divisionCode = subDivisionCode;
        else if (districtCode) legacyWhereClause.districtCode = districtCode;

        if (category && category.length > 0) {
            if (department === 'SEEDS') {
                const levels: any[] = [];
                category.forEach(c => {
                    if (c === 'CSL') levels.push('STATE');
                    else if (c === 'DSL') levels.push('DISTRICT');
                    else levels.push(c);
                });
                legacyWhereClause.level = { in: levels };
            } else if (department === 'PESTICIDES') {
                legacyWhereClause.category = { in: category as any };
            } else if (department === 'FERTILIZERS') {
                const retailTypes: string[] = [];
                const subCategories: string[] = [];

                for (const cat of category) {
                    if (RetailLicenseTypeMapping[cat]) {
                        retailTypes.push(RetailLicenseTypeMapping[cat]);
                    } else {
                        subCategories.push(cat);
                    }
                }

                const orConditions: Prisma.LegacyDataWhereInput[] = [];

                if (retailTypes.length > 0) {
                    orConditions.push({
                        OR: retailTypes.map(rt => ({
                            licenseData: { path: ['retailLicenseType'], equals: rt }
                        }))
                    });
                    orConditions.push({
                        subCategory: { in: retailTypes }
                    });
                }

                if (subCategories.length > 0) {
                    orConditions.push({
                        subCategory: { in: subCategories }
                    });
                }

                if (orConditions.length > 0) {
                    legacyWhereClause.AND = [{ OR: orConditions }];
                }
            } else {
                legacyWhereClause.subCategory = { in: category };
            }
        }

        if (fetchListOfLicenses) {

            const [licenses, legacyLicenses] = await Promise.all([
                tx.license.findMany({
                    where: whereClause,
                    include: {
                        applications: {
                            where: { isDeleted: false, status: FormStatus.APPROVED },
                            orderBy: { updatedTimeStamp: 'desc' },
                            select: {
                                id: true,
                                applicationForm: {
                                    select: {
                                        id: true,
                                        department: true,
                                        subCategory: true,
                                        category: true,
                                        level: true,
                                        type: true,
                                    }
                                },
                                applicationStatuses: {
                                    where: {
                                        status: ApplicationStageStatus.COMPLETED,
                                        actionTaken: {
                                            path: ['status'],
                                            equals: 'APPROVED'
                                        }
                                    },
                                    orderBy: {
                                        createdTimeStamp: 'desc'
                                    },
                                    select: {
                                        id: true,
                                        status: true,
                                        processedById: true,
                                    }
                                }
                            },
                        },
                    },
                }),
                tx.legacyData.findMany({
                    where: legacyWhereClause,
                    select: {
                        id: true,
                        licenseNumber: true,
                        createdTimeStamp: true,
                        licenseData: true,
                        status: true,
                        applicantId: true,
                        department: true,
                        category: true,
                        subCategory: true,
                        level: true,
                        dateOfLicenseIssue: true,
                        dateOfValidity: true,
                        documentUpload: true,
                    },
                    orderBy: { createdTimeStamp: 'desc' }
                })
            ]);

            // Filter out legacy records that have been converted to licenses
            const linkedLegacyIds = new Set(
                licenses
                    .map((l) => (l.licenseData as any)?.legacyId)
                    .filter((id): id is string => !!id)
            );
            // console.log("linkedLegacyIds", legacyLicenses[0]?.licenseNumber);
            // console.log("linkedLegacyIds", legacyLicenses[1]?.licenseNumber);

            const filteredLegacyLicenses = legacyLicenses.filter(
                (l) => !linkedLegacyIds.has(l.id)
            );
            console.log("filteredLegacyLicenses", filteredLegacyLicenses.length);
            // console.log("licenses111111", licenses);

            // Fetch applicants for confirmed licenses separately to avoid "Inconsistent query result" error
            const licenseApplicantIds = [...new Set(licenses.map(l => l.applicantId).filter(Boolean))];
            console.log("licenseApplicantIds", licenseApplicantIds);
            const licenseApplicants = await getAllApplicantsByIds(licenseApplicantIds);
            const licenseApplicantMap = new Map(licenseApplicants.map(a => [a.id, a]));
            console.log("licenseApplicantMap", licenseApplicants);
            let results: licenseViewDetails[] = [];

            for (const l of licenses) {
                const saleAddress = await extractSaleAddress(l.licenseData as any);
                const district = saleAddress?.district;
                const mandal = saleAddress?.mmc;
                const subDivision = saleAddress?.subDivision;

                let approvedBy
                const approvedApp = l.applications[0];
                let department = ''
                let category = ''
                let subCategory = ''
                let level = ''
                let type = ''
                let licenseDoc: Document | undefined = JSON.parse(JSON.stringify(l.licenseData)).licenseDoc

                if (approvedApp) {
                    department = approvedApp?.applicationForm?.department || ''
                    category = approvedApp?.applicationForm?.category || ''
                    subCategory = approvedApp?.applicationForm?.subCategory || ''
                    level = approvedApp?.applicationForm?.level || ''
                    type = approvedApp?.applicationForm?.type || ''
                    if (department === Department.SEEDS && type === Type.RENEWAL) {
                        const legacyId = JSON.parse(JSON.stringify(l.licenseData))?.legacyId
                        if (legacyId) {
                            const legacyData = await findLegacyDataById(legacyId)
                            if (!licenseDoc) {
                                licenseDoc = legacyData?.documentUpload
                            }
                        }
                    }

                    const lastProcessedStatus = approvedApp.applicationStatuses.find(s => s.processedById);
                    if (!lastProcessedStatus) {
                        console.log(`No processedBy status found for AppId: ${approvedApp.id}, Status Count: ${approvedApp.applicationStatuses.length}`);
                    }
                    console.log('lastProcessedStatus', lastProcessedStatus?.processedById);
                    if (lastProcessedStatus && lastProcessedStatus.processedById) {
                        const staff = await getStaffById(lastProcessedStatus.processedById, token || '');
                        // console.log('staff1212121', JSON.stringify(staff, null, 2));
                        const staffName = staff?.name;
                        const staffDesignation = staff?.staffDesignations?.[0]
                        const designationName = staffDesignation?.designation?.designation;
                        // console.log('Designation Name:12121', designationName);
                        // console.log('staffName Name:12121', staffName);
                        approvedBy = `${staffName},${designationName}`
                    }
                } else {
                    approvedBy = 'LEGACY'
                    const legacyId = JSON.parse(JSON.stringify(l.licenseData))?.legacyId
                    if (legacyId) {
                        const legacyData = await findLegacyDataById(legacyId)
                        department = legacyData?.department || ''
                        category = legacyData?.category || ''
                        subCategory = legacyData?.subCategory || ''
                        level = legacyData?.level || ''
                        type = 'LEGACY'
                        if (!licenseDoc) {
                            licenseDoc = legacyData?.documentUpload
                        }
                    }

                }

                const applicant = licenseApplicantMap.get(l.applicantId);

                results.push({
                    id: l.id,
                    firmName: extractFirmName(l.licenseData) || '',
                    licenseNumber: l.licenseNumber,
                    dateOfIssue: l.createdTimeStamp?.toISOString() || '',
                    validityDate: l.validity?.toISOString() || 'PERMANENT',
                    district: getDistrictName(district) || '',
                    subdivision: getSubDivisionName(district || '', subDivision) || '',
                    mandal: getMandalName(district || '', mandal || '') || '',
                    approvedBy: approvedBy || 'LEGACY',
                    status: l.status.toString(),
                    department: department,
                    category: category,
                    subCategory: subCategory,
                    level: level,
                    type: type,
                    licenseDocument: licenseDoc,
                    mobileNumber: applicant?.mobileNumber || 'N/A',
                });
            }
            const applicantIds = [
                ...new Set(
                    filteredLegacyLicenses
                        .map(l => l.applicantId)
                        .filter((id): id is string => !!id)
                )
            ];
            const applicantsList = await getAllApplicantsByIds(applicantIds)
            console.log("applicantsList", applicantsList);
            const applicantMap = new Map(
                applicantsList.map(applicant => [applicant.id, applicant])
            );

            for (const l of filteredLegacyLicenses) {
                const saleAddress = await extractSaleAddress(l.licenseData as any);
                const district = saleAddress?.district
                const mandal = saleAddress?.mmc
                const subDivision = saleAddress?.subDivision
                const applicant = applicantMap.get(l.applicantId || '')
                results.push({
                    id: l.id,
                    firmName: extractFirmName(l.licenseData) || '',
                    licenseNumber: l.licenseNumber || 'N/A',
                    dateOfIssue: l.dateOfLicenseIssue?.toISOString() || l.createdTimeStamp.toISOString(),
                    validityDate: l.dateOfValidity?.toISOString() || 'PERMANENT',
                    district: getDistrictName(district) || '',
                    subdivision: getSubDivisionName(district || '', subDivision || '') || '',
                    mandal: getMandalName(district || '', mandal || '') || '',
                    approvedBy: 'LEGACY',
                    status: 'Active',
                    department: l.department,
                    category: l.category,
                    subCategory: l.subCategory || '',
                    level: l.level || '',
                    type: 'LEGACY',
                    licenseDocument: l.documentUpload || JSON.parse(JSON.stringify(l.licenseData))?.licenseDoc,
                    mobileNumber: applicant?.mobileNumber || 'N/A'
                });
            }
            // console.log("Fetched Report:", results);
            if (searchText && results.length > 0) {
                const search = searchText.toLowerCase().trim();
                results = results.filter((r) =>
                    (r.firmName || '').toLowerCase().includes(search) ||
                    (r.licenseNumber || '').toLowerCase().includes(search) ||
                    (r.approvedBy || '').toLowerCase().includes(search)
                );
            }

            const total = results.length;
            let paginatedResults = results;
            if (page && limit) {
                const startIndex = (page - 1) * limit;
                paginatedResults = results.slice(startIndex, startIndex + limit);
            }

            return {
                data: paginatedResults,
                meta: {
                    total,
                    page,
                    limit
                }
            };

        } else {
            // Case 2: Fetch Counts (Default)

            const [licenses, legacyLicenses] = await Promise.all([
                tx.license.findMany({
                    where: whereClause,
                    select: {
                        licenseData: true,
                        applications: {
                            where: { isDeleted: false },
                            select: {
                                applicationForm: {
                                    select: {
                                        department: true,
                                        level: true,
                                        subCategory: true,
                                        category: true,
                                        isDeleted: true,
                                    }
                                },
                            },
                        },
                    },
                }),
                tx.legacyData.findMany({
                    where: legacyWhereClause,
                    select: {
                        id: true,
                        department: true,
                        category: true,
                        subCategory: true,
                        level: true,
                        licenseData: true,
                    }
                })
            ]);

            // Filter out legacy records that have been converted to licenses
            const linkedLegacyIds = new Set(
                licenses
                    .map((l) => (l.licenseData as any)?.legacyId)
                    .filter((id): id is string => !!id)
            );

            const filteredLegacyLicenses = legacyLicenses.filter(
                (l) => !linkedLegacyIds.has(l.id)
            );

            // Aggregate counts
            const counts: Record<string, number> = {};

            // Map category filter values for SEEDS to match aggregation keys (STATE -> CSL, DISTRICT -> DSL)
            let effectiveCategories = category;
            if (department === 'SEEDS' && category && category.length > 0) {
                effectiveCategories = category.map(c => {
                    if (c === 'STATE') return 'CSL';
                    if (c === 'DISTRICT') return 'DSL';
                    return c;
                });
            }

            // Initialize counts with 0 for all categories in the SortOrder if no data exists
            let initialCategories: string[] = [];
            if (department === 'FERTILIZERS') initialCategories = FertilizersSortOrder;
            else if (department === 'PESTICIDES') initialCategories = PesticidesSortOrder;
            else if (department === 'SEEDS') initialCategories = SeedsSortOrder;

            // If a category filter is provided, only initialize those specific categories
            // Otherwise, initialize all from the sort order
            if (effectiveCategories && effectiveCategories.length > 0) {
                // Intersect requested categories with known sort order to respect user filter
                // If user requests a category NOT in sort order, it will be added by the loop below if data exists
                initialCategories = initialCategories.filter(c => effectiveCategories.includes(c));
            }

            initialCategories.forEach(cat => {
                counts[cat] = 0;
            });

            for (const license of licenses) {
                const relevantApps = license.applications.filter(a =>
                    !a.applicationForm.isDeleted &&
                    (!department || department === Department.ALL || a.applicationForm.department === department)
                );

                let keyToIncrement: string | null = null;

                for (const app of relevantApps) {
                    let currentKey = 'Unknown';
                    const appDept = app.applicationForm.department;

                    if (appDept === 'SEEDS') {
                        const level = app.applicationForm.level;
                        if (level === 'STATE') currentKey = 'CSL';
                        else if (level === 'DISTRICT') currentKey = 'DSL';
                        else currentKey = level;
                    } else if (appDept === 'FERTILIZERS') {
                        // Check for Retail License Type in License Data
                        const licenseData = license.licenseData as any;
                        const retailType = licenseData?.retailLicenseType;

                        if (retailType && ReverseRetailLicenseTypeMapping[retailType]) {
                            currentKey = ReverseRetailLicenseTypeMapping[retailType];
                        } else {
                            currentKey = app.applicationForm.subCategory;
                        }
                    } else {
                        // Fallback for other departments
                        currentKey = app.applicationForm.category || 'Other';
                    }

                    if (effectiveCategories && effectiveCategories.length > 0) {
                        if (effectiveCategories.includes(currentKey)) {
                            keyToIncrement = currentKey;
                            break;
                        }
                    } else {
                        keyToIncrement = currentKey;
                        break;
                    }
                }

                if (keyToIncrement) {
                    counts[keyToIncrement] = (counts[keyToIncrement] || 0) + 1;
                }
            }


            for (const l of filteredLegacyLicenses) {
                let currentKey = 'Unknown';
                const appDept = l.department;

                if (appDept === 'SEEDS') {
                    const level = l.level;
                    if (level === 'STATE') currentKey = 'CSL';
                    else if (level === 'DISTRICT') currentKey = 'DSL';
                    else currentKey = String(level);
                } else if (appDept === 'FERTILIZERS') {
                    const licenseData = l.licenseData as any;
                    const retailType = licenseData?.retailLicenseType;
                    if (retailType && ReverseRetailLicenseTypeMapping[retailType]) {
                        currentKey = ReverseRetailLicenseTypeMapping[retailType];
                    } else {
                        currentKey = l.subCategory || 'Other';
                    }
                } else if (appDept === 'PESTICIDES') {
                    currentKey = l.category;
                } else {
                    currentKey = l.subCategory || 'Other';
                }

                if (effectiveCategories && effectiveCategories.length > 0) {
                    if (effectiveCategories.includes(currentKey)) {
                        counts[currentKey] = (counts[currentKey] || 0) + 1;
                    }
                } else {
                    counts[currentKey] = (counts[currentKey] || 0) + 1;
                }
            }

            let resultData = Object.entries(counts).map(([name, count]) => ({ category: name, count }));

            if (department === 'FERTILIZERS') {
                resultData.sort((a, b) => {
                    const idxA = FertilizersSortOrder.indexOf(a.category);
                    const idxB = FertilizersSortOrder.indexOf(b.category);
                    // Items not in the list go to the end
                    const valA = idxA === -1 ? 999 : idxA;
                    const valB = idxB === -1 ? 999 : idxB;
                    return valA - valB;
                });
            } else if (department === 'PESTICIDES') {
                resultData.sort((a, b) => {
                    const idxA = PesticidesSortOrder.indexOf(a.category);
                    const idxB = PesticidesSortOrder.indexOf(b.category);
                    const valA = idxA === -1 ? 999 : idxA;
                    const valB = idxB === -1 ? 999 : idxB;
                    return valA - valB;
                });
            } else if (department === 'SEEDS') {
                resultData.sort((a, b) => {
                    const idxA = SeedsSortOrder.indexOf(a.category);
                    const idxB = SeedsSortOrder.indexOf(b.category);
                    const valA = idxA === -1 ? 999 : idxA;
                    const valB = idxB === -1 ? 999 : idxB;
                    return valA - valB;
                });
            }

            return {
                data: resultData
            };
        }
    });
}
export const statusReportToProcessApplications = async (filters: MISReportFilters, token: string): Promise<StatusReport> => {
    if (!token) throw new Error("Unauthorized");

    await preAuthorizeForAdminOrStaff(token);

    const { districtCode, subDivisionCode, mandalCode, daysToProcessApplication, searchText, department, page, limit } = filters;

    return setSystemRole(async (tx) => {
        const whereClause: Prisma.ApplicationWhereInput = {
            isDeleted: false,
            status: {
                in: [FormStatus.APPROVED, FormStatus.REJECTED, FormStatus.CANCELLED, FormStatus.RETURNED, FormStatus.SUBMITTED]
            }
        };

        if (department && department.toUpperCase() !== 'ALL') {
            whereClause.department = department.toUpperCase() as Department;
        }

        // Jurisdiction Filters
        let fieldToCheck = '';
        let codeToCheck = '';
        if (mandalCode) {
            fieldToCheck = 'mmc';
            codeToCheck = String(mandalCode);
        } else if (subDivisionCode) {
            fieldToCheck = 'subDivision';
            codeToCheck = subDivisionCode;
        } else if (districtCode) {
            fieldToCheck = 'district';
            codeToCheck = districtCode;
        }

        if (fieldToCheck && codeToCheck) {
            whereClause.AND = [
                {
                    OR: [
                        { formData: { path: ['saleAddress', fieldToCheck], equals: codeToCheck } },
                        { formData: { path: ['premisesAddress', fieldToCheck], equals: codeToCheck } },
                        { formData: { path: ['addressOfManufacturingUnit', fieldToCheck], equals: codeToCheck } },
                        { formData: { path: ['salePointAddress', 'address', fieldToCheck], equals: codeToCheck } },
                        { formData: { path: ['mainManufactureUnitDetails', fieldToCheck], equals: codeToCheck } },
                        { formData: { path: ['manufacturingAddress', fieldToCheck], equals: codeToCheck } },
                    ]
                }
            ];
        }

        // Search Text Filter & Days Filter Logic
        // If searchText OR daysToProcessApplication is provided, we must fallback to In-Memory Pagination
        // because we cannot efficiently filter by 'Firm Name' (JSON) or 'No of Days' (Computed) in the DB with Prisma.
        const requiresInMemoryPagination = Boolean(searchText || (daysToProcessApplication !== undefined && daysToProcessApplication !== null));

        // 1. Get Total Count (Only valid if we are doing DB pagination)
        let totalCount = 0;
        if (!requiresInMemoryPagination) {
            totalCount = await tx.application.count({ where: whereClause });
        }

        // 2. Fetch Data
        // If requiring matching, we fetch ALL relevant records (filtered by jurisdiction/dept) and filter/slice in memory.
        const applications = await tx.application.findMany({
            where: whereClause,
            include: {
                applicationForm: true,
                applicationStatuses: true
            },
            skip: (!requiresInMemoryPagination && page && limit) ? (page - 1) * limit : undefined,
            take: (!requiresInMemoryPagination && page && limit) ? limit : undefined,
            orderBy: { createdTimeStamp: 'desc' }
        });

        const data: reportData[] = applications.map(app => {
            let category = 'Unknown';

            // Category Logic
            if (app.department === 'SEEDS') {
                const level = app.applicationForm.level;
                if (level === 'STATE') {
                    category = 'CSL';
                } else if (level === 'DISTRICT') {
                    category = 'DSL';
                } else {
                    category = level;
                }
            } else if (app.department === 'FERTILIZERS') {
                // Check retail license type in formData
                const formData = app.formData as any;
                const retailType = formData?.retailLicenseType;

                if (retailType && ReverseRetailLicenseTypeMapping[retailType]) {
                    category = ReverseRetailLicenseTypeMapping[retailType];
                } else {
                    category = app.applicationForm.subCategory;
                }
            } else {
                category = app.applicationForm.category || 'Other';
            }

            // Calculate No of Days
            let totalDays = 0;
            if (app.applicationStatuses && app.applicationStatuses.length > 0) {
                totalDays = app.applicationStatuses.reduce((acc, status) => {
                    if (status.createdTimeStamp && status.updatedTimeStamp) {
                        const start = new Date(status.createdTimeStamp);
                        const end = new Date(status.updatedTimeStamp);
                        const diffTime = Math.abs(end.getTime() - start.getTime());
                        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                        return acc + diffDays;
                    }
                    return acc;
                }, 0);
            }

            return {
                applicationId: app.id,
                category,
                firmName: extractFirmName(app.formData) || '',
                referenceNumber: app.referenceNo || '',
                noOfDays: totalDays,
                status: app.status as unknown as SharedFormStatus
            };
        });

        let filteredData = data;

        // Apply In-Memory Filters if needed
        if (requiresInMemoryPagination) {
            // Filter by daysToProcessApplication
            if (daysToProcessApplication !== undefined && daysToProcessApplication !== null) {
                filteredData = filteredData.filter(item => item.noOfDays >= daysToProcessApplication);
            }

            // Filter by Search Text
            if (searchText) {
                const lowerSearch = searchText.toLowerCase();
                filteredData = filteredData.filter(item =>
                    (item.category && item.category.toLowerCase().includes(lowerSearch)) ||
                    (item.firmName && item.firmName.toLowerCase().includes(lowerSearch)) ||
                    (item.referenceNumber && item.referenceNumber.toLowerCase().includes(lowerSearch)) ||
                    (item.status && String(item.status).toLowerCase().includes(lowerSearch))
                );
            }

            // Update Total Count based on filtered results
            totalCount = filteredData.length;

            // Apply Pagination in Memory
            if (page && limit) {
                const startIndex = (page - 1) * limit;
                filteredData = filteredData.slice(startIndex, startIndex + limit);
            }
        }

        if (department === 'FERTILIZERS') {
            filteredData.sort((a, b) => {
                const idxA = FertilizersSortOrder.indexOf(a.category);
                const idxB = FertilizersSortOrder.indexOf(b.category);
                const valA = idxA === -1 ? 999 : idxA;
                const valB = idxB === -1 ? 999 : idxB;
                return valA - valB;
            });
        } else if (department === 'PESTICIDES') {
            filteredData.sort((a, b) => {
                const idxA = PesticidesSortOrder.indexOf(a.category);
                const idxB = PesticidesSortOrder.indexOf(b.category);
                const valA = idxA === -1 ? 999 : idxA;
                const valB = idxB === -1 ? 999 : idxB;
                return valA - valB;
            });
        } else if (department === 'SEEDS') {
            filteredData.sort((a, b) => {
                const idxA = SeedsSortOrder.indexOf(a.category);
                const idxB = SeedsSortOrder.indexOf(b.category);
                const valA = idxA === -1 ? 999 : idxA;
                const valB = idxB === -1 ? 999 : idxB;
                return valA - valB;
            });
        }

        return {
            data: filteredData,
            totalCount
        };
    });
}


export async function getApplicationStatusCounts(filters: MISReportFilters, token: string): Promise<TotalApplications[]> {
    if (!token) throw new Error("Unauthorized");

    await preAuthorizeForAdminOrStaff(token);
    const { category, department } = filters;

    return setSystemRole(async (tx) => {
        const latestStatusMap = await fetchLatestApplicationStatuses(tx, filters);
        const grouped: Record<string, TotalApplications> = {};

        // Initialize grouped with 0 for all categories in the SortOrder
        let initialCategories: string[] = [];
        if (department === 'FERTILIZERS') initialCategories = FertilizersSortOrder;
        else if (department === 'PESTICIDES') initialCategories = PesticidesSortOrder;
        else if (department === 'SEEDS') initialCategories = SeedsSortOrder;

        if (category && category.length > 0) {
            initialCategories = initialCategories.filter(c => category.includes(c));
        }

        initialCategories.forEach(catKey => {
            grouped[catKey] = {
                category: catKey,
                applied: 0,
                sanctioned: 0,
                returned: 0,
                rejected: 0,
                inProcess: 0
            };
        });

        for (const status of latestStatusMap.values()) {
            const app = status.application;
            const catKey = determineApplicationCategory(app);

            // In-Memory Category Filter
            if (category && category.length > 0 && !category.includes(catKey)) {
                continue;
            }

            if (!grouped[catKey]) {
                grouped[catKey] = {
                    category: catKey,
                    applied: 0,
                    sanctioned: 0,
                    returned: 0,
                    rejected: 0,
                    inProcess: 0
                };
            }

            const stats = grouped[catKey];
            const currentStatus = mapToMISStatus(JSON.parse(JSON.stringify(status.actionTaken)));

            if (currentStatus === MISStatus.SANCTIONED) {
                stats.sanctioned++;
            } else if (currentStatus === MISStatus.RETURNED) {
                stats.returned++;
            } else if (currentStatus === MISStatus.REJECTED) {
                stats.rejected++;
            } else if (currentStatus === MISStatus.IN_PROCESS) {
                stats.inProcess++;
            }

            if (currentStatus) {
                stats.applied++;
            }
        }

        const results = Object.values(grouped);

        if (department === 'FERTILIZERS') {
            results.sort((a, b) => {
                const idxA = FertilizersSortOrder.indexOf(a.category);
                const idxB = FertilizersSortOrder.indexOf(b.category);
                const valA = idxA === -1 ? 999 : idxA;
                const valB = idxB === -1 ? 999 : idxB;
                return valA - valB;
            });
        } else if (department === 'PESTICIDES') {
            results.sort((a, b) => {
                const idxA = PesticidesSortOrder.indexOf(a.category);
                const idxB = PesticidesSortOrder.indexOf(b.category);
                const valA = idxA === -1 ? 999 : idxA;
                const valB = idxB === -1 ? 999 : idxB;
                return valA - valB;
            });
        } else if (department === 'SEEDS') {
            results.sort((a, b) => {
                const idxA = SeedsSortOrder.indexOf(a.category);
                const idxB = SeedsSortOrder.indexOf(b.category);
                const valA = idxA === -1 ? 999 : idxA;
                const valB = idxB === -1 ? 999 : idxB;
                return valA - valB;
            });
        }
        console.log(results, 'results222222222');
        return results;
    });
}

/**
 * Fetches detailed application records based on status and other filters.
 */
export async function getApplicationsByStatusDetail(filters: MISReportFilters, token: string): Promise<{ data: TotalApplicationsDetails[], meta: { total: number, page: number, limit: number } }> {
    if (!token) throw new Error("Unauthorized");

    await preAuthorizeForAdminOrStaff(token);
    const { category, misStatus, page = 1, limit = 10, searchText } = filters;

    return setSystemRole(async (tx) => {
        const latestStatusMap = await fetchLatestApplicationStatuses(tx, filters);

        // 1. Identify valid items (filtering by Category, Status, and available Search fields)
        type ValidItem = { status: any; app: any; };
        const validItems: ValidItem[] = [];

        for (const status of latestStatusMap.values()) {
            const app = status.application;
            const catKey = determineApplicationCategory(app);

            // Category Filter
            if (category && category.length > 0 && !category.includes(catKey)) {
                continue;
            }

            const currentStatus = mapToMISStatus(JSON.parse(JSON.stringify(status.actionTaken)));
            if (!currentStatus) continue;

            const isMatch = misStatus && misStatus.length > 0
                ? misStatus.some(s => s === currentStatus || s === MISStatus.APPLIED)
                : true;

            if (!isMatch) continue;


            // Note: We cannot search by Firm Name directly here as fetching FormData for all records causes memory crashes.
            // We'll filter by ReferenceNo and Officer here, and then do a chunked check for FirmName below.
            // Initial filter: if match OR if NO match, we still keep candidates for FirmName check.
            validItems.push({ status, app });
        }

        // Global Search with Chunking to prevent Memory Crash
        let filteredItems = validItems;
        if (searchText) {
            const search = searchText.toLowerCase().trim();
            const idsToCheck: string[] = [];
            const keptIds = new Set<string>();

            // 1. identify items that match efficiently or need DB check
            for (const item of validItems) {
                const app = item.app;
                const status = item.status;
                const refNo = (app.referenceNo || '').toLowerCase();
                const officerName = ((status as any).processedBy?.name || '').toLowerCase();

                if (refNo.includes(search) || officerName.includes(search)) {
                    keptIds.add(app.id);
                } else {
                    idsToCheck.push(app.id);
                }
            }

            // 2. Check the rest in chunks
            const chunkSize = 200;
            for (let i = 0; i < idsToCheck.length; i += chunkSize) {
                const chunkIds = idsToCheck.slice(i, i + chunkSize);
                const chunkData = await tx.application.findMany({
                    where: { id: { in: chunkIds } },
                    select: { id: true, formData: true }
                });

                for (const d of chunkData) {
                    const formData = d.formData as any;
                    const companyName = formData?.applicantDetails?.companyName ||
                        formData?.firmDetails?.firmName ||
                        formData?.firmName ||
                        formData?.businessDetails?.nameOfConcern ||
                        formData?.nonFumigationFirmDetails?.firmName ||
                        formData?.fumigationFirmDetails?.firmName ||
                        formData?.insecticideFirmDetails?.firmName ||
                        formData?.applicant?.companyName ||
                        formData?.nocDetails?.firmName || '';

                    if (companyName.toLowerCase().includes(search)) {
                        keptIds.add(d.id);
                    }
                }
            }

            filteredItems = validItems.filter(item => keptIds.has(item.app.id));
        }

        // 2. Pagination
        const total = filteredItems.length;
        const startIndex = (page - 1) * limit;
        const endIndex = startIndex + limit;
        const pagedItems = filteredItems.slice(startIndex, endIndex);

        // 3. Fetch Heavy Data (FormData) ONLY for paginated items
        const pagedAppIds = pagedItems.map(i => i.app.id);

        const details = await tx.application.findMany({
            where: { id: { in: pagedAppIds } },
            select: {
                id: true,
                formData: true,
                referenceNo: true,
                createdTimeStamp: true,
                updatedTimeStamp: true,
                license: { select: { licenseNumber: true } },
                existingLicenseId: true,
                applicant: { select: { mobileNumber: true } }
            }
        });

        const detailsMap = new Map(details.map(d => [d.id, d]));
        const results: TotalApplicationsDetails[] = [];

        for (const item of pagedItems) {
            const detail = detailsMap.get(item.app.id);
            if (!detail) continue;

            const formData = detail.formData as any;

            const companyName = formData?.applicantDetails?.companyName ||
                formData?.firmDetails?.firmName ||
                formData?.firmName ||
                formData?.businessDetails?.nameOfConcern ||
                formData?.nonFumigationFirmDetails?.firmName ||
                formData?.fumigationFirmDetails?.firmName ||
                formData?.insecticideFirmDetails?.firmName ||
                formData?.applicant?.companyName ||
                formData?.nocDetails?.firmName || 'N/A';

            const officer = (item.status as any).processedBy?.name || 'N/A';

            const district = formData?.premisesAddress?.district ||
                formData?.addressOfManufacturingUnit?.district ||
                formData?.saleAddress?.district ||
                formData?.salePointAddress?.district ||
                formData?.salePointAddress?.address?.district ||
                formData?.manufacturingAddress?.district ||
                formData?.mainManufactureUnitDetails?.district || 'N/A';

            const subdivision = formData?.premisesAddress?.subDivision ||
                formData?.addressOfManufacturingUnit?.subDivision ||
                formData?.saleAddress?.subDivision ||
                formData?.salePointAddress?.subDivision ||
                formData?.salePointAddress?.address?.subDivision ||
                formData?.manufacturingAddress?.subDivision ||
                formData?.mainManufactureUnitDetails?.subDivision || 'N/A';

            const mmc = formData?.premisesAddress?.mmc ||
                formData?.addressOfManufacturingUnit?.mmc ||
                formData?.saleAddress?.mmc ||
                formData?.salePointAddress?.mmc ||
                formData?.salePointAddress?.address?.mmc ||
                formData?.manufacturingAddress?.mmc ||
                formData?.mainManufactureUnitDetails?.mmc || 'N/A';

            results.push({
                applicationId: detail.id || 'N/A',
                referenceNumber: detail.referenceNo || 'N/A',
                firmName: companyName,
                licenseNumber: detail.license?.licenseNumber || detail?.existingLicenseId || 'N/A',
                officer: officer,
                district: district,
                subdivision: subdivision,
                mmc: mmc,
                submittedDate: detail.createdTimeStamp,
                lastUpdatedDate: detail.updatedTimeStamp || detail.createdTimeStamp,
                mobileNumber: detail.applicant?.mobileNumber || 'N/A'
            });
        }

        return {
            data: results,
            meta: {
                total,
                page,
                limit
            }
        };
    });
}


