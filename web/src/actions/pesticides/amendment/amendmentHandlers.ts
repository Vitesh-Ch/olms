'use server';

import { Qualification } from '@/sharedinterfaces/pesticides/qualification.interface';
import {
    DeletionOfInsecticidePesticideFormulation,
    InclusionOfInsecticidePesticideFormulation,
    InclusionOrDeletionOfChemist,
} from '@/sharedinterfaces/pesticides/amendment/manufacturing/inclusionAndDeletion.interface';
import { CibrcDetails } from '@/sharedinterfaces/pesticides/cibrcDeatils.interface';
import { Address } from '@/sharedinterfaces/address/address.interface';
import { handleGenericDeletion, sortNumberArrayAscending, updatePesticideCategory } from '@/actions/amendment/utility';
import { AmendmentHandler } from '@/actions/pesticides/amendment/amendmentHandlers.registery';
import { PesticidesApplicationAmendmentData, PesticidesApplicationFormData } from '@/sharedinterfaces/pesticides/types';
import { PesticideFormulations } from '@/sharedinterfaces/pesticides/manufacturing/pesticideFormulations.interface';
import { PesticidesTechnical } from '@/sharedinterfaces/pesticides/manufacturing/pesticidesTechnical.interface';
import { DeletionOfMfgMarketerLicense } from '@/sharedinterfaces/pesticides/amendment/manufacturing/inclusionOfMarketerLicenseFormulation';
import { AppcbConsentCapacity } from '@/sharedinterfaces/pesticides/manufacturing/appcbConsentCapacity.interface';
import { AppcbDetails } from '@/sharedinterfaces/pesticides/manufacturing/appcbDeatils.interface';
import { InsecticideDetails, PesticideCategory } from '@/sharedinterfaces/pesticides/Fumigation/InsecticideDetails'

type Result = void | never; // to emphasize no return value is expected

/**
 * Updates a specified field of the target object with a given value.
 *
 * @template T - The type of the target object.
 * @param {T} target - The object whose field is to be updated.
 * @param {keyof T} key - The key of the field to be updated.
 * @param {T[keyof T]} value - The new value to assign to the specified field.
 * @returns {void} - This function does not return a value.
 */
function updateField<T>(target: T, key: keyof T, value: T[keyof T]): void {
    target[key] = value;
}

/**
 * Splits the existing array into two arrays - one containing the elements that
 * are present in the toDelete array and the other containing the elements that
 * are not present in the toDelete array.
 *
 * @template T - The type of the elements in the arrays.
 * @param {T[]} existing - The existing array.
 * @param {T[]} toDelete - The array of elements to be deleted.
 * @param {(a: T, b: T) => boolean} comparator - A function that takes two
 * elements and returns true if they are equal and false otherwise.
 * @returns {{ deleted: T[]; retained: T[] }} - An object containing the deleted
 * and retained arrays.
 */
function splitDeletedAndRetained<T>(
    existing: T[],
    toDelete: T[],
    comparator: (a: T, b: T) => boolean
): {
    deleted: T[];
    retained: T[];
} {
    const deleted = existing.filter((e) => toDelete.some((t) => comparator(e, t)));
    const retained = existing.filter((e) => !toDelete.some((t) => comparator(e, t)));
    return { deleted, retained };
}

/**
 * Handles inclusion of new pesticide formulations into the application form.
 *
 * @param {PesticidesApplicationAmendmentData} amendmentData - Amendment data containing proposed pesticide formulations.
 * @param {PesticidesApplicationFormData} formData - The existing application form data to be updated.
 */
export const handleInclusionOfPesticideFormulation: AmendmentHandler = async (
    amendmentData: PesticidesApplicationAmendmentData,
    formData: PesticidesApplicationFormData
) => {
    const inclusion: InclusionOfInsecticidePesticideFormulation = amendmentData.inclusionOfPesticide;
    if (!inclusion || !Array.isArray(inclusion.proposedPesticideFormulation)) {
        const msg = 'Inclusion failed: Proposed pesticide formulations are missing or invalid.';
        console.log(msg);
        throw new Error(msg);
    }

    // Merge new pesticide formulations into cibrcDetails
    formData.cibrcDetails = [...(formData.cibrcDetails || []), ...inclusion.proposedPesticideFormulation];
};

