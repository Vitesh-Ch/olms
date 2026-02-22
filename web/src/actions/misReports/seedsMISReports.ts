'use server';
import { NextResponse } from 'next/server';
import { Level, PrismaClient } from '@prisma/client';
import { SeedsFormDataType } from '@/sharedinterfaces/seeds/seedsTypes';
import { Department } from '@/sharedutilities/enum/department';
import { FormStatus } from '@/sharedutilities/enum/formStatus';
import { findApplicationFormById } from '../applicationForm/applicationForm';
import { SubCategory } from '@/sharedutilities/enum/type';
import { SeedsDistrictFormData } from '@/sharedinterfaces/seeds/district/seedsDistrictFormData';
import { SeedsStateNotifiedFormData } from '@/sharedinterfaces/seeds/state/seedsStateNotifiedFormData';
import { SeedsStateNonNotifiedFormData } from '@/sharedinterfaces/seeds/state/seedsStateNonNotifiedFormData';
import { SeedsStateBothFormData } from '@/sharedinterfaces/seeds/state/both/seedsStateBothFormData.interface';
import {
    fetchTotalLicensesBasedOnDepartment,
    fetchSeedsLicenseFormDApplication,
    fetchSeedsLicenseMarketPlanApplication,
    fetchSeedsLicenseProductionPlanApplication,
    getSubmittedApplication,
    fetchSeedsReports,
    fetchSeedsFormDReports,
} from './helperPrisma';
import { SeedsReportsData } from '@/sharedinterfaces/seeds/reports/SeedsReportsData';
import { de } from 'date-fns/locale';
import { SeedsReportsApplication } from '@/sharedinterfaces/seeds/reports/SeedsReportsApplication.interface';

// Interface for grouped licenses with firmName and licenseNumber
interface GroupedLicenses {
    [district: string]: {
        [mandal: string]: {
            [subdivision: string]: {
                firmName: string;
                licenseNumber: string;
                issueDate: Date;
                validity: Date;
            }[];
        };
    };
}

// Interface for grouped valid and expired license counts
interface GroupedValidAndExpiredLicenses {
    [district: string]: {
        [mandal: string]: {
            [subdivision: string]: {
                validLicenses: number;
                expiredLicenses: number;
            };
        };
    };
}

// Define the interface for district-wise firm crops
interface GroupedDistrictFirmCrops {
    [district: string]: {
        [firmName: string]: string[]; // Unique crop names
    };
}

// Interface for grouped reports
interface GroupedReports {
    [district: string]: {
        [mandal: string]: {
            [subdivision: string]: {
                noOfLicenses: number;
                submittedCount: number;
                notSubmittedCount: number;
            };
        };
    };
}

// Define the interface for the application records
 export interface ApplicationRecord {
    applicationNumber: string;
    dateOfApplication: Date;
    typeOfApplication: string;
    nameOfTheFirm: string;
    addressOfTheFirm: string;
    applicationCurrentlyWith: string;
    designation: string;
    district: string;
    mandal: string;
    dateOnWhichApplicationReceived: Date;
    daysSinceLastUpdate?: number;
}

// Interface for Production Plan records - Table 9
interface ProductionPlanRecord {
    district: string;
    subDivision: string;
    mandal: string;
    crop: string;
    variety: string;
    totalAreaUnderProduction: string;
    totalQuantityAvailable: string;
}

// Interface for Market Plan records - Table 10
interface MarketPlanRecord {
    district: string;
    subDivision: string;
    mandal: string;
    crop: string;
    variety: string;
    totalQuantityToBeMarketed: string;
}

interface GroupedSeedsDistrictFormDReportDetails {
    [district: string]: {
        [subdivision: string]: {
            [mandal: string]: {
                [crop: string]: {
                    [variety: string]: {
                        totalStock: number;
                        totalSale: number;
                        balance: number;
                    };
                };
            };
        };
    };
}

