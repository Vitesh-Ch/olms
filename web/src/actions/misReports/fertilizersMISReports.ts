'use server'
import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { Department, Category } from '@prisma/client';
import { SubCategory } from '@/sharedutilities/enum/type';
import { ManufacturingA2License } from '@/sharedutilities/enum/fertilizers';
import { OtherStateFormulations, NPKGranulatedMixtureFertilizer, APMicroNutrients } from '@/sharedinterfaces/fertilizers/manufacturing/fertilizerManufacturingFLicenseFormData';
import { fetchTotalFertilizerLicenses, fetchFertilizerManufacturingLicenses, fetchFertilizerApplications, fetchFertilizerLicensesforValidity, fetchFertilizerWholeSaleLicenseDetails, getSubmittedApplication } from './helperPrisma';
import { FertilizersManufacturingFLicenseFormData } from '@/sharedinterfaces/fertilizers/manufacturing/fertilizerManufacturingFLicenseFormData';
import { FertilizerManufacturingA2LicenseApplication } from '@/sharedinterfaces/fertilizers/manufacturing/fertilizerManufacturingA2LicenseApplication.interface';
import { FertilizersManufacturingA2LicenseFormData } from '@/sharedinterfaces/fertilizers/manufacturing/FertilizersManufacturingA2LicenseFormData';
import { FormStatus } from '@/sharedutilities/enum/formStatus';
import { FertilizersWholesaleFormData } from '@/sharedinterfaces/fertilizers/wholesale/fertilizersWholesaleFormData.interface';
import { getDistrictName, getMandalName, getSubDivisionName, getVillageName } from '@/components/utils/helpers';
import { FertilizersRetailFormData, RetailLicenseType } from '@/sharedinterfaces/fertilizers/retail/fertilizersRetailFormData.interface';
import { ApplicationStageStatus } from '@prisma/client';
import { FertilizerFormDataType, FertilizersFormDataTypeForManufacturing, FertilizersFormDataTypeForRetailAndWholesale } from '@/sharedinterfaces/seeds/seedsTypes';
import { FirmDetails } from '@/sharedinterfaces/additionalInterfaces/firmDetails.interface';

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

// Interface for Total Number of Licenses - Table 1
export interface TotalLicensesRecord {
    district: string;
    divisions: {
        division: string;
        mandals: {
            mandal: string;
            manufacturingFormFLicenses: number;
            manufacturingFormA2Licenses: number;
            stateWholesaleLicenses: number;
            districtWholesaleLicenses: number;
            divisionalWholesaleLicenses: number;
            retailLicenses: number;
        }[];
    }[];
}

// Interface for Details of Manufacturing F Licenses - Table 2
interface ManufacturingFLicensesRecord {
    district: string;
    divisions: {
        division: string;
        mandals: {
            mandal: string;
            totalCategoryCount: number;
            categoryTypes: {
                categoryType: string;
                enumValues: {
                    enumName: string;
                    count: number;
                }[];
            }[];
            otherStateFormulations: {
                gradeType: string;
                count: number;
            }[];
            licenseCreatedTimestamp: Date;
            validity: Date | null;
        }[];
    }[];
}

// Interface for Details of Manufacturing A2 Licenses - Table 3
interface ManufacturingA2LicensesRecord {
    district: string;
    divisions: {
        division: string;
        mandals: {
            mandal: string;
            totalProductCount: number;
            products: {
                productName: string;
                count: number;
            }[];
            licenseCreatedTimestamp: Date;
            validity: Date | null;
        }[];
    }[];
}

// Interface for Details of Licenses Processed - Table 4 (Applications)
interface LicensesProcessedRecord {
    district: string;
    divisions: {
        division: string;
        mandals: {
            mandal: string;
            totalApplicationsReceived: number;
            applicationsUnderProcess: number;
            applicationsSanctioned: number;
            applicationsRejected: number;
        }[];
    }[];
}

// Interface for Details of Valid Licenses, Grace Period and Expired Licenses - Table 5
interface LicenseValidityRecord {
    district: string;
    divisions: {
        division: string;
        mandals: {
            mandal: string;
            totalLicenses: number;
            licensesInGracePeriod: number;
            licensesExpired: number;
        }[];
    }[];
}
interface GroupedWholesaleLicenses {
    [district: string]: {
        [subdivision: string]: {
            [mandal: string]: {
                WHOLESALE_STATE: number;
                WHOLESALE_DISTRICT: number;
                WHOLESALE_DIVISIONAL: number;
            };
        };
    };
}

// Interface for grouped retail licenses by sub_category
interface GroupedRetailLicenses {
    [district: string]: {
        [subdivision: string]: {
            [mandal: string]: {
                PRIVATE_RETAIL: number;
                CO_OPERATIVE_SOCIETY: number;
                FARMER_PRODUCER_ORGANIZATIONS: number;
                RSK: number;
            };
        };
    };
}