/**
 * Handles deletion of pesticide formulations by removing matched entries
 * and storing the deleted records in the amendment data.
 *
 * @param {PesticidesApplicationAmendmentData} amendmentData - Amendment data with pesticide records to delete.
 * @param {PesticidesApplicationFormData} formData - The application form data to modify.
 */
export const handleDeletionOfPesticideFormulation: AmendmentHandler = async (
    amendmentData: PesticidesApplicationAmendmentData,
    formData: PesticidesApplicationFormData
) => {
    const deletion: DeletionOfInsecticidePesticideFormulation = amendmentData.deletionOfPesticide;

    if (!deletion || !Array.isArray(deletion.existedPesticideFormulation)) {
        const msg = 'Deletion failed: Existing pesticide formulations are missing or invalid.';
        console.log(msg);
        throw new Error(msg);
    }

    const existingCibrcDetails: CibrcDetails[] = formData.cibrcDetails || [];

    const toBeDeleted = new Set(deletion.existedPesticideFormulation.map((item) => item.registrationNo));

    // Filter out entries marked for deletion
    const remaining: CibrcDetails[] = existingCibrcDetails.filter((detail) => !toBeDeleted.has(detail.registrationNo));

    // Store the deleted entries in the amendment data
    deletion.existedPesticideFormulation = existingCibrcDetails.filter((detail) => toBeDeleted.has(detail.registrationNo));

    formData.cibrcDetails = remaining;
};

/**
 * Appends proposed storage addresses to the existing list in the form data.
 *
 * @param {PesticidesApplicationAmendmentData} amendmentData - Amendment data containing new storage addresses.
 * @param {PesticidesApplicationFormData} formData - The application form data to be updated.
 */
export const handleInclusionOfStorageStockPoint: AmendmentHandler = async (
    amendmentData: PesticidesApplicationAmendmentData,
    formData: PesticidesApplicationFormData
) => {
    const inclusion = amendmentData.inclusionOfStorageStockPoint;
    if (!inclusion || !Array.isArray(inclusion.proposedStorageAddress)) {
        const msg = 'Inclusion failed: Proposed storage addresses are missing or not an array.';
        console.log(msg);
        throw new Error(msg);
    }

    formData.additionalStockPointAddress = [...(formData.additionalStockPointAddress || []), ...inclusion.proposedStorageAddress];
};

/**
 * Removes matching storage addresses and tracks the deleted set in amendment data.
 *
 * @param {PesticidesApplicationAmendmentData} amendmentData - Amendment data with addresses to delete.
 * @param {any} formData - The application form data to modify.
 */
export const handleDeletionOfStorageStockPoint: AmendmentHandler = async (
    amendmentData: PesticidesApplicationAmendmentData,
    formData: PesticidesApplicationFormData
) => {
    const { deletionOfStorageStockPoint: deletion } = amendmentData;
    const elementIndexes: number[] = deletion.indexesOfStorageAddressToBeDeleted!;

    if (!deletion || !Array.isArray(elementIndexes) || elementIndexes.length === 0) {
        throw new Error('Deletion failed: Missing or invalid indexes for deletion.');
    }

    const toDelete = new Set([...elementIndexes].sort((a: number, b: number): number => a - b));
    const combined: Address[] = [formData.storageAddress, ...(formData.additionalStockPointAddress || [])];

    if (combined.length === 1 && toDelete.has(0)) {
        throw new Error('Deletion failed: Only one storage address exists and cannot be deleted.');
    }

    handleGenericDeletion<Address>({
        existingList: combined,
        indexesToDelete: Array.from(toDelete),
        onRetainAndDelete: (retained: Address[], deleted: Address[]) => {
            if (!retained || retained.length === 0) {
                throw new Error('Deletion failed: This License must have one storage address. address cannot be deleted.');
            }

            formData.storageAddress = retained[0];
            formData.additionalStockPointAddress = retained.slice(1);
            deletion.existedStorageAddress = deleted;
            deletion.indexesOfStorageAddressToBeDeleted = undefined;
        },
    });
};

/**
 * Adds new chemist entries to the form's chemistQualification list.
 *
 * @param {PesticidesApplicationAmendmentData} amendmentData - Amendment data with new chemist details.
 * @param {any} formData - The current application form data.
 */