interface GroupedSeedsStateFormDReportDetails {
    [district: string]: {
        [subdivision: string]: {
            [mandal: string]: {
                [monthYear: string]: {
                    // Key in format "YYYY-MM" for monthly segregation
                    [crop: string]: {
                        [variety: string]: {
                            totalStock: number; // Sum of totalCount
                            totalSale: number; // Sum of totalQuantitySold
                            balance: number; // totalStock - totalSale
                            openingStock: number; // Sum of openingStock
                            quantityPurchased: number; // Sum of quantityPurchased
                            totalQuantityImported: number; // Sum of totalQuantityImported
                            totalQuantityExported: number; // Sum of totalQuantityExported
                            closingStock: number; // Sum of closingStock
                        };
                    };
                };
            };
        };
    };
}

// Helper function to fetch and group licenses
async function fetchAndGroupLicenses<T>(
    processLicense: (
        license: {
            id: string;
            licenseNumber: string;
            licenseData: unknown;
            validity: Date | null;
            createdTimeStamp: Date;
        },
        grouped: T,
        district: string,
        mandal: string,
        subdivision: string
    ) => void,
    initialGroup: () => T[keyof T][string][string]
): Promise<T> {
    try {
        // Fetch licenses where applications.department = 'SEEDS' and isDeleted = false
        const licenses = await fetchTotalLicensesBasedOnDepartment(Department.SEEDS);
        if (!licenses || licenses.length === 0) {
            console.warn('No licenses found for department SEEDS');
            return {} as T;
        }

        // Initialize the grouped result object
        const grouped = {} as T;

        for (const license of licenses) {
            const data = license.licenseData as unknown as SeedsFormDataType;
            const saleAddress = data?.saleAddress;
            const firmDetails = data?.firmDetails;

            // Validate required fields
            if (
                !saleAddress ||
                !firmDetails ||
                !saleAddress.district ||
                !saleAddress.mmc ||
                !saleAddress.subDivision ||
                !firmDetails.firmName ||
                !license.licenseNumber
            ) {
                console.warn(`Skipping license due to missing data: ${license.licenseNumber}`);
                continue;
            }

            const district = saleAddress.district;
            const mandal = saleAddress.mmc;
            const subdivision = saleAddress.subDivision;

            // Initialize nested structure if not exists
            if (!grouped[district]) {
                grouped[district] = {};
            }
            if (!grouped[district][subdivision]) {
                grouped[district][subdivision] = {};
            }
            if (!grouped[district][subdivision][mandal]) {
                grouped[district][subdivision][mandal] = initialGroup();
            }

            // Process the license according to the provided callback
            processLicense(license, grouped, district, mandal, subdivision);
        }

        return grouped;
    } catch (error) {
        console.error('Error fetching grouped licenses:', error);
        throw new Error('Failed to fetch grouped licenses');
    }
}

// Function to fetch and group licenses with firmName and licenseNumber
export async function getGroupedLicenses(): Promise<GroupedLicenses> {
    return fetchAndGroupLicenses<GroupedLicenses>(
        (license, grouped, district, mandal, subdivision) => {
            const firmName = (license.licenseData as SeedsFormDataType).firmDetails.firmName;
            const licenseNumber = license.licenseNumber;
            const issueDate = license.createdTimeStamp;
            const validity = license.validity;
            (
                grouped[district][subdivision][mandal] as {
                    firmName: string;
                    licenseNumber: string;
                    issueDate: Date | null;
                    validity: Date | null;
                }[]
            ).push({
                firmName,
                licenseNumber,
                issueDate,
                validity,
            });
        },
        () => []
    );
}

