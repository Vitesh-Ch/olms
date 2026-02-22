'use server';
import { setSessionVariablesForSystem, setSystemRole } from '@/actions/utils/rls/setSessionVariables';
import { FertilizersFormOAndA2 } from '@/sharedinterfaces/fertilizers/manufacturing/fertilizersFormInterfaces.interface';
import { prisma } from '../../../../lib/prisma';
import {
    FertilizersManufacturingFLicenseFormData,
    ProductDetails,
} from '@/sharedinterfaces/fertilizers/manufacturing/fertilizerManufacturingFLicenseFormData';
import { A2ProductDetails, FertilizersManufacturingA2LicenseFormData } from '@/sharedinterfaces/fertilizers/manufacturing/FertilizersManufacturingA2LicenseFormData';
import { FertilizersWholesaleFormData } from '@/sharedinterfaces/fertilizers/wholesale/fertilizersWholesaleFormData.interface';
import { FertilizersRetailFormData } from '@/sharedinterfaces/fertilizers/retail/fertilizersRetailFormData.interface';
import { Category, ImportedLicenses, License } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';
import { Department } from '@/sharedutilities/enum/department';
import { Level } from '@/sharedutilities/enum/level';
import { FirmDetails } from '@/sharedinterfaces/additionalInterfaces/firmDetails.interface';

/**
 * Syncs FertilizersFormOAndA2 data with existing FertilizersManufacturingFLicenseFormData
 * New data takes precedence, but existing data is preserved if not available in new data
 */
export const syncFormOAndA2ToFLicenseData = async (
    existingData: FertilizersManufacturingFLicenseFormData,
    newData: FertilizersFormOAndA2
): Promise<FertilizersManufacturingFLicenseFormData> => {
    // Start with existing license data as base
    const syncedData: FertilizersManufacturingFLicenseFormData = {
        ...existingData,
    };

    console.log('existingData', syncedData);
    console.log('newData', newData);
    // // Sync applicant details - new data takes precedence
    if (newData?.applicantFullName !== '') {
        if (syncedData?.applicantDetails) {
            syncedData.applicantDetails.fullName = newData.applicantFullName;
        } else {
            syncedData.applicantDetails = {
                fullName: newData?.applicantFullName,
                mobileNumber: newData?.applicantMobileNumber,
                // no need for aadharNumber here
            };
        }
    } else {
        if (syncedData?.applicantDetails) {
            syncedData.applicantDetails.fullName = newData.applicantFullName;
        } else {
            syncedData.applicantDetails = {
                fullName: newData?.applicantFullName,
                mobileNumber: newData?.applicantMobileNumber,
                // no need for aadharNumber here
            };
        }
    }

    // Sync firm details
    if (newData?.firmName) {
        syncedData.firmName = newData?.firmName;
        syncedData.firmDetails = syncedData.firmDetails || ({} as FirmDetails);
        syncedData.firmDetails.firmName = newData?.firmName;
    }

    // Sync addresses
    if (newData.manufacturingUnitAddress) {
        syncedData.premisesAddress = newData?.manufacturingUnitAddress;
    }

    // Sync responsible persons - merge existing and new
    if (newData?.responsiblePerson && newData?.responsiblePerson.length > 0) {
        syncedData.responsiblePerson = newData?.responsiblePerson;
    }

    // Sync chemist details - merge existing and new
    if (newData?.chemistDetails && newData?.chemistDetails.length > 0) {
        // Keep existing chemist details
        const existingChemists = existingData.chemistDetails || [];
        // Add new chemist details
        const newChemists = newData?.chemistDetails;
        syncedData.chemistDetails = [...existingChemists, ...newChemists];
    }

    // Handle product data synchronization based on imported products
    // This logic updates productWithInAPStore and productWithOtherThanAP based on incoming importedProducts
    if (!newData?.importedProducts || newData?.importedProducts.length === 0) {
        syncedData.productWithInAPStore = [];
        syncedData.productWithOtherThanAP = [];
    } else {
        // Process incoming importedProducts data
        // Rebuild the arrays from scratch based on the new data, without preserving old categories
        const updatedInAPStore: ProductDetails[] = [];
        const updatedOtherThanAP: ProductDetails[] = [];

        // Process each imported product
        newData?.importedProducts.forEach((importedProduct) => {
            const categoryName = importedProduct.chooseFertilizerCategory;
            const gradeAndComposition = importedProduct.gradeAndComposition || [];
            // Check if this category belongs to productWithInAPStore
            // Only NPK Granulated Mixture and AP Micro Nutrients categories go to productWithInAPStore
            const isInAPStore =
                categoryName === 'NPK granulated mixture fertiliser' || categoryName === 'AP mixtures of micronutrients';

            if (isInAPStore) {
                // Check if category already exists in updatedInAPStore (to handle duplicates in importedProducts)
                const existingIndex = updatedInAPStore.findIndex((product) => product.category === categoryName);

                if (existingIndex !== -1) {
                    // Update existing category with new grades (merge and unique)
                    updatedInAPStore[existingIndex].gradeAndComposition = [
                        ...new Set([...updatedInAPStore[existingIndex].gradeAndComposition, ...gradeAndComposition]),
                    ];
                } else {
                    // Add new category
                    updatedInAPStore.push({
                        category: categoryName,
                        gradeAndComposition: gradeAndComposition,
                    });
                }
            } else {
                // Check if category already exists in updatedOtherThanAP (to handle duplicates in importedProducts)
                const existingIndex = updatedOtherThanAP.findIndex((product) => product.category === categoryName);

                if (existingIndex !== -1) {
                    // Update existing category with new grades (merge and unique)
                    updatedOtherThanAP[existingIndex].gradeAndComposition = [
                        ...new Set([...updatedOtherThanAP[existingIndex].gradeAndComposition, ...gradeAndComposition]),
                    ];
                } else {
                    // Add new category
                    updatedOtherThanAP.push({
                        category: categoryName,
                        gradeAndComposition: gradeAndComposition,
                    });
                }
            }
        });

        // Update the synced data
        syncedData.productWithInAPStore = updatedInAPStore;
        syncedData.productWithOtherThanAP = updatedOtherThanAP;
    }
    console.log('in start', syncedData, 'in end');
    return syncedData;
};

