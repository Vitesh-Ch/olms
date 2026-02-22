'use server'
import { Category, Department } from "@prisma/client";
import { fetchFertilizerWholeSaleLicenseDetails, fetchPesticidesManufacturingApplications, fetchPesticidesMarketingByOthersReports, getPesticidesManufacturingReports, getSubmittedApplication } from "./helperPrisma";
import { PesticidesManufacturingApplicationFormData } from "@/sharedinterfaces/pesticides/types/manufacturing/formData";
import { MarketingForMSI, PesticidePDFSFormDataType, PesticidesFormDataTypeWithManufacturingAddress, PesticidesManufacturingAmendmentFormDataType } from "@/sharedinterfaces/seeds/seedsTypes";
import { NonFumigationFormData } from "@/sharedinterfaces/pesticides/commericalNonFumigation/nonFumigationFormData.interface";
import { SubCategory } from "@/sharedutilities/enum/type";
import { ApPesticideMarketingOwnProductsFormData } from "@/sharedinterfaces/pesticides/marketing/own-products-AP/ApPesticideMarketingOwnProductsFormData.interface";
import { PesticideMarketingByOthersFormData } from "@/sharedinterfaces/pesticides/marketing/own-products-marketing-by-others/PesticideMarketingByOthersFormData.interface";
import { PesticidesFumigationFormData } from "@/sharedinterfaces/pesticides/Fumigation/PesticidesFumigationFormData";
import { PesticideCategory } from "@/sharedinterfaces/pesticides/Fumigation/InsecticideDetails";
import { ActionsTaken, StepStatus } from "@/sharedinterfaces/applicationStatus/applicationStatus.interface";
import { InsecticideFormData } from "@/sharedinterfaces/pesticides/insecticide/insecticideFormData.interface";
import { ApplicationRecord } from "./seedsMISReports";
import { ApplicationForm } from "@/sharedinterfaces/applicationForm/applicationForm.interface";
import { FormStatus } from "@/sharedutilities/enum/formStatus";

// Interface for grouped pesticide licenses count with totalLicensesCount per mandal
interface GroupedPesticideLicenses {
    [district: string]: {
        [mandal: string]: {
            totalLicensesCount: number;
        };
    };
}

// Interface for grouped marketing licenses data
interface GroupedMarketingLicenses {
    [companyName: string]: {
        distributorCount: number;
        productCount: number;
    };
}

// Interface for grouped PCO (Commercial PCO - Fumigation) licenses data
interface GroupedPCOLicenses {
    [district: string]: {
        [mandal: string]: {
            totalLicensesCount: number;
            companies: {
                [companyName: string]: {
                    methylBromideCount: number;
                    aluminiumPhosphineCount: number;
                    bothMethylBromideAndAluminiumPhosphineCount: number;
                };
            };
        };
    };
}

interface GroupedPesticidesManufacfturingDetails {
    [district: string]: {
        [mandal: string]: {
            totalManufacturingUnits: number;
            completedJanJune: number;
            pendingJanJune: number;
            completedJulDec: number;
            pendingJulDec: number;
        };
    };
}

// Define interfaces
interface GroupedPesticidesManufacturingReports {
    [district: string]: {
        [mandal: string]: {
            noOfStocksSubmitted: number;
            noOfStocksNotSubmitted: number;
        };
    };
}

interface GroupedMarketingReportsLicenses {
    [firmName: string]: {
        totalMarketers: number;
        totalNoStockSubmitted: number;
        totalNonSubmitted: number;
    };
}

interface GroupedMarketingReports {
    [firmName: string]: {
        totalDistributors: number;
        totalSubmittedCount: number;
        totalNonSubmittedCount: number;
    };
}

// Interface for grouped retail dealers reports
interface GroupedRetailDealersReports {
    [districtName: string]: {
        totalRetailerLicensesCount: number;
        totalSubmitted: number;
        totalNonSubmitted: number;
    };
}

interface GroupedPesticidesTotalRetailLicenses {
    [district: string]: {
        [subdivision: string]: {
            [mandal: string]: {
                firmNames: string[];
                totalLicenseCount: number;
            };
        };
    };
}

//Table-1
export async function getGroupedPesticideLicenses(): Promise<GroupedPesticideLicenses> {
    try {
        const licenses = await fetchFertilizerWholeSaleLicenseDetails(Department.PESTICIDES, Category.MANUFACTURING);

        if (!licenses || licenses.length === 0) {
            console.warn('No licenses found for department PESTICIDES');
            return {};
        }

        const grouped: GroupedPesticideLicenses = {};

        for (const license of licenses) {
            const data = license.licenseData as unknown as PesticidesManufacturingAmendmentFormDataType;
            const saleAddress = data?.manufacturingAddress;

            if (
                !saleAddress ||
                !saleAddress.district ||
                !saleAddress.mmc ||
                !license.licenseNumber
            ) {
                console.warn(`Skipping license due to missing data: ${license.licenseNumber}`);
                continue;
            }

            const district = saleAddress.district;
            const mandal = saleAddress.mmc;

            // Initialize nested structure if not exists
            if (!grouped[district]) {
                grouped[district] = {};
            }
            if (!grouped[district][mandal]) {
                grouped[district][mandal] = {
                    totalLicensesCount: 0,
                };
            }

            // Increment count for the mandal
            grouped[district][mandal].totalLicensesCount += 1;
        }

        return grouped;
    } catch (error) {
        console.error('Error fetching grouped pesticide licenses:', error);
        throw new Error('Failed to fetch grouped pesticide licenses');
    }
}


