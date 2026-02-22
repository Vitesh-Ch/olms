'use server';
import {
    Department,
    DashboardStats,
    DailyDelayData,
    ApplicationDetail,
    ApplicationFullDetail,
    ApprovalDetail,
    DelayApplicationCount,
    DelayMonitoringData,
    DelayMonitoringSummary,
    TopSeedsCompany,
    DelayType,
    DelayApplication,
} from './types';
import { FormStatus, Prisma } from '@prisma/client';
import { prisma } from '../../../lib/prisma';
import { differenceInDays, endOfMonth, startOfMonth } from 'date-fns';
import {
    mockDelayAnalysis,
    mockTopCompanies,
    mockApprovals,
    mockInspections,
    mockInventory,
    mockRejections,
    mockDailyDelayData,
} from './mockData';
import {
    AmendmentApplicationType,
    ApplicationFormDataType,
    InspectionReportType,
    RenewalType,
    SeedsFormDataType,
} from '@/sharedinterfaces/seeds/seedsTypes';
import { getDistrictName, getMandalName, getVillageName, toTitle } from '@/components/utils/helpers';
import { preAuthorizeAdmin, preAuthorizeForAdminOrStaff } from '../admin/authorizeAdmin';
import { ApplicationForm, WorkFlow } from '@/sharedinterfaces/applicationForm/applicationForm.interface';
import { Category } from '@/sharedutilities/enum/category';
import { SubCategory } from '@/sharedutilities/enum/type';
import { SeedsDistrictFormData } from '@/sharedinterfaces/seeds/district/seedsDistrictFormData';
import { SeedsStateNotifiedFormData } from '@/sharedinterfaces/seeds/state/seedsStateNotifiedFormData';
import { SeedsStateNonNotifiedFormData } from '@/sharedinterfaces/seeds/state/seedsStateNonNotifiedFormData';
import { SeedsStateBothFormData } from '@/sharedinterfaces/seeds/state/both/seedsStateBothFormData.interface';
import { FertilizersManufacturingFLicenseFormData } from '@/sharedinterfaces/fertilizers/manufacturing/fertilizerManufacturingFLicenseFormData';
import { FertilizersManufacturingA2LicenseFormData } from '@/sharedinterfaces/fertilizers/manufacturing/FertilizersManufacturingA2LicenseFormData';
import { FertilizersWholesaleFormData } from '@/sharedinterfaces/fertilizers/wholesale/fertilizersWholesaleFormData.interface';
import { FertilizersRetailFormData } from '@/sharedinterfaces/fertilizers/retail/fertilizersRetailFormData.interface';
import { ApPesticideMarketingOwnProductsFormData } from '@/sharedinterfaces/pesticides/marketing/own-products-AP/ApPesticideMarketingOwnProductsFormData.interface';
import { NonApPesticidesMarketingOwnProductsFormData } from '@/sharedinterfaces/pesticides/marketing/own-products-non-AP/nonApPesticidesMarketingOwnProductsFormData.interface';
import { PesticideMarketingByOthersFormData } from '@/sharedinterfaces/pesticides/marketing/own-products-marketing-by-others/PesticideMarketingByOthersFormData.interface';
import { PesticideCoMarketingFormData } from '@/sharedinterfaces/pesticides/marketing/co-marketing/PesticideCoMarketingFormData.interface';
import { ApplicationStatus } from '@/sharedinterfaces/applicationStatus/applicationStatus.interface';
import { findApplicationStatusesByApplicationIds } from '../applicationStatus/applicationStatus';
import { Staff } from '@/sharedinterfaces/staff/staff.interface';
import { getStaffByStaffId, getStaffByStaffIds } from '../staff/staff';
import { ApplicationStageStatus } from '@/sharedutilities/enum/applicationStageStatus';
import { findApplicationFormsByApplicationIds } from '../applicationForm/applicationForm';
import { findApplicationsByIds } from '../application/application';
import { Application } from '@/sharedinterfaces/application/Application.interface';
import { trackStaffApprovalHistory } from '@/actions/applicationStatus/applicationStatus';
import { setSessionVariablesForSystem, setSystemRole } from '../utils/rls/setSessionVariables';
import { Document } from '@/sharedinterfaces/document/document.interface';
import { Address } from '@/sharedinterfaces/address/address.interface';
import { getApplicantById } from '../applicant/applicant';

interface UploadedDocument {
    id: string;
    name: string;
    type: string;
    uploadDate: string;
    status: string;
    size: string;
    format: string;
    url: string;
}

export async function getDashboardStats(department: Department = Department.ALL, token: string): Promise<DashboardStats> {
    return setSystemRole(async (tx) => {
        const departments =
            department === Department.ALL ? [Department.SEEDS, Department.FERTILIZERS, Department.PESTICIDES] : [department];

        const applicationsOverview = [];
        let filteredCompanies = mockTopCompanies;
        let filteredApprovals = mockApprovals;

        for (const dept of departments) {
            // ✅ Pass tx into your service functions if they use Prisma
            const counts = await getApplicationCounts(dept, token ?? '', tx);
            const metrics = await getApprovalMetrics(dept, tx);

            applicationsOverview.push({
                department: dept,
                totalApplications: counts.total,
                inProgress: counts.inProgress, // Combine inProgress and onHold for the overview card
                approved: counts.approved,
                onHold: counts.onHold,
                rejected: counts.rejected,
                returned: counts.returned,
                avgIssuanceTime: metrics.avgApprovalDays,
                longestPendingTime: metrics.longestApprovalDays,
            });
        }

        // Dummy/mock data logic stays the same
        if (department !== Department.ALL) {
            filteredCompanies = mockTopCompanies.filter((item) => item.department === department).slice(0, 5);
            filteredApprovals = mockApprovals.filter((item) => item.department === department);
        } else {
            const seedsCompanies = mockTopCompanies.filter((item) => item.department === Department.SEEDS).slice(0, 2);
            const fertilizersCompanies = mockTopCompanies
                .filter((item) => item.department === Department.FERTILIZERS)
                .slice(0, 2);
            const pesticidesCompanies = mockTopCompanies.filter((item) => item.department === Department.PESTICIDES).slice(0, 1);
            filteredCompanies = [...seedsCompanies, ...fertilizersCompanies, ...pesticidesCompanies];
        }

        return {
            applicationsOverview,
            delayAnalysis: mockDelayAnalysis,
            topCompanies: filteredCompanies,
            approvals: filteredApprovals,
            inspections: mockInspections,
            inventory: mockInventory,
            rejections: mockRejections,
        };
    });
}

export async function getApplicationCounts(
    dept: Department,
    token: string,
    db: Prisma.TransactionClient | typeof prisma = prisma // default to prisma
) {
    await preAuthorizeAdmin(token);

    const whereCondition = {
        isDeleted: false,
        applicationForm: {
            department: dept,
        },
    };

    // Basic counts
    const [inProgress, approved, rejected, returned] = await Promise.all([
        db.application.count({ where: { ...whereCondition, status: FormStatus.SUBMITTED } }),
        db.application.count({ where: { ...whereCondition, status: FormStatus.APPROVED } }),
        db.application.count({ where: { ...whereCondition, status: FormStatus.REJECTED } }),
        db.application.count({ where: { ...whereCondition, status: FormStatus.RETURNED } }),
    ]);

    // "On hold" calculation
    const submittedApplications = await db.application.findMany({
        where: { ...whereCondition, status: FormStatus.SUBMITTED },
        select: { id: true },
    });

    let onHold = 0;

    if (submittedApplications.length > 0) {
        const applicationIds = submittedApplications.map((app) => app.id);

        const applicationStatuses = await findApplicationStatusesByApplicationIds(applicationIds);
        if (!applicationStatuses) {
            throw new Error('Application not found');
        }
        if (applicationStatuses?.length > 0) {
            const cutoffDate = new Date();
            cutoffDate.setDate(cutoffDate.getDate() - 2);

            const onHoldStatuses = applicationStatuses.filter((status: any) => {
                const isPending = status?.status === 'PENDING';
                const isOlderThanTwoDays = status.createdTimeStamp && status.createdTimeStamp < cutoffDate;
                return isPending && isOlderThanTwoDays;
            });

            const onHoldApplicationIds = new Set(onHoldStatuses.map((status: any) => status.applicationId));
            onHold = onHoldApplicationIds.size;
        }
    }

    return {
        total: inProgress + approved + rejected + returned,
        inProgress,
        approved,
        onHold,
        rejected,
        returned,
    };
}

export async function getApprovalMetrics(dept: Department, tx?: any) {
    const whereCondition = {
        isDeleted: false,
        applicationForm: {
            department: dept,
        },
    };

    const approvedApplications = await prisma.application.findMany({
        where: { ...whereCondition, status: FormStatus.APPROVED },
        select: { createdTimeStamp: true, updatedTimeStamp: true },
    });

    let avgApprovalDays = 0;
    let longestApprovalDays = 0;

    if (approvedApplications.length > 0) {
        const validApplications = approvedApplications.filter((app) => app.createdTimeStamp && app.updatedTimeStamp);
        if (validApplications.length > 0) {
            const approvalTimes = validApplications.map((app) => ({
                app,
                days: differenceInDays(app.updatedTimeStamp!, app.createdTimeStamp!),
            }));
            const earliestCreated = new Date(Math.min(...validApplications.map((app) => app.createdTimeStamp!.getTime())));
            const latestApproved = new Date(Math.max(...validApplications.map((app) => app.updatedTimeStamp!.getTime())));
            const overallDays = differenceInDays(latestApproved, earliestCreated);
            avgApprovalDays = parseFloat((overallDays / validApplications.length).toFixed(2));
            longestApprovalDays = approvalTimes.reduce((max, current) => (current.days > max.days ? current : max)).days;
        }
    }

    return { avgApprovalDays, longestApprovalDays };
}

export async function getDailyDelayData(month: string, year: string): Promise<DailyDelayData[]> {
    await new Promise((resolve) => setTimeout(resolve, 200));
    const key = `${month}-${year}`;
    const data = mockDailyDelayData[key];

    return data || [];
}