// Function to fetch and group license counts
export async function getGroupedValidAndExpiredLicenses(): Promise<GroupedValidAndExpiredLicenses> {
    const currentTimestamp = new Date();
    return fetchAndGroupLicenses<GroupedValidAndExpiredLicenses>(
        (license, grouped, district, mandal, subdivision) => {
            const isValid = !license.validity || license.validity > currentTimestamp;
            const group = grouped[district][subdivision][mandal] as { validLicenses: number; expiredLicenses: number };
            if (isValid) {
                group.validLicenses += 1;
            } else {
                group.expiredLicenses += 1;
            }
        },
        () => ({ validLicenses: 0, expiredLicenses: 0 })
    );
}

// Function to fetch and group district-wise firm crops- Table-3
export async function getGroupedDistrictFirmCrops(): Promise<GroupedDistrictFirmCrops> {
    try {
        const licenses = await fetchTotalLicensesBasedOnDepartment(Department.SEEDS);
        // for (const license of licenses) {

        //     console.log('licenses*******', license.licenseNumber);
        // }
        if (!licenses || licenses.length === 0) {
            console.warn('No licenses found for department SEEDS');
            return {};
        }

        const grouped: GroupedDistrictFirmCrops = {};

        for (const license of licenses) {
            const data = license.licenseData as unknown as SeedsFormDataType;
            const saleAddress = data?.saleAddress;
            const firmDetails = data?.firmDetails;

            if (!saleAddress || !firmDetails || !saleAddress.district || !firmDetails.firmName || !license.licenseNumber) {
                console.warn(`Skipping license due to missing data: ${license.licenseNumber}`);
                continue;
            }

            const district = saleAddress.district;
            const firmName = firmDetails.firmName;
            const subCategory = license.applications[0]?.applicationForm.subCategory as SubCategory | undefined;

            // Collect unique crops based on subCategory
            const cropsSet = new Set<string>();
            if (subCategory === SubCategory.NOTIFIED) {
                const notifiedData = data as SeedsStateNotifiedFormData;
                notifiedData.notifiedKinds?.forEach((cert) => {
                    if (cert.crop) {
                        cropsSet.add(cert.crop);
                    }
                });
            } else if (subCategory === SubCategory.NON_NOTIFIED) {
                const nonNotifiedData = data as SeedsStateNonNotifiedFormData;
                nonNotifiedData.nonNotifiedVarieties?.forEach((cert) => {
                    if (cert.NameOfCrop) {
                        cropsSet.add(cert.NameOfCrop);
                    }
                });
            } else if (subCategory === SubCategory.BOTH) {
                const bothData = data as SeedsStateBothFormData;
                bothData.notifiedKinds?.forEach((cert) => {
                    if (cert.crop) {
                        cropsSet.add(cert.crop);
                    }
                });
                bothData.nonNotifiedVarieties?.forEach((cert) => {
                    if (cert.NameOfCrop) {
                        cropsSet.add(cert.NameOfCrop);
                    }
                });
            } else {
                const districtData = data as SeedsDistrictFormData;
                districtData.sourceCertificateDetails?.forEach((cert) => {
                    if (cert.cropKind && Array.isArray(cert.cropKind)) {
                        cert.cropKind.forEach((crop) => cropsSet.add(crop));
                    }
                });
            }

            const uniqueCrops = Array.from(cropsSet);

            // Skip if no crops found
            if (uniqueCrops.length === 0) {
                continue;
            }

            // Group data hierarchically: district > firmName > crops
            if (!grouped[district]) {
                grouped[district] = {};
            }
            if (!grouped[district][firmName]) {
                grouped[district][firmName] = [];
            }

            // Merge unique crops (in case multiple licenses per firm)
            const existingCrops = new Set(grouped[district][firmName]);
            uniqueCrops.forEach((crop) => existingCrops.add(crop));
            grouped[district][firmName] = Array.from(existingCrops);
        }

        return grouped;
    } catch (error) {
        console.error('Error fetching grouped district firm crops:', error);
        throw new Error('Failed to fetch grouped district firm crops');
    }
}