export async function getSubmittedFertilizersApplications(department: Department): Promise<ApplicationRecord[]> {
    try {
        const applications = await getSubmittedApplication(department, [FormStatus.SUBMITTED, FormStatus.RETURNED]);
        if (!applications || applications.length === 0) {
            console.warn('No submitted or returned applications found for department FERTILIZERS');
            return [];
        }

        const records: ApplicationRecord[] = [];

        for (const app of applications) {
            const formData = app.formData as unknown as FertilizerFormDataType;
            const saleAddress = (formData as FertilizersFormDataTypeForRetailAndWholesale)?.saleAddress || (formData as FertilizersManufacturingA2LicenseFormData)?.addressOfManufacturingUnit || (formData as FertilizersManufacturingFLicenseFormData)?.premisesAddress || {};
            const firmDetails = (formData as FertilizerFormDataType)?.firmDetails || {};

            let nameOfTheFirm = (firmDetails as FirmDetails).firmName || (formData as FertilizersFormDataTypeForRetailAndWholesale).businessDetails?.nameOfConcern || 'N/A';

            // Ensure address components are resolved to names
            const districtName = getDistrictName(saleAddress.district) || saleAddress.district || '';
            const subDivisionName = getSubDivisionName(saleAddress?.district ?? "", saleAddress.subDivision) || saleAddress.subDivision || '';
            const mandalName = getMandalName(saleAddress.district ?? "", saleAddress.mmc ?? "") || saleAddress.mmc || '';
            const villageName = getVillageName(saleAddress.district ?? "", saleAddress.mmc ?? "", saleAddress.vtc ?? "") || saleAddress.vtc || '';

            const addressOfTheFirm =
                `${saleAddress.doorNo || ''}, ${saleAddress.location || ''}, ${villageName}, ${mandalName}, ${subDivisionName}, ${districtName}, ${saleAddress.state || ''} - ${saleAddress.pinCode || ''}`
                    .replace(/,\s*,/g, ',')
                    .replace(/^,\s*/, '')
                    .replace(/,\s*$/, '')
                    .trim() ||
                'N/A';


            const latestPendingStatus = app.applicationStatuses[0]; // Only one record due to 'take: 1'

            let daysSinceLastUpdate: number = 0;
            if (latestPendingStatus?.createdTimeStamp) {
                const lastDate = new Date(latestPendingStatus.createdTimeStamp);
                const currentDate = new Date();
                const diffMs = currentDate.getTime() - lastDate.getTime();
                daysSinceLastUpdate = Math.floor(diffMs / (1000 * 60 * 60 * 24));
            }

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
                addressOfTheFirm,
                applicationCurrentlyWith,
                designation,
                district,
                mandal,
                dateOnWhichApplicationReceived: app.createdTimeStamp, // Assuming same as dateOfApplication; adjust if different
                daysSinceLastUpdate: daysSinceLastUpdate,
            });
        }

        return records;
    } catch (error) {
        console.error('Error fetching submitted FERTILIZERS applications:', error);
        throw new Error('Failed to fetch submitted FERTILIZERS applications');
    }
}
/**
 * Fetches Total Number of Licenses records - Table 1
 * Groups licenses by district, division, mandal and counts different license types
 */
export async function getTotalFertilizersLicensesRecords(): Promise<TotalLicensesRecord[]> {
    try {
        console.log('Starting to fetch Total Fertilizer Licenses records...');
        const startTime = Date.now();
        
        const licenses = await fetchTotalFertilizerLicenses();
        const fetchTime = Date.now() - startTime;        
        if (!licenses || licenses.length === 0) {
            console.warn('No licenses found for department FERTILIZERS');
            return [];
        }

        const groupedData: { [district: string]: TotalLicensesRecord } = {};
        let processedCount = 0;
        let skippedCount = 0;
        const totalLicenses = licenses.length;

        console.log(`Starting to process ${totalLicenses} licenses...`);

        for (const license of licenses) {
            processedCount++;
            if (processedCount % 100 === 0) {
                console.log(`Processing license ${processedCount}/${totalLicenses}...`);
            }
            
            const data = license.licenseData as any;
            const saleAddress = data?.saleAddress || data?.addressOfManufacturingUnit || data?.premisesAddress;
            const firmDetails = data?.firmDetails;

            // Skip licenses with missing critical data to avoid errors
            // if (!saleAddress) {
            //     console.warn(`Skipping license ${license.licenseNumber} due to missing address data`);
            //     skippedCount++;
            //     continue;
            // }

            const district = saleAddress?.district || '';
            const division = saleAddress?.subDivision || '';
            const mandal = saleAddress?.mmc || '';
            const subCategory = license.applications[0]?.applicationForm.subCategory;
            const category = license.applications[0]?.applicationForm.category;

            // Skip licenses with missing or invalid address data
            if (!district || !division || !mandal) {
                console.warn(`Skipping license ${license.licenseNumber} due to missing address data: district=${district}, division=${division}, mandal=${mandal}`);
                skippedCount++;
                continue;
            }

            // Initialize district if not exists
            if (!groupedData[district]) {
                groupedData[district] = {
                    district,
                    divisions: [],
                };
            }

            // Find or create division
            let divisionObj = groupedData[district].divisions.find((d) => d.division === division);
            if (!divisionObj) {
                divisionObj = {
                    division,
                    mandals: [],
                };
                groupedData[district].divisions.push(divisionObj);
            }

            // Find or create mandal
            let mandalObj = divisionObj.mandals.find((m) => m.mandal === mandal);
            if (!mandalObj) {
                mandalObj = {
                    mandal,
                    manufacturingFormFLicenses: 0,
                    manufacturingFormA2Licenses: 0,
                    stateWholesaleLicenses: 0,
                    districtWholesaleLicenses: 0,
                    divisionalWholesaleLicenses: 0,
                    retailLicenses: 0,
                };
                divisionObj.mandals.push(mandalObj);
            }

            // Count licenses based on subCategory and category
            if (subCategory === SubCategory.MANUFACTURING_F_LICENSE) {
                mandalObj.manufacturingFormFLicenses++;
            } else if (subCategory === SubCategory.MANUFACTURING_A2_LICENSE) {
                mandalObj.manufacturingFormA2Licenses++;
            } else if (category === Category.WHOLESALE) {
                mandalObj.stateWholesaleLicenses++;
            } else if (category === Category.RETAIL) {
                mandalObj.retailLicenses++;
            }
        }

        // Convert groupedData to array and sort for consistency
        console.log('Total districts found:', Object.keys(groupedData).length);
        
        // Check if we have any data to process
        if (Object.keys(groupedData).length === 0) {
            console.warn('No valid data found after processing licenses');
            return [];
        }
        
        let result: TotalLicensesRecord[];
        
        try {
            result = Object.values(groupedData)
                .filter(district => {
                    if (!district || !district.district) {
                        return false;
                    }
                    return true;
                })
                .map((district) => {
                    console.log(`Processing district: ${district.district} with ${district.divisions.length} divisions`);
                    return {
                        ...district,
                        divisions: district.divisions
                            .filter(div => {
                                if (!div || !div.division) {
                                    console.warn(`Filtering out invalid division in district ${district.district}:`, div);
                                    return false;
                                }
                                return true;
                            })
                            .sort((a: any, b: any) => {
                                // Safe sorting with fallback for undefined values
                                const aDiv = a?.division || '';
                                const bDiv = b?.division || '';
                                return aDiv.localeCompare(bDiv);
                            }),
                    };
                })
                .sort((a: any, b: any) => {
                    // Safe sorting with fallback for undefined values
                    const aDistrict = a?.district || '';
                    const bDistrict = b?.district || '';
                    return aDistrict.localeCompare(bDistrict);
                });
        } catch (sortError) {
            console.error('Error during sorting:', sortError);
            console.error('Grouped data structure:', JSON.stringify(groupedData, null, 2));
            throw new Error(`Sorting failed: ${sortError instanceof Error ? sortError.message : 'Unknown error'}`);
        }

        // Sort mandals within each division
        for (const district of result) {
            if (district && district.divisions) {
                for (const division of district.divisions) {
                    if (division && division.mandals) {
                        division.mandals.sort((a: any, b: any) => {
                            // Safe sorting with fallback for undefined values
                            const aMandal = a?.mandal || '';
                            const bMandal = b?.mandal || '';
                            return aMandal.localeCompare(bMandal);
                        });
                    }
                }
            }
        }

        return result;
    } catch (error) {
        console.error('Error fetching Total Licenses records:', error);
        
        // Check if it's a transaction timeout error
        if (error instanceof Error && error.message.includes('Transaction already closed')) {
            console.error('Transaction timeout detected. Consider increasing timeout or optimizing query.');
        }
        
        throw new Error('Failed to fetch Total Licenses records');
    }
}