export async function getApplicationDetails(
    department: Department = Department.ALL,
    status?: FormStatus | 'ALL',
    district?: string,
    token?: string
): Promise<ApplicationDetail[]> {
    // Optional: Validate admin token if provided
    if (token) {
        console.log(token, "jashgdjhasgdjhsgdhjsagdas")
        try {
            await preAuthorizeAdmin(token);
            console.log(token, "1")
        } catch (error) {
            throw new Error('Unauthorized: Invalid admin token');
        }
    }

    try {
        // Build the where condition for the query
        const whereCondition: any = {
            isDeleted: false,
        };

        // Add debugging to understand the issue
        console.log('Query conditions:', JSON.stringify(whereCondition, null, 2));

        // Filter by department if not ALL
        if (department !== Department.ALL) {
            whereCondition.department = department;
        }

        // Filter by status if provided and not ALL
        if (status && status !== 'ALL') {
            whereCondition.status = status;
        } else {
            whereCondition.status = {
                not: 'IN_PROGRESS',
            };
        }

        // Filter by district if provided and not ALL
        if (district && district !== 'ALL') {
            whereCondition.OR = [
                { formData: { path: ['premisesAddress', 'district'], equals: district } },
                { formData: { path: ['addressOfManufacturingUnit', 'district'], equals: district } },
                { formData: { path: ['saleAddress', 'district'], equals: district } },
                { formData: { path: ['salePointAddress', 'district'], equals: district } },
                { formData: { path: ['manufacturingAddress', 'district'], equals: district } },
            ];
        }

        // Fetch applications from the database
        // Note: We exclude applicant field to avoid Prisma errors when applicant data is corrupted
        // We'll get company name from formData instead
        // Start with a minimal query to isolate the issue
        // If the main query fails due to data corruption, we fall back to a basic query
        let applications: any[];
        try {
            applications = await prisma.application.findMany({
                where: whereCondition,
                select: {
                    id: true,
                    referenceNo: true,
                    status: true,
                    createdTimeStamp: true,
                    updatedTimeStamp: true,
                    formData: true,
                    applicationForm: {
                        select: {
                            department: true,
                            category: true,
                            name: true,
                        },
                    },
                    applicationStatuses: {
                        select: {
                            applicationId: true,
                            // verificationData: true, // Removed to avoid fetching large JSON
                            status: true,
                            processedById: true,
                            createdTimeStamp: true,
                            updatedTimeStamp: true,
                        },
                        orderBy: {
                            createdTimeStamp: 'desc',
                        },
                    },
                },
            });
        } catch (prismaError) {
            console.error('Prisma query failed:', prismaError);
            // Try a simpler query as fallback to get basic application data
            // This handles cases where the database has corrupted relationship data
            applications = await prisma.application.findMany({
                where: whereCondition,
                select: {
                    id: true,
                    referenceNo: true,
                    status: true,
                    createdTimeStamp: true,
                    updatedTimeStamp: true,
                    formData: true,
                },
            });
            console.log('Fallback query succeeded, applications found:', applications.length);
        }
        console.log(applications, "applicationsapplicationsapplications")
        // Only fetch application statuses if we have the full query result
        let applicationStatuses: ApplicationStatus[] = [];
        let applicationStatusesMap: Map<string, ApplicationStatus[]> = new Map<string, ApplicationStatus[]>();
        let staffIds: string[] = [];
        let staffList: Staff[] = [];
        let staffMap: Map<string, Staff> = new Map<string, Staff>();

        // Check if we have the full query result with applicationStatuses
        if (applications.length > 0 && 'applicationStatuses' in applications[0]) {
            applicationStatuses = JSON.parse(
                JSON.stringify(await findApplicationStatusesByApplicationIds(applications.map((app) => app.id)))
            );
            console.log(applicationStatuses, "applicationStatusesapplicationStatuses")
            applicationStatuses?.forEach((app) => {
                if (applicationStatusesMap.has(app.applicationId)) {
                    applicationStatusesMap.get(app.applicationId)?.push(app);
                } else {
                    applicationStatusesMap.set(app.applicationId, [app]);
                }
            });
            staffIds = Array.from(
                new Set<string>(
                    applicationStatuses?.map((app) => app.processedById)?.filter((id): id is string => id != null) // Ensure only non-null/undefined IDs are included
                )
            );
            staffList = JSON.parse(JSON.stringify(await getStaffByStaffIds(staffIds)));
            staffMap = new Map<string, Staff>(staffList?.map((staff) => [staff.id ?? '', staff]));
        } else {
            console.log('Using fallback query - skipping application statuses and staff data');
        }
        return applications.map((app) => {
            let staffName = '';
            const formData = app.formData as unknown as ApplicationFormDataType;

            // Handle case where applicationStatuses might be missing due to fallback query
            let applicationStatusesList: ApplicationStatus[] | undefined;
            if ('applicationStatuses' in app && app.applicationStatuses) {
                applicationStatusesList = applicationStatusesMap.get(app.id);
            }

            if (applicationStatusesList && staffMap.size > 0) {
                const pendingApplicationStatus = applicationStatusesList.find(
                    (status) => status.status === ApplicationStageStatus.PENDING
                );
                if (pendingApplicationStatus) {
                    staffName = staffMap.get(pendingApplicationStatus.processedById ?? '')?.name ?? 'UnAssigned';
                } else {
                    const latestCompletedApplication =
                        applicationStatusesList.length > 0
                            ? applicationStatusesList.reduce((latest, current) => {
                                const currentTime = current.updatedTimeStamp ? new Date(current.updatedTimeStamp) : new Date(0);
                                const latestTime = latest.updatedTimeStamp ? new Date(latest.updatedTimeStamp) : new Date(0);
                                return currentTime > latestTime ? current : latest;
                            }, applicationStatusesList[0])
                            : null;
                    if (latestCompletedApplication) {
                        staffName = staffMap.get(latestCompletedApplication.processedById ?? '')?.name ?? 'UnAssigned';
                    }
                }
            } else {
                staffName = 'N/A';
            }

            return {
                id: app.id || 'Unknown ID',
                referenceNo: app.referenceNo || 'N/A',
                // Company name fallback logic: extract from form data since applicant field is excluded
                companyName:
                    (formData as any)?.firmDetails?.firmName ||
                    (formData as any)?.firmName ||
                    (formData as any)?.businessDetails?.nameOfConcern ||
                    (formData as any)?.nonFumigationFirmDetails?.firmName ||
                    (formData as any)?.fumigationFirmDetails?.firmName ||
                    (formData as any)?.insecticideFirmDetails?.firmName ||
                    (formData as any)?.applicant?.companyName ||
                    (formData as any)?.applicant?.fullName ||
                    'Unknown Company',
                productName: (formData as any)?.productName || app.applicationForm?.name || 'Unknown Product',
                category: app.applicationForm?.category || 'Unknown Category',
                status: app.status || FormStatus.IN_PROGRESS,
                officer: staffName ?? 'UnAssigned',
                district:
                    (formData as any)?.premisesAddress?.district ||
                    (formData as any)?.addressOfManufacturingUnit?.district ||
                    (formData as any)?.saleAddress?.district ||
                    (formData as any)?.salePointAddress?.district ||
                    (formData as any)?.manufacturingAddress?.district ||
                    'Unknown',
                daysInProcess: app.createdTimeStamp
                    ? differenceInDays(app.updatedTimeStamp || new Date(), app.createdTimeStamp)
                    : 0,
                applicationDate: app.createdTimeStamp?.toISOString().split('T')[0] || '',
                lastUpdated: app.updatedTimeStamp?.toISOString().split('T')[0] || '',
                department: app.applicationForm?.department || Department.ALL,
            };
        });
    } catch (error) {
        console.error('Error fetching application details:', error);

        // Add more detailed error logging
        if (error instanceof Error) {
            console.error('Error name:', error.name);
            console.error('Error message:', error.message);
            console.error('Error stack:', error.stack);
        }

        // Check if it's a Prisma error
        if (error && typeof error === 'object' && 'code' in error) {
            console.error('Prisma error code:', (error as any).code);
            console.error('Prisma error meta:', (error as any).meta);
        }

        throw new Error('Failed to fetch application details');
    } finally {
        await prisma.$disconnect();
    }
}
function extractObjectsWithKeys(json: any): Document[] {
    const requiredKeys = ['id', 'name', 'url'];
    const result: Document[] = [];
    // console.log(json,'jsonjson');
    function traverse(obj: any) {
        if (!obj || typeof obj !== 'object') {
            return;
        }
        if (requiredKeys.every((key) => key in obj)) {
            result.push({
                id: obj.id,
                name: obj.name,
                url: obj.url,
                label: obj.label,
            });
        }
        for (const key in obj) {
            if (Array.isArray(obj[key])) {
                obj[key].forEach((item: any) => traverse(item));
            } else if (typeof obj[key] === 'object' && obj[key] !== null) {
                traverse(obj[key]);
            }
        }
    }

    traverse(json);
    return result;
}
export async function getApplicationDetailById(id: string, token?: string): Promise<ApplicationFullDetail | null> {
    if (token) {
        await preAuthorizeForAdminOrStaff(token);
    }

    try {
        const application = await prisma.application.findUnique({
            where: { id, isDeleted: false },
            include: {
                applicationForm: true,
                jurisdiction: true,
            },
        });

        if (!application) {
            return null;
        }

        const formData = JSON.parse(JSON.stringify(application.formData)) as ApplicationFormDataType;
        const amendmentData = application.amendmentData as unknown as AmendmentApplicationType | undefined;
        const renewalData = application.renewalData as unknown as RenewalType | undefined;
        const reportsData = application.reportsData as InspectionReportType[] | undefined;

        // Basic fields
        const companyName = formData.applicantDetails.companyName;
        let productName = application.applicationForm?.name || 'Unknown Product';
        if ('productName' in formData) {
            productName = (formData as any).productName || productName;
        } else if ('products' in formData) {
            productName = (formData as any).products?.[0]?.name || productName;
        }
        const category = application.applicationForm?.category || 'Unknown';
        const status = application.status;
        let officer = 'Unassigned';
        if ('officer' in formData) {
            officer = (formData as any).officer;
        }
        let district = application.jurisdiction?.districtCode || 'Unknown';
        if (district === 'Unknown') {
            const possibleDistricts = [
                (formData as any)?.premisesAddress?.district,
                (formData as any)?.addressOfManufacturingUnit?.district,
                (formData as any)?.saleAddress?.district,
                (formData as any)?.salePointAddress?.district,
                (formData as any)?.manufacturingAddress?.district,
            ].filter(Boolean);
            district = possibleDistricts[0] || 'Unknown';
        }
        const applicationDate =
            application.createdTimeStamp?.toISOString().split('T')[0] || new Date().toISOString().split('T')[0];
        const lastUpdated = application.updatedTimeStamp?.toISOString().split('T')[0] || applicationDate;
        const daysInProcess = application.createdTimeStamp ? differenceInDays(new Date(), application.createdTimeStamp) : 0;

        // console.log('application in getApplicationDetailById', application);
        // Insight
        const insight = {
            applicationNumber: application.referenceNo || application.id,
            submissionDate: applicationDate,
            applicantType: application.applicationForm.name ? 'Private Company' : 'Individual',
            licenseType: application.applicationForm?.type || 'Unknown License',
            validityPeriod: renewalData ? 'Renewal' : '5 Years',
            fees: {
                amount: (formData as any)?.challanDetails?.amount || 0,
                challanDate: (formData as any)?.challanDetails?.challanDate || new Date(),
                paymentStatus: (formData as any)?.challanDetails?.paymentStatus || 'N/A',
                challanNo: (formData as any)?.challanDetails?.challanNo || 'N/A',
                challanType: (formData as any)?.challanDetails?.challanType || 'N/A',
            },
            contact: {
                primaryContact: formData.applicantDetails?.fullName || 'Unknown',
                phone: (formData as SeedsFormDataType).applicantDetails.mobileNumber || 'Unknown',
                email: (formData as SeedsFormDataType).applicantDetails.emailID || 'Unknown',
                address: getApplicantAddress(formData, application.applicationForm as unknown as ApplicationForm) || 'Unknown',
            },
            businessDetails: {
                firmName:
                    (formData as any)?.firmDetails?.firmName ||
                    (formData as any)?.businessDetails?.nameOfConcern ||
                    (formData as any)?.mainManufacturingUnitWithinAp?.firmName ||
                    (formData as any)?.mainManufactureUnitDetails?.firmName ||
                    (formData as any)?.manufactureUnitDetail?.firmName ||
                    (formData as any)?.nonFumigationFirmDetails?.firmName ||
                    (formData as any)?.insecticideFirmDetails?.firmName ||
                    (formData as any)?.fumigationFirmDetails?.firmName ||
                    (formData as any)?.nocDetails?.firmName ||
                    '',
                firmType: toTitle((formData as any)?.firmDetails?.firmType || ''),
                firmCapacity: toTitle((formData as any)?.firmDetails?.firmCapacity || ''),
                gstNumber: (formData as any).applicantDetails.gstNumber || 'N/A',
                panNumber: (formData as any).applicantDetails.panNumber || 'N/A',
            },
        };

        // Flow
        const applicationStatuses = await trackStaffApprovalHistory(application.id, token ?? '');
        console.log('applicationStatuses', applicationStatuses);
        // const workflow = JSON.parse(JSON.stringify(application.applicationForm?.flowConfig)) as WorkFlow;
        // let currentStageIndex = 0;
        // if (status === FormStatus.APPROVED) {
        //     currentStageIndex = workflow?.steps.length || 0;
        // } else if (status === FormStatus.IN_PROGRESS) {
        //     currentStageIndex = Math.floor((workflow?.steps.length || 0) / 2);
        // }
        // const stages = (workflow?.steps || []).map((step, index) => {
        //     const stageStatus = index < currentStageIndex ? 'COMPLETED' : index === currentStageIndex ? 'IN_PROGRESS' : 'PENDING';
        //     const stageDate =
        //         stageStatus === 'PENDING'
        //             ? null
        //             : new Date(application.createdTimeStamp?.getTime() + index * 86400000 * 3).toISOString().split('T')[0];
        //     return {
        //         id: index + 1,
        //         name: `${step.stepNumber}: ${step.designation}`,
        //         status: stageStatus,
        //         date: stageDate,
        //         officer: step.designation || 'System',
        //         duration: stageStatus !== 'PENDING' ? Math.max(1, index + 1) : 0,
        //         remarks:
        //             stageStatus === 'COMPLETED'
        //                 ? 'Completed successfully'
        //                 : stageStatus === 'IN_PROGRESS'
        //                     ? 'In progress'
        //                     : 'Pending',
        //     };
        // });
        // const flow = {
        //     currentStage: currentStageIndex + 1,
        //     stages,
        // };
        // Products - Department-specific
        let products: ApplicationFullDetail['products'] = [];
        if (application.department === Department.SEEDS) {
            const seedsData = formData as SeedsFormDataType;
            if ('varieties' in seedsData || 'products' in seedsData) {
                products = (seedsData as any).products || (seedsData as any).varieties || [];
            }
        } else if (application.department === Department.FERTILIZERS) {
            // Similar mapping
        } else if (application.department === Department.PESTICIDES) {
            // e.g., from PesticidesFormDataType
        }
        if (products.length === 0) {
            products = [
                {
                    id: 'PROD-001',
                    name: productName,
                    category: category,
                    variety: (formData as any)?.variety || 'Unknown',
                    geneticPurity: (formData as any)?.geneticPurity || '98%',
                    germination: (formData as any)?.germination || '85%',
                    moisture: (formData as any)?.moisture || '8%',
                    packagingOptions: (formData as any)?.packagingOptions || ['100g', '250g'],
                    shelfLife: (formData as any)?.shelfLife || '24 months',
                    storageConditions: (formData as any)?.storageConditions || 'Cool and dry',
                    certifications: (formData as any)?.certifications || [],
                    technicalSpecs: {
                        maturityDays: (formData as any)?.maturityDays || 'Unknown',
                        plantHeight: (formData as any)?.plantHeight || 'Unknown',
                        fruitWeight: (formData as any)?.fruitWeight || 'Unknown',
                        yield: (formData as any)?.yield || 'Unknown',
                        resistance: (formData as any)?.resistance || 'Unknown',
                    },
                },
            ];
        }

        // Documents - Extract from multiple sources in formData
        // let documents: ApplicationFullDetail['documents'] = [];

        let extractDocu = extractObjectsWithKeys(formData);

        if (renewalData) {
            const renewalDocs = extractObjectsWithKeys(renewalData);
            extractDocu = [...extractDocu, ...renewalDocs];
        }

        if (amendmentData) {
            const amendmentDocs = extractObjectsWithKeys(amendmentData);
            extractDocu = [...extractDocu, ...amendmentDocs];
        }

        const uniqueDocsMap = new Map();
        extractDocu.forEach((doc: Document) => {
            if (doc.id && !uniqueDocsMap.has(doc.id)) {
                uniqueDocsMap.set(doc.id, doc);
            }
        });
        extractDocu = Array.from(uniqueDocsMap.values());

        const documents: UploadedDocument[] = extractDocu.map((obj: any) => ({
            id: obj.id,
            name: obj.name,
            type: obj.label || 'unknown',
            uploadDate: new Date().toISOString(),
            status: 'pending',
            size: '0KB',
            format: obj.url?.split('.').pop() || 'unknown',
            url: obj.url,
        }));
        console.log('extractDocu', extractDocu);
        // Helper function to normalize document format
        // const normalizeDocument = (doc: any, index: number, source: string): ApplicationFullDetail['documents'][0] => ({
        //     id: doc.id || `DOC-${source}-${index + 1}`,
        //     name: doc.name || doc.title || `Document ${index + 1} from ${source}`,
        //     type: doc.type || 'Unknown',
        //     uploadDate: doc.uploadDate || doc.createdTimeStamp?.toISOString().split('T')[0] || application.createdTimeStamp?.toISOString().split('T')[0] || '',
        //     status: doc.status || 'PENDING',
        //     size: doc.size || 'Unknown',
        //     format: doc.format || doc.fileType || 'Unknown',
        // });

        // Collect documents from various sources

        // documentSources.forEach(({ key, source }) => {
        //     const docs = (formData as any)?.[key];
        //     if (Array.isArray(docs)) {
        //         docs.forEach((doc: any, index: number) => {
        //             documents.push(normalizeDocument(doc, index, source));
        //         });
        //     }
        // });

        // Add applicant-related documents
        // const applicantDocs: ApplicationFullDetail['documents'] = [];
        // if (application.applicant?.photo) {
        //     applicantDocs.push({
        //         id: 'DOC-PHOTO',
        //         name: 'Applicant Photo',
        //         type: 'Photo',
        //         uploadDate: application.applicant.createdTimeStamp?.toISOString().split('T')[0] || '',
        //         status: 'VERIFIED',
        //         size: 'Unknown',
        //         format: 'Image',
        //     });
        // }
        const formDataTyped = application.formData as unknown as SeedsFormDataType;
        // if (formDataTyped?.applicantDetails?.addressProof) {
        //     applicantDocs.push({
        //         id: 'DOC-ADDR',
        //         name: 'Address Proof',
        //         type: 'Proof',
        //         uploadDate: application.applicant.createdTimeStamp?.toISOString().split('T')[0] || '',
        //         status: 'VERIFIED',
        //         size: 'Unknown',
        //         format: 'PDF',
        //     });
        // }

        // Merge applicant documents and remove duplicates by id
        // documents = [...documents, ...applicantDocs].reduce((acc: ApplicationFullDetail['documents'], doc) => {
        //     if (!acc.some(existingDoc => existingDoc.id === doc.id)) {
        //         acc.push(doc);
        //     }
        //     return acc;
        // }, []);

        // Fallback if no documents are found
        // if (documents.length === 0) {
        //     documents = [
        //         {
        //             id: 'DOC-DEFAULT',
        //             name: 'Default Document',
        //             type: 'Unknown',
        //             uploadDate: application.createdTimeStamp?.toISOString().split('T')[0] || '',
        //             status: 'PENDING',
        //             size: 'Unknown',
        //             format: 'Unknown',
        //         },
        //     ];
        // }

        // Reports - From reportsData
        let reports: ApplicationFullDetail['reports'] = [];
        if (reportsData && Array.isArray(reportsData)) {
            reports = reportsData.map((r: any, index: number) => ({
                id: `RPT-${index + 1}`,
                name: r.name || 'Report',
                type: r.type || 'Inspection',
                generatedBy: r.generatedBy || officer,
                generatedDate: r.generatedDate?.toISOString().split('T')[0] || lastUpdated,
                status: r.status || 'COMPLETED',
                summary: r.summary || 'No summary',
                findings: r.findings || [],
            }));
        }
        if (reports.length === 0) {
            reports = [
                {
                    id: 'RPT-001',
                    name: 'Initial Report',
                    type: 'Assessment',
                    generatedBy: officer,
                    generatedDate: applicationDate,
                    status: 'COMPLETED',
                    summary: 'Application reviewed',
                    findings: ['All good'],
                },
            ];
        }

        return {
            id: application.id,
            companyName,
            referenceNo: application.referenceNo || 'N/A',
            applicationDate,
            category,
            productName,
            status,
            officer,
            district,
            daysInProcess,
            lastUpdated,
            insight,
            flow: applicationStatuses,
            products,
            documents,
            reports,
        } as unknown as ApplicationFullDetail;
    } catch (error) {
        console.error('Error fetching application detail:', error);
        throw new Error('Failed to fetch application detail');
    } finally {
        await prisma.$disconnect();
    }
}