export const handleInclusionOfChemist: AmendmentHandler = async (
    amendmentData: PesticidesApplicationAmendmentData,
    formData: PesticidesApplicationFormData
) => {
    const inclusion = amendmentData.inclusionOfChemist;
    if (!inclusion || !Array.isArray(inclusion.chemistDetails)) {
        const msg = 'Inclusion failed: Chemist details are missing or not an array.';
        console.log(msg);
        throw new Error(msg);
    }

    formData.chemistQualification = [...(formData.chemistQualification || []), ...inclusion.chemistDetails];
};

/**
 * Handles deletion of chemist records from the application form.
 * Chemists are removed based on provided index positions.
 *
 * @param {PesticidesApplicationAmendmentData} amendmentData - Amendment payload with deletion details.
 * @param {any} formData - Original application form data.
 */
export const handleDeletionOfChemist: AmendmentHandler = async (
    amendmentData: PesticidesApplicationAmendmentData,
    formData: PesticidesApplicationFormData
) => {
    const deletion: InclusionOrDeletionOfChemist = amendmentData.deletionOfChemist;
    if (!deletion || !Array.isArray(deletion.indexesOfChemistToBeDeleted)) {
        const msg = 'Deletion failed: Indexes of chemists to be deleted are missing or not an array.';
        console.log(msg);
        throw new Error(msg);
    }

    handleGenericDeletion({
        existingList: formData.chemistQualification ?? [],
        indexesToDelete: deletion.indexesOfChemistToBeDeleted,
        onRetainAndDelete: (retained: Qualification[], deleted: Qualification[]) => {
            formData.chemistQualification = retained;
            deletion.chemistDetails = deleted;
            deletion.indexesOfChemistToBeDeleted = undefined;
        },
    });
};

/**
 * Handles deletion of marketers records from the application form.
 * Chemists are removed based on provided index positions.
 *
 * @param {PesticidesApplicationAmendmentData} amendmentData - Amendment payload with deletion details.
 * @param {any} formData - Original application form data.
 */
export const handleDeletionnOfMarketerInLicense: AmendmentHandler = async (
    amendmentData: PesticidesApplicationAmendmentData,
    formData: PesticidesApplicationFormData
) => {
    const deletion: DeletionOfMfgMarketerLicense = amendmentData.deletionOfMarketerLicense;
    if (!deletion || !Array.isArray(deletion.marketerNameIndex)) {
        const msg = 'Deletion failed: Indexes of Marketers to be deleted are missing or not an array.';
        console.log(msg);
        throw new Error(msg);
    }

    handleGenericDeletion({
        existingList: formData.marketerForLicenseDetails ?? [],
        indexesToDelete: deletion.marketerNameIndex,
        onRetainAndDelete: (retained, deleted) => {
            formData.marketerForLicenseDetails = retained;
            deletion.deletedMarketers = deleted; 
            deletion.marketerNameIndex = undefined;
        },
    });
};

/**
 * Handles updates to the firm name and/or manufacturing address in the application form.
 *
 * @param {PesticidesApplicationAmendmentData} amendmentData - Amendment data containing the firm name and/or manufacturing address updates.
 * @param {PesticidesApplicationFormData} formData - The application form data to be updated.
 */
export async function handleFirmNameAddressChange(
    amendmentData: PesticidesApplicationAmendmentData,
    formData: PesticidesApplicationFormData
): Promise<Result> {
    const changeOfFirmNameOrPremises = amendmentData.changeOfFirmNameOrPremises;

    if ('firmDetails' in formData) {
        const { firmDetails } = formData;

        if (changeOfFirmNameOrPremises.proposedFirmName) {
            updateField(changeOfFirmNameOrPremises, 'existedFirmName', firmDetails.firmName);
            updateField(firmDetails, 'firmName', changeOfFirmNameOrPremises.proposedFirmName);
        }
    } else {
        throw new Error('Invalid input: Firm details are required.');
    }

    if (changeOfFirmNameOrPremises.proposedManufacturingAddress) {
        updateField(changeOfFirmNameOrPremises, 'existedManufacturingAddress', formData.manufacturingAddress);
        updateField(formData, 'manufacturingAddress', changeOfFirmNameOrPremises.proposedManufacturingAddress);
    }
}