/**
 * Fetches Details of Manufacturing F Licenses records - Table 2
 * Groups manufacturing F licenses by district, division, mandal and collects categories with counts
 */
export async function getManufacturingFLicensesRecords(): Promise<ManufacturingFLicensesRecord[]> {
    try {
        const licenses = await fetchFertilizerManufacturingLicenses(SubCategory.MANUFACTURING_F_LICENSE);
        if (!licenses || licenses.length === 0) {
            console.warn('No licenses found for department FERTILIZERS');
            return [];
        }

        const groupedData: { [district: string]: ManufacturingFLicensesRecord } = {};

        for (const license of licenses) {
            const data = license.licenseData as unknown as FertilizersManufacturingFLicenseFormData;
            const saleAddress = data?.premisesAddress;
            const firmDetails = data?.firmDetails;
            const subCategory = license.applications[0]?.applicationForm.subCategory;

            // Only process Manufacturing F Licenses
            if (subCategory !== SubCategory.MANUFACTURING_F_LICENSE) {
                continue;
            }

            const district = saleAddress?.district || '';
            const division = saleAddress?.subDivision || '';
            const mandal = saleAddress?.mmc || '';

            // Initialize district if not exists
            if (!groupedData[district]) {
                groupedData[district] = {
                    district,
                    divisions: [],
                };
            }

            // Find or create division
            let divisionObj = groupedData[district].divisions.find((d) => d.division === division);
            if (!divisionObj) {
                divisionObj = {
                    division,
                    mandals: [],
                };
                groupedData[district].divisions.push(divisionObj);
            }

            // Find or create mandal
            let mandalObj = divisionObj.mandals.find((m) => m.mandal === mandal);
            if (!mandalObj) {
                mandalObj = {
                    mandal,
                    totalCategoryCount: 0,
                    categoryTypes: [],
                    otherStateFormulations: [],
                    licenseCreatedTimestamp: license.createdTimeStamp,
                    validity: license.validity,
                };
                divisionObj.mandals.push(mandalObj);
            }

            // Helper function to determine category type from enum value
            const getCategoryType = (enumValue: string): string => {
                if (Object.values(NPKGranulatedMixtureFertilizer).includes(enumValue as NPKGranulatedMixtureFertilizer)) {
                    return 'NPKGranulatedMixtureFertilizer';
                } else if (Object.values(APMicroNutrients).includes(enumValue as APMicroNutrients)) {
                    return 'APMicroNutrients';
                } else if (Object.values(OtherStateFormulations).includes(enumValue as OtherStateFormulations)) {
                    return 'OtherStateFormulations';
                } else if (Object.values(ManufacturingA2License).includes(enumValue as ManufacturingA2License)) {
                    return 'ManufacturingA2License';
                }
                return 'Unknown';
            };

            // Helper function to add category and increment total count
            const addCategory = (categoryName: string) => {
                if (categoryName) {
                    mandalObj.totalCategoryCount++;
                    const categoryType = getCategoryType(categoryName);
                    let existingCategory = mandalObj.categoryTypes.find(c => c.categoryType === categoryType);
                    if (!existingCategory) {
                        existingCategory = { categoryType, enumValues: [] };
                        mandalObj.categoryTypes.push(existingCategory);
                    }

                    // Add the specific enum value to the category
                    const existingEnumValue = existingCategory.enumValues.find(e => e.enumName === categoryName);
                    if (existingEnumValue) {
                        existingEnumValue.count++;
                    } else {
                        existingCategory.enumValues.push({ enumName: categoryName, count: 1 });
                    }
                }
            };

            // Helper function to add other state formulations and increment count
            const addOtherStateFormulation = (gradeType: string) => {
                if (gradeType) {
                    const existingFormulation = mandalObj.otherStateFormulations.find(f => f.gradeType === gradeType);
                    if (existingFormulation) {
                        existingFormulation.count++;
                    } else {
                        mandalObj.otherStateFormulations.push({ gradeType, count: 1 });
                    }
                }
            };

            // Collect categories from fLicenseSubCategories
            if (data.fLicenseSubCategories && Array.isArray(data.fLicenseSubCategories)) {
                data.fLicenseSubCategories.forEach((category) => {
                    addCategory(String(category));
                });
            }

            // Collect categories from productWithInAPStore
            if (data.productWithInAPStore && Array.isArray(data.productWithInAPStore)) {
                data.productWithInAPStore.forEach((product) => {
                    if (product.category) {
                        addCategory(String(product.category));
                    }
                    // Check if it's OtherStateFormulations and collect grade types
                    if (Object.values(OtherStateFormulations).includes(product.category as OtherStateFormulations) && product.gradeAndComposition) {
                        product.gradeAndComposition.forEach((grade: any) => {
                            if (grade.gradeType) {
                                addOtherStateFormulation(grade.gradeType);
                            }
                        });
                    }
                });
            }

            // Collect categories from productWithOtherThanAP
            if (data.productWithOtherThanAP && Array.isArray(data.productWithOtherThanAP)) {
                data.productWithOtherThanAP.forEach((product) => {
                    if (product.category) {
                        addCategory(String(product.category));
                    }
                    // Check if it's OtherStateFormulations and collect grade types
                    if (Object.values(OtherStateFormulations).includes(product.category as OtherStateFormulations) && product.gradeAndComposition) {
                        product.gradeAndComposition.forEach((grade: any) => {
                            if (grade.gradeType) {
                                addOtherStateFormulation(grade.gradeType);
                            }
                        });
                    }
                });
            }
        }

        // Sort categories and formulations by count (descending) and then by name for consistency
        Object.values(groupedData).forEach(district => {
            district.divisions.forEach(division => {
                division.mandals.forEach(mandal => {
                    mandal.categoryTypes.sort((a, b) => {
                        // First sort by total enum values count (descending)
                        const aTotalCount = a.enumValues.reduce((sum, ev) => sum + ev.count, 0);
                        const bTotalCount = b.enumValues.reduce((sum, ev) => sum + ev.count, 0);
                        if (bTotalCount !== aTotalCount) {
                            return bTotalCount - aTotalCount;
                        }
                        // Then sort by category type name (ascending)
                        return a.categoryType.localeCompare(b.categoryType);
                    });

                    mandal.otherStateFormulations.sort((a, b) => {
                        // First sort by count (descending)
                        if (b.count !== a.count) {
                            return b.count - a.count;
                        }
                        // Then sort by grade type (ascending)
                        return a.gradeType.localeCompare(b.gradeType);
                    });
                });
            });
        });

        // Convert groupedData to array and sort for consistency
        const result = Object.values(groupedData)
            .map((district) => ({
                ...district,
                divisions: district.divisions.sort((a, b) => a.division.localeCompare(b.division)),
            }))
            .sort((a, b) => a.district.localeCompare(b.district));

        for (const district of result) {
            for (const division of district.divisions) {
                division.mandals.sort((a, b) => a.mandal.localeCompare(b.mandal));
            }
        }

        return result;
    } catch (error) {
        console.error('Error fetching Manufacturing F Licenses records:', error);
        throw new Error('Failed to fetch Manufacturing F Licenses records');
    }
}
/**
 * Fetches Details of Manufacturing A2 Licenses records - Table 3
 * Groups manufacturing A2 licenses by district, division, mandal and collects product names with counts
 */
