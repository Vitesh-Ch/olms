import { FertilizerManufacturingFLicenseRenewalFormData, FertilizersFlicenseRenewalData } from '@/sharedinterfaces/fertilizers/renewal/manufacturingFLicenseRenewal.interface';
import { FertilizersManufacturingFLicenseFormData } from '@/sharedinterfaces/fertilizers/manufacturing/fertilizerManufacturingFLicenseFormData';
import { ManufacturingA2RenewalFormData } from '@/sharedinterfaces/fertilizers/renewal/manufacturingA2LicenseRenewal.interface';
import { A2ProductDetails, FertilizersManufacturingA2LicenseFormData } from '@/sharedinterfaces/fertilizers/manufacturing/FertilizersManufacturingA2LicenseFormData';
import { FertilizersWholesaleFormData } from '@/sharedinterfaces/fertilizers/wholesale/fertilizersWholesaleFormData.interface';
import { FertilizersWholesaleRenewalFormData } from '@/sharedinterfaces/fertilizers/renewal/fertilizersWholesaleRenewal.interface';
import { FertilizersRetailFormData } from '@/sharedinterfaces/fertilizers/retail/fertilizersRetailFormData.interface';
import { FertilizersRetailRenewalFormData } from '@/sharedinterfaces/fertilizers/renewal/fertilizersRetailRenewal.interface';

/**
 * Syncs fertilizer manufacturing F license renewal data with original license data
 * Renewal data takes precedence, but unchanged fields from original license are preserved
 */
export const syncFertilizerRenewalData = (
  originalLicenseData: FertilizersManufacturingFLicenseFormData,
  renewalData: FertilizerManufacturingFLicenseRenewalFormData
): FertilizersManufacturingFLicenseFormData => {
  console.log(renewalData, "renewalData")
  // Start with original license data as base
  const syncedData: FertilizersManufacturingFLicenseFormData = {
    ...originalLicenseData,
  };

  // Sync applicant details - renewal takes precedence
  if (renewalData.applicantDetails) {
    syncedData.applicantDetails = {
      ...originalLicenseData.applicantDetails,
      ...renewalData.applicantDetails,
    };
  }

  // Sync manufacturer and firm details
  if (renewalData.isManufacturer !== undefined) {
    syncedData.isManufacturer = renewalData.isManufacturer;
  }
  if (renewalData.praposedData?.manufacturingUnitName) {
    console.log('inside if renewala data firm name', renewalData.firmName)
    syncedData.firmName = renewalData.praposedData?.manufacturingUnitName;
    if (syncedData.firmDetails) {
      syncedData.firmDetails.firmName = renewalData.praposedData?.manufacturingUnitName ?? ''
    }
    console.log('after sync firm name', syncedData.firmName)
    console.log('after sync firm name', syncedData.firmDetails?.firmName)
  }

  // Sync qualification and newcomer status
  if (renewalData.isQualified !== undefined) {
    syncedData.isNewComer = renewalData.isApplicantNewComer;
  }

  // Sync addresses based on change flags
  // If address change is requested, use proposed data (new addresses)
  if (renewalData.isApplicantAddressChange && renewalData.praposedData?.applicantAddress) {
    syncedData.applicantAddress = renewalData.praposedData.applicantAddress;
  }
  if (renewalData.isPremisesAddressChange && renewalData.praposedData?.premisesAddress) {
    syncedData.premisesAddress = renewalData.praposedData.premisesAddress;
  }
  if (renewalData.praposedData?.storageAddress) {
    syncedData.storageAddress = renewalData.praposedData.storageAddress;
  }

  // Sync responsible persons - merge existing and new
  if (renewalData.responsiblePerson) {
    const existingPersons = renewalData.responsiblePerson.filter(person => !person.isDelete);
    const newPersons = renewalData.newPersonResponsible || [];
    syncedData.responsiblePerson = [...existingPersons, ...newPersons];
  }

  // Sync chemist details - merge existing and new
  if (renewalData.chemistDetails) {
    // For chemist details, we don't have isDelete property, so we keep all existing chemists
    const existingChemists = renewalData.chemistDetails;
    const newChemists = renewalData.newChemist || [];
    syncedData.chemistDetails = [...existingChemists, ...newChemists];
  }

  // Sync proposed data (new/changed data for renewal)
  if (renewalData.praposedData) {
    const proposed = renewalData.praposedData;

    // Sync addresses from proposed data
    if (proposed.applicantAddress) {
      syncedData.applicantAddress = proposed.applicantAddress;
    }
    if (proposed.premisesAddress) {
      syncedData.premisesAddress = proposed.premisesAddress;
    }
    if (proposed.storageAddress) {
      syncedData.storageAddress = proposed.storageAddress;
    }

    // Sync product details
    if (proposed.productWithInAPStore) {
      syncedData.productWithInAPStore = proposed.productWithInAPStore;
    }
    if (proposed.productWithOtherThanAP) {
      syncedData.productWithOtherThanAP = proposed.productWithOtherThanAP;
    }

    // Sync registration authority
    if (proposed.registrationAuthority) {
      syncedData.registrationAuthority = proposed.registrationAuthority;
    }

    // Sync business experience
    if (proposed.businessExperience) {
      syncedData.businessExperience = proposed.businessExperience;
    }

    // Sync fertilizer quantities
    if (proposed.fertilizersQuantity) {
      syncedData.fertilizersQuantity = proposed.fertilizersQuantity;
    }

    // Sync fertilizer preparation details
    if (proposed.fertilizerPreparationDetails) {
      syncedData.fertilizerPreparationDetails = proposed.fertilizerPreparationDetails;
    }

    // Sync fertilizer yearly usages
    if (proposed.fertilizerYearlyUsages) {
      syncedData.fertilizerYearlyUsages = proposed.fertilizerYearlyUsages;
    }

    // Sync certificate renewal reason
    if (proposed.certificateRenewalReason) {
      syncedData.certificateRenewalReason = proposed.certificateRenewalReason;
    }

    // Sync fertilizers mixture info
    if (proposed.fertilizersMixture) {
      syncedData.fertilizersMixture = proposed.fertilizersMixture;
    }
  }

  // Sync F license sub categories
  // if (renewalData.fLicenseSubCategories) {
  //   syncedData.fLicenseSubCategories = renewalData.fLicenseSubCategories;
  // }

  // Sync required documents - use renewal specific docs
  if (renewalData.fRenewalRequiredDocs) {
    syncedData.requiredDocsForFLicense = renewalData.fRenewalRequiredDocs;
  }

  // Sync challan details
  if (renewalData.challanDetails) {
    syncedData.challanDetails = renewalData.challanDetails;
  }

  return syncedData;
};

