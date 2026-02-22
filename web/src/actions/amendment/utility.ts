import { Address } from '@/sharedinterfaces/address/address.interface';
import { DeletionOfInsecticide } from '@/sharedinterfaces/pesticides/amendment/marketing/deletionOfProducts';
import { ProposedProducts, InclusionOfInsecticides } from '@/sharedinterfaces/pesticides/amendment/marketing/inclusionOfProducts';
import { InsecticideDetails, PesticideCategory } from '@/sharedinterfaces/pesticides/Fumigation/InsecticideDetails';
import { ManufacturingUnitDetails } from '@/sharedinterfaces/pesticides/marketing/manufacturingUnitDetails.interface';
import { Pesticide } from '@/sharedinterfaces/pesticides/pesticide.interface';
import { Qualification } from '@/sharedinterfaces/pesticides/qualification.interface';
import { PesticidesApplicationFormData } from '@/sharedinterfaces/pesticides/types';
import { SubCategory } from '@/sharedutilities/enum/type';

export const sortNumberArrayAscending = (array: number[]) => array.sort((a, b) => a - b);

export type DeletionHandlerOptions<T> = {
    existingList: T[];
    indexesToDelete: number[] | undefined;
    onRetainAndDelete: (retained: T[], deleted: T[]) => void;
};
/**
 * Compares two Address objects for deep equality based on their fields.
 *
 * This function performs a field-by-field comparison of the two address objects,
 * including optional fields such as `doorNo`, `location`, and `coordinates`.
 * It is used to determine whether two addresses represent the same physical storage location.
 *
 * **Note:** Jurisdiction comparison is not included — add it explicitly if needed.
 *
 * @param {Address} a - The first address object to compare.
 * @param {Address} b - The second address object to compare.
 * @returns {boolean} - Returns `true` if all comparable fields match exactly; otherwise `false`.
 *
 * @example
 * const addr1: Address = { doorNo: "10", vtc: "A", mmc: "X", district: "Y", pinCode: "123456" };
 * const addr2: Address = { doorNo: "10", vtc: "A", mmc: "X", district: "Y", pinCode: "123456" };
 * isSameAddress(addr1, addr2); // true
 */

export const isSameAddress = (a: Address, b: Address): boolean => {
    if (!a || !b) return false;

    return (
        a.doorNo === b.doorNo &&
        a.location === b.location &&
        a.vtc === b.vtc &&
        a.mmc === b.mmc &&
        a.subDivision === b.subDivision &&
        a.district === b.district &&
        a.state === b.state &&
        a.pinCode === b.pinCode &&
        a.coordinates === b.coordinates &&
        a.isOutsideAp === b.isOutsideAp
    );
};
/**
 * Compares two chemist qualification objects to determine if they represent the same individual.
 * Designed to be scalable — keys can be extended to include unique identifiers (e.g., aadhaar, mobileNumber).
 *
 * @param {Qualification} a - First chemist to compare.
 * @param {Qualification} b - Second chemist to compare.
 * @returns {boolean} True if considered same chemist, false otherwise.
 */

export const isSameQualification = (a: Qualification, b: Qualification): boolean => {
    if (!a || !b) return false;

    return (
        a.name === b.name &&
        a.designation === b.designation &&
        a.qualification === b.qualification &&
        a.mobileNumber === b.mobileNumber &&
        a.email === b.email &&
        a.aadhaar === b.aadhaar
    );
};
/**
 * Handles the deletion of items from an existing list based on specified indexes.
 *
 * This function separates the elements of the `existingList` into two groups: retained and deleted.
 * The separation is done based on the indexes provided in `indexesToDelete`.
 * Only valid indexes within the bounds of `existingList` are considered for deletion.
 * The resulting retained and deleted arrays are then passed to the `onRetainAndDelete` callback.
 *
 * @template T - The type of the elements in the list.
 * @param {object} options - Options for handling deletion.
 * @param {T[]} options.existingList - The list of existing elements.
 * @param {number[] | undefined} options.indexesToDelete - Indexes of elements to be deleted.
 * @param {(retained: T[], deleted: T[]) => void} options.onRetainAndDelete - Callback invoked with the retained and deleted elements.
 */