/**
 * Syncs FertilizersFormOAndA2 data with existing FertilizersManufacturingA2LicenseFormData
 * New data takes precedence, but existing data is preserved if not available in new data
 */
export const syncFormOAndA2ToA2LicenseData = async (
    existingData: FertilizersManufacturingA2LicenseFormData,
    newData: FertilizersFormOAndA2
): Promise<FertilizersManufacturingA2LicenseFormData> => {
    // Start with existing license data as base
    const syncedData: FertilizersManufacturingA2LicenseFormData = {
        ...existingData,
    };
    console.log(newData, "syncFormOAndA2ToA2LicenseData")
    // // Sync applicant details - new data takes precedence
    if (newData?.applicantFullName) {
        syncedData.applicantDetails.fullName = newData.applicantFullName;
    }

    // Sync firm details
    if (newData?.firmName) {
        syncedData.businessDetails = {
            ...existingData.businessDetails,
            nameOfConcern: newData?.firmName,
        };
    }

    // Sync addresses
    if (newData?.manufacturingUnitAddress) {
        syncedData.addressOfManufacturingUnit = newData?.manufacturingUnitAddress;
    }

    // Sync responsible persons - merge existing and new
    if (newData?.responsiblePerson && newData?.responsiblePerson.length > 0) {
        // Keep existing responsible persons that are not marked for deletion
        syncedData.responsiblePerson = newData?.responsiblePerson;
    }

    if (newData?.applicantFullName !== '') {
        if (syncedData?.applicantDetails) {
            syncedData.applicantDetails.fullName = newData.applicantFullName;
        } else {
            syncedData.applicantDetails = {
                fullName: newData?.applicantFullName,
                mobileNumber: newData?.applicantMobileNumber,
                // no need for aadharNumber here
            };
        }
    } else {
        if (syncedData?.applicantDetails) {
            syncedData.applicantDetails.fullName = newData.applicantFullName;
        } else {
            syncedData.applicantDetails = {
                fullName: newData?.applicantFullName,
                mobileNumber: newData?.applicantMobileNumber,
                // no need for aadharNumber here
            };
        }
    }

    // Sync chemist details - merge existing and new
    if (newData?.chemistDetails && newData?.chemistDetails.length > 0) {
        // Keep existing chemist details
        // Add new chemist details
        syncedData.chemistDetails = newData?.chemistDetails;
    }

    // Handle imported products synchronization for A2 license
    // This logic updates importedProducts based on incoming data, similar to F license sync
    // but adapted for the A2 license structure with importCategory containing chooseFertilizerCategory and gradeTypes
    if (newData?.importedProducts && newData?.importedProducts.length > 0) {
        // Initialize importedProducts array if it doesn't exist
        syncedData.importedProducts = [];

        // Process each imported product from new data
        newData?.importedProducts.forEach((newImportedProduct) => {
            const categoryName = newImportedProduct.chooseFertilizerCategory;

            // Convert gradeAndComposition into string[] for gradeTypes
            const gradeTypes = (newImportedProduct.gradeAndComposition ?? []).map(
                (g: any) => (typeof g === "string" ? g : g.gradeName ?? JSON.stringify(g))
            );

            let actualCategoryName = categoryName;

            const existingIndex = syncedData.importedProducts!.findIndex(
                (existingProduct) =>
                    existingProduct.importCategory.chooseFertilizerCategory === actualCategoryName
            );

            if (existingIndex !== -1) {
                const existingProduct = syncedData.importedProducts![existingIndex];
                const existingGradeTypes = existingProduct?.importCategory?.gradeTypes ?? [];

                const mergedGradeTypes = [...new Set([...existingGradeTypes, ...gradeTypes])];

                syncedData.importedProducts![existingIndex] = {
                    ...existingProduct,
                    importCategory: {
                        ...existingProduct.importCategory,
                        gradeTypes: mergedGradeTypes,
                        fertilizerGrade: existingProduct.importCategory.fertilizerGrade,
                        firmName: existingProduct.importCategory.firmName || newData.firmName,
                    },
                };
            } else {
                const newImportedProductForA2 = {
                    fertilizerA2Type: undefined,
                    importCategory: {
                        chooseFertilizerCategory: actualCategoryName,
                        gradeTypes: gradeTypes,
                        fertilizerGrade: [],
                        firmName: newData.firmName,
                    },
                    uploadCopyOfImportCertificate: [],
                };

                syncedData.importedProducts!.push(newImportedProductForA2);
            }
        });

    } else {
        // If there's no incoming importedProducts data, clear only category and grades
        if (syncedData.importedProducts) {
            syncedData.importedProducts.forEach((importedProduct) => {
                importedProduct.importCategory.chooseFertilizerCategory = '';
                importedProduct.importCategory.gradeTypes = [];
            });
        }
    }
    // added own products fertilizers Form-O Changes
    if (newData.ownProducts && newData.ownProducts.length > 0) {
        syncedData.productDetails = newData.ownProducts
    }
    console.log(syncedData, "updated synced Dataa")
    return syncedData;
};