/**
 * Updates the PCB consent details in the application form based on the amendment data.
 *
 * @param {PesticidesApplicationAmendmentData} amendmentData - Amendment data containing the proposed PCB consent details.
 * @param {PesticidesApplicationFormData} formData - The existing application form data to be updated.
 * @returns {Promise<Result>} - The result of the update operation.
 */
export async function handlePcbConsentFormulationsUpdate(
    amendmentData: PesticidesApplicationAmendmentData,
    formData: PesticidesApplicationFormData
): Promise<Result> {
    const { updationOfPCBConsentFormulation } = amendmentData;
    const { pesticidesFormulations } = formData;

    if (!updationOfPCBConsentFormulation?.proposedappcbDetails || 
        Object.keys(updationOfPCBConsentFormulation.proposedappcbDetails).length === 0) {
        throw new Error("Invalid Input: Please Provide PCB consent details to update.");
    }

    const updatedFormData = { ...formData };

    if (updatedFormData.pesticidesFormulations) {
        // Existing: Update the field on the copied object (not original)
        updateField(updationOfPCBConsentFormulation, 'existingappcbDetails', 
                    updatedFormData.pesticidesFormulations.appcbConsentCapacity as AppcbConsentCapacity);
        updateField(updatedFormData.pesticidesFormulations as PesticideFormulations, 
                    'appcbConsentCapacity', updationOfPCBConsentFormulation.proposedappcbDetails);
        
        console.log('Updated existing appcbConsentCapacity:', 
                    updatedFormData.pesticidesFormulations.appcbConsentCapacity); // Debug: Confirm update
    } else {
        // New: Create partial and assign (mirrors if logic without overwriting)
        const partialFormulations: Partial<PesticideFormulations> = {
            appcbConsentCapacity: updationOfPCBConsentFormulation.proposedappcbDetails,
            otherInfo: '', // Optional placeholder
        };
        updatedFormData.pesticidesFormulations = partialFormulations as PesticideFormulations;
        
        console.log('Created new partial formulations:', 
                    updatedFormData.pesticidesFormulations); // Debug: Confirm creation
    }
    Object.assign(formData, updatedFormData);
    console.log("Updated formData********:", formData);
}

/**
 * Updates the PCB consent technical details in the application form based on the amendment data.
 *
 * @param {PesticidesApplicationAmendmentData} amendmentData - Amendment data containing the proposed PCB consent technical details.
 * @param {PesticidesApplicationFormData} formData - The existing application form data to be updated.
 * @returns {Promise<Result>} - The result of the update operation.
 */
export async function handlePcbConsentTechnicalsUpdate(
    amendmentData: PesticidesApplicationAmendmentData,
    formData: PesticidesApplicationFormData
): Promise<Result> {
    const { updationOfPCBConsentTechnicals } = amendmentData;
    const { pesticidesTechnical, cibrcDetails } = formData;
    const updatedFormData = { ...formData };
    if (!updationOfPCBConsentTechnicals.proposedappcbEstablishment) throw new Error('Invalid input: Please Provide appcbEstablishment details to update.');
    if(pesticidesTechnical?.appcbEstablishment){
        updateField(updationOfPCBConsentTechnicals, 'existingappcbEstablishment', pesticidesTechnical?.appcbEstablishment!);
        updateField(pesticidesTechnical as PesticidesTechnical, 'appcbEstablishment', updationOfPCBConsentTechnicals?.proposedappcbEstablishment);
    }else {
        const pesticidesTechnical: Partial<PesticidesTechnical> = {
            appcbEstablishment: updationOfPCBConsentTechnicals?.proposedappcbEstablishment
        }
        if (updatedFormData && updatedFormData.pesticidesTechnical) {
            updatedFormData.pesticidesTechnical.appcbEstablishment = pesticidesTechnical as AppcbDetails;
          }          
    }
    if (updationOfPCBConsentTechnicals.proposedappcbOperations?.length && cibrcDetails?.length) {
        updationOfPCBConsentTechnicals.proposedappcbOperations.forEach((proposedOp) => {
            const pcbName = proposedOp.dropDownPCB;
            const cibrc = cibrcDetails.find((detail) => detail.name === pcbName);
            if (cibrc) {
                proposedOp.existingOperations = cibrc.appcbOperations!;
                cibrc.appcbOperations = proposedOp.proposedOperations;
            }
        });
    }
}