//Table-2
// Function to fetch and group PCO (Commercial PCO - Fumigation) licenses
export async function getGroupedPCOLicenses(): Promise<GroupedPCOLicenses> {
    try {
        const licenses = await fetchFertilizerWholeSaleLicenseDetails(Department.PESTICIDES, Category.PCO);

        if (!licenses || licenses.length === 0) {
            console.warn('No PCO licenses found for department PESTICIDES');
            return {};
        }

        const grouped: GroupedPCOLicenses = {};

        for (const license of licenses) {
            // Debug: Log the raw license data structure
            console.log(`Raw PCO license data for ${license.licenseNumber}:`, {
                licenseData: license.licenseData,
                applications: license.applications
            });

            // Handle case where licenseData might be a JSON string
            let licenseData = license.licenseData;
            if (typeof licenseData === 'string') {
                try {
                    licenseData = JSON.parse(licenseData);
                    console.log("Parsed PCO license data:", licenseData);
                } catch (error) {
                    console.warn(`Failed to parse PCO license data for ${license.licenseNumber}:`, error);
                    continue;
                }
            }

            const data = licenseData as unknown as PesticidesFumigationFormData;
            const fumigationFirmDetails = data?.fumigationFirmDetails;
            const insecticideDetails = data?.insecticideDetails;
            const premisesAddress = data?.premisesAddress;

            if (!fumigationFirmDetails || !insecticideDetails || !premisesAddress) {
                console.warn(`Skipping PCO license due to missing data: ${license.licenseNumber}`, {
                    fumigationFirmDetails: !!fumigationFirmDetails,
                    insecticideDetails: !!insecticideDetails,
                    premisesAddress: !!premisesAddress
                });
                continue;
            }

            const companyName = fumigationFirmDetails.firmName;
            const district = premisesAddress.district;
            const mandal = premisesAddress.mmc;

            // Validate required fields
            if (!companyName || !district || !mandal) {
                console.warn(`Skipping PCO license due to missing address/firm data: ${license.licenseNumber}`, {
                    companyName,
                    district,
                    mandal
                });
                continue;
            }

            // Debug logging to understand data structure
            console.log(`PCO License ${license.licenseNumber}:`, {
                companyName,
                district,
                mandal,
                pesticideCategory: insecticideDetails.pesticideCategory,
                insecticideDetails
            });

            // Initialize nested structure if not exists
            if (!grouped[district]) {
                grouped[district] = {};
            }
            if (!grouped[district][mandal]) {
                grouped[district][mandal] = {
                    totalLicensesCount: 0,
                    companies: {}
                };
            }
            if (!grouped[district][mandal].companies[companyName]) {
                grouped[district][mandal].companies[companyName] = {
                    methylBromideCount: 0,
                    aluminiumPhosphineCount: 0,
                    bothMethylBromideAndAluminiumPhosphineCount: 0,
                };
            }

            // Increment counts based on pesticide category
            const companyGroup = grouped[district][mandal].companies[companyName];

            switch (insecticideDetails.pesticideCategory) {
                case PesticideCategory.METHYL_BROMIDE:
                    companyGroup.methylBromideCount += 1;
                    console.log(`Incremented METHYL_BROMIDE count for ${companyName} in ${district}/${mandal}`);
                    break;
                case PesticideCategory.ALUMINIUM_PHOSPHINE:
                    companyGroup.aluminiumPhosphineCount += 1;
                    console.log(`Incremented ALUMINIUM_PHOSPHINE count for ${companyName} in ${district}/${mandal}`);
                    break;
                case PesticideCategory.BOTH_METHYLBROMIDE_AND_ALUMINIUMPHOSPHINE:
                    companyGroup.bothMethylBromideAndAluminiumPhosphineCount += 1;
                    console.log(`Incremented BOTH_METHYLBROMIDE_AND_ALUMINIUMPHOSPHINE count for ${companyName} in ${district}/${mandal}`);
                    break;
                default:
                    console.warn(`Unknown pesticide category: ${insecticideDetails.pesticideCategory} for license: ${license.licenseNumber}`);
                    break;
            }

            // Increment total licenses count at mandal level
            grouped[district][mandal].totalLicensesCount += 1;
        }

        // Summary of what was found
        let totalLicenses = 0;
        let totalMethylBromide = 0;
        let totalAluminiumPhosphine = 0;
        let totalBoth = 0;

        Object.values(grouped).forEach(districtData => {
            Object.values(districtData).forEach(mandalData => {
                totalLicenses += mandalData.totalLicensesCount;
                Object.values(mandalData.companies).forEach(companyData => {
                    totalMethylBromide += companyData.methylBromideCount;
                    totalAluminiumPhosphine += companyData.aluminiumPhosphineCount;
                    totalBoth += companyData.bothMethylBromideAndAluminiumPhosphineCount;
                });
            });
        });


        return grouped;
    } catch (error) {
        console.error('Error fetching grouped PCO licenses:', error);
        throw new Error('Failed to fetch grouped PCO licenses');
    }
}