export function handleGenericDeletion<T>({ existingList, indexesToDelete, onRetainAndDelete }: DeletionHandlerOptions<T>): void {
    if (!Array.isArray(indexesToDelete)) return;

    const validIndexes = new Set(indexesToDelete.filter((i) => i >= 0 && i < existingList.length));
    if (validIndexes.size === 0) return;

    const retained: T[] = [];
    const deleted: T[] = [];

    existingList.forEach((item, index) => {
        (validIndexes.has(index) ? deleted : retained).push(item);
    });

    onRetainAndDelete(retained, deleted);
}
/**
 * Updates the pesticide category of an insecticide detail based on its components.
 *
 * This function evaluates the presence of insecticide components such as
 * Aluminum Phosphine and Methyl Bromide within the given `InsecticideDetails`.
 * It then sets the `pesticideCategory` field accordingly:
 * - If both components are present, the category is set to `BOTH_METHYLBROMIDE_AND_ALUMINIUMPHOSPHINE`.
 * - If only Aluminum Phosphine is present, the category is `ALUMINIUM_PHOSPHINE`.
 * - If only Methyl Bromide is present, the category is `METHYL_BROMIDE`.
 * - If neither component is present, the category remains unchanged.
 *
 * @param {InsecticideDetails} details - The insecticide details to update.
 */

export function updatePesticideCategory(details: InsecticideDetails) {
    const hasAluminum = !!details.insecticideAluminumPhosphine;
    const hasMethyl = !!details.insecticideMethylBromide;

    details.pesticideCategory =
        hasAluminum && hasMethyl
            ? PesticideCategory.BOTH_METHYLBROMIDE_AND_ALUMINIUMPHOSPHINE
            : hasAluminum
              ? PesticideCategory.ALUMINIUM_PHOSPHINE
              : hasMethyl
                ? PesticideCategory.METHYL_BROMIDE
                : details.pesticideCategory;
}

export const typeMap: Partial<Record<string, 'AP' | 'NonAP' | 'CoMarketing' | 'MarketingByOthers'>> = {
    [SubCategory.OWN_PRODUCTS_WITH_IN_AP]: 'AP',
    [SubCategory.OWN_PRODUCTS_OTHER_THAN_AP]: 'NonAP',
    [SubCategory.OWN_PRODUCTS_AND_CO_MARKETING]: 'CoMarketing',
    [SubCategory.OWN_PRODUCTS_MARKETING_BY_OTHERS]: 'MarketingByOthers'
};
function getManufacturingUnitGroups(
    formData: PesticidesApplicationFormData
): Record<'AP' | 'NonAP' | 'CoMarketing' | 'MarketingByOthers', ManufacturingUnitDetails[][]> {
    return {
        AP: [formData.ownManufactureUnitDetails ?? []],
        NonAP: [formData.manufactureUnitDetails ?? []],
        CoMarketing: [
            formData.ownManufactureUnitDetails ?? [],
            formData.otherManufactureUnitDetails ?? [],
            formData.coMarketingManufactureUnitDetails ?? [],
        ],
        MarketingByOthers: [
            formData.manufacturingUnitWithinAp ?? [],
            formData.manufacturingUnitsOtherThanAp ?? [],
            formData.coMarketingbyOthersManufacturingUnit ?? [],
        ],
    };
}
/**
 * Maps a ProposedProducts object to a Pesticide object.
 *
 * @param {ProposedProducts} product - The proposed products to map.
 * @returns {Pesticide} - The mapped pesticide object.
 */
 function mapProposedProductsToPesticides(data: ProposedProducts): Pesticide[] {
  return data.pesticides.map((item: any) => ({
    name: item.name || '',
    tradeName: item.tradeName || '',
    cibrcRegistrationNo: item.cibrcDateOfIssue || '',
    cibrcDateOfIssue: item.cibrcDateOfIssue,
    pesticidesOption: item.pesticidesOption || '',
    pesticidesCategory: item.pesticidesCategory || '',
    validityType: item.validityType || '',
    agreementPeriod: item.agreementPeriod?.toString(),
  }));
}
/**
 * Finds a manufacturing unit from a list of units based on the given manufacturer string.
 * The manufacturer string is expected to be in the format "firmName - address".
 * The function splits the string, trims the parts, and matches them against the firmName
 * and address fields of each manufacturing unit.
 *
 * @param {ManufacturingUnitDetails[]} units - The list of manufacturing units to search through.
 * @param {string} manufacturedBy - The manufacturer string in the format "firmName - address".
 * @returns {ManufacturingUnitDetails | undefined} - The matching manufacturing unit, or undefined if not found.
 */