/**
 * Handles the inclusion of a new responsible person in the application form.
 *
 * @param {PesticidesApplicationAmendmentData} amendmentData - Amendment data containing the proposed responsible person details.
 * @param {PesticidesApplicationFormData} formData - The existing application form data to be updated.
 * @returns {Promise<Result>} - The result of the update operation.
 */
export async function handleResponsiblePersonInclusion(
    amendmentData: PesticidesApplicationAmendmentData,
    formData: PesticidesApplicationFormData
): Promise<Result> {
    const { proposedResponsibleAndLegalPerson } = amendmentData.inclusionOfResponsibleAndLegalPerson;

    if (!proposedResponsibleAndLegalPerson) throw new Error('Invalid input: Please provide the responsible person details to include.');

    formData.responsiblePersonQualification = [...(formData.responsiblePersonQualification || []), ...proposedResponsibleAndLegalPerson];
}

/**
 * Handles the deletion of an existing responsible person from the application form.
 *
 * @param {PesticidesApplicationAmendmentData} amendmentData - Amendment data containing the proposed responsible person details.
 * @param {PesticidesApplicationFormData} formData - The existing application form data to be updated.
 * @returns {Promise<Result>} - The result of the update operation.
 */
export async function handleResponsiblePersonDeletion(
    amendmentData: PesticidesApplicationAmendmentData,
    formData: PesticidesApplicationFormData
): Promise<Result> {
    const { deletionOfResponsibleAndLegalPerson } = amendmentData;
    if (!deletionOfResponsibleAndLegalPerson?.indexesOfResponsiblePersonToBeDeleted?.length) {
        throw new Error('Invalid input: Please provide the responsible person to be deleted.');
    }

    handleGenericDeletion({
        existingList: formData.responsiblePersonQualification ?? [],
        indexesToDelete: sortNumberArrayAscending(deletionOfResponsibleAndLegalPerson.indexesOfResponsiblePersonToBeDeleted),
        onRetainAndDelete: (retained, deleted) => {
            formData.responsiblePersonQualification = retained;
            deletionOfResponsibleAndLegalPerson.existedPersonResponsiblePerson = deleted;
            deletionOfResponsibleAndLegalPerson.indexesOfResponsiblePersonToBeDeleted = undefined;
        },
    });
}

/**
 * Handles the inclusion of new marketer details into the license application form.
 *
 * @param {PesticidesApplicationAmendmentData} amendmentData - Amendment data containing proposed marketer details.
 * @param {PesticidesApplicationFormData} formData - The existing application form data to be updated.
 * @returns {Promise<Result>} - The result of the update operation.
 */
export async function handleInclusionOfMarketerInLicense(
  amendmentData: PesticidesApplicationAmendmentData,
  formData: PesticidesApplicationFormData
): Promise<void> {  // Changed to void—no returns needed
  console.log(amendmentData, "amendmentData");
 
  const { inclusionOfMarketerLicense } = amendmentData;
  if (!inclusionOfMarketerLicense) {
    throw new Error('Invalid input: Please Provide marketer details to include.');
  }
 
  if (!inclusionOfMarketerLicense.proposedMarketerDetails || inclusionOfMarketerLicense.proposedMarketerDetails.length === 0) {
    throw new Error('No new marketer details provided.');  // Optional: Throw if empty
  }
 
  // Get existing marketers (fallback to empty array)
  const existingMarketers = formData.marketerForLicenseDetails || [];
 
  // Optional: Filter out duplicates (uncomment if needed; assumes 'marketerId' exists)
  // const newMarketers = inclusionOfMarketerLicense.proposedMarketerDetails.filter(
  //   (newMarketer) => !existingMarketers.some((existing) => existing.marketerId === newMarketer.marketerId)
  // );
  // if (newMarketers.length === 0) {
  //   throw new Error('No new unique marketers to add—all duplicates.');
  // }
 
  // Append new marketers (use 'newMarketers' if uncommenting duplicate filter above)
  formData.marketerForLicenseDetails = [...existingMarketers, ...inclusionOfMarketerLicense.proposedMarketerDetails];
 
  console.log(`Added ${inclusionOfMarketerLicense.proposedMarketerDetails.length} new marketers. Total now: ${formData.marketerForLicenseDetails.length}`);
}

