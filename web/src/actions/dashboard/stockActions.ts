'use server';

import { prisma } from "../../../lib/prisma";
import { setSystemRole } from "../utils/rls/setSessionVariables";
import { Department, FormStatus } from "@prisma/client";
import { Type } from "@/sharedutilities/enum/type";

export interface StockSummary {
    totalStock: number;
    totalSale: number;
    balance: number;
}

export interface DashboardStockData {
    summary: {
        seeds: StockSummary;
        fertilizers: StockSummary;
        pesticides: StockSummary;
    };
    saleAnalysis: {
        month: string;
        seedsSale: number;
        fertilizersSale: number;
        pesticidesSale: number;
        totalSale: number;
    }[];
    districtWise: {
        district: string;
        seeds: { sale: number; balance: number };
        fertilizers: { sale: number; balance: number };
        pesticides: { sale: number; balance: number };
    }[];
    approvals: {
        crops: number;
        hybrids: number;
    };
}

export async function getDigitalStockDashboardData(): Promise<DashboardStockData> {
    return setSystemRole(async (tx) => {
        // 1. Fetch all submitted reports for all departments
        const reportApplications = await tx.application.findMany({
            where: {
                applicationForm: { type: Type.REPORTS },
                status: FormStatus.SUBMITTED,
                isDeleted: false,
            },
            select: {
                department: true,
                reportsData: true,
                updatedTimeStamp: true,
                formData: true,
                license: {
                    select: {
                        licenseData: true
                    }
                }
            },
        });

        const summary = {
            seeds: { totalStock: 0, totalSale: 0, balance: 0 },
            fertilizers: { totalStock: 0, totalSale: 0, balance: 0 },
            pesticides: { totalStock: 0, totalSale: 0, balance: 0 },
        };

        const saleAnalysisMap: Record<string, { seeds: number; fertilizers: number; pesticides: number }> = {};
        const districtMap: Record<string, {
            seeds: { sale: number; balance: number };
            fertilizers: { sale: number; balance: number };
            pesticides: { sale: number; balance: number };
        }> = {};

        reportApplications.forEach((app) => {
            const reportsData = app.reportsData as any;
            const cropStockReports = reportsData?.cropStockReports || [];

            let appTotalStock = 0;
            let appTotalSale = 0;

            cropStockReports.forEach((report: any) => {
                const total = report.totalCount || 0;
                const sale = report.totalQuantitySold || 0;
                appTotalStock += total;
                appTotalSale += sale;
            });

            const appBalance = appTotalStock - appTotalSale;
            const deptKey = app.department.toLowerCase() as keyof typeof summary;

            if (summary[deptKey]) {
                summary[deptKey].totalStock += appTotalStock;
                summary[deptKey].totalSale += appTotalSale;
                summary[deptKey].balance += appBalance;
            }

            // Sale Analysis by Month
            const date = app.updatedTimeStamp || new Date();
            const monthYear = date.toLocaleString('default', { month: 'short', year: 'numeric' });
            if (!saleAnalysisMap[monthYear]) {
                saleAnalysisMap[monthYear] = { seeds: 0, fertilizers: 0, pesticides: 0 };
            }
            saleAnalysisMap[monthYear][deptKey] += appTotalSale;

            // District Wise
            // Try to get district from formData or licenseData
            const data = (app.formData || app.license?.licenseData) as any;
            const district = data?.saleAddress?.district || data?.salePointAddress?.address?.district || data?.premisesAddress?.district || 'Unknown';

            if (district !== 'Unknown') {
                if (!districtMap[district]) {
                    districtMap[district] = {
                        seeds: { sale: 0, balance: 0 },
                        fertilizers: { sale: 0, balance: 0 },
                        pesticides: { sale: 0, balance: 0 },
                    };
                }
                districtMap[district][deptKey].sale += appTotalSale;
                districtMap[district][deptKey].balance += appBalance;
            }
        });

        // 2. Fetch approvals for unique crops and hybrids (Seeds specific)
        const seedsLicenses = await tx.license.findMany({
            where: {
                applications: {
                    some: {
                        department: Department.SEEDS,
                    },
                },
                status: 'APPROVED',
                isDeleted: false,
            },
            select: {
                licenseData: true,
            },
        });

        const cropsSet = new Set<string>();
        const hybridsSet = new Set<string>();

        seedsLicenses.forEach((license) => {
            const data = license.licenseData as any;
            const crops = data?.crops || [];
            crops.forEach((crop: any) => {
                if (crop.cropName) {
                    if (crop.isHybrid || crop.hybridName || crop.type?.toLowerCase().includes('hybrid')) {
                        hybridsSet.add(crop.cropName + (crop.hybridName || ''));
                    } else {
                        cropsSet.add(crop.cropName);
                    }
                }
            });
        });

        // Formatting Sale Analysis
        const saleAnalysis = Object.keys(saleAnalysisMap).map((month) => ({
            month,
            seedsSale: saleAnalysisMap[month].seeds,
            fertilizersSale: saleAnalysisMap[month].fertilizers,
            pesticidesSale: saleAnalysisMap[month].pesticides,
            totalSale: saleAnalysisMap[month].seeds + saleAnalysisMap[month].fertilizers + saleAnalysisMap[month].pesticides,
        })).sort((a, b) => new Date(a.month).getTime() - new Date(b.month).getTime());

        // Formatting District Wise
        const districtWise = Object.keys(districtMap).map((district) => ({
            district,
            ...districtMap[district],
        }));

        return {
            summary,
            saleAnalysis,
            districtWise,
            approvals: {
                crops: cropsSet.size,
                hybrids: hybridsSet.size,
            },
        };
    });
}