//Table-3
// Function to fetch and group marketing licenses with OWN_PRODUCTS_WITH_IN_AP subCategory
// Function to fetch and group marketing licenses
export async function getGroupedMarketingLicenses(): Promise<GroupedMarketingLicenses> {
    try {
        const licenses = await fetchFertilizerWholeSaleLicenseDetails(Department.PESTICIDES, Category.MARKETING);

        if (!licenses || licenses.length === 0) {
            console.warn('No marketing licenses found for OWN_PRODUCTS_WITH_IN_AP subCategory');
            return {};
        }

        const grouped: GroupedMarketingLicenses = {};

        for (const license of licenses) {
            const subCategory = license.applications[0]?.applicationForm.subCategory;
            let manufactureUnitDetail;
            let data;

            // Debug: Log the raw license data structure
            console.log(`Raw license data for ${license.licenseNumber}:`, {
                licenseData: license.licenseData,
                subCategory,
                applications: license.applications
            });

            // Handle case where licenseData might be a JSON string
            let licenseData = license.licenseData;
            if (typeof licenseData === 'string') {
                try {
                    licenseData = JSON.parse(licenseData);
                } catch (error) {
                    console.warn(`Failed to parse license data for ${license.licenseNumber}:`, error);
                    continue;
                }
            }

            if (subCategory === SubCategory.OWN_PRODUCTS_WITH_IN_AP) {
                data = licenseData as unknown as ApPesticideMarketingOwnProductsFormData;
                manufactureUnitDetail = data.manufactureUnitDetail;
            } else if (subCategory === SubCategory.OWN_PRODUCTS_MARKETING_BY_OTHERS) {
                data = licenseData as unknown as PesticideMarketingByOthersFormData;
                manufactureUnitDetail = data.mainManufacturingUnitWithinAp;
            } else {
                data = licenseData as unknown as MarketingForMSI;
                manufactureUnitDetail = data.mainManufactureUnitDetails;
            }

            if (!manufactureUnitDetail) {
                console.warn(`Skipping license due to missing manufactureUnitDetail or firmName: ${license.licenseNumber}`);
                continue;
            }

            const companyName = manufactureUnitDetail.firmName;

            if (!companyName) {
                console.warn(`Skipping license due to missing company name: ${license.licenseNumber}`);
                continue;
            }

            // Debug logging to understand data structure
            console.log(`License ${license.licenseNumber}:`, {
                subCategory,
                companyName,
                distributors: data.distributors,
                pesticides: manufactureUnitDetail.pesticides,
                manufactureUnitDetail
            });

            // Initialize entry if not exists
            if (!grouped[companyName]) {
                grouped[companyName] = {
                    distributorCount: 0,
                    productCount: 0,
                };
            }

            // Count distributors from distributors array
            const distributorSet = new Set<string>();
            if (data.distributors && Array.isArray(data.distributors)) {
                data.distributors.forEach((distributor) => {
                    if (distributor.distributorName) {
                        distributorSet.add(distributor.distributorName);
                    }
                });
            }

            // Also check for distributors in other potential locations
            if (subCategory === SubCategory.OWN_PRODUCTS_WITH_IN_AP) {
                const ownProductsData = data as ApPesticideMarketingOwnProductsFormData;
                if (ownProductsData.ownManufactureUnitDetails && Array.isArray(ownProductsData.ownManufactureUnitDetails)) {
                    ownProductsData.ownManufactureUnitDetails.forEach((unit) => {
                        if (unit.firmName) {
                            distributorSet.add(unit.firmName);
                        }
                    });
                }
            }

            grouped[companyName].distributorCount = distributorSet.size;

            // Count unique pesticides from all manufacturing unit keys based on subcategory
            const pesticideSet = new Set<string>();

            // Helper function to collect pesticides from a manufacturing unit
            const collectPesticidesFromUnit = (unit: any, unitName: string = 'unknown') => {
                if (unit && unit.pesticides && Array.isArray(unit.pesticides)) {
                    console.log(`Processing ${unitName} with ${unit.pesticides.length} pesticides`);
                    unit.pesticides.forEach((pesticide: any) => {
                        if (pesticide && pesticide.name) {
                            pesticideSet.add(pesticide.name);
                            console.log(`Added pesticide: ${pesticide.name} from ${unitName}`);
                        }
                    });
                } else {
                    console.log(`No pesticides found in ${unitName} or unit is null/undefined`);
                }
            };

            // Helper function to collect pesticides from an array of manufacturing units
            const collectPesticidesFromUnits = (units: any[], unitsName: string = 'unknown') => {
                if (units && Array.isArray(units)) {
                    console.log(`Processing ${unitsName} array with ${units.length} units`);
                    units.forEach((unit, index) => {
                        collectPesticidesFromUnit(unit, `${unitsName}[${index}]`);
                    });
                } else {
                    console.log(`No units found in ${unitsName} or units is null/undefined`);
                }
            };

            // Collect pesticides from main manufactureUnitDetail
            collectPesticidesFromUnit(manufactureUnitDetail, 'mainManufactureUnitDetail');

            // Collect pesticides based on subcategory and available keys
            if (subCategory === SubCategory.OWN_PRODUCTS_WITH_IN_AP) {
                const ownProductsData = data as ApPesticideMarketingOwnProductsFormData;

                // ownManufactureUnitDetails
                collectPesticidesFromUnits(ownProductsData.ownManufactureUnitDetails, 'ownManufactureUnitDetails');

                // manufactureUnitDetail (main unit for AP)
                collectPesticidesFromUnit(ownProductsData.manufactureUnitDetail, 'manufactureUnitDetail');

            } else if (subCategory === SubCategory.OWN_PRODUCTS_MARKETING_BY_OTHERS) {
                const marketingByOthersData = data as PesticideMarketingByOthersFormData;

                // mainManufacturingUnitWithinAp
                collectPesticidesFromUnit(marketingByOthersData.mainManufacturingUnitWithinAp, 'mainManufacturingUnitWithinAp');

                // manufacturingUnitWithinAp
                collectPesticidesFromUnits(marketingByOthersData.manufacturingUnitWithinAp, 'manufacturingUnitWithinAp');

                // manufacturingUnitsOtherThanAp
                collectPesticidesFromUnits(marketingByOthersData.manufacturingUnitsOtherThanAp, 'manufacturingUnitsOtherThanAp');

                // coMarketingbyOthersManufacturingUnit
                collectPesticidesFromUnits(marketingByOthersData.coMarketingbyOthersManufacturingUnit, 'coMarketingbyOthersManufacturingUnit');

            } else {
                // For other subcategories (MarketingForMSI and others)
                // Try to access properties that might exist in different interfaces
                const msiData = data as any;

                // Check for different possible property names
                if (msiData.mainManufactureUnitDetails) {
                    collectPesticidesFromUnit(msiData.mainManufactureUnitDetails, 'mainManufactureUnitDetails');
                }

                if (msiData.ownManufactureUnitDetails) {
                    collectPesticidesFromUnits(msiData.ownManufactureUnitDetails, 'ownManufactureUnitDetails');
                }

                if (msiData.otherManufactureUnitDetails) {
                    collectPesticidesFromUnits(msiData.otherManufactureUnitDetails, 'otherManufactureUnitDetails');
                }

                if (msiData.coMarketingManufactureUnitDetails) {
                    collectPesticidesFromUnits(msiData.coMarketingManufactureUnitDetails, 'coMarketingManufactureUnitDetails');
                }

                if (msiData.manufactureUnitDetails) {
                    collectPesticidesFromUnits(msiData.manufactureUnitDetails, 'manufactureUnitDetails');
                }

                if (msiData.mainManufacturingUnitWithinAp) {
                    collectPesticidesFromUnit(msiData.mainManufacturingUnitWithinAp, 'mainManufacturingUnitWithinAp');
                }

                if (msiData.manufacturingUnitWithinAp) {
                    collectPesticidesFromUnits(msiData.manufacturingUnitWithinAp, 'manufacturingUnitWithinAp');
                }

                if (msiData.manufacturingUnitsOtherThanAp) {
                    collectPesticidesFromUnits(msiData.manufacturingUnitsOtherThanAp, 'manufacturingUnitsOtherThanAp');
                }

                if (msiData.coMarketingbyOthersManufacturingUnit) {
                    collectPesticidesFromUnits(msiData.coMarketingbyOthersManufacturingUnit, 'coMarketingbyOthersManufacturingUnit');
                }
            }

            grouped[companyName].productCount = pesticideSet.size;

            // Additional debug logging for counts
            console.log(`Counts for ${companyName}:`, {
                distributorCount: grouped[companyName].distributorCount,
                productCount: grouped[companyName].productCount,
                distributorSet: Array.from(distributorSet),
                pesticideSet: Array.from(pesticideSet)
            });
        }

        return grouped;
    } catch (error) {
        console.error('Error fetching grouped marketing licenses:', error);
        throw new Error('Failed to fetch grouped marketing licenses');
    }
}