export const getApplicantAddress = async (formData: any, applicationForm: ApplicationForm) => {
    let address: Address;
    if (applicationForm.department === Department.SEEDS) {
        address = formData?.postalAddress;
    } else {
        address = formData.applicantAddress;
    }
    if (address) {
        const addressString = formatAddress(address);
        return addressString;
    } else {
        return '';
    }
};
const formatAddress = (input: Address): string => {
    if (!input) return '';

    const format = (address: Address): string => {
        // If all fields are missing, return an empty string
        if (
            !address.doorNo &&
            !address.location &&
            !address.vtc &&
            !address.mmc &&
            !address.district &&
            !address.state &&
            !address.pinCode
        ) {
            return '';
        }

        const addressParts = [
            address.doorNo,
            address.location,
            address.vtc && address.district && address.mmc ? getVillageName(address.district, address.mmc, address.vtc) : '',
            address.mmc && address.district ? getMandalName(address.district, address.mmc) : '',
            address.district ? getDistrictName(address.district) : '',
            address.state ? address.state : 'Andhra Pradesh',
            address.pinCode ? `Pin Code: ${address.pinCode}` : '',
        ];

        return addressParts.filter(Boolean).join(', ');
    };

    return format(input);
};

export async function fetchRejectedApplications(monthYear: string, department: Department, distCode?: string) {
    try {
        const [year, month] = monthYear.split('-');
        if (!year || !month || year.length !== 4 || month.length !== 2) {
            3;
            throw new Error('Invalid monthYear format. Expected YYYY-MM');
        }

        const startDate = startOfMonth(new Date(parseInt(year), parseInt(month) - 1));
        const endDate = endOfMonth(new Date(parseInt(year), parseInt(month) - 1));

        if (distCode === '') {
            throw new Error('District code cannot be empty');
        }

        const whereCondition: any = {
            status: FormStatus.REJECTED,
            updatedTimeStamp: {
                gte: startDate,
                lte: endDate,
            },
        };

        if (department && department !== Department.ALL) {
            whereCondition.department = department;
        }

        if (distCode) {
            whereCondition.OR = [
                { formData: { path: ['premisesAddress', 'district'], equals: distCode } },
                { formData: { path: ['addressOfManufacturingUnit', 'district'], equals: distCode } },
                { formData: { path: ['saleAddress', 'district'], equals: distCode } },
                { formData: { path: ['salePointAddress', 'district'], equals: distCode } },
                { formData: { path: ['manufacturingAddress', 'district'], equals: distCode } },
            ];
        }

        const rejectedApplications = await prisma.application.findMany({
            where: whereCondition,
            select: {
                id: true,
                status: true,
                createdTimeStamp: true,
                updatedTimeStamp: true,
                referenceNo: true,
                formData: true,
                applicant: {
                    select: {
                        companyName: true,
                        fullName: true,
                    },
                },
                applicationForm: {
                    select: {
                        category: true,
                        name: true,
                    },
                },
            },
        });

        const distApplicationsMap: Record<string, number> = {};
        const distAppsMap: Record<string, any[]> = {};
        let totalRejected = 0;
        let highestRejected = 0;

        const extractDistrict = (formData: any): string | null => {
            return (
                formData?.premisesAddress?.district ||
                formData?.addressOfManufacturingUnit?.district ||
                formData?.saleAddress?.district ||
                formData?.salePointAddress?.district ||
                formData?.manufacturingAddress?.district ||
                null
            );
        };

        rejectedApplications.forEach((app) => {
            const district = extractDistrict(app.formData) || 'Unknown';
            if (!distAppsMap[district]) {
                distAppsMap[district] = [];
            }
            distAppsMap[district].push({
                id: app.id,
                status: app.status,
                createdTimeStamp: app.createdTimeStamp,
                updatedTimeStamp: app.updatedTimeStamp,
                companyName: app.applicant?.companyName,
                fullName: app.applicant?.fullName,
                category: app.applicationForm?.category,
                formName: app.applicationForm?.name,
                formData: app.formData,
                district,
                referenceNo: app.referenceNo,
            });
        });

        for (const [district, apps] of Object.entries(distAppsMap)) {
            const rejectedCount = apps.length;
            distApplicationsMap[district] = rejectedCount;
            totalRejected += rejectedCount;
            highestRejected = Math.max(highestRejected, rejectedCount);
        }

        const districtCount = Object.keys(distApplicationsMap).length;
        const avgRejected = districtCount > 0 ? totalRejected / districtCount : 0;

        return {
            distCode: distApplicationsMap,
            distApps: distCode ? { [distCode]: distAppsMap[distCode] || [] } : distAppsMap,
            highestRejectedApplicationsCount: highestRejected,
            avgRejectedCount: avgRejected,
            totalRejectedApplicationsCount: totalRejected,
        };
    } catch (error) {
        console.error('Error fetching applications:', error);
        throw error;
    } finally {
        await prisma.$disconnect();
    }
}