/**
 * Syncs FertilizersFormOAndA2 data with existing FertilizersWholesaleFormData
 * New data takes precedence, but existing data is preserved if not available in new data
 */
export const syncFormOAndA2ToWholesaleLicenseData = async (
    existingData: FertilizersWholesaleFormData,
    newData: FertilizersFormOAndA2
): Promise<FertilizersWholesaleFormData> => {
    // Start with existing license data as base
    const syncedData: FertilizersWholesaleFormData = {
        ...existingData,
    };

    if (newData?.applicantFullName !== '') {
        if (syncedData?.applicantDetails) {
            syncedData.applicantDetails.fullName = newData.applicantFullName;
        } else {
            syncedData.applicantDetails = {
                fullName: newData?.applicantFullName,
                mobileNumber: newData?.applicantMobileNumber,
                // no need for aadharNumber here
            };
        }
    } else {
        if (syncedData?.applicantDetails) {
            syncedData.applicantDetails.fullName = newData.applicantFullName;
        } else {
            syncedData.applicantDetails = {
                fullName: newData?.applicantFullName,
                mobileNumber: newData?.applicantMobileNumber,
                // no need for aadharNumber here
            };
        }
    }

    // Sync firm details
    if (newData?.firmName) {
        syncedData.businessDetails = {
            ...existingData.businessDetails,
            nameOfConcern: newData?.firmName,
        };
    }

    // Sync business details - update name of concern if firm name is available
    if (newData?.firmName && syncedData.businessDetails) {
        syncedData.businessDetails = {
            ...syncedData.businessDetails,
            nameOfConcern: newData.firmName,
        };
    }

    // Sync addresses - update sale address if manufacturing unit address is available
    if (newData?.manufacturingUnitAddress) {
        syncedData.saleAddress = newData.manufacturingUnitAddress;
    }

    // Sync responsible persons - merge existing and new
    if (newData?.responsiblePerson && newData?.responsiblePerson.length > 0) {
        // Add new responsible persons
        const newPersons = newData?.responsiblePerson;
        syncedData.responsiblePerson = [...newPersons];
    }

    // Handle imported products synchronization for wholesale license
    // This logic updates importedProducts based on incoming data, similar to A2 license sync
    // but adapted for the wholesale license structure
    if (newData?.importedProducts && newData?.importedProducts.length > 0) {
        // Initialize importedProducts array if it doesn't exist
        syncedData.importedProducts = [];

        // Process each imported product from new data
        newData?.importedProducts.forEach((newImportedProduct) => {
            const categoryName = newImportedProduct.chooseFertilizerCategory;
            const gradeTypes = newImportedProduct.gradeAndComposition || [];

            // Handle category name logic: if it's "Other State mixtures of micronutrients",
            // we need to determine the actual state name from the data
            let actualCategoryName = categoryName;

            // Check if this category already exists in importedProducts
            // We compare based on the chooseFertilizerCategory field in importCategory
            const existingIndex = syncedData.importedProducts!.findIndex(
                (existingProduct) => existingProduct.importCategory.chooseFertilizerCategory === actualCategoryName
            );

            if (existingIndex !== -1) {
                // Update existing imported product with new grades
                // Similar to A2 license logic: merge existing and new grade types
                const existingProduct = syncedData.importedProducts![existingIndex];
                const existingGradeTypes = existingProduct.importCategory.gradeTypes || [];

                // Merge existing and new grade types, removing duplicates using Set
                const mergedGradeTypes = [...new Set([...existingGradeTypes, ...gradeTypes])];

                syncedData.importedProducts![existingIndex] = {
                    ...existingProduct,
                    importCategory: {
                        ...existingProduct.importCategory,
                        chooseFertilizerCategory: actualCategoryName,
                        gradeTypes: mergedGradeTypes,
                        // Preserve other fields like fertilizerGrade and firmName
                        fertilizerGrade: existingProduct.importCategory.fertilizerGrade || [],
                        firmName: existingProduct.importCategory.firmName || newData.firmName,
                    },
                };
            } else {
                // Add new imported product
                const newImportedProductForWholesale = {
                    fertilizerA2Type: undefined, // This would need to be set based on business logic
                    importCategory: {
                        chooseFertilizerCategory: actualCategoryName,
                        gradeTypes: gradeTypes,
                        fertilizerGrade: [], // This would need to be populated based on business logic
                        firmName: newData.firmName,
                    },
                    certificateIssueDate: undefined, // This would need to be provided separately
                    uploadCopyOfImportCertificate: [], // This would need to be provided separately
                };

                syncedData.importedProducts!.push(newImportedProductForWholesale);
            }
        });
    } else {
        // If there's no incoming importedProducts data, clear only category and grades
        if (syncedData.importedProducts) {
            syncedData.importedProducts.forEach((importedProduct) => {
                importedProduct.importCategory.chooseFertilizerCategory = '';
                importedProduct.importCategory.gradeTypes = [];
                importedProduct.importCategory.fertilizerGrade = [];
            });
        }
    }
    console.log('newData.ownProducts out side if', newData.ownProducts);

    if (newData.ownProducts && newData.ownProducts.length > 0 && newData.subCategory === 'WHOLESALE_STATE') {
        console.log('newData.ownProducts inside if', newData.ownProducts);

        syncedData.productDetails = newData.ownProducts
    }

    return syncedData;
};