//Table-4
export async function getGroupedPesticidesRetailTotalLicenses(month?: number, year?: number): Promise<GroupedPesticidesTotalRetailLicenses> {
    try {
        const licenses = await getPesticidesManufacturingReports(Department.PESTICIDES, Category.INSECTICIDE_LICENSE, month, year);

        if (!licenses || licenses.length === 0) {
            console.warn('No retail licenses found for PESTICIDES department');
            return {};
        }

        const grouped: GroupedPesticidesTotalRetailLicenses = {};

        for (const license of licenses) {
            const data = license.licenseData as unknown as InsecticideFormData; // Adjust type based on actual schema
            const saleAddress = data?.salePointAddress

            if (!saleAddress) {
                console.warn(`Skipping license due to missing address data: ${license.licenseNumber}`);
                continue;
            }

            const district = saleAddress.address.district || 'Unknown';
            const subdivision = saleAddress.address.subDivision || 'Unknown';
            const mandal = saleAddress.address.mmc || 'Unknown';
            const firmName = data?.insecticideFirmDetails?.firmName || 'Unknown';

            // Initialize nested structure if not exists
            if (!grouped[district]) grouped[district] = {};
            if (!grouped[district][subdivision]) grouped[district][subdivision] = {};
            if (!grouped[district][subdivision][mandal]) {
                grouped[district][subdivision][mandal] = {
                    firmNames: [],
                    totalLicenseCount: 0,
                };
            }

            // Add firmName to the list (avoid duplicates)
            if (!grouped[district][subdivision][mandal].firmNames.includes(firmName)) {
                grouped[district][subdivision][mandal].firmNames.push(firmName);
            }

            // Increment total license count for this mandal
            grouped[district][subdivision][mandal].totalLicenseCount += 1;
        }

        return grouped;
    } catch (error) {
        console.error('Error fetching grouped pesticides retail licenses:', error);
        throw new Error('Failed to fetch grouped pesticides retail licenses');
    }
}