export async function getApprovals(department: Department = Department.ALL): Promise<ApprovalDetail[]> {
    try {
        const whereCondition: any = {
            isDeleted: false,
        };

        if (department !== Department.ALL) {
            whereCondition.department = department;
        }

        const applications = await prisma.application.findMany({
            where: {
                ...whereCondition,
                status: FormStatus.APPROVED,
            },
            select: {
                id: true,
                formData: true,
                createdTimeStamp: true,
                status: true,
                applicant: {
                    select: {
                        companyName: true,
                        fullName: true,
                    },
                },
                applicationForm: {
                    select: {
                        category: true,
                        type: true,
                    },
                },
            },
            orderBy: {
                createdTimeStamp: 'desc',
            },
        });

        return applications.map((license) => {
            const formData = license?.formData as ApplicationFormDataType | null;
            const applicantName = license.applicant?.companyName || license.applicant?.fullName || 'Unknown';

            let productName = 'Unknown Product';
            let category = license?.applicationForm?.category || 'Unknown';
            let district = 'Unknown';
            let licenseType = license?.applicationForm?.type || 'Unknown';
            let conditions = 'No specific conditions';

            if (formData) {
                if ('firmDetails' in formData && formData.firmDetails?.firmName) {
                    productName = formData.firmDetails.firmName;
                } else if ('productName' in formData) {
                    productName = (formData as any).productName;
                } else if ('products' in formData && (formData as any).products?.length > 0) {
                    productName = (formData as any).products[0].name;
                }

                const possibleDistricts = [
                    (formData as any)?.premisesAddress?.district,
                    (formData as any)?.addressOfManufacturingUnit?.district,
                    (formData as any)?.saleAddress?.district,
                    (formData as any)?.salePointAddress?.district,
                    (formData as any)?.manufacturingAddress?.district,
                ].filter(Boolean);
                district = possibleDistricts[0] || 'Unknown';

                if ('conditions' in formData) {
                    conditions = (formData as any).conditions || conditions;
                }
            }

            return {
                id: license.id,
                companyName: applicantName,
                productName,
                category,
                approvalDate: license.createdTimeStamp?.toISOString().split('T')[0] || '',
                approvalNumber: 'N/A', // Not available in current query
                validityPeriod: 'N/A', // Not available in current query
                approvedBy: 'N/A', // Not available in current query
                district,
                licenseType,
                conditions,
                status: license.status as 'Active' | 'Expired' | 'Suspended',
            };
        });
    } catch (error) {
        console.error('Error fetching approvals:', error);
        return [];
    } finally {
        await prisma.$disconnect();
    }
}

export async function fetchRejectedApplication(monthYear: string, department: Department, distCode?: string) {
    return setSystemRole(async (tx) => {
        try {
            const [year, month] = monthYear.split('-');
            if (!year || !month || year.length !== 4 || month.length !== 2) {
                throw new Error('Invalid monthYear format. Expected YYYY-MM');
            }

            if (distCode === '') {
                throw new Error('District code cannot be empty');
            }

            // Department filter
            let departmentCondition = '';
            if (department !== Department.ALL) {
                departmentCondition = `AND a.department = '${department}'`;
            }

            // District filter (inside WHERE clause)
            let districtCondition = '';
            if (distCode) {
                districtCondition = `AND (
                a.form_data->'premisesAddress'->>'district' = '${distCode}' OR
                a.form_data->'addressOfManufacturingUnit'->>'district' = '${distCode}' OR
                a.form_data->'saleAddress'->>'district' = '${distCode}' OR
                a.form_data->'salePointAddress'->>'district' = '${distCode}' OR
                a.form_data->'manufacturingAddress'->>'district' = '${distCode}'
            )`;
            }

            const query = `
            SELECT 
                district,
                JSON_AGG(app_data) AS applications
            FROM (
                SELECT DISTINCT ON (a.id, d.district)
                    d.district,
                    a.* AS app_data
                FROM "application" a
                CROSS JOIN LATERAL (
                    SELECT a.form_data->'premisesAddress'->>'district' AS district
                    UNION
                    SELECT a.form_data->'addressOfManufacturingUnit'->>'district'
                    UNION
                    SELECT a.form_data->'saleAddress'->>'district'
                    UNION
                    SELECT a.form_data->'salePointAddress'->>'district'
                    UNION
                    SELECT a.form_data->'manufacturingAddress'->>'district'
                ) d
                WHERE d.district IS NOT NULL
                AND a.status = 'REJECTED'
                ${departmentCondition}
                ${districtCondition}
                AND TO_CHAR(a.updated_timestamp, 'YYYY-MM') = '${monthYear}'
            ) app_data
            GROUP BY district;
        `;

            const result = await tx.$queryRawUnsafe<{ district: string; applications: any }[]>(query);

            if (distCode) {
                return result.length > 0 ? JSON.parse(result[0].applications) : [];
            }

            const distApplicationsMap: Record<string, number> = {};
            let totalRejected = 0;
            let highestRejected = 0;
            let total_applications: any[] = [];

            for (const row of result) {
                const applications = row.applications;
                const rejectedCount = applications.length;
                distApplicationsMap[row.district] = rejectedCount;
                totalRejected += rejectedCount;
                highestRejected = Math.max(highestRejected, rejectedCount);
                total_applications.push(applications);
            }

            const districtCount = Object.keys(distApplicationsMap).length;
            const avgRejected = districtCount > 0 ? totalRejected / districtCount : 0;

            return { distApplicationsMap, total_applications };
        } catch (error) {
            console.error('Error fetching applications:', error);
            throw error;
        }
    });
}