/**
 * Syncs FertilizersFormOAndA2 data with existing FertilizersRetailFormData
 * New data takes precedence, but existing data is preserved if not available in new data
 */
export const syncFormOAndA2ToRetailLicenseData = async (
    existingData: FertilizersRetailFormData,
    newData: FertilizersFormOAndA2
): Promise<FertilizersRetailFormData> => {
    // Start with existing license data as base
    const syncedData: FertilizersRetailFormData = {
        ...existingData,
    };

    if (newData?.applicantFullName !== '') {
        if (syncedData?.applicantDetails) {
            syncedData.applicantDetails.fullName = newData.applicantFullName;
        } else {
            syncedData.applicantDetails = {
                fullName: newData?.applicantFullName,
                mobileNumber: newData?.applicantMobileNumber,
                // no need for aadharNumber here
            };
        }
    } else {
        if (syncedData?.applicantDetails) {
            syncedData.applicantDetails.fullName = newData.applicantFullName;
        } else {
            syncedData.applicantDetails = {
                fullName: newData?.applicantFullName,
                mobileNumber: newData?.applicantMobileNumber,
                // no need for aadharNumber here
            };
        }
    }
    // Sync firm details
    if (newData?.firmName) {
        syncedData.businessDetails = {
            ...existingData.businessDetails,
            nameOfConcern: newData?.firmName,
        };
    }

    // Sync business details - update name of concern if firm name is available
    if (newData?.firmName && syncedData.businessDetails) {
        syncedData.businessDetails = {
            ...syncedData.businessDetails,
            nameOfConcern: newData.firmName,
        };
    }

    // Sync addresses - update sale address if manufacturing unit address is available
    if (newData?.manufacturingUnitAddress) {
        syncedData.saleAddress = newData.manufacturingUnitAddress;
    }

    // Sync responsible persons - merge existing and new
    if (newData?.responsiblePerson && newData?.responsiblePerson.length > 0) {
        // Add new responsible persons
        const newPersons = newData?.responsiblePerson;
        syncedData.responsiblePerson = [...newPersons];
    }

    // Handle imported products synchronization for retail license
    // This logic updates importedProducts based on incoming data, similar to wholesale license sync
    // but adapted for the retail license structure
    if (newData?.importedProducts && newData?.importedProducts.length > 0) {
        // Initialize importedProducts array if it doesn't exist
        syncedData.importedProducts = [];

        // Process each imported product from new data
        newData?.importedProducts.forEach((newImportedProduct) => {
            const categoryName = newImportedProduct.chooseFertilizerCategory;
            const gradeTypes = newImportedProduct.gradeAndComposition || [];

            // Handle category name logic: if it's "Other State mixtures of micronutrients",
            // we need to determine the actual state name from the data
            let actualCategoryName = categoryName;

            // Check if this category already exists in importedProducts
            // We compare based on the chooseFertilizerCategory field in importCategory
            const existingIndex = syncedData.importedProducts!.findIndex(
                (existingProduct) => existingProduct.importCategory.chooseFertilizerCategory === actualCategoryName
            );

            if (existingIndex !== -1) {
                // Update existing imported product with new grades
                // Similar to wholesale license logic: merge existing and new grade types
                const existingProduct = syncedData.importedProducts![existingIndex];
                const existingGradeTypes = existingProduct.importCategory.gradeTypes || [];

                // Merge existing and new grade types, removing duplicates using Set
                const mergedGradeTypes = [...new Set([...existingGradeTypes, ...gradeTypes])];

                syncedData.importedProducts![existingIndex] = {
                    ...existingProduct,
                    importCategory: {
                        ...existingProduct.importCategory,
                        chooseFertilizerCategory: actualCategoryName,
                        gradeTypes: mergedGradeTypes,
                        // Preserve other fields like fertilizerGrade and firmName
                        fertilizerGrade: existingProduct.importCategory.fertilizerGrade || [],
                        firmName: existingProduct.importCategory.firmName || newData.firmName,
                    },
                };
            } else {
                // Add new imported product
                const newImportedProductForRetail = {
                    fertilizerA2Type: undefined, // This would need to be set based on business logic
                    importCategory: {
                        chooseFertilizerCategory: actualCategoryName,
                        gradeTypes: gradeTypes,
                        fertilizerGrade: [], // This would need to be populated based on business logic
                        firmName: newData.firmName,
                    },
                    certificateIssueDate: undefined, // This would need to be provided separately
                    uploadCopyOfImportCertificate: [], // This would need to be provided separately
                };

                syncedData.importedProducts!.push(newImportedProductForRetail);
            }
        });
    } else {
        // If there's no incoming importedProducts data, clear only category and grades
        if (syncedData.importedProducts) {
            syncedData.importedProducts.forEach((importedProduct) => {
                importedProduct.importCategory.chooseFertilizerCategory = '';
                importedProduct.importCategory.gradeTypes = [];
                importedProduct.importCategory.fertilizerGrade = [];
            });
        }
    }

    return syncedData;
};