//Table-5
export async function getGroupedHouseHoldLicenses(): Promise<GroupedPesticideLicenses> {
    try {
        const licenses = await fetchFertilizerWholeSaleLicenseDetails(Department.PESTICIDES, Category.COMMERCIAL_PCO_NON_FUMIGATION);

        if (!licenses || licenses.length === 0) {
            console.warn('No licenses found for department PESTICIDES');
            return {};
        }

        const grouped: GroupedPesticideLicenses = {};

        for (const license of licenses) {
            const data = license.licenseData as unknown as NonFumigationFormData;
            const saleAddress = data?.salePointAddress;

            if (!saleAddress) {
                console.warn(`Skipping license due to missing data: ${license.licenseNumber}`);
                continue;
            }

            const district = saleAddress.address.district;
            const mandal = saleAddress.address.mmc;

            // Initialize nested structure if not exists
            if (!grouped[district]) {
                grouped[district] = {};
            }
            if (!grouped[district][mandal]) {
                grouped[district][mandal] = {
                    totalLicensesCount: 0,
                };
            }

            // Increment count for the mandal
            grouped[district][mandal].totalLicensesCount += 1;
        }

        return grouped;
    } catch (error) {
        console.error('Error fetching grouped pesticide licenses:', error);
        throw new Error('Failed to fetch grouped pesticide licenses');
    }
}

// Table-6
// Function to fetch and group pesticides retail licenses
export async function getGroupedPesticidesManufacturingApplications(): Promise<GroupedPesticidesManufacfturingDetails> {
    try {
        const applications = await fetchPesticidesManufacturingApplications(Department.PESTICIDES, Category.MANUFACTURING);

        if (!applications || applications.length === 0) {
            console.warn('No manufacturing applications found with submitted status for PESTICIDES department');
            return {};
        }

        const grouped: GroupedPesticidesManufacfturingDetails = {};

        for (const application of applications) {
            const formData = application.formData as unknown as PesticidesManufacturingAmendmentFormDataType;
            const saleAddress = formData?.manufacturingAddress

            if (!saleAddress) {
                console.warn(`Skipping application due to missing address: ${application.id}`);
                continue;
            }

            const district = saleAddress.district || '';
            const mandal = saleAddress.mmc || '';

            // Initialize nested structure if not exists
            if (!grouped[district]) {
                grouped[district] = {};
            }
            if (!grouped[district][mandal]) {
                grouped[district][mandal] = {
                    totalManufacturingUnits: 0,
                    completedJanJune: 0,
                    pendingJanJune: 0,
                    completedJulDec: 0,
                    pendingJulDec: 0,
                };
            }

            // Increment total manufacturing units (applications)
            grouped[district][mandal].totalManufacturingUnits += 1;

            // Process applicationStatuses for half-yearly counts
            for (const status of application.applicationStatuses) {
                let actionData: ActionsTaken;
                try {
                    actionData = typeof status.actionTaken === 'string' ? JSON.parse(status.actionTaken) : status.actionTaken;
                } catch (e) {
                    console.warn(`Failed to parse actions_taken for application ${application.id}: ${e}`);
                    continue;
                }

                const statusValue = actionData?.status;
                const updatedMonth = new Date(status.updatedTimeStamp ?? '').getMonth() + 1; // 1-12 (IST: 02:53 PM IST, Aug 26, 2025)
                const isJanJune = updatedMonth >= 1 && updatedMonth <= 6;
                const isJulDec = updatedMonth >= 7 && updatedMonth <= 12;
                const isCompleted = statusValue === StepStatus.INSPECTION_COMPLETED
                const isPending = statusValue === StepStatus.INSPECTION_PENDING

                if (isJanJune) {
                    if (isCompleted) {
                        grouped[district][mandal].completedJanJune += 1;
                    } else if (isPending) {
                        grouped[district][mandal].pendingJanJune += 1;
                    }
                } else if (isJulDec) {
                    if (isCompleted) {
                        grouped[district][mandal].completedJulDec += 1;
                    } else if (isPending) {
                        grouped[district][mandal].pendingJulDec += 1;
                    }
                }
            }
        }

        return grouped;
    } catch (error) {
        console.error('Error fetching grouped pesticides retail licenses:', error);
        throw new Error('Failed to fetch grouped pesticides retail licenses');
    }
}