export async function getManufacturingA2LicensesRecords(): Promise<ManufacturingA2LicensesRecord[]> {
    try {
        const licenses = await fetchFertilizerManufacturingLicenses(SubCategory.MANUFACTURING_A2_LICENSE);
        if (!licenses || licenses.length === 0) {
            console.warn('No licenses found for department FERTILIZERS');
            return [];
        }

        const groupedData: { [key: string]: ManufacturingA2LicensesRecord } = {};

        for (const license of licenses) {
            const data = license.licenseData as unknown as FertilizersManufacturingA2LicenseFormData;
            const saleAddress = data?.addressOfManufacturingUnit;
            const firmDetails = data?.firmDetails;
            const subCategory = license.applications[0]?.applicationForm.subCategory;

            // Only process Manufacturing A2 Licenses
            if (subCategory !== SubCategory.MANUFACTURING_A2_LICENSE) {
                continue;
            }

            const district = saleAddress?.district || '';
            const division = saleAddress?.subDivision || '';
            const mandal = saleAddress?.mmc || '';

            // Create unique key for grouping
            const key = `${district}-${division}-${mandal}`;

            if (!groupedData[key]) {
                groupedData[key] = {
                    district,
                    divisions: [],
                };
            }

            // Find or create division
            let divisionObj = groupedData[key]?.divisions.find((d: any) => d.division === division);
            if (!divisionObj) {
                divisionObj = {
                    division,
                    mandals: [],
                };
                groupedData[key]?.divisions.push(divisionObj);
            }

            // Find or create mandal
            let mandalObj = divisionObj?.mandals.find((m: any) => m.mandal === mandal);
            if (!mandalObj) {
                mandalObj = {
                    mandal,
                    totalProductCount: 0,
                    products: [],
                    licenseCreatedTimestamp: license.createdTimeStamp,
                    validity: license.validity,
                };
                divisionObj?.mandals.push(mandalObj);
            }

            // Helper function to add product name and increment count
            const addProductName = (productName: string) => {
                if (productName && productName.trim() !== '') {
                    mandalObj.totalProductCount++;
                    const existingProduct = mandalObj.products.find(p => p.productName === productName);
                    if (existingProduct) {
                        existingProduct.count++;
                    } else {
                        mandalObj.products.push({ productName, count: 1 });
                    }
                }
            };

            // Collect product names from productDetails
            if (data.productDetails && Array.isArray(data.productDetails)) {
                data.productDetails.forEach((product) => {
                    if (product?.nameOfProduct) {
                        // Convert enum value to readable product name
                        const productName = getProductNameFromEnum(product.nameOfProduct);
                        addProductName(productName);
                    }
                });
            }
        }

        // Sort products by count (descending) and then by name for consistency
        Object.values(groupedData).forEach(district => {
            district.divisions.forEach(division => {
                division.mandals.forEach(mandal => {
                    mandal.products.sort((a, b) => {
                        // First sort by count (descending)
                        if (b.count !== a.count) {
                            return b.count - a.count;
                        }
                        // Then sort by product name (ascending)
                        return a.productName.localeCompare(b.productName);
                    });
                });
            });
        });

        return Object.values(groupedData);
    } catch (error) {
        console.error('Error fetching Manufacturing A2 Licenses records:', error);
        throw new Error('Failed to fetch Manufacturing A2 Licenses records');
    }
}