/**
 * Validates that all required fields are present after syncing F License data
 */
export const validateSyncedFLicenseData = async (
    syncedData: FertilizersManufacturingFLicenseFormData
): Promise<{ isValid: boolean; errors: string[] }> => {
    const errors: string[] = [];
    console.log('validateSyncedFLicenseData', syncedData);
    // Check required fields
    if (!syncedData.premisesAddress) {
        errors.push('Premises address is required');
    }
    if (!syncedData.responsiblePerson || syncedData.responsiblePerson.length === 0) {
        errors.push('At least one responsible person is required');
    }

    return {
        isValid: errors.length === 0,
        errors,
    };
};

/**
 * Validates that all required fields are present after syncing A2 License data
 */
export const validateSyncedA2LicenseData = async (
    syncedData: FertilizersManufacturingA2LicenseFormData
): Promise<{ isValid: boolean; errors: string[] }> => {
    const errors: string[] = [];
    console.log(syncedData, 'validateSyncedA2LicenseData');
    // Check required fields
    if (!syncedData.applicantDetails) {
        errors.push('Applicant details are required');
    }
    if (!syncedData.addressOfManufacturingUnit) {
        errors.push('Manufacturing unit address is required');
    }
    if (!syncedData.responsiblePerson || syncedData.responsiblePerson.length === 0) {
        errors.push('At least one responsible person is required');
    }
    return {
        isValid: errors.length === 0,
        errors,
    };
};

/**
 * Validates that all required fields are present after syncing Wholesale License data
 */
export const validateSyncedWholesaleLicenseData = async (
    syncedData: FertilizersWholesaleFormData
): Promise<{ isValid: boolean; errors: string[] }> => {
    const errors: string[] = [];
    console.log(syncedData, 'validateSyncedWholesaleLicenseData');
    // Check required fields
    if (!syncedData.applicantDetails) {
        errors.push('Applicant details are required');
    }
    if (!syncedData.saleAddress) {
        errors.push('Sale address is required');
    }
    if (!syncedData.responsiblePerson || syncedData.responsiblePerson.length === 0) {
        errors.push('At least one responsible person is required');
    }

    return {
        isValid: errors.length === 0,
        errors,
    };
};

/**
 * Validates that all required fields are present after syncing Retail License data
 */
export const validateSyncedRetailLicenseData = async (
    syncedData: FertilizersRetailFormData
): Promise<{ isValid: boolean; errors: string[] }> => {
    const errors: string[] = [];
    console.log(syncedData, 'validateSyncedRetailLicenseData');
    // Check required fields
    if (!syncedData.saleAddress) {
        errors.push('Sale address is required');
    }
    if (!syncedData.responsiblePerson || syncedData.responsiblePerson.length === 0) {
        errors.push('At least one responsible person is required');
    }

    return {
        isValid: errors.length === 0,
        errors,
    };
};

/**
 * Updates the F license with synced Form O and A2 data
 * This function should be used in the license update process
 */
export const updateLicenseWithFormOAndA2Data = async (
    existingLicenseData: FertilizersManufacturingFLicenseFormData,
    newFormOAndA2Data: FertilizersFormOAndA2
): Promise<FertilizersManufacturingFLicenseFormData> => {
    try {
        // Sync the data
        const syncedData = await syncFormOAndA2ToFLicenseData(existingLicenseData, newFormOAndA2Data);

        // Validate the synced data
        const validation = await validateSyncedFLicenseData(syncedData);
        if (!validation.isValid) {
            throw new Error(`Invalid synced data: ${validation.errors.join(', ')}`);
        }

        return syncedData;
    } catch (error) {
        console.error('Error updating F license data:', error);
        throw error;
    }
};

/**
 * Updates the A2 license with synced Form O and A2 data
 * This function should be used in the license update process
 */
export const updateA2LicenseWithFormOAndA2Data = async (
    existingLicenseData: FertilizersManufacturingA2LicenseFormData,
    newFormOAndA2Data: FertilizersFormOAndA2
): Promise<FertilizersManufacturingA2LicenseFormData> => {
    try {
        // Sync the data
        const syncedData = await syncFormOAndA2ToA2LicenseData(existingLicenseData, newFormOAndA2Data);

        // Validate the synced data
        const validation = await validateSyncedA2LicenseData(syncedData);
        if (!validation.isValid) {
            throw new Error(`Invalid synced data: ${validation.errors.join(', ')}`);
        }

        return syncedData;
    } catch (error) {
        console.error('Error updating A2 license data:', error);
        throw error;
    }
};