// Function to fetch and group Form D report counts - 4 Table
// Only counts applications with reportType: 'formD' in reportsData
export async function getGroupedFormDReports(): Promise<GroupedReports> {
    try {
        const licenses = await fetchTotalLicensesBasedOnDepartment(Department.SEEDS);
        console.log('dsada@@@@@', licenses);
        if (!licenses || licenses.length === 0) {
            console.warn('No licenses found for department SEEDS');
            return {};
        }
        const grouped: GroupedReports = {};

        for (const license of licenses) {
            const data = license.licenseData as unknown as SeedsFormDataType;
            const saleAddress = data?.saleAddress;
            const firmDetails = data?.firmDetails;

            if (
                !saleAddress ||
                !firmDetails ||
                !saleAddress.district ||
                !saleAddress.mmc ||
                !saleAddress.subDivision ||
                !firmDetails.firmName ||
                !license.licenseNumber
            ) {
                console.warn(`Skipping license due to missing data: ${license.licenseNumber}`);
                continue;
            }

            const district = saleAddress.district;
            const mandal = saleAddress.mmc;
            const subdivision = saleAddress.subDivision;
            const applications = await fetchSeedsLicenseFormDApplication(license.id);
            const hasSubmitted = applications.length > 0;
            const countOfApplications = license.applications.length;
            // Group data hierarchically: district > mandal > subdivision
            if (!grouped[district]) {
                grouped[district] = {};
            }
            if (!grouped[district][subdivision]) {
                grouped[district][subdivision] = {};
            }
            if (!grouped[district][subdivision][mandal]) {
                grouped[district][subdivision][mandal] = {
                    noOfLicenses: 0,
                    submittedCount: 0,
                    notSubmittedCount: 0,
                };
            }

            const group = grouped[district][subdivision][mandal];
            group.noOfLicenses += 1;
            if (hasSubmitted) {
                group.submittedCount += 1;
            } else {
                group.notSubmittedCount += 1;
            }
        }

        return grouped;
    } catch (error) {
        console.error('Error fetching grouped reports:', error);
        throw new Error('Failed to fetch grouped reports');
    }
}

// Function to fetch applications - 11 Table
export async function getSubmittedSeedsApplications(department: Department): Promise<ApplicationRecord[]> {
    try {
        const applications = await getSubmittedApplication(department, [FormStatus.SUBMITTED, FormStatus.RETURNED]);
        if (!applications || applications.length === 0) {
            console.warn('No submitted applications found for department SEEDS');
            return [];
        }

        const records: ApplicationRecord[] = [];

        for (const app of applications) {
            const formData = app.formData as any; // Cast to any for JSON access
            const saleAddress = formData?.saleAddress || {};
            const firmDetails = formData?.firmDetails || {};

            const nameOfTheFirm = firmDetails.firmName || 'N/A';
            const addressOfTheFirm =
                `${saleAddress.doorNo || ''}, ${saleAddress.location || ''}, ${saleAddress.vtc || ''},${saleAddress.mmc} ${saleAddress.subDivision || ''}, ${saleAddress.district || ''}, ${saleAddress.state || ''} - ${saleAddress.pinCode || ''}`.trim() ||
                'N/A';

            const latestPendingStatus = app.applicationStatuses[0]; // Only one record due to 'take: 1'

            // Extract staff information from processedBy relation
            let applicationCurrentlyWith = 'N/A';
            let designation = 'N/A';
            let district = 'N/A';
            let mandal = 'N/A';

            if (app.status === FormStatus.RETURNED) {
                applicationCurrentlyWith = 'Returned to Applicant';
            } else if (latestPendingStatus?.processedBy) {
                applicationCurrentlyWith = latestPendingStatus.processedBy.name || 'N/A';
            }

            if (latestPendingStatus?.processedBy) {
                const staff = latestPendingStatus.processedBy;

                // Get designation and jurisdiction from staffDesignations
                if (staff.staffDesignations && staff.staffDesignations.length > 0) {
                    const staffDesignation = staff.staffDesignations[0]; // Get the first designation
                    designation = staffDesignation.designation?.designation || 'N/A';

                    if (staffDesignation.jurisdiction) {
                        district = staffDesignation.jurisdiction.districtCode || 'N/A';
                        mandal = staffDesignation.jurisdiction.mandalCode || 'N/A';
                    }
                }
            }

            records.push({
                applicationNumber: app.referenceNo || app.id,
                dateOfApplication: app.createdTimeStamp,
                typeOfApplication: app.applicationForm.type || app.applicationForm.subCategory || 'N/A',
                nameOfTheFirm,
                addressOfTheFirm,
                applicationCurrentlyWith,
                designation,
                district,
                mandal,
                dateOnWhichApplicationReceived: app.createdTimeStamp, // Assuming same as dateOfApplication; adjust if different
            });
        }

        return records;
    } catch (error) {
        console.error('Error fetching submitted SEEDS applications:', error);
        throw new Error('Failed to fetch submitted SEEDS applications');
    }
}