/**
 * Fetches Details of Licenses Processed records - Table 6
 * Groups applications by district, division, mandal and counts different application statuses
 */
export async function getLicensesProcessedRecords(
    fromDate?: Date,
    toDate?: Date
): Promise<LicensesProcessedRecord[]> {
    try {
        const applications = await fetchFertilizerApplications(fromDate, toDate);
        const groupedData: { [district: string]: LicensesProcessedRecord } = {};

        // Process applications to build the grouped structure
        for (const application of applications) {
            const formData = application.formData as any;
            const saleAddress = formData?.saleAddress || formData?.addressOfManufacturingUnit || formData?.premisesAddress;

            if (!saleAddress) {
                continue;
            }

            const district = saleAddress.district || '';
            const division = saleAddress.subDivision || '';
            const mandal = saleAddress.mmc || '';

            // Initialize district if not exists
            if (!groupedData[district]) {
                groupedData[district] = {
                    district,
                    divisions: [],
                };
            }

            // Find or create division
            let divisionObj = groupedData[district].divisions.find((d) => d.division === division);
            if (!divisionObj) {
                divisionObj = {
                    division,
                    mandals: [],
                };
                groupedData[district].divisions.push(divisionObj);
            }

            // Find or create mandal
            let mandalObj = divisionObj.mandals.find((m) => m.mandal === mandal);
            if (!mandalObj) {
                mandalObj = {
                    mandal,
                    totalApplicationsReceived: 0,
                    applicationsUnderProcess: 0,
                    applicationsSanctioned: 0,
                    applicationsRejected: 0,
                };
                divisionObj.mandals.push(mandalObj);
            }

            // Increment total applications
            mandalObj.totalApplicationsReceived++;

            // Increment count based on status
            switch (application.status) {
                case 'SUBMITTED':
                    mandalObj.applicationsUnderProcess++;
                    break;
                case 'APPROVED':
                    mandalObj.applicationsSanctioned++;
                    break;
                case 'REJECTED':
                    mandalObj.applicationsRejected++;
                    break;
            }
        }

        // Convert groupedData to array and sort for consistency
        const result = Object.values(groupedData)
            .map((district) => ({
                ...district,
                divisions: district.divisions.sort((a, b) => a.division.localeCompare(b.division)),
            }))
            .sort((a, b) => a.district.localeCompare(b.district));

        for (const district of result) {
            for (const division of district.divisions) {
                division.mandals.sort((a, b) => a.mandal.localeCompare(b.mandal));
            }
        }

        return result;
    } catch (error) {
        console.error('Error fetching Licenses Processed records:', error);
        throw new Error('Failed to fetch Licenses Processed records');
    }
}

/**
 * Fetches Details of Valid Licenses, Grace Period and Expired Licenses - Table 7
 * Groups licenses by district, division, mandal and counts validity statuses
 */