export const getDelayMonitoringData = async (
    monthYear: string,
    department: Department = Department.ALL,
    token?: string
): Promise<{ dailyData: DelayMonitoringData[]; summary: DelayMonitoringSummary }> => {
    return setSystemRole(async (tx) => {
        try {
            // Parse the monthYear string (format: "2025-08" or "Aug 2025")
            let year: number;
            let month: number;

            if (monthYear.includes('-')) {
                // Format: "2025-08"
                const [yearStr, monthStr] = monthYear.split('-');
                year = parseInt(yearStr, 10);
                month = parseInt(monthStr, 10);
            } else {
                // Format: "Aug 2025" - convert to numbers
                const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
                const parts = monthYear.split(' ');
                const monthName = parts[0];
                year = parseInt(parts[1], 10);
                month = monthNames.findIndex((name) => name.toLowerCase() === monthName.toLowerCase()) + 1;
            }

            if (isNaN(year) || isNaN(month) || month < 1 || month > 12) {
                throw new Error('Invalid monthYear format. Use "YYYY-MM" or "MMM YYYY" format.');
            }

            // Create date range for the specified month
            const startDate = new Date(year, month - 1, 1); // First day of month
            const endDate = new Date(year, month, 0); // Last day of month
            const today = new Date();

            // If the specified month is in the future, return empty results
            if (startDate > today) {
                const daysInMonth = endDate.getDate();
                const emptyData = Array.from({ length: daysInMonth }, (_, index) => ({
                    date: index + 1,
                    applicationStageDelays: 0,
                    longestPendingCase: 0,
                    officerBottlenecks: 0,
                    rejectionsByStage: 0,
                }));
                return {
                    dailyData: emptyData,
                    summary: {
                        avgStageDelays: 0,
                        avgBottlenecks: 0,
                        avgRejections: 0,
                        avgPending: 0,
                    },
                };
            }

            // Build where condition
            const whereCondition: any = {
                createdTimeStamp: {
                    gte: startDate,
                    lte: endDate,
                },
                isDeleted: false,
            };

            // Add department filter if specified (exclude ALL to get all departments)
            // Handle case where department might be passed as an object
            let departmentValue = department;
            if (typeof department === 'object' && department !== null) {
                departmentValue = (department as any).department || department;
            }

            console.log('departmentValue:', departmentValue);
            // Additional safety check - ensure we have a valid department value
            if (departmentValue && departmentValue !== Department.ALL && Object.values(Department).includes(departmentValue)) {
                console.log('department', department);
                console.log('department type:', typeof department);
                console.log('departmentValue:', departmentValue);
                whereCondition.applicationForm = {
                    department: departmentValue,
                };
            }

            // Fetch all applications for the month (pending, approved, rejected)
            const applications = await tx.application.findMany({
                where: whereCondition,
                select: {
                    id: true,
                    createdTimeStamp: true,
                    status: true,
                    applicationStatuses: {
                        select: {
                            createdTimeStamp: true,
                            status: true,
                            processedById: true,
                            stepNumber: true,
                        },
                        orderBy: {
                            createdTimeStamp: 'desc',
                        },
                    },
                },
            });

            // Initialize daily data array for the month
            const daysInMonth = endDate.getDate();
            const dailyData: DelayMonitoringData[] = [];

            // Initialize all days with 0
            for (let day = 1; day <= daysInMonth; day++) {
                dailyData.push({
                    date: day,
                    applicationStageDelays: 0,
                    longestPendingCase: 0,
                    officerBottlenecks: 0,
                    rejectionsByStage: 0,
                });
            }

            // Process each application
            applications.forEach((application) => {
                const applicationDate = application.createdTimeStamp;
                const dayOfMonth = applicationDate.getDate();
                const dayIndex = dayOfMonth - 1; // Array is 0-indexed

                // Calculate days since creation
                const daysSinceCreation = differenceInDays(today, applicationDate);

                // 1. Application Stage Delays (pending for 7+ days)
                if (
                    application.status === FormStatus.PENDING ||
                    application.status === FormStatus.IN_PROGRESS ||
                    application.status === FormStatus.SUBMITTED
                ) {
                    if (daysSinceCreation >= 7) {
                        dailyData[dayIndex].applicationStageDelays++;
                    }
                }

                // 2. Longest Pending Case (maximum days pending)
                if (
                    application.status === FormStatus.PENDING ||
                    application.status === FormStatus.IN_PROGRESS ||
                    application.status === FormStatus.SUBMITTED
                ) {
                    dailyData[dayIndex].longestPendingCase = Math.max(dailyData[dayIndex].longestPendingCase, daysSinceCreation);
                }

                // 4. Rejections by Stage (rejected applications)
                if (application.status === FormStatus.REJECTED) {
                    dailyData[dayIndex].rejectionsByStage++;
                }
            });

            // 3. Calculate Officer Bottlenecks for each day
            // Group applications by day and find the highest pending applications for a single staff each day
            for (let day = 1; day <= daysInMonth; day++) {
                const dayIndex = day - 1;
                const dayStart = new Date(year, month - 1, day);
                const dayEnd = new Date(year, month - 1, day, 23, 59, 59, 999);

                // Get all pending application statuses for this specific day
                const dayPendingStatuses = await tx.applicationStatus.findMany({
                    where: {
                        status: 'PENDING',
                        createdTimeStamp: {
                            gte: dayStart,
                            lte: dayEnd,
                        },
                        application: {
                            applicationForm: {
                                department: departmentValue !== Department.ALL ? departmentValue : undefined,
                            },
                        },
                        isDeleted: false,
                    },
                    select: {
                        processedById: true,
                    },
                });

                // Count pending applications by staff for this day
                const staffPendingCounts = new Map<string, number>();
                dayPendingStatuses.forEach((status) => {
                    if (status.processedById) {
                        const currentCount = staffPendingCounts.get(status.processedById) || 0;
                        staffPendingCounts.set(status.processedById, currentCount + 1);
                    }
                });

                // Find the highest count for any single staff on this day
                let maxPendingForSingleStaff = 0;
                staffPendingCounts.forEach((count) => {
                    maxPendingForSingleStaff = Math.max(maxPendingForSingleStaff, count);
                });

                dailyData[dayIndex].officerBottlenecks = maxPendingForSingleStaff;
            }

            // Calculate summary statistics
            const stageDelayDays = dailyData.filter((day) => day.applicationStageDelays > 0).length;
            const totalDays = dailyData.length;
            let res = await findTopProcessedById(department, monthYear, token ?? '');
            const summary: DelayMonitoringSummary = {
                avgStageDelays:
                    stageDelayDays > 0
                        ? Math.round(dailyData.reduce((sum, day) => sum + day.applicationStageDelays, 0) / stageDelayDays)
                        : 0,
                avgBottlenecks: res ? res.count : 0,
                avgRejections: Math.round(dailyData.reduce((sum, day) => sum + day.rejectionsByStage, 0) / totalDays),
                avgPending: Math.round(dailyData.reduce((sum, day) => sum + day.longestPendingCase, 0) / totalDays),
            };

            return { dailyData, summary };
        } catch (error) {
            console.error('Error fetching delay monitoring data:', error);
            throw new Error('Failed to fetch delay monitoring data');
        }
    });
};

export const getCompleteDelayMonitoringData = async (
    monthYear: string,
    department: Department = Department.ALL
): Promise<{
    dailyData: DelayMonitoringData[];
    summary: DelayMonitoringSummary;
    totalDelayedApplications: number;
    dailyDelayCounts: DelayApplicationCount[];
}> => {
    try {
        // Get the comprehensive monitoring data
        const monitoringData = await getDelayMonitoringData(monthYear, department);

        // Calculate total delayed applications (sum of all daily stage delays)
        const totalDelayedApplications = monitoringData.dailyData.reduce((total, day) => total + day.applicationStageDelays, 0);

        // Convert to daily delay counts format (for backward compatibility)
        const dailyDelayCounts: DelayApplicationCount[] = monitoringData.dailyData.map((day) => ({
            date: day.date,
            count: day.applicationStageDelays,
        }));

        return {
            dailyData: monitoringData.dailyData,
            summary: monitoringData.summary,
            totalDelayedApplications,
            dailyDelayCounts,
        };
    } catch (error) {
        console.error('Error fetching complete delay monitoring data:', error);
        throw new Error('Failed to fetch complete delay monitoring data');
    }
}