//Table-7
export async function getGroupedPesticidesManufacturingReports(): Promise<GroupedPesticidesManufacturingReports> {
    try {
        const licenses = await getPesticidesManufacturingReports(Department.PESTICIDES, Category.MANUFACTURING);

        if (!licenses || licenses.length === 0) {
            console.warn('No manufacturing licenses found for PESTICIDES department');
            return {};
        }

        const grouped: GroupedPesticidesManufacturingReports = {};

        for (const license of licenses) {
            const data = license.licenseData as unknown as PesticidesManufacturingAmendmentFormDataType; // Adjust type based on actual schema
            const saleAddress = data.manufacturingAddress

            if (!saleAddress || !saleAddress.district || !saleAddress.mmc) {
                console.warn(`Skipping license due to missing address data: ${license.licenseNumber}`);
                continue;
            }

            const district = saleAddress.district;
            const mandal = saleAddress.mmc;

            // Initialize nested structure if not exists
            if (!grouped[district]) {
                grouped[district] = {};
            }
            if (!grouped[district][mandal]) {
                grouped[district][mandal] = {
                    noOfStocksSubmitted: 0,
                    noOfStocksNotSubmitted: 0,
                };
            }

            // Check if the license has any report applications with submitted status
            const hasSubmittedReports = license.applications.length > 0;

            // Increment the appropriate counter
            if (hasSubmittedReports) {
                grouped[district][mandal].noOfStocksSubmitted += 1;
            } else {
                grouped[district][mandal].noOfStocksNotSubmitted += 1;
            }
        }

        return grouped;
    } catch (error) {
        console.error('Error fetching grouped pesticides manufacturing licenses:', error);
        throw new Error('Failed to fetch grouped pesticides manufacturing licenses');
    }
}

// Table-8
export async function getPesticidesMarketingByOthersReports(): Promise<GroupedMarketingReportsLicenses> {
    try {
        const licenses = await fetchPesticidesMarketingByOthersReports(Department.PESTICIDES, Category.MARKETING, SubCategory.OWN_PRODUCTS_MARKETING_BY_OTHERS);

        if (!licenses || licenses.length === 0) {
            console.warn('No marketing licenses found for OWN_PRODUCTS_MARKETING_BY_OTHERS subCategory');
            return {};
        }

        const grouped: GroupedMarketingReportsLicenses = {};

        for (const license of licenses) {
            const data = license.licenseData as unknown as PesticideMarketingByOthersFormData;
            const mainManufacturingUnitWithinAp = data.mainManufacturingUnitWithinAp;

            if (!mainManufacturingUnitWithinAp || !mainManufacturingUnitWithinAp.firmName) {
                console.warn(`Skipping license due to missing mainManufacturingUnitWithinAp or firmName: ${license.licenseNumber}`);
                continue;
            }

            const firmName = mainManufacturingUnitWithinAp.firmName;

            // Initialize entry if not exists
            if (!grouped[firmName]) {
                grouped[firmName] = {
                    totalMarketers: 0,
                    totalNoStockSubmitted: 0,
                    totalNonSubmitted: 0,
                };
            }

            // Count total marketers based on length of marketerPesticidesDetails arrays
            let totalMarketers = 0;
            [mainManufacturingUnitWithinAp, ...data.manufacturingUnitWithinAp, ...data.manufacturingUnitsOtherThanAp, ...data.coMarketingbyOthersManufacturingUnit].forEach((unit) => {
                totalMarketers += unit.marketerPesticidesDetails?.length || 0;
            });
            grouped[firmName].totalMarketers += totalMarketers; // Aggregate across licenses for the firm

            // Check for stock submission based on applications with type 'Reports' and status 'submitted'
            const hasSubmittedReports = license.applications.length > 0;

            // Increment counts based on stock submission
            if (hasSubmittedReports) {
                grouped[firmName].totalNoStockSubmitted += 1;
            } else {
                grouped[firmName].totalNonSubmitted += 1;
            }
        }

        return grouped;
    } catch (error) {
        console.error('Error fetching grouped marketing licenses:', error);
        throw new Error('Failed to fetch grouped marketing licenses');
    }
}