export async function getLicenseValidityRecords(
    fromDate?: Date,
    toDate?: Date
): Promise<LicenseValidityRecord[]> {
    try {
        const licenses = await fetchFertilizerLicensesforValidity(fromDate, toDate);
        if (!licenses || licenses.length === 0) {
            console.warn('No licenses found for department FERTILIZERS');
            return [];
        }

        const groupedData: { [district: string]: LicenseValidityRecord } = {};
        const currentDate = new Date();
        const gracePeriodDate = new Date(currentDate.getTime() + 30 * 24 * 60 * 60 * 1000); // 30 days from now

        for (const license of licenses) {
            const data = license.licenseData as any;
            const saleAddress = data?.saleAddress || data?.addressOfManufacturingUnit || data?.premisesAddress;
            const validity = license.validity;

            if (!saleAddress) {
                continue;
            }

            const district = saleAddress.district || '';
            const division = saleAddress.subDivision || '';
            const mandal = saleAddress.mmc || '';

            // Initialize district if not exists
            if (!groupedData[district]) {
                groupedData[district] = {
                    district,
                    divisions: [],
                };
            }

            // Find or create division
            let divisionObj = groupedData[district].divisions.find((d) => d.division === division);
            if (!divisionObj) {
                divisionObj = {
                    division,
                    mandals: [],
                };
                groupedData[district].divisions.push(divisionObj);
            }

            // Find or create mandal
            let mandalObj = divisionObj.mandals.find((m) => m.mandal === mandal);
            if (!mandalObj) {
                mandalObj = {
                    mandal,
                    totalLicenses: 0,
                    licensesInGracePeriod: 0,
                    licensesExpired: 0,
                };
                divisionObj.mandals.push(mandalObj);
            }

            // Count licenses based on validity
            mandalObj.totalLicenses++;

            if (validity) {
                const validityDate = new Date(validity);

                if (validityDate < currentDate) {
                    // License has expired
                    mandalObj.licensesExpired++;
                } else if (validityDate <= gracePeriodDate) {
                    // License is in grace period (expires within 30 days)
                    mandalObj.licensesInGracePeriod++;
                }
            }
        }

        // Convert groupedData to array and sort for consistency
        const result = Object.values(groupedData)
            .map((district) => ({
                ...district,
                divisions: district.divisions.sort((a, b) => a.division.localeCompare(b.division)),
            }))
            .sort((a, b) => a.district.localeCompare(b.district));

        for (const district of result) {
            for (const division of district.divisions) {
                division.mandals.sort((a, b) => a.mandal.localeCompare(b.mandal));
            }
        }

        return result;
    } catch (error) {
        console.error('Error fetching License Validity records:', error);
        throw new Error('Failed to fetch License Validity records');
    }
}

/**
 * Helper function to convert ManufacturingA2License enum values to readable product names
 */
function getProductNameFromEnum(enumValue: string): string {
    const productNameMap: Record<string, string> = {
        [ManufacturingA2License.ALL]: 'All Products',
        [ManufacturingA2License.STRAIGHT_MICRO_NUTRIENTS]: 'Straight Micro Nutrients',
        [ManufacturingA2License.BIO_FERTILIZERS]: 'Bio Fertilizers',
        [ManufacturingA2License.NON_EDIBLE_DE_OILED_CAKES]: 'Non-Edible De-Oiled Cakes',
        [ManufacturingA2License.ORGANIC_FERTILIZERS]: 'Organic Fertilizers',
        [ManufacturingA2License['100%_WATER_SOLUBLE_COMPLEX_FERTILIZERS']]: '100% Water-soluble Complex Fertilizers',
        [ManufacturingA2License['100%_WATER_SOLUBLE_MIXTURE_FERTILIZERS']]: '100% Water Soluble Mixture Fertilizers',
        [ManufacturingA2License.STRAIGHT_NITROGENOUS_FERTILIZERS]: 'Straight Nitrogenous Fertilizers',
        [ManufacturingA2License.STRAIGHT_PHOSPHOROUS_FERTILIZERS]: 'Straight Phosphorous Fertilizers',
        [ManufacturingA2License.STRAIGHT_POTASSIUM_FERTILIZERS]: 'Straight Potassium Fertilizers',
        [ManufacturingA2License.STRAIGHT_SULPHUR_FERTILIZERS]: 'Straight Sulphur Fertilizers',
        [ManufacturingA2License.FORTIFIED_FERTILIZERS]: 'Fortified Fertilizers',
        [ManufacturingA2License.BENEFICIAL_ELEMENT_FERTILIZERS]: 'Beneficial Element Fertilizers',
        [ManufacturingA2License.LIQUID_FERTILIZERS]: 'Liquid Fertilizers',
        [ManufacturingA2License.CUSTOMIZED_FERTILIZERS]: 'Customized Fertilizers',
        [ManufacturingA2License.PROVISIONAL_FERTILIZERS]: 'Provisional Fertilizers',
        [ManufacturingA2License.BIO_CHEMICALS_BIO_STIMULANTS]: 'Bio Stimulants',
        [ManufacturingA2License.NANO_FERTILIZERS]: 'Nano Fertilizers',
        [ManufacturingA2License.HUMIC_ACID_BIO_STIMULANTS]: '',
        [ManufacturingA2License.SEA_WEED_BIO_STIMULANTS]: '',
        [ManufacturingA2License.BOTANICAL_BIO_STIMULANTS]: '',
        [ManufacturingA2License.MIXED_FORMULATIONS_BIO_STIMULANTS]: '',
        [ManufacturingA2License.PROTEIN_HYDROLYSATES_BIO_STIMULANTS]: '',
        [ManufacturingA2License.CELL_FREE_BIO_STIMULANTS]: '',
        [ManufacturingA2License.LIVE_MICROORGANISMS_BIO_STIMULANTS]: ''
    };

    return productNameMap[enumValue] || enumValue;
}