/**
 * Updates the Wholesale license with synced Form O and A2 data
 * This function should be used in the license update process
 */
export const updateWholesaleLicenseWithFormOAndA2Data = async (
    existingLicenseData: FertilizersWholesaleFormData,
    newFormOAndA2Data: FertilizersFormOAndA2
): Promise<FertilizersWholesaleFormData> => {
    try {
        // Sync the data
        console.log(JSON.stringify(newFormOAndA2Data, null, 2), 'newFormOAndA2Data');
        const syncedData = await syncFormOAndA2ToWholesaleLicenseData(existingLicenseData, newFormOAndA2Data);
        // console.log(JSON.parse(JSON.stringify(syncedData)), 'updateWholesaleLicenseWithFormOAndA2Data');
        // Validate the synced data
        const validation = await validateSyncedWholesaleLicenseData(syncedData);
        if (!validation.isValid) {
            throw new Error(`Invalid synced data: ${validation.errors.join(', ')}`);
        }

        return syncedData;
    } catch (error) {
        console.error('Error updating Wholesale license data:', error);
        throw error;
    }
};

export const updateRetailLicenseWithFormOAndA2Data = async (
    existingLicenseData: FertilizersRetailFormData,
    newFormOAndA2Data: FertilizersFormOAndA2
): Promise<FertilizersRetailFormData> => {
    try {
        // Sync the data
        const syncedData = await syncFormOAndA2ToRetailLicenseData(existingLicenseData, newFormOAndA2Data);

        // Validate the synced data
        const validation = await validateSyncedRetailLicenseData(syncedData);
        if (!validation.isValid) {
            throw new Error(`Invalid synced data: ${validation.errors.join(', ')}`);
        }

        return syncedData;
    } catch (error) {
        console.error('Error updating Wholesale license data:', error);
        throw error;
    }
};