export const getTopFiveCompanies = async (
    department: Department = Department.ALL,
    token?: string
): Promise<TopSeedsCompany[]> => {
    console.log('caling getTopFiveCompanies');
    return setSystemRole(async (tx) => {
        try {
            if (token) {
                // If checking admin privileges, we might need adjustments, 
                // but usually reading dashboard stats is fine with system role.
                // await preAuthorizeAdmin(token); 
            }
            // Fetch all licenses from the License table
            const allLicenses = await tx.license.findMany({
                where: {
                    isDeleted: false,
                },
                select: {
                    id: true,
                    licenseNumber: true,
                    licenseData: true,
                    applicant: {
                        select: {
                            companyName: true,
                            fullName: true,
                        },
                    },
                    validity: true,
                    applications: {
                        select: {
                            applicationForm: {
                                select: {
                                    id: true,
                                    department: true,
                                    name: true,
                                    type: true,
                                    category: true,
                                    subCategory: true,
                                },
                            },
                        },
                    },
                },
            });

            let allCompanies: TopSeedsCompany[] = [];
            const applicationFormIdList = allLicenses
                ?.flatMap((license) => (license.applications || []).map((application) => application.applicationForm?.id || null))
                .filter((id): id is string => id != null); // Remove null values
            const applicationFormList: ApplicationForm[] = JSON.parse(
                JSON.stringify(await findApplicationFormsByApplicationIds(applicationFormIdList))
            );
            const applicationFormMap: Map<string, ApplicationForm> = new Map<string, ApplicationForm>(
                applicationFormList?.map((app) => [app.id ?? '', app])
            );
            for (const license of allLicenses) {
                try {
                    const applicationForm = applicationFormMap.get(license.applications?.[0]?.applicationForm?.id ?? '');

                    // Skip if no application form is found
                    if (!applicationForm) {
                        console.log('⚠️ Skipping license', license.id, '- no application form found');
                        continue;
                    }

                    // Skip if department doesn't match (unless ALL is selected)
                    if (department !== Department.ALL && applicationForm.department !== department) {
                        continue;
                    }

                    let company: TopSeedsCompany = {
                        rank: 0,
                        firmName: '',
                        cropCount: 0,
                        district: '',
                        mandal: '',
                        village: '',
                        licenseNumber: '',
                        validity: '',
                    };

                    if (department === Department.SEEDS) {
                        if (applicationForm.subCategory === SubCategory.DISTRICT) {
                            const licenseData = JSON.parse(JSON.stringify(license.licenseData)) as SeedsDistrictFormData;
                            company.firmName = licenseData.firmDetails?.firmName ?? '';
                            company.licenseNumber = license.licenseNumber;
                            const address = licenseData.saleAddress;
                            company.district = address.district ?? '';
                            company.mandal = address.mmc ?? '';
                            company.village = address.vtc ?? '';
                            company.validity = license.validity?.toLocaleDateString() ?? '';

                            const sourceCertificate = licenseData.sourceCertificateDetails;
                            if (sourceCertificate && Array.isArray(sourceCertificate)) {
                                let productsCount = 0;
                                sourceCertificate.forEach((source) => {
                                    productsCount += source.cropKind?.length ?? 0;
                                });
                                company.cropCount = productsCount;
                            }

                            allCompanies.push(company);
                        } else if (applicationForm.subCategory === SubCategory.NOTIFIED) {
                            const licenseData = JSON.parse(JSON.stringify(license.licenseData)) as SeedsStateNotifiedFormData;
                            company.firmName = licenseData.firmDetails?.firmName ?? '';
                            company.licenseNumber = license.licenseNumber;
                            const address = licenseData.saleAddress;
                            company.district = address?.district ?? '';
                            company.mandal = address?.mmc ?? '';
                            company.village = address?.vtc ?? '';
                            company.validity = license.validity?.toLocaleDateString() ?? '';
                            company.cropCount = licenseData.notifiedKinds?.length ?? 0;
                            allCompanies.push(company);
                        } else if (applicationForm.subCategory === SubCategory.NON_NOTIFIED) {
                            const licenseData = JSON.parse(JSON.stringify(license.licenseData)) as SeedsStateNonNotifiedFormData;
                            company.firmName = licenseData.firmDetails?.firmName ?? '';
                            company.licenseNumber = license.licenseNumber;
                            const address = licenseData.saleAddress;
                            company.district = address?.district ?? '';
                            company.mandal = address?.mmc ?? '';
                            company.village = address?.vtc ?? '';
                            company.validity = license.validity?.toLocaleDateString() ?? '';
                            company.cropCount = licenseData.nonNotifiedVarieties?.length ?? 0;
                            allCompanies.push(company);
                        } else {
                            const licenseData = JSON.parse(JSON.stringify(license.licenseData)) as SeedsStateBothFormData;
                            company.firmName = licenseData.firmDetails?.firmName ?? '';
                            company.licenseNumber = license.licenseNumber;
                            const address = licenseData.saleAddress;
                            company.district = address?.district ?? '';
                            company.mandal = address?.mmc ?? '';
                            company.village = address?.vtc ?? '';
                            company.validity = license.validity?.toLocaleDateString() ?? '';
                            company.cropCount =
                                (licenseData.nonNotifiedVarieties?.length ?? 0) + (licenseData.notifiedKinds?.length ?? 0);
                            allCompanies.push(company);
                        }
                    } else if (department === Department.FERTILIZERS) {
                        if (applicationForm.subCategory === SubCategory.MANUFACTURING_F_LICENSE) {
                            const licenseData = JSON.parse(
                                JSON.stringify(license.licenseData)
                            ) as FertilizersManufacturingFLicenseFormData;
                            company.firmName = licenseData.firmName ?? '';
                            company.licenseNumber = license.licenseNumber;
                            const address = licenseData.premisesAddress;
                            company.district = address.district ?? '';
                            company.mandal = address.mmc ?? '';
                            company.village = address.vtc ?? '';
                            company.validity = license.validity?.toLocaleDateString() ?? '';
                            const productWithInAPStore = licenseData.productWithInAPStore;
                            let count = 0;
                            if (productWithInAPStore && Array.isArray(productWithInAPStore)) {
                                productWithInAPStore.forEach((product) => {
                                    count += product.gradeAndComposition?.length ?? 0;
                                });
                            }
                            const productWithOtherThanAP = licenseData.productWithOtherThanAP;
                            if (productWithOtherThanAP && Array.isArray(productWithOtherThanAP)) {
                                productWithOtherThanAP.forEach((product) => {
                                    count += product.gradeAndComposition?.length ?? 0;
                                });
                            }
                            company.cropCount = count;
                            allCompanies.push(company);
                        } else if (applicationForm.subCategory === SubCategory.MANUFACTURING_A2_LICENSE) {
                            const licenseData = JSON.parse(
                                JSON.stringify(license.licenseData)
                            ) as FertilizersManufacturingA2LicenseFormData;
                            company.firmName = licenseData.businessDetails?.nameOfConcern ?? '';
                            company.licenseNumber = license.licenseNumber;
                            const address = licenseData.addressOfManufacturingUnit;
                            company.district = address?.district ?? '';
                            company.mandal = address?.mmc ?? '';
                            company.village = address?.vtc ?? '';
                            company.validity = license.validity?.toLocaleDateString() ?? '';
                            const productDetails = licenseData.productDetails;
                            let count = 0;
                            if (productDetails && Array.isArray(productDetails)) {
                                productDetails.forEach((product) => {
                                    count += product.chooseGrades?.length ?? 0;
                                });
                            }
                            company.cropCount = count;
                            allCompanies.push(company);
                        } else if (applicationForm.category === Category.WHOLESALE) {
                            const licenseData = JSON.parse(JSON.stringify(license.licenseData)) as FertilizersWholesaleFormData;
                            company.firmName = licenseData.businessDetails?.nameOfConcern ?? '';
                            company.licenseNumber = license.licenseNumber;
                            const address = licenseData.saleAddress;
                            company.district = address?.district ?? '';
                            company.mandal = address?.mmc ?? '';
                            company.village = address?.vtc ?? '';
                            company.validity = license.validity?.toLocaleDateString() ?? '';

                            let count = 0;

                            // Count from formFDetails
                            if (licenseData.formFDetails && Array.isArray(licenseData.formFDetails)) {
                                licenseData.formFDetails.forEach((formF) => {
                                    if (formF.productDetails && Array.isArray(formF.productDetails)) {
                                        formF.productDetails.forEach((product) => {
                                            count += product.gradeAndComposition?.length ?? 0;
                                        });
                                    }
                                });
                            }

                            // Count from formA2Details
                            if (licenseData.formA2Details && Array.isArray(licenseData.formA2Details)) {
                                licenseData.formA2Details.forEach((formA2) => {
                                    // FormA2Details doesn't have gradeAndComposition directly,
                                    // but we can count it as 1 product per formA2
                                    count += 1;
                                });
                            }

                            // Count from importedProducts
                            if (licenseData.importedProducts && Array.isArray(licenseData.importedProducts)) {
                                licenseData.importedProducts.forEach((imported) => {
                                    if (imported.importCategory?.gradeTypes && Array.isArray(imported.importCategory.gradeTypes)) {
                                        count += imported.importCategory.gradeTypes.length;
                                    }
                                });
                            }

                            company.cropCount = count;
                            allCompanies.push(company);
                        } else if (applicationForm.category === Category.RETAIL) {
                            const licenseData = JSON.parse(JSON.stringify(license.licenseData)) as FertilizersRetailFormData;
                            company.firmName = licenseData.businessDetails?.nameOfConcern ?? '';
                            company.licenseNumber = license.licenseNumber;
                            const address = licenseData.saleAddress;
                            company.district = address?.district ?? '';
                            company.mandal = address?.mmc ?? '';
                            company.village = address?.vtc ?? '';
                            company.validity = license.validity?.toLocaleDateString() ?? '';

                            let count = 0;

                            // Count from formFDetails
                            if (licenseData.formFDetails && Array.isArray(licenseData.formFDetails)) {
                                licenseData.formFDetails.forEach((formF) => {
                                    if (formF.productDetails && Array.isArray(formF.productDetails)) {
                                        formF.productDetails.forEach((product) => {
                                            count += product.gradeAndComposition?.length ?? 0;
                                        });
                                    }
                                });
                            }

                            // Count from formA2Details
                            if (licenseData.formA2Details && Array.isArray(licenseData.formA2Details)) {
                                licenseData.formA2Details.forEach((formA2) => {
                                    // FormA2Details doesn't have gradeAndComposition directly,
                                    // but we can count it as 1 product per formA2
                                    count += 1;
                                });
                            }

                            // Count from importedProducts
                            if (licenseData.importedProducts && Array.isArray(licenseData.importedProducts)) {
                                licenseData.importedProducts.forEach((imported) => {
                                    if (imported.importCategory?.gradeTypes && Array.isArray(imported.importCategory.gradeTypes)) {
                                        count += imported.importCategory.gradeTypes.length;
                                    }
                                });
                            }

                            // Count from additionalImportedProducts
                            if (licenseData.additionalImportedProducts && Array.isArray(licenseData.additionalImportedProducts)) {
                                licenseData.additionalImportedProducts.forEach((imported) => {
                                    if (imported.importCategory?.gradeTypes && Array.isArray(imported.importCategory.gradeTypes)) {
                                        count += imported.importCategory.gradeTypes.length;
                                    }
                                });
                            }

                            company.cropCount = count;
                            allCompanies.push(company);
                        }
                    } else if (department === Department.PESTICIDES) {
                        if (applicationForm.subCategory === SubCategory.OWN_PRODUCTS_WITH_IN_AP) {
                            const licenseData = JSON.parse(
                                JSON.stringify(license.licenseData)
                            ) as ApPesticideMarketingOwnProductsFormData;
                            company.firmName = licenseData.manufactureUnitDetail?.firmName ?? '';
                            company.licenseNumber = license.licenseNumber;
                            const address = licenseData.saleAddress?.[0];
                            company.district = address?.district ?? '';
                            company.mandal = address?.mmc ?? '';
                            company.village = address?.vtc ?? '';
                            company.validity = license.validity?.toLocaleDateString() ?? '';

                            let count = 0;
                            count = licenseData.manufactureUnitDetail?.pesticides?.length ?? 0;
                            if (licenseData.ownManufactureUnitDetails && Array.isArray(licenseData.ownManufactureUnitDetails)) {
                                licenseData.ownManufactureUnitDetails.forEach((product) => {
                                    count += product.pesticides?.length ?? 0;
                                });
                            }
                            company.cropCount = count;
                            allCompanies.push(company);
                        } else if (applicationForm.subCategory === SubCategory.OWN_PRODUCTS_OTHER_THAN_AP) {
                            const licenseData = JSON.parse(
                                JSON.stringify(license.licenseData)
                            ) as NonApPesticidesMarketingOwnProductsFormData;
                            company.firmName = licenseData.mainManufactureUnitDetails?.firmName ?? '';
                            company.licenseNumber = license.licenseNumber;
                            const address = licenseData.saleAddress?.[0];
                            company.district = address?.district ?? '';
                            company.mandal = address?.mmc ?? '';
                            company.village = address?.vtc ?? '';
                            company.validity = license.validity?.toLocaleDateString() ?? '';

                            let count = 0;
                            // Count from mainManufactureUnitDetails
                            count = licenseData.mainManufactureUnitDetails.pesticides?.length ?? 0;

                            // Count from manufactureUnitDetails array
                            if (licenseData.manufactureUnitDetails && Array.isArray(licenseData.manufactureUnitDetails)) {
                                licenseData.manufactureUnitDetails.forEach((unit) => {
                                    count += unit.pesticides?.length ?? 0;
                                });
                            }

                            company.cropCount = count;
                            allCompanies.push(company);
                        } else if (applicationForm.subCategory === SubCategory.OWN_PRODUCTS_MARKETING_BY_OTHERS) {
                            const licenseData = JSON.parse(JSON.stringify(license.licenseData)) as PesticideMarketingByOthersFormData;
                            company.firmName = licenseData.applicantDetails?.companyName ?? '';
                            company.licenseNumber = license.licenseNumber;
                            const address = licenseData.saleAddress?.[0];
                            company.district = address?.district ?? '';
                            company.mandal = address?.mmc ?? '';
                            company.village = address?.vtc ?? '';
                            company.validity = license.validity?.toLocaleDateString() ?? '';

                            let count = 0;

                            // Count from mainManufacturingUnitWithinAp
                            count = licenseData.mainManufacturingUnitWithinAp.pesticides?.length ?? 0;

                            // Count from manufacturingUnitWithinAp array
                            if (licenseData.manufacturingUnitWithinAp && Array.isArray(licenseData.manufacturingUnitWithinAp)) {
                                licenseData.manufacturingUnitWithinAp.forEach((unit) => {
                                    count += unit.pesticides?.length ?? 0;
                                });
                            }

                            // Count from manufacturingUnitsOtherThanAp array
                            if (
                                licenseData.manufacturingUnitsOtherThanAp &&
                                Array.isArray(licenseData.manufacturingUnitsOtherThanAp)
                            ) {
                                licenseData.manufacturingUnitsOtherThanAp.forEach((unit) => {
                                    count += unit.pesticides?.length ?? 0;
                                });
                            }

                            // Count from coMarketingbyOthersManufacturingUnit array
                            if (
                                licenseData.coMarketingbyOthersManufacturingUnit &&
                                Array.isArray(licenseData.coMarketingbyOthersManufacturingUnit)
                            ) {
                                licenseData.coMarketingbyOthersManufacturingUnit.forEach((unit) => {
                                    count += unit.pesticides?.length ?? 0;
                                });
                            }

                            company.cropCount = count;
                            allCompanies.push(company);
                        } else if (applicationForm.subCategory === SubCategory.OWN_PRODUCTS_AND_CO_MARKETING) {
                            const licenseData = JSON.parse(JSON.stringify(license.licenseData)) as PesticideCoMarketingFormData;
                            company.firmName = licenseData.applicantDetails?.companyName ?? '';
                            company.licenseNumber = license.licenseNumber;
                            const address = licenseData.saleAddress?.[0];
                            company.district = address?.district ?? '';
                            company.mandal = address?.mmc ?? '';
                            company.village = address?.vtc ?? '';
                            company.validity = license.validity?.toLocaleDateString() ?? '';

                            let count = 0;

                            // Count from mainManufactureUnitDetails
                            count = licenseData.mainManufactureUnitDetails.pesticides?.length ?? 0;

                            // Count from ownManufactureUnitDetails array
                            if (licenseData.ownManufactureUnitDetails && Array.isArray(licenseData.ownManufactureUnitDetails)) {
                                licenseData.ownManufactureUnitDetails.forEach((unit) => {
                                    count += unit.pesticides?.length ?? 0;
                                });
                            }

                            // Count from otherManufactureUnitDetails array
                            if (licenseData.otherManufactureUnitDetails && Array.isArray(licenseData.otherManufactureUnitDetails)) {
                                licenseData.otherManufactureUnitDetails.forEach((unit) => {
                                    count += unit.pesticides?.length ?? 0;
                                });
                            }

                            // Count from coMarketingManufactureUnitDetails array
                            if (
                                licenseData.coMarketingManufactureUnitDetails &&
                                Array.isArray(licenseData.coMarketingManufactureUnitDetails)
                            ) {
                                licenseData.coMarketingManufactureUnitDetails.forEach((unit) => {
                                    count += unit.pesticides?.length ?? 0;
                                });
                            }

                            company.cropCount = count;
                            allCompanies.push(company);
                        }
                    }
                } catch (licenseError) {
                    // Continue with next license instead of failing entire function
                    continue;
                }
            }

            // Sort by crop count (descending) and get top 5
            const sortedCompanies = allCompanies.sort((a, b) => b.cropCount - a.cropCount).slice(0, 5); // Get top 5

            // Add rank to each company
            const result = sortedCompanies.map((company, index) => ({
                ...company,
                rank: index + 1,
            }));
            console.log('resultresult', result);
            return result;
        } catch (error) {
            console.error('Error fetching top five companies:', error);
            throw new Error('Failed to fetch top five companies');
        }
    });
};