/**
 * Syncs ManufacturingA2RenewalFormData with existing FertilizersManufacturingA2LicenseFormData
 * Renewal data takes precedence, but unchanged fields from original license are preserved
 */
export const syncA2RenewalData = (
  originalLicenseData: FertilizersManufacturingA2LicenseFormData,
  renewalData: ManufacturingA2RenewalFormData
): FertilizersManufacturingA2LicenseFormData => {

  // Start with original license data as base
  const syncedData: FertilizersManufacturingA2LicenseFormData = {
    ...originalLicenseData,
  };

  // Sync applicant details - renewal takes precedence
  if (renewalData.applicantDetails) {
    syncedData.applicantDetails = {
      ...originalLicenseData.applicantDetails,
      ...renewalData.applicantDetails,
    };
  }

  // Sync storage address if provided
  if (renewalData.storageAddress && renewalData.storageAddress.length > 0) {
    syncedData.storageAddress = renewalData.storageAddress;
  } else {
    syncedData.storageAddress = []
  }

  // Sync responsible persons - merge existing and new
  if (renewalData.responsiblePerson) {
    const existingPersons = renewalData.responsiblePerson.filter(person => !person.isDelete);
    const newPersons = renewalData.personResponsibleForLegalMatters || [];
    syncedData.responsiblePerson = [...existingPersons, ...newPersons];
  }

  // Sync chemist details - merge existing and new
  if (renewalData.chemistDetails) {
    const existingChemists = renewalData.chemistDetails;
    const newChemists = renewalData.newChemist || [];
    syncedData.chemistDetails = [...existingChemists, ...newChemists];
  }

  // Sync proposed data (new/changed data for renewal)
  if (renewalData.praposedData) {
    const proposed = renewalData.praposedData;

    // Sync addresses from proposed data
    if (proposed.applicantAddress) {
      syncedData.applicantAddress = proposed.applicantAddress;
    }
    if (proposed.addressOfManufacturingUnit && proposed.isManfactureAddressChanged) {
      syncedData.addressOfManufacturingUnit = proposed.addressOfManufacturingUnit;
    }
    if (proposed.storageAddress) {
      syncedData.storageAddress = proposed.storageAddress;
    } else {
      syncedData.storageAddress = [];
    }

    // Sync business details
    if (proposed.businessDetails && proposed.isNameOfTheFirmChanged) {
      syncedData.businessDetails = proposed.businessDetails;
    }

    // Sync product details
    if (proposed.productDetails) {
      syncedData.productDetails = proposed.productDetails?.map((product) => ({
        nameOfProduct: product?.category,
        chooseGrades: product?.gradeAndComposition,
      }))
    } else {
      syncedData.productDetails = [];
    }

    // Sync form details
    if (proposed.formODetails) {
      syncedData.formODetails = proposed.formODetails;
    } else {
      syncedData.formODetails = [];
    }
    if (proposed.formFDetails) {
      syncedData.formFDetails = proposed.formFDetails;
    } else {
      syncedData.formFDetails = [];
    }
    if (proposed.formA2Details) {
      syncedData.formA2Details = proposed.formA2Details;
    } else {
      syncedData.formA2Details = [];
    }

    // Sync imported products
    if (proposed.importedProducts) {
      syncedData.importedProducts = proposed.importedProducts;
    } else {
      syncedData.importedProducts = [];
    }

    // Sync fertilizer types
    if (proposed.fertilizerType) {
      syncedData.fertilizerType = proposed.fertilizerType;
    } else {
      syncedData.fertilizerType = [];
    }

    // Sync responsible persons from proposed data
    if (proposed.responsiblePerson) {
      const proposedPersons = proposed.responsiblePerson.filter(person => !person.isDelete);
      syncedData.responsiblePerson = proposedPersons;
    }

    // Sync chemist details from proposed data
    if (proposed.chemistDetails) {
      const existingChemists = syncedData.chemistDetails || [];
      const proposedChemists = proposed.chemistDetails;
      syncedData.chemistDetails = [...existingChemists, ...proposedChemists];
    }
  }
  // Sync required documents - use renewal specific docs
  if (renewalData.a2RenewalRequiredDocs) {
    syncedData.requiredDocsForA2License = renewalData.a2RenewalRequiredDocs;
  }

  return syncedData;
};