/**
 * Updates the fumigation firm details in the form data based on the provided amendment data.
 *
 * @param {PesticidesApplicationAmendmentData} amendmentData - Amendment data containing the proposed changes for firm name or premises.
 * @param {PesticidesApplicationFormData} formData - The existing fumigation form data to be updated.
 * @returns {Promise<Result>} - The result of the update operation.
 */
export async function handleUpdateFumigationFirmDetails(
    amendmentData: PesticidesApplicationAmendmentData,
    formData: PesticidesApplicationFormData
): Promise<Result> {
    const { changeOfFirmNameOrPremises } = amendmentData;
    const { fumigationFirmDetails, addressOfPremises } = formData;

    if (!changeOfFirmNameOrPremises.proposedFirmName) throw new Error('Invalid input: Firm details are required.');
    updateField(changeOfFirmNameOrPremises, 'existedFirmName', fumigationFirmDetails.firmName);
    updateField(fumigationFirmDetails, 'firmName', changeOfFirmNameOrPremises.proposedFirmName);

    updateField(changeOfFirmNameOrPremises, 'existedManufacturingAddress', addressOfPremises);
    updateField(formData, 'addressOfPremises', changeOfFirmNameOrPremises.proposedManufacturingAddress);
}


/**
 * Handles the inclusion of new insecticides in the fumigation application form.
 *
 * @param {PcoAmendmentType} amendmentData - Amendment data containing the proposed insecticides to be included.
 * @param {PesticidesFumigationFormData} formData - The existing fumigation form data to be updated.
 * @returns {Promise<Result>} - The result of the update operation.
 */
export async function handleFumigationPesticideInclusion(
    amendmentData: PesticidesApplicationAmendmentData,
    formData: PesticidesApplicationFormData
) {
    const inclusion = amendmentData.inclusionOfInsecticides;
    if (!inclusion) {
        throw new Error('Invalid Input: Please provide the insecticides to include.');
    }

    /* ---------------------------------
     Ensure insecticideDetails exists
    ---------------------------------- */
    if (!formData.insecticideDetails) {
        formData.insecticideDetails = {} as InsecticideDetails;
    }

    const details = formData.insecticideDetails;

    /* ---------------------------------
     Preserve existing values
    ---------------------------------- */
    inclusion.existedAluminumPhosphine = details.insecticideAluminumPhosphine;
    inclusion.existedMethylBromide = details.insecticideMethylBromide;

    /* ---------------------------------
     Map name → enum & apply proposal
    ---------------------------------- */
    const rawName = inclusion.nameOfInsecticides;

    const insecticideName =
        typeof rawName === 'string'
            ? rawName.trim()
            : Array.isArray(rawName)
                ? rawName[0]?.trim()
                : undefined;


    if (!insecticideName) {
        throw new Error('Invalid Input: nameOfInsecticides is missing.');
    }

    switch (insecticideName.toUpperCase()) {
        case 'ALUMINIUM PHOSPHIDE':
            details.pesticideCategory = PesticideCategory.ALUMINIUM_PHOSPHINE;

            details.insecticideAluminumPhosphine =
                inclusion.proposedAluminumPhosphine ??
                details.insecticideAluminumPhosphine;

            break;

        case 'METHYL BROMIDE':
            details.pesticideCategory = PesticideCategory.METHYL_BROMIDE;

            details.insecticideMethylBromide =
                inclusion.proposedMethylBromide ??
                details.insecticideMethylBromide;

            break;

        default:
            throw new Error(
                `Invalid Input: Unsupported insecticide "${insecticideName}".`
            );
    }

    /* ---------------------------------
     Update operator training details
    ---------------------------------- */
    if (!Array.isArray(formData.operatorTrainingDetails)) {
        formData.operatorTrainingDetails = [];
    }

    if (
        Array.isArray(inclusion.operatorTrainingDetails) &&
        inclusion.operatorTrainingDetails.length > 0
    ) {
        formData.operatorTrainingDetails.push(
            ...inclusion.operatorTrainingDetails.map((item) => ({ ...item }))
        );
    }

    /* ---------------------------------
     Final category consistency check
    ---------------------------------- */
    updatePesticideCategory(details);
}

/**
 * Handles the deletion of insecticides from the fumigation application form.
 *
 * @param {PcoAmendmentType} amendmentData - Amendment data containing the proposed deletions.
 * @param {PesticidesFumigationFormData} formData - The existing fumigation form data to be updated.
 * @returns {Promise<Result>} - The result of the update operation.
 */