// Function to fetch applications - 12 Table

// Function to fetch and group Market Plan report counts - 5 Table
// Only counts applications with reportType: 'MarketPlan' in reportsData
export async function getGroupedMarketPlanReports(): Promise<GroupedReports> {
    try {
        const licenses = await fetchTotalLicensesBasedOnDepartment(Department.SEEDS);
        if (!licenses || licenses.length === 0) {
            console.warn('No licenses found for department SEEDS');
            return {};
        }
        const grouped: GroupedReports = {};

        for (const license of licenses) {
            const data = license.licenseData as unknown as SeedsFormDataType;
            const saleAddress = data?.saleAddress;
            const firmDetails = data?.firmDetails;

            if (
                !saleAddress ||
                !firmDetails ||
                !saleAddress.district ||
                !saleAddress.mmc ||
                !saleAddress.subDivision ||
                !firmDetails.firmName ||
                !license.licenseNumber
            ) {
                console.warn(`Skipping license due to missing data: ${license.licenseNumber}`);
                continue;
            }

            const district = saleAddress.district;
            const mandal = saleAddress.mmc;
            const subdivision = saleAddress.subDivision;
            const applications = await fetchSeedsLicenseMarketPlanApplication(license.id);
            const hasSubmitted = applications.length > 0;

            // Group data hierarchically: district > mandal > subdivision
            if (!grouped[district]) {
                grouped[district] = {};
            }
            if (!grouped[district][subdivision]) {
                grouped[district][subdivision] = {};
            }
            if (!grouped[district][subdivision][mandal]) {
                grouped[district][subdivision][mandal] = {
                    noOfLicenses: 0,
                    submittedCount: 0,
                    notSubmittedCount: 0,
                };
            }

            const group = grouped[district][subdivision][mandal];
            group.noOfLicenses += 1;
            if (hasSubmitted) {
                group.submittedCount += 1;
            } else {
                group.notSubmittedCount += 1;
            }
        }

        return grouped;
    } catch (error) {
        console.error('Error fetching grouped Market Plan reports:', error);
        throw new Error('Failed to fetch grouped Market Plan reports');
    }
}