//Table-9
export async function getPesticidesMarketingReports(): Promise<GroupedMarketingReports> {
    try {
        const licenses = await getPesticidesManufacturingReports(Department.PESTICIDES, Category.MARKETING);

        if (!licenses || licenses.length === 0) {
            console.warn('No marketing licenses found');
            return {};
        }

        const grouped: GroupedMarketingReports = {};

        for (const license of licenses) {
            const data = license.licenseData as unknown as PesticidePDFSFormDataType;
            let firmName = '';

            // Fetch firmName from the appropriate field based on the type
            if ('manufactureUnitDetail' in data && data.manufactureUnitDetail && data.manufactureUnitDetail.firmName) {
                firmName = data.manufactureUnitDetail.firmName;
            } else if ('mainManufactureUnitDetails' in data && data.mainManufactureUnitDetails && data.mainManufactureUnitDetails.firmName) {
                firmName = data.mainManufactureUnitDetails.firmName;
            } else if ('mainManufacturingUnitWithinAp' in data && data.mainManufacturingUnitWithinAp && data.mainManufacturingUnitWithinAp.firmName) {
                firmName = data.mainManufacturingUnitWithinAp.firmName;
            }

            if (!firmName) {
                console.warn(`Skipping license due to missing firmName: ${license.licenseNumber}`);
                continue;
            }

            // Initialize entry if not exists
            if (!grouped[firmName]) {
                grouped[firmName] = {
                    totalDistributors: 0,
                    totalSubmittedCount: 0,
                    totalNonSubmittedCount: 0,
                };
            }

            // Count total distributors from distributors array (common field)
            const totalDistributors = data.distributors?.length || 0;
            grouped[firmName].totalDistributors += totalDistributors; // Aggregate across licenses for the firm

            // Check for stock submission based on applications with type 'Reports' and status 'submitted'
            const hasSubmittedReports = license.applications.length > 0;

            // Increment counts based on stock submission
            if (hasSubmittedReports) {
                grouped[firmName].totalSubmittedCount += 1;
            } else {
                grouped[firmName].totalNonSubmittedCount += 1;
            }
        }

        return grouped;
    } catch (error) {
        console.error('Error fetching grouped marketing reports:', error);
        throw new Error('Failed to fetch grouped marketing reports');
    }
}

// Table-10
export async function getPesticidesRetailDealersReports(month?: number, year?: number): Promise<GroupedRetailDealersReports> {
    try {
        const licenses = await getPesticidesManufacturingReports(Department.PESTICIDES, Category.INSECTICIDE_LICENSE, month, year);

        if (!licenses || licenses.length === 0) {
            console.warn('No retail licenses found for PESTICIDES department');
            return {};
        }

        const grouped: GroupedRetailDealersReports = {};

        for (const license of licenses) {
            const data = license.licenseData as unknown as InsecticideFormData; // Adjust type based on actual schema
            const saleAddress = data?.salePointAddress;

            if (!saleAddress || !saleAddress.address || !saleAddress.address.district) {
                console.warn(`Skipping license due to missing district: ${license.licenseNumber}`);
                continue;
            }

            const districtName = saleAddress.address.district;

            // Initialize entry if not exists
            if (!grouped[districtName]) {
                grouped[districtName] = {
                    totalRetailerLicensesCount: 0,
                    totalSubmitted: 0,
                    totalNonSubmitted: 0,
                };
            }

            // Increment total retailer licenses count
            grouped[districtName].totalRetailerLicensesCount += 1;

            // Check for submitted reports applications
            const hasSubmittedReports = license.applications.length > 0;

            // Increment counts based on submission
            if (hasSubmittedReports) {
                grouped[districtName].totalSubmitted += 1;
            } else {
                grouped[districtName].totalNonSubmitted += 1;
            }
        }

        return grouped;
    } catch (error) {
        console.error('Error fetching grouped pesticides retail dealers reports:', error);
        throw new Error('Failed to fetch grouped pesticides retail dealers reports');
    }
}