export async function handleFumigationPesticideDeletion(
    amendmentData: PesticidesApplicationAmendmentData,
    formData: PesticidesApplicationFormData
) {
    const deletion = amendmentData.DeletionOfInsecticides;
    const names = deletion?.nameOfInsecticides;
    if (!names) throw new Error('Invalid Input: Please provide the insecticides to be deleted.');

    const details = formData.insecticideDetails;
    const nameList = Array.isArray(names) ? names : [names];

    // Delete based on name matches
    if (nameList.includes("Aluminium Phosphide")) {
        deletion.existedAluminumPhosphine = details.insecticideAluminumPhosphine;
        details.insecticideAluminumPhosphine = undefined;
    }
    if (nameList.includes("Methyl Bromide")) {
        deletion.existedMethylBromide = details.insecticideMethylBromide;
        details.insecticideMethylBromide = undefined;
    }

    updatePesticideCategory(details);
}

/**
 * Handles the inclusion of new operator details in the fumigation application form.
 *
 * @param {PcoAmendmentType} amendmentData - Amendment data containing the proposed operator details.
 * @param {PesticidesFumigationFormData} formData - The existing fumigation form data to be updated.
 */
export async function handleFumigationOperatorInclusion(
    amendmentData: PesticidesApplicationAmendmentData,
    formData: PesticidesApplicationFormData
) {
    const inclusion = amendmentData.inclusionOfOperator;
    if (!inclusion) throw new Error('Invalid Input: Please provide the operator details to include.');
    inclusion.existedOperator = formData.operatorTrainingDetails;
    formData.operatorTrainingDetails = [...(formData.operatorTrainingDetails || []), ...inclusion.proposedOperator];
}

/**
 * Handles the deletion of operator details from the fumigation application form.
 *
 * @param {PcoAmendmentType} amendmentData - Amendment data containing the proposed deletions.
 * @param {PesticidesFumigationFormData} formData - The existing fumigation form data to be updated.
 */
export async function handleFumigationOperatorDeletion(
    amendmentData: PesticidesApplicationAmendmentData,
    formData: PesticidesApplicationFormData
) {
    const deletion = amendmentData.deletionOfOperator;
    if (!deletion) throw new Error('Invalid Input: Please provide the operator to be deleted.');

    deletion.existedOperator = formData.operatorTrainingDetails;

    // Delete based on name matches
    const namesToDelete = new Set(
        Array.isArray(deletion.nameOfOperator)
            ? deletion.nameOfOperator
            : [deletion.nameOfOperator]
    );

    formData.operatorTrainingDetails = formData.operatorTrainingDetails.filter(
        operator => !namesToDelete.has(operator.nameOfOperator)
    );
}

/**
 * Updates the validity of pesticides in the fumigation application form based on the provided amendment data.
 *
 * @param {PcoAmendmentType} amendmentData - Amendment data containing the proposed changes to pesticide validity.
 * @param {PesticidesFumigationFormData} formData - The existing fumigation form data to be updated.
 * @returns {Promise<Result>} - The result of the update operation.
 */
export async function handleFumigationPesticideValidityUpdate(
    amendmentData: PesticidesApplicationAmendmentData,
    formData: PesticidesApplicationFormData
): Promise<Result> {
    const { updateOfPesticideValidity } = amendmentData;
    const { insecticideDetails } = formData;

    if (!updateOfPesticideValidity?.pesticideDetails?.length) throw new Error("Invalid Input: Please provide pesticide details to update validity.");

    updateOfPesticideValidity.existingPesticideDetails = insecticideDetails;

    const insecticides = [
        insecticideDetails.insecticideAluminumPhosphine,
        insecticideDetails.insecticideMethylBromide
    ].filter((i): i is NonNullable<typeof i> => !!i);

    updateOfPesticideValidity.pesticideDetails.forEach((pesticide) => {
        insecticides.forEach((insecticide) => {
            if (
                insecticide.CIBNumber === pesticide.CIBNumber &&
                insecticide.nameOfInsecticide === pesticide.nameOfInsecticide
            ) {
                insecticide.newValidity = pesticide.dateOfValidity;
            }
        });
    });

}