// Function to fetch and group Production Plan report counts - 6 Table
// Only counts applications with reportType: 'ProductionPlan' in reportsData
export async function getGroupedProductionPlanReports(): Promise<GroupedReports> {
    try {
        const licenses = await fetchTotalLicensesBasedOnDepartment(Department.SEEDS);
        if (!licenses || licenses.length === 0) {
            console.warn('No licenses found for department SEEDS');
            return {};
        }
        const grouped: GroupedReports = {};

        for (const license of licenses) {
            const data = license.licenseData as unknown as SeedsFormDataType;
            const saleAddress = data?.saleAddress;
            const firmDetails = data?.firmDetails;

            if (
                !saleAddress ||
                !firmDetails ||
                !saleAddress.district ||
                !saleAddress.mmc ||
                !saleAddress.subDivision ||
                !firmDetails.firmName ||
                !license.licenseNumber
            ) {
                console.warn(`Skipping license due to missing data: ${license.licenseNumber}`);
                continue;
            }

            const district = saleAddress.district;
            const mandal = saleAddress.mmc;
            const subdivision = saleAddress.subDivision;
            const applications = await fetchSeedsLicenseProductionPlanApplication(license.id);
            const hasSubmitted = applications.length > 0;

            // Group data hierarchically: district > mandal > subdivision
            if (!grouped[district]) {
                grouped[district] = {};
            }
            if (!grouped[district][subdivision]) {
                grouped[district][subdivision] = {};
            }
            if (!grouped[district][subdivision][mandal]) {
                grouped[district][subdivision][mandal] = {
                    noOfLicenses: 0,
                    submittedCount: 0,
                    notSubmittedCount: 0,
                };
            }

            const group = grouped[district][subdivision][mandal];
            group.noOfLicenses += 1;
            if (hasSubmitted) {
                group.submittedCount += 1;
            } else {
                group.notSubmittedCount += 1;
            }
        }

        return grouped;
    } catch (error) {
        console.error('Error fetching grouped Production Plan reports:', error);
        throw new Error('Failed to fetch grouped Production Plan reports');
    }
}

// Function to fetch Production Plan records - Table 9
// Returns detailed records with crop, variety, area, and quantity data
export async function getProductionPlanRecords(): Promise<ProductionPlanRecord[]> {
    try {
        const licenses = await fetchTotalLicensesBasedOnDepartment(Department.SEEDS);
        if (!licenses || licenses.length === 0) {
            console.warn('No licenses found for department SEEDS');
            return [];
        }

        const records: ProductionPlanRecord[] = [];
        let slNo = 1;

        for (const license of licenses) {
            const data = license.licenseData as unknown as SeedsFormDataType;
            const saleAddress = data?.saleAddress;
            const firmDetails = data?.firmDetails;

            // if (
            //     !saleAddress ||
            //     !firmDetails ||
            //     !saleAddress.district ||
            //     !saleAddress.mmc ||
            //     !saleAddress.subDivision ||
            //     !firmDetails.firmName ||
            //     !license.licenseNumber
            // ) {
            //     console.warn(`Skipping license due to missing data: ${license.licenseNumber}`);
            //     continue;
            // }

            // Check if this license has submitted Production Plan
            const applications = await fetchSeedsLicenseProductionPlanApplication(license.id);
            if (applications.length === 0) {
                continue; // Skip if no Production Plan submitted
            }

            const district = saleAddress.district;
            const subDivision = saleAddress.subDivision;
            const mandal = saleAddress.mmc;

            // Extract production data from the submitted application
            for (const application of applications) {
                const reportsData = application.reportsData as unknown as SeedsReportsData;
                const productionDetails = reportsData?.production || [];

                for (const detail of productionDetails) {
                    if (detail.nameOfCrop && detail.nameOfVariety) {
                        records.push({
                            district: district ?? "",
                            subDivision: subDivision ?? "",
                            mandal: mandal ?? "",
                            crop: detail.nameOfCrop,
                            variety: detail.nameOfVariety,
                            totalAreaUnderProduction: detail.areaOfProduction || '',
                            totalQuantityAvailable: detail.yeildInQtls || '',
                        });
                    }
                }
            }
        }

        return records;
    } catch (error) {
        console.error('Error fetching Production Plan records:', error);
        throw new Error('Failed to fetch Production Plan records');
    }
}