/**
 * Creates a complete synced license data object for renewal approval
 * This function merges the original license with renewal changes
 */
export const createSyncedLicenseData = (
  originalLicenseData: FertilizersManufacturingFLicenseFormData,
  renewalData: FertilizerManufacturingFLicenseRenewalFormData
): FertilizersManufacturingFLicenseFormData => {

  // Use the sync function to merge the data
  const syncedData = syncFertilizerRenewalData(originalLicenseData, renewalData);

  // Add any additional renewal-specific processing here
  // For example, updating timestamps, status, etc.

  return syncedData;
};

/**
 * Creates a complete synced A2 license data object for renewal approval
 * This function merges the original A2 license with renewal changes
 */
export const createSyncedA2LicenseData = (
  originalLicenseData: FertilizersManufacturingA2LicenseFormData,
  renewalData: ManufacturingA2RenewalFormData
): FertilizersManufacturingA2LicenseFormData => {

  // Use the sync function to merge the data
  const syncedData = syncA2RenewalData(originalLicenseData, renewalData);

  // Add any additional renewal-specific processing here
  // For example, updating timestamps, status, etc.

  return syncedData;
};

/**
 * Validates that all required fields are present after syncing
 */
export const validateSyncedData = (
  syncedData: FertilizersManufacturingFLicenseFormData
): { isValid: boolean; errors: string[] } => {
  const errors: string[] = [];

  // Check required fields
  if (!syncedData.applicantDetails) {
    errors.push('Applicant details are required');
  }
  if (!syncedData.applicantAddress) {
    errors.push('Applicant address is required');
  }
  if (!syncedData.premisesAddress) {
    errors.push('Premises address is required');
  }
  if (!syncedData.responsiblePerson || syncedData.responsiblePerson.length === 0) {
    errors.push('At least one responsible person is required');
  }
  if (!syncedData.chemistDetails || syncedData.chemistDetails.length === 0) {
    errors.push('At least one chemist is required');
  }
  if (!syncedData.fLicenseSubCategories || syncedData.fLicenseSubCategories.length === 0) {
    errors.push('F license sub categories are required');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

/**
 * Validates that all required fields are present after syncing A2 license data
 */
export const validateSyncedA2Data = (
  syncedData: FertilizersManufacturingA2LicenseFormData
): { isValid: boolean; errors: string[] } => {
  const errors: string[] = [];

  // Check required fields
  if (!syncedData.applicantDetails) {
    errors.push('Applicant details are required');
  }
  if (!syncedData.applicantAddress) {
    errors.push('Applicant address is required');
  }
  if (!syncedData.addressOfManufacturingUnit) {
    errors.push('Manufacturing unit address is required');
  }
  if (!syncedData.responsiblePerson || syncedData.responsiblePerson.length === 0) {
    errors.push('At least one responsible person is required');
  }
  if (!syncedData.chemistDetails || syncedData.chemistDetails.length === 0) {
    errors.push('At least one chemist is required');
  }
  if (!syncedData.a2LicenseSubCategories || syncedData.a2LicenseSubCategories.length === 0) {
    errors.push('A2 license sub categories are required');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

/**
 * Updates the license with synced renewal data
 * This function should be used in the license update process
 */
export const updateLicenseWithRenewalData = async (
  originalLicenseData: FertilizersManufacturingFLicenseFormData,
  renewalData: FertilizerManufacturingFLicenseRenewalFormData
): Promise<FertilizersManufacturingFLicenseFormData> => {

  // Sync the data
  const syncedData = createSyncedLicenseData(originalLicenseData, renewalData);

  // Validate the synced data
  const validation = validateSyncedData(syncedData);
  if (!validation.isValid) {
    throw new Error(`Invalid synced data: ${validation.errors.join(', ')}`);
  }

  return syncedData;
};

/**
 * Updates the A2 license with synced renewal data
 * This function should be used in the A2 license renewal update process
 */
export const updateA2LicenseWithRenewalData = async (
  originalLicenseData: FertilizersManufacturingA2LicenseFormData,
  renewalData: ManufacturingA2RenewalFormData
): Promise<FertilizersManufacturingA2LicenseFormData> => {

  // Sync the data
  const syncedData = createSyncedA2LicenseData(originalLicenseData, renewalData);

  // Validate the synced data
  const validation = validateSyncedA2Data(syncedData);
  if (!validation.isValid) {
    throw new Error(`Invalid synced data: ${validation.errors.join(', ')}`);
  }

  return syncedData;
};

export const updateWholesaleLicenseWithRenewalData = async (
  originalLicenseData: FertilizersWholesaleFormData,
  renewalData: FertilizersWholesaleRenewalFormData
): Promise<FertilizersWholesaleFormData> => {
  const syncedData = syncWholesaleRenewalData(originalLicenseData, renewalData);
  return syncedData
}

export const syncWholesaleRenewalData = (
  originalLicenseData: FertilizersWholesaleFormData,
  renewalData: FertilizersWholesaleRenewalFormData
): FertilizersWholesaleFormData => {

  // Start with original license data as base
  const syncedData: FertilizersWholesaleFormData = {
    ...originalLicenseData,
  };

  // Sync applicant details - renewal takes precedence
  if (renewalData.applicantDetails) {
    syncedData.applicantDetails = {
      ...originalLicenseData.applicantDetails,
      ...renewalData.applicantDetails,
    };
  }

  // Sync proposed data (new/changed data for renewal)
  if (renewalData.praposedData) {
    const proposed = renewalData.praposedData;

    // Sync addresses from proposed data
    if (proposed.applicantAddress && proposed.isApplicantAddressChanged) {
      syncedData.applicantAddress = proposed.applicantAddress;
    }
    if (proposed.saleAddress && proposed.isSaleAddressChanged) {
      syncedData.saleAddress = proposed.saleAddress;
    }
    if (proposed.storageAddress) {
      syncedData.storageAddress = proposed.storageAddress;
    } else {
      syncedData.storageAddress = [];
    }
    if (proposed.wholesaleLicenseType) {
      syncedData.wholesaleLicenseType = proposed.wholesaleLicenseType
    }
    // Sync business details
    if (proposed.businessDetails && (proposed.isNameOfTheFirmChanged || proposed.isNewFirm)) {
      syncedData.businessDetails = proposed.businessDetails;
    }

    // Sync form details
    if (proposed.formODetails) {
      syncedData.formODetails = proposed.formODetails;
    } else {
      syncedData.formODetails = [];
    }
    if (proposed.formFDetails) {
      syncedData.formFDetails = proposed.formFDetails;
    } else {
      syncedData.formFDetails = [];
    }
    if (proposed.formA2Details) {
      syncedData.formA2Details = proposed.formA2Details;
    } else {
      syncedData.formA2Details = [];
    }

    // Sync imported products
    if (proposed.importedProducts) {
      syncedData.importedProducts = proposed.importedProducts;
    } else {
      syncedData.importedProducts = [];
    }

    // Sync fertilizer types
    if (proposed.fertilizerType) {
      syncedData.fertilizerType = proposed.fertilizerType;
    } else {
      syncedData.fertilizerType = [];
    }

    // Sync responsible persons from proposed data
    if (proposed.responsiblePerson) {
      const proposedPersons = proposed.responsiblePerson.filter(person => !person.isDelete);
      syncedData.responsiblePerson = proposedPersons
    }

  }
  // Sync required documents - use renewal specific docs
  if (renewalData.requiredDocsForWholesale) {
    syncedData.requiredDocsForWholesale = renewalData.requiredDocsForWholesale;
  }

  return syncedData;
};

export const updateRetailLicenseWithRenewalData = async (
  originalLicenseData: FertilizersRetailFormData,
  renewalData: FertilizersRetailRenewalFormData
): Promise<FertilizersRetailFormData> => {
  const syncedData = syncRetailRenewalData(originalLicenseData, renewalData);
  return syncedData
}
export const syncRetailRenewalData = (
  originalLicenseData: FertilizersRetailFormData,
  renewalData: FertilizersRetailRenewalFormData
): FertilizersRetailFormData => {

  // Start with original license data as base
  const syncedData: FertilizersRetailFormData = {
    ...originalLicenseData,
  };

  // Sync applicant details - renewal takes precedence
  if (renewalData.applicantDetails) {
    syncedData.applicantDetails = {
      ...originalLicenseData.applicantDetails,
      ...renewalData.applicantDetails,
    };
  }

  // Sync proposed data (new/changed data for renewal)
  if (renewalData.praposedData) {
    const proposed = renewalData.praposedData;

    // Sync addresses from proposed data
    if (proposed.applicantAddress && proposed.isApplicantAddressChanged) {
      syncedData.applicantAddress = proposed.applicantAddress;
    }
    if (proposed.saleAddress && proposed.isSaleAddressChanged) {
      syncedData.saleAddress = proposed.saleAddress;
    }
    if (proposed.storageAddress) {
      syncedData.storageAddress = proposed.storageAddress;
    } else {
      syncedData.storageAddress = [];
    }
    if (proposed.retailLicenseType) {
      syncedData.retailLicenseType = proposed.retailLicenseType
    }
    // Sync business details
    if (proposed.businessDetails && proposed.isNewFirm) {
      syncedData.businessDetails = proposed.businessDetails;
    }

    // Sync form details
    if (proposed.formODetails) {
      syncedData.formODetails = proposed.formODetails;
    } else {
      syncedData.formODetails = [];
    }
    if (proposed.formFDetails) {
      syncedData.formFDetails = proposed.formFDetails;
    } else {
      syncedData.formFDetails = [];
    }
    if (proposed.formA2Details) {
      syncedData.formA2Details = proposed.formA2Details;
    } else {
      syncedData.formA2Details = [];
    }

    // Sync imported products
    if (proposed.importedProducts) {
      syncedData.importedProducts = proposed.importedProducts;
    } else {
      syncedData.importedProducts = [];
    }

    // Sync fertilizer types
    if (proposed.fertilizerType) {
      syncedData.fertilizerType = proposed.fertilizerType;
    } else {
      syncedData.fertilizerType = [];
    }

    // Sync responsible persons from proposed data
    if (proposed.responsiblePerson) {
      const proposedPersons = proposed.responsiblePerson.filter(person => !person.isDelete);
      syncedData.responsiblePerson = proposedPersons
    }

  }
  // Sync required documents - use renewal specific docs
  if (renewalData.requiredDocsForRetailRenewal) {
    syncedData.fertilizersRetailRequiredDocs = renewalData.requiredDocsForRetailRenewal;
  }

  return syncedData;
};