function findMatchingUnit(
    units: ManufacturingUnitDetails[],
    manufacturedBy: string
): ManufacturingUnitDetails | undefined {
    if (!manufacturedBy?.trim()) return undefined;

    const text = manufacturedBy.trim();
    console.log('Trying to match:', text);

    let extractedLicense = '';

    // ──────────────────────────────
    // 1. Try to extract license number after "Lic no."
    // ──────────────────────────────
    const licMatch = text.match(/Lic\s*no\.?\s*([A-Za-z0-9\/\(\)\-\s]+?)(?=\s*-|\s*$)/i);
    if (licMatch) {
        extractedLicense = licMatch[1].trim();
    } 
    // ──────────────────────────────
    // 2. Fallback: take everything after the last dash
    // ──────────────────────────────
    else {
        const parts = text.split('-');
        if (parts.length > 1) {
            extractedLicense = parts[parts.length - 1].trim();
        }
    }

    const cleanLicense = extractedLicense
        .replace(/\s+/g, ' ')
        .trim()
        .toUpperCase();

    console.log('Extracted license:', cleanLicense || '(none)');

    // ──────────────────────────────
    // PRIORITY 1: Match by License Number (most reliable)
    // ──────────────────────────────
    if (cleanLicense.length >= 3) {
        const byLicense = units.find(unit => {
            const unitLic = (unit.licenseNo || '').trim().toUpperCase();
            return unitLic === cleanLicense;
        });

        if (byLicense) {
            console.log('MATCHED BY LICENSE NUMBER:', cleanLicense);
            return byLicense;
        }
    }

    // ──────────────────────────────
    // PRIORITY 2: Match by Firm Name (safe fallback)
    // ──────────────────────────────
    const firmNamePart = text.split(/[-–—]/)[0]?.trim() || '';
    const cleanFirmName = normalize(firmNamePart);

    if (cleanFirmName.length > 3) {
        const byFirmName = units.find(unit => {
            const unitName = normalize(unit.firmName);
            return unitName.includes(cleanFirmName) || cleanFirmName.includes(unitName);
        });

        if (byFirmName) {
            console.log('MATCHED BY FIRM NAME (fallback):', cleanFirmName);
            return byFirmName;
        }
    }

    console.warn('NO MATCH FOUND for:', text);
    return undefined;
}

function normalize(str?: string): string {
    return (str || '')
        .trim()
        .toLowerCase()
        .replace(/\s+/g, ' ')
        .replace(/[^a-z0-9\s]/g, ''); // removes pvt, ltd, etc. for better matching
}

/**
 * Adds the proposed insecticides from the given inclusion data to the given list of manufacturing units.
 *
 * The function iterates over the proposed products in the inclusion data and matches each one
 * with a manufacturing unit in the given list based on the manufacturer string. If a match is found,
 * the pesticide is added to the unit's list of pesticides. If no match is found, an error is thrown.
 *
 * @param {InclusionOfInsecticides} inclusionData - The inclusion data containing the proposed products.
 * @param {ManufacturingUnitDetails[]} units - The list of manufacturing units to add the pesticides to.
 */

function addProposedInsecticidesToUnits(
  inclusionData: InclusionOfInsecticides,
  units: ManufacturingUnitDetails | ManufacturingUnitDetails[]
): void {
  const unitArray = Array.isArray(units) ? units : [units];
  console.log("unitArray", unitArray);

  if (!inclusionData?.proposedProducts || !Array.isArray(inclusionData.proposedProducts)) {
    throw new Error('Invalid format for Proposed products');
  }

  inclusionData.proposedProducts.forEach((product: ProposedProducts) => {
    // product.manufacturedBy can be undefined → guard it
    const manufacturer = product.manufacturedBy?.trim();
    if (!manufacturer) {
      console.warn('Skipping product with no manufacturedBy');
      return;
    }

    const matchedUnit = findMatchingUnit(unitArray, manufacturer);
    console.log("matchedUnit", matchedUnit, "for manufacturer", manufacturer);

    if (!matchedUnit) {
      console.warn(`No matching unit found for manufacturedBy: ${manufacturer}`);
      return;
    }

    // Ensure pesticides is always an array
    if (!Array.isArray(matchedUnit.pesticides)) {
      matchedUnit.pesticides = [];
    }

    // Now push ALL pesticides from this product
    const newPesticides = mapProposedProductsToPesticides(product);
    console.log("newPesticides", newPesticides);
    
    matchedUnit.pesticides.push(...newPesticides); // spread the array!
    // or: matchedUnit.pesticides = [...matchedUnit.pesticides, ...newPesticides];
  });
}