// Function to fetch Market Plan records - Table 10
// Returns detailed records with crop, variety, and marketing quantity data
export async function getMarketPlanRecords(): Promise<MarketPlanRecord[]> {
    try {
        const licenses = await fetchTotalLicensesBasedOnDepartment(Department.SEEDS);
        if (!licenses || licenses.length === 0) {
            console.warn('No licenses found for department SEEDS');
            return [];
        }

        const records: MarketPlanRecord[] = [];

        for (const license of licenses) {
            const data = license.licenseData as unknown as SeedsFormDataType;
            const saleAddress = data?.saleAddress;
            const firmDetails = data?.firmDetails;

            if (
                !saleAddress
            ) {
                continue;
            }

            // Check if this license has submitted Market Plan
            const applications = await fetchSeedsLicenseMarketPlanApplication(license.id);
            if (applications.length === 0) {
                continue; // Skip if no Market Plan submitted
            }

            const district = saleAddress.district;
            const subDivision = saleAddress.subDivision;
            const mandal = saleAddress.mmc;

            // Extract marketing data from the submitted application
            for (const application of applications) {
                const reportsData = application.reportsData as unknown as SeedsReportsData;
                const marketingDetails = reportsData?.marketDetails || [];

                for (const detail of marketingDetails) {
                    if (detail.nameOfCrop && detail.nameOfVariety) {
                        records.push({
                            district,
                            subDivision,
                            mandal,
                            crop: detail.nameOfCrop,
                            variety: detail.nameOfVariety,
                            totalQuantityToBeMarketed: detail.quantityToBeMarketed || '',
                        });
                    }
                }
            }
        }

        return records;
    } catch (error) {
        console.error('Error fetching Market Plan records:', error);
        throw new Error('Failed to fetch Market Plan records');
    }
}

// Table-6
export async function getSeedsDistrictFormDReportDetails(
    month?: number,
    year?: number
): Promise<GroupedSeedsDistrictFormDReportDetails> {
    try {
        const licenses = await fetchSeedsFormDReports(Department.SEEDS, Level.DISTRICT, month, year);
        console.log('details*&*&&*', licenses);

        if (!licenses || licenses.length === 0) {
            console.warn('No licenses found for SEEDS department');
            return {};
        }

        const grouped: GroupedSeedsDistrictFormDReportDetails = {};

        for (const license of licenses) {
            const saleAddress = (license.licenseData as unknown as SeedsFormDataType).saleAddress;
            const applications = license.applications;
            for (const application of applications) {
                const reportsData = application as unknown as SeedsReportsApplication;
                const data = reportsData.reportsData as unknown as SeedsReportsData;
                const cropStockReports = data?.cropStockReports || [];
                if (!saleAddress) {
                    console.warn(`Skipping application due to missing sale address data: ${application.id}`);
                    continue;
                }

                const district = saleAddress.district || 'Unknown';
                const subdivision = saleAddress.subDivision || 'Unknown';
                const mandal = saleAddress.mmc || 'Unknown';

                // Initialize nested structure if not exists
                if (!grouped[district]) grouped[district] = {};
                if (!grouped[district][subdivision]) grouped[district][subdivision] = {};
                if (!grouped[district][subdivision][mandal]) grouped[district][subdivision][mandal] = {};

                // Process each crop stock report
                for (const report of cropStockReports) {
                    const cropName = Array.isArray(report.cropName) ? report.cropName[0] : report.cropName; // Handle array or single crop
                    const variety = report.variety || 'Unknown';

                    if (!grouped[district][subdivision][mandal][cropName]) {
                        grouped[district][subdivision][mandal][cropName] = {};
                    }
                    if (!grouped[district][subdivision][mandal][cropName][variety]) {
                        grouped[district][subdivision][mandal][cropName][variety] = {
                            totalStock: 0,
                            totalSale: 0,
                            balance: 0,
                        };
                    }

                    // Aggregate totals
                    grouped[district][subdivision][mandal][cropName][variety].totalStock += report.totalCount;
                    grouped[district][subdivision][mandal][cropName][variety].totalSale += report.totalQuantitySold;
                    grouped[district][subdivision][mandal][cropName][variety].balance +=
                        report.totalCount - report.totalQuantitySold;
                }
            }
        }

        return grouped;
    } catch (error) {
        console.error('Error fetching grouped seeds Form D report details:', error);
        throw new Error('Failed to fetch grouped seeds Form D report details');
    }
}