export const getDelayApplicationsByDelayType = async (
    delayType: DelayType,
    department: Department,
    monthYear: string,
    token?: string
) => {
    try {
        if (token) {
            await preAuthorizeAdmin(token);
        }
        const [year, month] = monthYear.split('-');
        if (!year || !month || year.length !== 4 || month.length !== 2) {
            throw new Error('Invalid monthYear format. Expected YYYY-MM');
        }
        if (!department || department === Department.ALL) {
            throw new Error('Invalid department. Expected a valid department');
        }
        if (delayType === DelayType.PENDING) {
            const query = `
  SELECT 
    JSON_AGG(a) AS applicationstatuses
  FROM (
    SELECT a.*
    FROM "application_status" a
    JOIN "application" app ON a.application_id = app.id
    WHERE a.status = 'PENDING'
      AND app.department = $1
      AND TO_CHAR(a.created_timestamp, 'YYYY-MM') = $2
  ) a
`;
            const result = await prisma.$queryRawUnsafe<{ applicationstatuses: any[] }[]>(query, department, monthYear);
            const applicationStatusesList = result[0]?.applicationstatuses;
            if (!applicationStatusesList) {
                return [];
            }
            let applicationIds = Array.from(
                new Set<string>(applicationStatusesList.map((applicationStatus: any) => applicationStatus.applicationId))
            );
            let applicationList: Application[] = JSON.parse(JSON.stringify(await findApplicationsByIds(applicationIds)));
            let staffIds = Array.from(
                new Set<string>(
                    applicationStatusesList.map((app) => app.processedById).filter((id): id is string => id != null) // Ensure only non-null/undefined IDs are included
                )
            );
            let applicationStatusMap: Map<string, ApplicationStatus> = new Map();
            applicationStatusesList.forEach((applicationStatus: ApplicationStatus) => {
                applicationStatusMap.set(applicationStatus.applicationId, applicationStatus);
            });
            let staffList: Staff[] = JSON.parse(JSON.stringify(await getStaffByStaffIds(staffIds)));
            let staffMap: Map<string, Staff> = new Map<string, Staff>(staffList?.map((staff) => [staff.id ?? '', staff]));
            let delayApplicationsList: DelayApplication[] = [];
            applicationList.forEach((application) => {
                let delayApplication: DelayApplication = {
                    referenceNumber: '',
                    companyName: '',
                    district: '',
                    delayDays: 0,
                    delayType: '',
                    officerName: '',
                    currentStage: '',
                };
                const applicationStatus = applicationStatusMap.get(application.id ?? '');
                if (applicationStatus) {
                    if (department === Department.SEEDS) {
                        let formData: SeedsFormDataType = JSON.parse(JSON.stringify(application.formData));
                        delayApplication.companyName = formData.firmDetails.firmName;
                        delayApplication.district = formData.saleAddress.district ?? '';
                    } else if (department === Department.FERTILIZERS) {
                        let formData: any = JSON.parse(JSON.stringify(application.formData));
                        delayApplication.companyName =
                            formData.firmDetails.firmName ??
                            formData.businessDetails.nameOfConcern ??
                            formData.applicantDetails.companyName;
                        delayApplication.district =
                            formData.saleAddress.district ??
                            formData.premisesAddress.district ??
                            formData.addressOfManufacturingUnit.district;
                    } else if (department === Department.PESTICIDES) {
                        let formData: any = JSON.parse(JSON.stringify(application.formData));
                        delayApplication.companyName = formData.firmDetails.firmName ?? formData.applicantDetails.companyName;
                        delayApplication.district = formData.saleAddress.district ?? formData.manufacturingAddress.district;
                    }

                    delayApplication.referenceNumber = application.referenceNo ?? '';
                    delayApplication.delayType = delayType;
                    delayApplication.officerName = staffMap.get(applicationStatus.processedById ?? '')?.name ?? '';
                    delayApplication.currentStage =
                        staffMap.get(applicationStatus.processedById ?? '')?.username?.split('_')[0] ?? '';
                }

                delayApplicationsList.push(delayApplication);
            });
            return delayApplicationsList;
        } else if (delayType === DelayType.REJECTED) {
            const query = `
  SELECT 
    JSON_AGG(a) AS applications
  FROM (
    SELECT *
    FROM "application" a
    JOIN "application_form" form ON a.application_form_id = form.id
    WHERE a.status = 'REJECTED'
      AND form.department = $1
      AND TO_CHAR(a.updated_timestamp, 'YYYY-MM') = $2
  ) a
`;
            const result = await prisma.$queryRawUnsafe<{ applications: any[] }[]>(query, department, monthYear);
            const applicationsList: Application[] = JSON.parse(JSON.stringify(result[0]?.applications));
            if (!applicationsList) {
                return [];
            }
            let applicationIds = applicationsList.map((application: any) => application.id);
            let applicationStatuses = (
                JSON.parse(JSON.stringify(await findApplicationStatusesByApplicationIds(applicationIds))) as ApplicationStatus[]
            ).filter((applicationStatus: ApplicationStatus) => applicationStatus.actionTaken.status === 'REJECTED');
            let applicationStatusMap: Map<string, ApplicationStatus> = new Map();
            applicationStatuses.forEach((applicationStatus: ApplicationStatus) => {
                applicationStatusMap.set(applicationStatus.applicationId, applicationStatus);
            });
            let staffIds = Array.from(
                new Set<string>(
                    applicationStatuses.map((app) => app.processedById).filter((id): id is string => id != null) // Ensure only non-null/undefined IDs are included
                )
            );
            let staffList: Staff[] = JSON.parse(JSON.stringify(await getStaffByStaffIds(staffIds)));
            let staffMap: Map<string, Staff> = new Map<string, Staff>(staffList?.map((staff) => [staff.id ?? '', staff]));
            let delayApplicationsList: DelayApplication[] = [];
            applicationsList.forEach((application) => {
                let delayApplication: DelayApplication = {
                    referenceNumber: '',
                    companyName: '',
                    district: '',
                    delayDays: 0,
                    delayType: '',
                    officerName: '',
                    currentStage: '',
                };
                const applicationStatus = applicationStatusMap.get(application.id ?? '');
                if (applicationStatus) {
                    if (department === Department.SEEDS) {
                        let formData: SeedsFormDataType = JSON.parse(JSON.stringify(application.formData));
                        delayApplication.companyName = formData.firmDetails.firmName;
                        delayApplication.district = formData.saleAddress.district ?? '';
                    } else if (department === Department.FERTILIZERS) {
                        let formData: any = JSON.parse(JSON.stringify(application.formData));
                        delayApplication.companyName =
                            formData.firmDetails.firmName ??
                            formData.businessDetails.nameOfConcern ??
                            formData.applicantDetails.companyName;
                        delayApplication.district =
                            formData.saleAddress.district ??
                            formData.premisesAddress.district ??
                            formData.addressOfManufacturingUnit.district;
                    } else if (department === Department.PESTICIDES) {
                        let formData: any = JSON.parse(JSON.stringify(application.formData));
                        delayApplication.companyName = formData.firmDetails.firmName ?? formData.applicantDetails.companyName;
                        delayApplication.district = formData.saleAddress.district ?? formData.manufacturingAddress.district;
                    }

                    delayApplication.referenceNumber = application.referenceNo ?? '';
                    delayApplication.delayType = delayType;
                    delayApplication.officerName = staffMap.get(applicationStatus.processedById ?? '')?.name ?? '';
                }

                delayApplicationsList.push(delayApplication);
            });
            return delayApplicationsList;
        } else if (delayType === DelayType.STAGE_DELAY) {
            const apps = await prisma.applicationStatus.findMany({
                where: {
                    isDeleted: false,
                    status: 'PENDING',
                },
                include: {
                    application: {
                        include: {
                            applicationForm: true,
                        },
                    },
                },
            });
            const applicationStatusesList = apps.filter(
                (app) => app.application?.applicationForm?.department.toString() === department && app.createdTimeStamp
            );
            console.log('awesawes', applicationStatusesList);

            // const applicationStatusesList = result[0]?.applicationstatuses
            if (!applicationStatusesList) {
                return [];
            }
            let applicationIds = Array.from(
                new Set<string>(applicationStatusesList.map((applicationStatus: any) => applicationStatus.applicationId))
            );
            console.log('applicationIds ', applicationIds);
            let applicationList: Application[] = JSON.parse(JSON.stringify(await findApplicationsByIds(applicationIds)));
            let staffIds = Array.from(
                new Set<string>(
                    applicationStatusesList.map((app) => app.processedById).filter((id): id is string => id != null) // Ensure only non-null/undefined IDs are included
                )
            );
            console.log('staffIds ', staffIds);
            let applicationStatusMap: Map<string, ApplicationStatus> = new Map();
            applicationStatusesList.forEach((applicationStatus: any) => {
                applicationStatusMap.set(applicationStatus.applicationId, applicationStatus);
            });
            let staffList: Staff[] = JSON.parse(JSON.stringify(await getStaffByStaffIds(staffIds)));
            let staffMap: Map<string, Staff> = new Map<string, Staff>(staffList?.map((staff) => [staff.id ?? '', staff]));
            let delayApplicationsList: DelayApplication[] = [];
            applicationList.forEach((application) => {
                let delayApplication: DelayApplication = {
                    referenceNumber: '',
                    companyName: '',
                    district: '',
                    delayDays: 0,
                    delayType: '',
                    officerName: '',
                    currentStage: '',
                };
                const applicationStatus = applicationStatusMap.get(application.id ?? '');
                if (applicationStatus) {
                    if (department === Department.SEEDS) {
                        let formData: SeedsFormDataType = JSON.parse(JSON.stringify(application.formData));
                        delayApplication.companyName = formData.firmDetails.firmName;
                        delayApplication.district = formData.saleAddress.district ?? '';
                    } else if (department === Department.FERTILIZERS) {
                        let formData: any = JSON.parse(JSON.stringify(application.formData));
                        delayApplication.companyName =
                            formData.firmDetails.firmName ??
                            formData.businessDetails.nameOfConcern ??
                            formData.applicantDetails.companyName;
                        delayApplication.district =
                            formData.saleAddress.district ??
                            formData.premisesAddress.district ??
                            formData.addressOfManufacturingUnit.district;
                    } else if (department === Department.PESTICIDES) {
                        let formData: any = JSON.parse(JSON.stringify(application.formData));
                        delayApplication.companyName = formData.firmDetails.firmName ?? formData.applicantDetails.companyName;
                        delayApplication.district = formData.saleAddress.district ?? formData.manufacturingAddress.district;
                    }

                    delayApplication.referenceNumber = application.referenceNo ?? '';
                    delayApplication.delayType = delayType;
                    delayApplication.delayDays = applicationStatus.createdTimeStamp
                        ? Math.floor((Date.now() - applicationStatus.createdTimeStamp.getTime()) / (1000 * 60 * 60 * 24))
                        : 0;
                    delayApplication.officerName = staffMap.get(applicationStatus.processedById ?? '')?.name ?? '';
                    delayApplication.currentStage =
                        staffMap.get(applicationStatus.processedById ?? '')?.username?.split('_')[0] ?? '';
                }

                delayApplicationsList.push(delayApplication);
            });
            return delayApplicationsList;
        } else if (delayType === DelayType.BOTTLENECK) {
            let res = await getPendingApplicationsByProcessedById(delayType, department, monthYear, token ?? '');
            return res || [];
        }

        return [];
    } catch (error) {
        console.error('Error fetching delay applications:', error);
        return [];
    }
};