export async function getSubmittedPesticidesApplications(department: Department): Promise<ApplicationRecord[]> {
    console.log('department sss', department)
    try {
        const applications = await getSubmittedApplication(department, [FormStatus.SUBMITTED, FormStatus.RETURNED]);
        if (!applications || applications.length === 0) {
            console.warn('No submitted applications found for department SEEDS');
            return [];
        }
        const records: ApplicationRecord[] = [];

        for (const app of applications) {
            const lastStatus = app.applicationStatuses?.slice(-1)[0];
            const updatedDate = lastStatus?.createdTimeStamp || null;
            const formData = app.formData as any; // Cast to any for JSON access
            const applicationData = app.applicationForm as ApplicationForm
            let unitAddress;
            let firmName;
            let daysSinceLastUpdate: number = 0;
            if (lastStatus?.createdTimeStamp) {
                const lastDate = new Date(lastStatus.createdTimeStamp);
                const currentDate = new Date();

                const diffMs = currentDate.getTime() - lastDate.getTime(); // difference in milliseconds
                daysSinceLastUpdate = Math.floor(diffMs / (1000 * 60 * 60 * 24)); // convert ms → days
            }

            switch (applicationData?.category) {
                case Category.MANUFACTURING:
                    switch (applicationData?.subCategory) {
                        case SubCategory.MANUFACTURING_PESTICIDE_TECHNICALS:
                        case SubCategory.MANUFACTURING_PESTICIDE_FORMULATIONS:
                        case SubCategory.BOTH_FORMULATIONS_AND_TECHNICALS:
                        case SubCategory.LEAVE_LICENSE:
                            unitAddress = formData?.manufacturingAddress || {};
                            firmName = formData?.firmDetails?.firmName || 'N/A';
                        case SubCategory.NOC_FORM_B:
                            unitAddress = formData?.manufacturingAddress || {};
                            firmName = formData?.firmDetails?.firmName || formData?.nocDetails?.manufacturingUnitName || 'N/A';
                        default:
                            break;
                    }

                case Category.MARKETING: {
                    const saleAddress = formData?.saleAddress?.[0] || {};
                    if (
                        applicationData?.subCategory === SubCategory.OWN_PRODUCTS_WITH_IN_AP
                    ) {
                        unitAddress = formData?.ownManufactureUnitDetails?.address || saleAddress;
                        firmName = formData?.firmDetails?.firmName ??
                        (Array.isArray(formData?.ownManufactureUnitDetails)
                            ? formData.ownManufactureUnitDetails[0]?.firmName
                            : '') ??
                        ''
                    } else if (applicationData?.subCategory === SubCategory.OWN_PRODUCTS_OTHER_THAN_AP ||
                        applicationData?.subCategory === SubCategory.OWN_PRODUCTS_AND_CO_MARKETING) {
                        unitAddress = formData?.mainManufactureUnitDetails?.manufactureAddress || saleAddress;
                        firmName = formData?.firmDetails?.firmName ?? formData?.mainManufactureUnitDetails?.firmName ?? ''
                    } else if (applicationData?.subCategory === SubCategory.OWN_PRODUCTS_MARKETING_BY_OTHERS) {

                        unitAddress = formData?.mainManufacturingUnitWithinAp?.address || saleAddress;
                        firmName = formData?.firmDetails?.firmName || formData?.mainManufacturingUnitWithinAp?.firmName || ''
                    }
                    break;
                }

                case Category.PCO:
                    unitAddress = formData?.premisesAddress || formData?.addressOfPremises || {};
                    firmName = formData?.firmDetails?.firmName || formData?.fumigationFirmDetails?.firmName || '';
                    break;
                case Category.BIO_PESTICIDES:
                    unitAddress = formData?.manufacturingAddress || {};
                    firmName = formData?.firmDetails?.firmName || '';
                    break;

                case Category.INSECTICIDE_LICENSE:
                    unitAddress =
                        formData?.premisesAddress ||
                        formData?.stockedAddress?.address ||
                        formData?.salePointAddress?.address?.[0] ||
                        formData?.salePointAddress?.address ||
                        {};
                    firmName = formData?.firmDetails?.firmName || formData?.insecticideFirmDetails?.firmName || '';
                    break;

                case Category.COMMERCIAL_PCO_NON_FUMIGATION:
                    unitAddress = formData?.premisesAddress ||
                        formData?.salePointAddress?.address
                        || {};
                    firmName = formData?.firmDetails?.firmName || formData?.nonFumigationFirmDetails?.firmName || '';
                    break;

                default:
                    unitAddress = {};
                    firmName = 'N/A';
                    break;
            }


            const nameOfTheFirm = firmName || 'N/A';
            const addressOfTheFirm =
                typeof unitAddress === 'object' && unitAddress
                    ? [
                        unitAddress.doorNo,
                        unitAddress.location,
                        unitAddress.vtc,
                        unitAddress.mmc,
                        unitAddress.subDivision,
                        unitAddress.district,
                        unitAddress.state,
                        unitAddress.pinCode,
                    ].filter(Boolean).join(', ') || 'N/A'
                    : (typeof unitAddress === 'string' ? unitAddress : 'N/A');

            const latestPendingStatus = app.applicationStatuses[0]; // Only one record due to 'take: 1'

            // Extract staff information from processedBy relation
            let applicationCurrentlyWith = 'N/A';
            let designation = 'N/A';
            let district = 'N/A';
            let mandal = 'N/A';

            if (app.status === FormStatus.RETURNED) {
                applicationCurrentlyWith = 'Returned';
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
                addressOfTheFirm: addressOfTheFirm,
                applicationCurrentlyWith,
                designation,
                district,
                mandal,
                dateOnWhichApplicationReceived: updatedDate, // Assuming same as dateOfApplication; adjust if different
                daysSinceLastUpdate: daysSinceLastUpdate,
            });
        }

        return records;
    } catch (error) {
        console.error('Error fetching submitted SEEDS applications:', error);
        throw new Error('Failed to fetch submitted SEEDS applications');
    }
}