export async function getGroupedWholesaleLicenses(): Promise<GroupedWholesaleLicenses> {
    try {
        // Fetch all wholesale licenses with their applications
        const licenses = await fetchFertilizerWholeSaleLicenseDetails(Department.FERTILIZERS, Category.WHOLESALE);
        console.log("licenjsdbahd",licenses)
        if (!licenses || licenses.length === 0) {
            return {};
        }


        // Initialize the grouped data structure
        const grouped: GroupedWholesaleLicenses = {};
        let processedCount = 0;
        let skippedCount = 0;

        // Process each license
        for (const license of licenses) {
            try {

                // Debug: Print applications and subcategories
                if (license.applications && license.applications.length > 0) {
                    license.applications.forEach((app: any, index: number) => {
                        console.log(`  App ${index + 1}:`, {
                            id: app.id,
                            applicationForm: app.applicationForm,
                            subCategory: app.applicationForm?.subCategory,
                            category: app.applicationForm?.category
                        });
                    });
                } else {
                    console.log('No applications found for this license');
                }

                // Debug: Print license data structure
                console.log('License data type:', typeof license.licenseData);
                if (typeof license.licenseData === 'string') {
                    try {
                        const parsedData = JSON.parse(license.licenseData);
                    } catch (parseError) {
                        console.log('Failed to parse license data as JSON');
                    }
                }

                // Parse and validate license data
                const licenseData = parseLicenseData(license.licenseData);
                if (!licenseData) {
                    skippedCount++;
                    continue;
                }

                // Extract and validate address information
                const addressInfo = extractAddressInfo(licenseData);
                if (!addressInfo) {
                   
                    skippedCount++;
                    continue;
                }

                // Extract subcategory from applications
                const subCategory = extractSubCategory(license.applications);
                
                if (!subCategory) {
                    skippedCount++;
                    continue;
                }

                // Validate subcategory is a valid wholesale type
                if (!isValidWholesaleSubCategory(subCategory)) {
                   
                    console.log('Valid wholesale subcategories:', [
                        SubCategory.WHOLESALE_STATE,
                        SubCategory.WHOLESALE_DISTRICT,
                        SubCategory.WHOLESALE_DIVISIONAL
                    ]);
                    skippedCount++;
                    continue;
                }

                // Group the license by location and subcategory
                groupLicenseByLocation(grouped, addressInfo, subCategory);
                processedCount++;

            } catch (error) {
                skippedCount++;
                continue;
            }
        }
        return grouped;

    } catch (error) {
        console.error('Error fetching grouped wholesale licenses:', error);
        throw new Error('Failed to fetch grouped wholesale licenses');
    }
}

/**
 * Parse and validate license data
 */
function parseLicenseData(licenseData: any): FertilizersWholesaleFormData | null {
    try {
        if (typeof licenseData === 'string') {
            return JSON.parse(licenseData) as FertilizersWholesaleFormData;
        }
        return licenseData as FertilizersWholesaleFormData;
    } catch (error) {
        console.error('Error parsing license data:', error);
        return null;
    }
}

/**
 * Extract and validate address information from license data
 */
function extractAddressInfo(licenseData: FertilizersWholesaleFormData): { district: string; mandal: string; subdivision: string } | null {
    const saleAddress = licenseData?.saleAddress;
    const firmDetails = licenseData?.firmDetails;

    // Validate required address fields
    if (!saleAddress?.district || !saleAddress?.mmc || !saleAddress?.subDivision) {
      
        return null;
    }

    return {
        district: saleAddress.district.trim(),
        mandal: saleAddress.mmc.trim(),
        subdivision: saleAddress.subDivision.trim()
    };
}

/**
 * Extract subcategory from license applications
 * Checks multiple locations for subcategory information
 */
function extractSubCategory(applications: any[]): string | null {
    if (!applications || applications.length === 0) {
        console.log('No applications found');
        return null;
    }

    const application = applications[0]; // Get the first application
    
    // Check multiple locations for subcategory
    const subcategorySources = [
        {
            name: 'applicationForm.subCategory',
            value: application?.applicationForm?.subCategory
        },
        {
            name: 'direct subCategory field',
            value: application?.subCategory
        },
        {
            name: 'formData.wholesaleLicenseType',
            value: application?.formData?.wholesaleLicenseType
        }
    ];

    subcategorySources.forEach(source => {
        console.log(`  ${source.name}:`, source.value);
    });

    // Try to find subcategory from any of the sources
    for (const source of subcategorySources) {
        if (source.value) {
            return source.value;
        }
    }

    return null;
}

/**
 * Validate if subcategory is a valid wholesale type
 * Handles both SubCategory enum values and WholeSaleLicenseType enum values
 */
function isValidWholesaleSubCategory(subCategory: string): boolean {
    // Valid SubCategory enum values
    const validSubCategories = [
        SubCategory.WHOLESALE_STATE,
        SubCategory.WHOLESALE_DISTRICT,
        SubCategory.WHOLESALE_DIVISIONAL
    ];

    // Valid WholeSaleLicenseType enum values and descriptions
    const validWholeSaleTypes = [
        'WHOLESALE_STATE',
        'WHOLESALE_DISTRICT', 
        'WHOLESALE_DIVISIONAL',
        'State level (issued by Addl.DA)',
        'District level (issued by DAO)',
        'Divisional level (issued by ADA(R))'
    ];

    // Combine all valid values
    const allValidSubcategories = [...validSubCategories, ...validWholeSaleTypes];
    
    const isValid = allValidSubcategories.includes(subCategory);
    
    return isValid;
}

/**
 * Group license by location and subcategory
 * Handles both SubCategory enum values and WholeSaleLicenseType enum values
 */