//Table-5
export async function getSeedsStateFormDReportDetails(
    month?: number,
    year?: number
): Promise<GroupedSeedsStateFormDReportDetails> {
    try {
        const licenses = await fetchSeedsFormDReports(Department.SEEDS, Level.STATE, month, year);
        console.log('details*&*&&*', licenses);
        if (!licenses || licenses.length === 0) {
            console.warn('No licenses found for SEEDS department');
            return {};
        }

        const grouped: GroupedSeedsStateFormDReportDetails = {};

        for (const license of licenses) {
            const saleAddress = (license.licenseData as unknown as SeedsFormDataType).saleAddress;
            const applications = license.applications as unknown as SeedsReportsApplication[];

            for (const application of applications) {
                const reportsData = application.reportsData as SeedsReportsData;
                const cropStockReports = reportsData?.cropStockReports || [];

                if (!saleAddress) {
                    console.warn(`Skipping application due to missing sale address data: ${application.id}`);
                    continue;
                }

                const district = saleAddress.district || 'Unknown';
                const subdivision = saleAddress.subDivision || 'Unknown';
                const mandal = saleAddress.mmc || 'Unknown';

                // Extract month and year from updatedTimeStamp for grouping
                const updatedTimeStamp = application.updatedTimeStamp || application.createdTimeStamp;
                const monthYear = updatedTimeStamp.toISOString().slice(0, 7); // Format as "YYYY-MM"

                // Initialize nested structure if not exists
                if (!grouped[district]) grouped[district] = {};
                if (!grouped[district][subdivision]) grouped[district][subdivision] = {};
                if (!grouped[district][subdivision][mandal]) grouped[district][subdivision][mandal] = {};
                if (!grouped[district][subdivision][mandal][monthYear]) {
                    grouped[district][subdivision][mandal][monthYear] = {};
                }

                // Process each crop stock report
                for (const report of cropStockReports) {
                    const cropName = Array.isArray(report.cropName) ? report.cropName[0] : report.cropName; // Handle array or single crop
                    const variety = report.variety || 'Unknown';

                    if (!grouped[district][subdivision][mandal][monthYear][cropName]) {
                        grouped[district][subdivision][mandal][monthYear][cropName] = {};
                    }
                    if (!grouped[district][subdivision][mandal][monthYear][cropName][variety]) {
                        grouped[district][subdivision][mandal][monthYear][cropName][variety] = {
                            totalStock: 0,
                            totalSale: 0,
                            balance: 0,
                            openingStock: 0,
                            quantityPurchased: 0,
                            totalQuantityImported: 0,
                            totalQuantityExported: 0,
                            closingStock: 0,
                        };
                    }

                    // Aggregate totals
                    grouped[district][subdivision][mandal][monthYear][cropName][variety].totalStock += report.totalCount;
                    grouped[district][subdivision][mandal][monthYear][cropName][variety].totalSale += report.totalQuantitySold;
                    grouped[district][subdivision][mandal][monthYear][cropName][variety].balance +=
                        report.totalCount - report.totalQuantitySold;
                    grouped[district][subdivision][mandal][monthYear][cropName][variety].openingStock += report.openingStock;
                    grouped[district][subdivision][mandal][monthYear][cropName][variety].quantityPurchased +=
                        report.quantityPurchased;
                    grouped[district][subdivision][mandal][monthYear][cropName][variety].totalQuantityImported +=
                        report.totalQuantityImported;
                    grouped[district][subdivision][mandal][monthYear][cropName][variety].totalQuantityExported +=
                        report.totalQuantityExported;
                    grouped[district][subdivision][mandal][monthYear][cropName][variety].closingStock += report.closingStock;
                }
            }
        }

        return grouped;
    } catch (error) {
        console.error('Error fetching grouped seeds Form D report details:', error);
        throw new Error('Failed to fetch grouped seeds Form D report details');
    }
}