export const updateFLicenseData = async (newData: FertilizersFormOAndA2, licenseId: string) => {
    try {
        await setSessionVariablesForSystem();

        // First, try to find the license record
        const license = await prisma.license.findFirst({
            where: { id: licenseId },
        });

        let legacyData;
        if (!license) {
            // If no license found, try to find in legacyData
            legacyData = await prisma.legacyData.findFirst({
                where: { id: licenseId },
            });

            if (!legacyData) {
                throw new Error(`No record found with ID: ${licenseId} in both license and legacyData tables`);
            }
        }

        // ---------------- MANUFACTURING F LICENSE ----------------
        if (newData.subCategory === 'MANUFACTURING_F_LICENSE') {
            const licenseData: FertilizersManufacturingFLicenseFormData = license
                ? JSON.parse(JSON.stringify(license?.licenseData))
                : JSON.parse(JSON.stringify(legacyData?.licenseData));

            const syncedData = await updateLicenseWithFormOAndA2Data(licenseData, newData);
            console.log(syncedData, 'syncedDataaa');
            let res;
            if (legacyData && !license) {
                const existingLegacyRecord = await prisma.legacyData.findUnique({
                    where: { id: legacyData.id },
                });
                if (!existingLegacyRecord) {
                    throw new Error(
                        `LegacyData record with ID ${legacyData.id} no longer exists. It may have been deleted by another process.`
                    );
                }
                let id = legacyData.id;

                res = await prisma.legacyData.update({
                    where: { id },
                    data: { licenseData: JSON.parse(JSON.stringify(syncedData)) },
                });
            } else {
                const existingLicenseRecord = await prisma.license.findUnique({
                    where: { id: licenseId },
                });
                if (!existingLicenseRecord) {
                    throw new Error(
                        `License record with ID ${licenseId} no longer exists. It may have been deleted by another process.`
                    );
                }

                res = await prisma.license.update({
                    where: { id: licenseId },
                    data: {
                        licenseData: JSON.parse(JSON.stringify(syncedData)),
                        validity: newData.licenseValidity,
                    },
                });
            }

            return res;
        }

        // ---------------- MANUFACTURING A2 LICENSE ----------------
        else if (newData.subCategory === 'MANUFACTURING_A2_LICENSE') {
            const licenseData: FertilizersManufacturingA2LicenseFormData = license
                ? JSON.parse(JSON.stringify(license?.licenseData))
                : JSON.parse(JSON.stringify(legacyData?.licenseData));
            console.log(licenseData, 'licenseData A2 License');
            const syncedData = await updateA2LicenseWithFormOAndA2Data(licenseData, newData);
            console.log(
                JSON.parse(JSON.stringify(syncedData)),
                "after updateA2LicenseWithFormOAndA2Data"
            );
            let res;
            if (legacyData && !license) {
                console.log('Updating A2 legacyData record with ID:', legacyData.id);

                const existingLegacyRecord = await prisma.legacyData.findUnique({
                    where: { id: legacyData.id },
                });
                if (!existingLegacyRecord) {
                    throw new Error(
                        `LegacyData record with ID ${legacyData.id} no longer exists. It may have been deleted by another process.`
                    );
                }

                res = await prisma.legacyData.update({
                    where: { id: legacyData.id },
                    data: { licenseData: JSON.parse(JSON.stringify(syncedData)) },
                });
            } else {
                const existingLicenseRecord = await prisma.license.findUnique({
                    where: { id: licenseId },
                });
                if (!existingLicenseRecord) {
                    throw new Error(
                        `License record with ID ${licenseId} no longer exists. It may have been deleted by another process.`
                    );
                }

                res = await prisma.license.update({
                    where: { id: licenseId },
                    data: {
                        licenseData: JSON.parse(JSON.stringify(syncedData)),
                        validity: newData.licenseValidity,
                    },
                });
            }

            return res;
        }

        // ---------------- WHOLESALE LICENSE ----------------
        else if (newData.category === 'WHOLESALE') {
            const licenseData: FertilizersWholesaleFormData = license
                ? JSON.parse(JSON.stringify(license?.licenseData))
                : JSON.parse(JSON.stringify(legacyData?.licenseData));

            const syncedData = await updateWholesaleLicenseWithFormOAndA2Data(licenseData, newData);

            let res;
            if (legacyData && !license) {
                console.log('Updating WHOLESALE legacyData record with ID:', legacyData.id);

                const existingLegacyRecord = await prisma.legacyData.findUnique({
                    where: { id: legacyData.id },
                });
                if (!existingLegacyRecord) {
                    throw new Error(
                        `LegacyData record with ID ${legacyData.id} no longer exists. It may have been deleted by another process.`
                    );
                }

                res = await prisma.legacyData.update({
                    where: { id: legacyData.id },
                    data: { licenseData: JSON.parse(JSON.stringify(syncedData)), dateOfValidity: newData.licenseValidity },
                });
            } else {
                const existingLicenseRecord = await prisma.license.findUnique({
                    where: { id: licenseId },
                });
                if (!existingLicenseRecord) {
                    throw new Error(
                        `License record with ID ${licenseId} no longer exists. It may have been deleted by another process.`
                    );
                }

                res = await prisma.license.update({
                    where: { id: licenseId },
                    data: {
                        licenseData: JSON.parse(JSON.stringify(syncedData)),
                        validity: newData.licenseValidity,
                    },
                });
            }

            return res;
        }

        // ---------------- RETAIL LICENSE ----------------
        else if (newData.category === 'RETAIL') {
            const licenseData: FertilizersRetailFormData = license
                ? JSON.parse(JSON.stringify(license?.licenseData))
                : JSON.parse(JSON.stringify(legacyData?.licenseData));

            const syncedData = await updateRetailLicenseWithFormOAndA2Data(licenseData, newData);

            let res;
            if (legacyData && !license) {
                console.log('Updating RETAIL legacyData record with ID:', legacyData.id);

                const existingLegacyRecord = await prisma.legacyData.findUnique({
                    where: { id: legacyData.id },
                });
                if (!existingLegacyRecord) {
                    throw new Error(
                        `LegacyData record with ID ${legacyData.id} no longer exists. It may have been deleted by another process.`
                    );
                }

                res = await prisma.legacyData.update({
                    where: { id: legacyData.id },
                    data: { licenseData: JSON.parse(JSON.stringify(syncedData)), dateOfValidity: newData.licenseValidity },
                });
            } else {
                const existingLicenseRecord = await prisma.license.findUnique({
                    where: { id: licenseId },
                });
                if (!existingLicenseRecord) {
                    throw new Error(
                        `License record with ID ${licenseId} no longer exists. It may have been deleted by another process.`
                    );
                }

                res = await prisma.license.update({
                    where: { id: licenseId },
                    data: {
                        licenseData: JSON.parse(JSON.stringify(syncedData)),
                        validity: newData.licenseValidity,
                    },
                });
            }

            return res;
        }

        // ---------------- UNSUPPORTED ----------------
        else {
            throw new Error(`Unsupported subcategory: ${newData.subCategory}`);
        }
    } catch (error) {
        console.error('Error updating license data:', error);
        throw error; // Re-throw the error to handle it in the calling function
    }
};

//Fertilizers DashBoard A2 related API'S

// export const createFormA2License = async (data: FertilizersFormOAndA2) => {
//     try {
//         await setSessionVariablesForSystem();

//         // Validate applicant details
//         if (!data.applicantDetails?.fullName || !data.applicantMobileNumber) {
//             throw new Error('Applicant full name and mobile number are required');
//         }

//         // Check if applicant exists or create a new one
//         let applicantId = data.applicantDetails?.id;
//         if (!applicantId) {
//             const newApplicant = await prisma.applicant.create({
//                 data: {
//                     id: uuidv4(), // Generate a new UUID for the applicant
//                     fullName: data.applicantFullName,
//                     mobileNumber: data.applicantMobileNumber,
//                     // Add other required fields for the applicant table as needed
//                 },
//             });
//             applicantId = newApplicant.id;
//         } else {
//             // Verify if the provided applicantId exists
//             const existingApplicant = await prisma.applicant.findUnique({
//                 where: { id: applicantId },
//             });
//             if (!existingApplicant) {
//                 throw new Error('Provided applicant ID does not exist');
//             }
//         }

//         const validity = new Date(data.licenseValidity);
//         data.isOtherStateA2 = true;