function groupLicenseByLocation(
    grouped: GroupedWholesaleLicenses,
    addressInfo: { district: string; mandal: string; subdivision: string },
    subCategory: string
): void {
    const { district, mandal, subdivision } = addressInfo;

    // Initialize nested structure if not exists
    if (!grouped[district]) {
        grouped[district] = {};
    }
    if (!grouped[district][subdivision]) {
        grouped[district][subdivision] = {};
    }
    if (!grouped[district][subdivision][mandal]) {
        grouped[district][subdivision][mandal] = {
            WHOLESALE_STATE: 0,
            WHOLESALE_DISTRICT: 0,
            WHOLESALE_DIVISIONAL: 0,
        };
    }

    // Increment count based on subcategory
    const group = grouped[district][subdivision][mandal];
    
    
    // Handle different subcategory formats
    switch (subCategory) {
        // SubCategory enum values
        case SubCategory.WHOLESALE_STATE:
        case 'WHOLESALE_STATE':
        case 'State level (issued by Addl.DA)':
            group.WHOLESALE_STATE += 1;
            console.log('✅ Grouped as WHOLESALE_STATE');
            break;
            
        case SubCategory.WHOLESALE_DISTRICT:
        case 'WHOLESALE_DISTRICT':
        case 'District level (issued by DAO)':
            group.WHOLESALE_DISTRICT += 1;
            console.log('✅ Grouped as WHOLESALE_DISTRICT');
            break;
            
        case SubCategory.WHOLESALE_DIVISIONAL:
        case 'WHOLESALE_DIVISIONAL':
        case 'Divisional level (issued by ADA(R))':
            group.WHOLESALE_DIVISIONAL += 1;
            break;
            
        default:
            break;
    }
}

//Table-5
export async function getGroupedRetailLicenses(): Promise<GroupedRetailLicenses> {
    try {
        const licenses = await fetchFertilizerWholeSaleLicenseDetails(Department.FERTILIZERS, Category.RETAIL);

        if (!licenses || licenses.length === 0) {
            return {};
        }

        const grouped: GroupedRetailLicenses = {};

        for (const license of licenses) {
            let licenseData = license.licenseData;
            if (typeof licenseData === 'string') {
                try {
                    licenseData = JSON.parse(licenseData);
                } catch (error) {
                    continue;
                }
            }

            const data = licenseData as unknown as FertilizersRetailFormData;
            const saleAddress = data?.saleAddress;

            if (!saleAddress) {
                continue;
            }

            const district = saleAddress.district;
            const mandal = saleAddress.mmc;
            const subdivision = saleAddress.subDivision;

            if (!district || !mandal || !subdivision) {
                continue;
            }

            const licenseType = data.retailLicenseType;

            let parsedData = data;
            if (typeof data === 'string') {
                try {
                    parsedData = JSON.parse(data);
                } catch (error) {
                    continue;
                }
            }

            if (!grouped[district]) {
                grouped[district] = {};
            }
            if (!grouped[district][subdivision]) {
                grouped[district][subdivision] = {};
            }
            if (!grouped[district][subdivision][mandal]) {
                grouped[district][subdivision][mandal] = {
                    PRIVATE_RETAIL: 0,
                    CO_OPERATIVE_SOCIETY: 0,
                    FARMER_PRODUCER_ORGANIZATIONS: 0,
                    RSK: 0,
                };
            }

            const group = grouped[district][subdivision][mandal];

            if (licenseType === RetailLicenseType.PRIVATE_RETAIL) {
                group.PRIVATE_RETAIL += 1;
            } else if (licenseType === RetailLicenseType.CO_OPERATIVE_SOCIETY) {
                group.CO_OPERATIVE_SOCIETY += 1;
            } else if (licenseType === RetailLicenseType.FARMER_PRODUCER_ORGANIZATIONS) {
                group.FARMER_PRODUCER_ORGANIZATIONS += 1;
            } else if (licenseType === RetailLicenseType.RSK) {
                group.RSK += 1;
            } else {
                const licenseTypeStr = String(licenseType).toUpperCase();
                if (licenseTypeStr.includes('PRIVATE') || licenseTypeStr === 'PRIVATE_RETAIL') {
                    group.PRIVATE_RETAIL += 1;
                } else if (licenseTypeStr.includes('COOPERATIVE') || licenseTypeStr.includes('CO_OPERATIVE')) {
                    group.CO_OPERATIVE_SOCIETY += 1;
                } else if (licenseTypeStr.includes('FARMER') || licenseTypeStr.includes('FPO')) {
                    group.FARMER_PRODUCER_ORGANIZATIONS += 1;
                } else if (licenseTypeStr.includes('RSK')) {
                    group.RSK += 1;
                }
            }
        }

        let totalLicenses = 0;
        let totalPrivateRetail = 0;
        let totalCooperative = 0;
        let totalFPO = 0;
        let totalRSK = 0;

        Object.values(grouped).forEach(districtData => {
            Object.values(districtData).forEach(subdivisionData => {
                Object.values(subdivisionData).forEach(mandalData => {
                    totalLicenses += mandalData.PRIVATE_RETAIL + mandalData.CO_OPERATIVE_SOCIETY +
                        mandalData.FARMER_PRODUCER_ORGANIZATIONS + mandalData.RSK;
                    totalPrivateRetail += mandalData.PRIVATE_RETAIL;
                    totalCooperative += mandalData.CO_OPERATIVE_SOCIETY;
                    totalFPO += mandalData.FARMER_PRODUCER_ORGANIZATIONS;
                    totalRSK += mandalData.RSK;
                });
            });
        });

        return grouped;
    } catch (error) {
        throw new Error('Failed to fetch grouped retail licenses');
    }
}