/**
 * Handles the inclusion of new insecticides into the given application form data.
 *
 * @param {InclusionOfInsecticides} inclusionData - The inclusion data containing the proposed insecticides.
 * @param {PesticidesApplicationFormData} formData - The existing application form data to be updated.
 * @param {string} type - The type of inclusion (AP, NonAP, CoMarketing, MarketingByOthers).
 */

export function handleInsecticideInclusion(
    inclusionData: InclusionOfInsecticides,
    formData: PesticidesApplicationFormData,
    type: 'AP' | 'NonAP' | 'CoMarketing' | 'MarketingByOthers'
): void {
    if (!inclusionData) return;

    const unitGroups = getManufacturingUnitGroups(formData)[type];
    console.log(unitGroups,"unitGroups")
  unitGroups
  .flat()
  .filter((unit) => unit?.firmName?.trim() && unit?.licenseNo?.trim() && unit?.address?.trim())
  .forEach((unit) => {
      console.log(unit, "forEach valid unit");
      addProposedInsecticidesToUnits(inclusionData, [unit]);
  });
}

/**
 * Deletes pesticides from multiple manufacturing unit sections based on global indexes.
 *
 * @param {ManufacturingUnitDetails[][]} sections - A 2D array of manufacturing unit details, each containing pesticides.
 * @param {number[]} indexesToDelete - An array of global indexes indicating which pesticides to delete.
 *
 * This function flattens all units, precomputes their global index ranges, and performs deletions of specified pesticides
 * using a binary search for efficient index lookup. Pesticides are deleted in reverse index order to maintain position integrity.
 */
const deletePesticidesByGlobalIndex = (sections: ManufacturingUnitDetails[][], indexesToDelete: number[]): void => {
    // Early exit if no indexes to delete
    if (!indexesToDelete?.length) return;

    // Flatten all units and precompute their global index ranges
    let accumulatedStart = 0;
    const unitRanges = sections.flatMap((section) =>
        section.map((unit) => {
            const pesticideCount = unit.pesticides?.length || 0;
            const start = accumulatedStart;
            const end = start + pesticideCount - 1; // Precompute end for faster checks
            accumulatedStart += pesticideCount;
            return { unit, start, end };
        })
    );

    // Sort indexes in reverse order to maintain position integrity during deletions
    const sortedIndexes = [...indexesToDelete].sort((a, b) => b - a);

    // Process each target index using binary search for efficient lookup
    sortedIndexes.forEach((targetIndex) => {
        let low = 0;
        let high = unitRanges.length - 1;
        let foundRange = null;

        // Binary search implementation using bitwise operator for midpoint calculation
        while (low <= high) {
            const mid = (low + high) >>> 1;
            const range = unitRanges[mid];

            if (targetIndex > range.end) {
                low = mid + 1; // Search right half
            } else if (targetIndex < range.start) {
                high = mid - 1; // Search left half
            } else {
                foundRange = range; // Found matching range
                break;
            }
        }

        // Safely remove pesticide if valid range and position found
        if (foundRange?.unit.pesticides) {
            const localIndex = targetIndex - foundRange.start;
            if (localIndex >= 0 && localIndex < foundRange.unit.pesticides.length) {
                foundRange.unit.pesticides.splice(localIndex, 1);
            }
        }
    });
};
/**
 * Handles the deletion of insecticides from the specified sections of manufacturing units.
 *
 * This function uses the provided deletion data to remove insecticides from the relevant
 * manufacturing unit sections based on the specified global indexes.
 *
 * @param {DeletionOfInsecticide} deletionData - The data containing details of insecticides to be deleted.
 * @param {PesticidesApplicationFormData} formData - The application form data, containing manufacturing unit details.
 * @param {number[]} indexesToDelete - An array of global indexes indicating which insecticides to delete.
 * @param {'AP' | 'NonAP' | 'CoMarketing' | 'MarketingByOthers'} type - The type of manufacturing unit group.
 */

export function handleInsecticideDeletion(
    deletionData: DeletionOfInsecticide,
    formData: PesticidesApplicationFormData,
    indexesToDelete: number[],
    type: 'AP' | 'NonAP' | 'CoMarketing' | 'MarketingByOthers'
): void {
    if (!deletionData) return;

    const unitGroups = getManufacturingUnitGroups(formData)[type];

    deletePesticidesByGlobalIndex(unitGroups, indexesToDelete);
}