async function findTopProcessedById(
    department: Department,
    monthYear: string,
    token: string
): Promise<{ processedById: string | null; count: number }> {
    try {
        if (token) {
            await preAuthorizeAdmin(token);
        }

        const [year, month] = monthYear.split('-');
        const startDate = new Date(`${year}-${month}-01`);
        const endDate = new Date(startDate);
        endDate.setMonth(startDate.getMonth() + 1);

        const applications = await prisma.applicationStatus.findMany({
            where: {
                status: 'PENDING',
                application: {
                    applicationForm: {
                        department: department,
                    },
                },
                createdTimeStamp: {
                    gte: startDate,
                    lt: endDate,
                },
            },
            include: {
                application: {
                    include: {
                        applicationForm: true,
                    },
                },
            },
        });
        // Filter out records where processedById is undefined or null
        const validStatuses = applications.filter((status) => status.processedById);

        // Count occurrences of each processedById
        const countMap = validStatuses.reduce(
            (acc, status) => {
                const processedById = status.processedById!;
                acc[processedById] = (acc[processedById] || 0) + 1;
                return acc;
            },
            {} as Record<string, number>
        );

        // Find the processedById with the maximum count
        let maxProcessedById: string | null = null;
        let maxCount = 0;

        for (const [processedById, count] of Object.entries(countMap)) {
            if (count > maxCount) {
                maxCount = count;
                maxProcessedById = processedById;
            }
        }

        return { processedById: maxProcessedById, count: maxCount };
    } catch (error) {
        console.error('Error fetching :', error);
        throw new Error('Failed to find top processedById');
    }
}

export const getPendingApplicationsByProcessedById = async (
    delayType: DelayType,
    department: Department,
    monthYear: string,
    token: string
) => {
    try {
        if (token) {
            await preAuthorizeAdmin(token);
        }
        const [year, month] = monthYear.split('-');
        if (!year || !month || year.length !== 4 || month.length !== 2) {
            throw new Error('Invalid monthYear format. Expected YYYY-MM');
        }
        if (!department || department === Department.ALL) {
            throw new Error('Invalid department. Expected a valid department');
        }
        const startDate = new Date(`${year}-${month}-01`);
        const endDate = new Date(startDate);
        endDate.setMonth(startDate.getMonth() + 1);
        const res = await findTopProcessedById(department, monthYear, token);
        if (!res.processedById) {
            return []; // Return empty array instead of null
        }

        let applicationStatusList = await prisma.applicationStatus.findMany({
            where: {
                processedById: res.processedById,
                isDeleted: false,
                status: 'PENDING',
                createdTimeStamp: {
                    gte: startDate,
                    lte: endDate,
                },
                application: {
                    applicationForm: {
                        department: department,
                    },
                },
            },
            include: {
                application: {
                    include: {
                        applicationForm: {},
                        applicant: true,
                    },
                },
            },
        });
        if (!applicationStatusList) {
            return [];
        }
        let applicationStatusMap: Map<string, ApplicationStatus> = new Map();
        applicationStatusList.forEach((applicationStatus: any) => {
            applicationStatusMap.set(applicationStatus.applicationId, applicationStatus);
        });
        let applicationIds = Array.from(new Set(applicationStatusList.map((status) => status.applicationId)));
        const applications = await findApplicationsByIds(applicationIds);
        const staff = await getStaffByStaffId(res.processedById, token);
        let delayApplicationsList: DelayApplication[] = [];
        applications.forEach((application) => {
            let delayApplication: DelayApplication = {
                referenceNumber: '',
                companyName: '',
                district: '',
                delayDays: 0,
                delayType: '',
                officerName: '',
                currentStage: '',
            };
            const applicationStatus = applicationStatusMap.get(application.id ?? '');
            if (applicationStatus) {
                if (department === Department.SEEDS) {
                    let formData: SeedsFormDataType = JSON.parse(JSON.stringify(application.formData));
                    delayApplication.companyName = formData.firmDetails.firmName;
                    delayApplication.district = formData.saleAddress.district ?? '';
                } else if (department === Department.FERTILIZERS) {
                    let formData: any = JSON.parse(JSON.stringify(application.formData));
                    delayApplication.companyName =
                        formData.firmDetails.firmName ??
                        formData.businessDetails.nameOfConcern ??
                        formData.applicantDetails.companyName;
                    delayApplication.district =
                        formData.saleAddress.district ??
                        formData.premisesAddress.district ??
                        formData.addressOfManufacturingUnit.district;
                } else if (department === Department.PESTICIDES) {
                    let formData: any = JSON.parse(JSON.stringify(application.formData));
                    delayApplication.companyName = formData.firmDetails.firmName ?? formData.applicantDetails.companyName;
                    delayApplication.district = formData.saleAddress.district ?? formData.manufacturingAddress.district;
                }

                delayApplication.referenceNumber = application.referenceNo ?? '';
                delayApplication.delayType = delayType;
                delayApplication.delayDays = applicationStatus.createdTimeStamp
                    ? Math.floor((Date.now() - applicationStatus.createdTimeStamp.getTime()) / (1000 * 60 * 60 * 24))
                    : 0;
                delayApplication.officerName = staff?.name ?? '';
                delayApplication.currentStage = staff?.username?.split('_')[0] ?? '';
            }

            delayApplicationsList.push(delayApplication);
        });
        return delayApplicationsList;
    } catch (error) {
        console.error('Error fetching pending applications by processedById:', error);
        return []; // Return empty array on error
    }
};