//         const license = await prisma.license.create({
//             data: {
//                 applicantId: applicantId,
//                 licenseData: JSON.parse(JSON.stringify(data)),
//                 validity: validity,
//                 licenseNumber: data.licenseNumber,
//                 createdTimeStamp: data.licenseIssuanceDate,
//             },
//         });

//         return license;
//     } catch (error) {
//         console.error('Error creating license:', error);
//         throw error; // Re-throw the error to be handled by the caller
//     }
// };

export const createFormA2License = async (data: FertilizersFormOAndA2) => {
    try {
        await setSessionVariablesForSystem();
        const validity = new Date(data.licenseValidity);
        const license = await prisma.importedLicenses.create({
            data: {
                department: Department.FERTILIZERS,
                category: data.category as unknown as Category,
                level: Level.STATE,
                licenseData: JSON.parse(JSON.stringify(data)),
                dateOfValidity: validity, // added validity by default 5 years need to modify based on license type.
                licenseNumber: data.licenseNumber,
                createdTimeStamp: data.licenseIssuanceDate,
                subCategory: data.subCategory,
                dateOfLicenseIssue: data.licenseIssuanceDate,
            },
        });
        return license;
    } catch (error: unknown) {
        if (error instanceof Error) {
            throw new Error(error.message);
        }
        throw new Error('An unknown error occurred');
    }
};

export const updateFormA2LicensebyId = async (licenseId: string, data: Partial<FertilizersFormOAndA2>) => {
    try {
        await setSessionVariablesForSystem();
        const existingLicense = await prisma.importedLicenses.findUnique({
            where: { id: licenseId },
        });

        if (!existingLicense) {
            throw new Error('License not found');
        }

        const license = await prisma.importedLicenses.update({
            where: { id: licenseId },
            data: {
                licenseData: JSON.parse(JSON.stringify(data)),
                category: data.category ? (data.category as unknown as Category) : existingLicense.category,
                subCategory: data.subCategory ?? existingLicense.subCategory,
                licenseNumber: data.licenseNumber ?? existingLicense.licenseNumber,
                dateOfValidity: data.licenseValidity ? new Date(data.licenseValidity) : existingLicense.dateOfValidity,
                dateOfLicenseIssue: data.licenseIssuanceDate
                    ? new Date(data.licenseIssuanceDate)
                    : existingLicense.dateOfLicenseIssue,
            },
        });
        return license;
    } catch (error) {
        console.log('error', error);
        throw error;
    }
};

export const findAllOtherStateA2LicensesByLicenseNumber = async (licenseNumber: string) => {
    try {
        await setSessionVariablesForSystem();
        let licenses = await prisma.importedLicenses.findMany({
            where: {
                licenseNumber: licenseNumber,
                isDeleted: false,
            },
        });
        if (licenses.length === 0) {
            return [];
        }
        let licenseList: FertilizersFormOAndA2[] = [];
        for (const license of licenses) {
            licenseList.push(await mapFertilizersFormOAndA2(license));
        }
        return licenseList;
    } catch (error) {
        console.log('error', error);
    }
};

export const findAllOtherStateA2LicensesByLicenseNumbers = async (licenseNumbers: string[]) => {
    try {
        await setSessionVariablesForSystem();
        let licenses = await prisma.importedLicenses.findMany({
            where: {
                licenseNumber: {
                    in: licenseNumbers
                },
                isDeleted: false,
            },
        });
        if (licenses.length === 0) {
            return [];
        }
        let licenseList: FertilizersFormOAndA2[] = [];
        for (const license of licenses) {
            licenseList.push(await mapFertilizersFormOAndA2(license));
        }
        return licenseList;
    } catch (error) {
        console.log('error', error);
    }
};
export const findOtherStateA2LicenseById = async (id: string) => {
    try {
        await setSessionVariablesForSystem();
        let license = await prisma.importedLicenses.findFirst({
            where: {
                id: id,
                isDeleted: false,
            },
        });
        if (!license) {
            throw new Error('license not found');
        }
        return await mapFertilizersFormOAndA2(license);
    } catch (error) {
        console.log('error', error);
    }
};

export const mapFertilizersFormOAndA2 = async (license: ImportedLicenses): Promise<FertilizersFormOAndA2> => {
    const licenseData: FertilizersFormOAndA2 = JSON.parse(JSON.stringify(license.licenseData));
    return {
        licenseId: license.id,
        category: licenseData.category,
        subCategory: licenseData.subCategory,
        licenseNumber: license.licenseNumber,
        applicantFullName: licenseData.applicantFullName,
        applicantMobileNumber: licenseData.applicantMobileNumber,
        applicantDetails: licenseData.applicantDetails,
        firmName: licenseData.firmName,
        importedProducts: licenseData.importedProducts ?? undefined,
        productWithInAPStore: licenseData.productWithInAPStore ?? undefined,
        productWithOtherThanAP: licenseData.productWithOtherThanAP ?? undefined,
        manufacturingUnitAddress: licenseData.manufacturingUnitAddress,
        responsiblePerson: licenseData.responsiblePerson,
        chemistDetails: licenseData.chemistDetails,
        licenseIssuanceDate: license.createdTimeStamp,
        licenseValidity: license.dateOfValidity ?? new Date(),
    };
};
