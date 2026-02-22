import { handleGenericDeletion, sortNumberArrayAscending } from "@/actions/amendment/utility";
import { FertilizersManufacturingLicenseAmendments } from "@/sharedinterfaces/fertilizers/amendment/manufacturing/fertilizersLicenseAmendments";
import { FertilizersManufacturingFLicenseFormData } from "@/sharedinterfaces/fertilizers/manufacturing/fertilizerManufacturingFLicenseFormData";
import { FertilizersManufacturingA2LicenseFormData } from "@/sharedinterfaces/fertilizers/manufacturing/FertilizersManufacturingA2LicenseFormData";
import { FertilizersWholesaleFormData } from "@/sharedinterfaces/fertilizers/wholesale/fertilizersWholesaleFormData.interface";
import { FertilizersFormDataTypeForAmendmentType, FertilizersFormDataTypeForRetailAndWholesale } from "@/sharedinterfaces/seeds/seedsTypes";
import { SubCategory } from "@/sharedutilities/enum/type";

type Result = void | never;
type Handler = (amendmentData: FertilizersManufacturingLicenseAmendments, formData: any) => Result;

// ------------------------ Registries ------------------------

const nameChangeRegistry: Record<string, Handler> = {
    [SubCategory.MANUFACTURING_F_LICENSE]: changeFirmName,
    [SubCategory.MANUFACTURING_A2_LICENSE]: changeBusinessName
};

const addressChangeRegistry: Record<string, Handler> = {
    [SubCategory.MANUFACTURING_F_LICENSE]: updateFLicenseAddress,
    [SubCategory.MANUFACTURING_A2_LICENSE]: updateA2LicenseAddress
};

// ------------------------ Handlers ------------------------

/**
 * Validates the provided value to ensure it is not null or undefined.
 * 
 * @template T - The type of the value being validated.
 * @param {T | null | undefined} value - The value to validate.
 * @param {string} errorMessage - The error message to throw if the value is invalid.
 * @returns {T} - The validated value.
 * @throws {Error} - Throws an error with the given message if the value is null or undefined.
 */
function validateField<T>(value: T | null | undefined, errorMessage: string): T {
    if (!value) {
        throw new Error(errorMessage);
    }
    return value;
}

/**
 * Handles updating the name of the manufacturing unit in the application form.
 *
 * @param {FertilizersManufacturingLicenseAmendments} amendmentData - The amendment data containing the proposed name of the manufacturing unit.
 * @param {FertilizersManufacturingFLicenseFormData} formData - The application form data to be updated.
 * @returns {Result} - The result of the update operation.
 */
function changeFirmName(
    amendmentData: FertilizersManufacturingLicenseAmendments,
    formData: FertilizersManufacturingFLicenseFormData
): Result {
    const proposedName = validateField(
        amendmentData.changeInNameOfManufacturingUnit?.proposedName,
        "Invalid Input: Proposed name of manufacturing unit is required."
    );

    const firmDetails = validateField(
        formData.firmDetails,
        "Invalid Input: Missing or incomplete firmDetails in formData."
    );

    amendmentData.changeInNameOfManufacturingUnit!.existingManufacturingUnit = formData.firmName as string;;
    firmDetails.firmName = proposedName;
    formData.firmName = proposedName;
}

/**
 * Handles updating the name of the business in the application form.
 *
 * @param {FertilizersManufacturingLicenseAmendments} amendmentData - The amendment data containing the proposed name of the business.
 * @param {FertilizersManufacturingA2LicenseFormData} formData - The application form data to be updated.
 * @returns {Result} - The result of the update operation.
 */
function changeBusinessName(
    amendmentData: FertilizersManufacturingLicenseAmendments,
    formData: FertilizersManufacturingA2LicenseFormData | FertilizersFormDataTypeForRetailAndWholesale
): Result {
    const proposedName = validateField(
        amendmentData.changeInNameOfManufacturingUnit?.proposedName,
        "Invalid Input: Proposed name of manufacturing unit is required."
    );

    amendmentData.changeInNameOfManufacturingUnit!.existingManufacturingUnit = formData.businessDetails.nameOfConcern;
    formData.businessDetails.nameOfConcern = proposedName;
}

/**
 * Handles updating the address of the manufacturing unit in the application form.
 *
 * @param {FertilizersManufacturingLicenseAmendments} amendmentData - The amendment data containing the proposed address of the manufacturing unit.
 * @param {FertilizersManufacturingA2LicenseFormData} formData - The application form data to be updated.
 * @returns {Result} - The result of the update operation.
 */
function updateA2LicenseAddress(
    amendmentData: FertilizersManufacturingLicenseAmendments,
    formData: FertilizersManufacturingA2LicenseFormData
): Result {
    const proposedAddress = validateField(
        amendmentData.changeInAddressOfManufacturingDetails?.proposedManufaturingAddress,
        "Invalid Input: Proposed Address is required"
    );

    const addressChange = amendmentData.changeInAddressOfManufacturingDetails!;
    addressChange.existingManufacturingUnit = formData.businessDetails.nameOfConcern ?? addressChange.existingManufacturingUnit;
    addressChange.existingManufacturingUnitAddress = formData.addressOfManufacturingUnit;
    formData.addressOfManufacturingUnit = proposedAddress;
}

/**
 * Handles updating the address of the manufacturing unit in the application form for F-license.
 * 
 * @param {FertilizersManufacturingLicenseAmendments} amendmentData - The amendment data containing the proposed address of the manufacturing unit.
 * @param {FertilizersManufacturingFLicenseFormData} formData - The application form data to be updated.
 * @returns {Result} - The result of the update operation.
 */
function updateFLicenseAddress(
    amendmentData: FertilizersManufacturingLicenseAmendments,
    formData: FertilizersManufacturingFLicenseFormData
): Result {
    const proposedAddress = validateField(
        amendmentData.changeInAddressOfManufacturingDetails?.proposedManufaturingAddress,
        "Invalid Input: Proposed Address is required"
    );

    const addressChange = amendmentData.changeInAddressOfManufacturingDetails!;

    if (formData.firmDetails?.firmName) {
        addressChange.existingManufacturingUnit = formData.firmDetails.firmName;
    }

    addressChange.existingManufacturingUnitAddress = formData.premisesAddress ?? addressChange.existingManufacturingUnitAddress;
    formData.premisesAddress = proposedAddress;
}

/**
 * Merges the data from the fertilizers object into the formData object.
 * 
 * @param {Object} fertilizers - The object containing the fertilizer data to be merged.
 * @param {Object} formData - The object containing the form data to be updated.
 * @param {Object} fieldMap - The mapping of fertilizer fields to formData fields.
 * @returns {void} - Nothing is returned.
 */
function mergeFertilizerData(
    fertilizers: any,
    formData: any,
    fieldMap: Record<string, string>
): void {
    for (const [fertilizerField, formField] of Object.entries(fieldMap)) {
        const data = fertilizers[fertilizerField];
        if (Array.isArray(data) && data.length) {
            formData[formField] = [...(formData[formField] || []), ...data];
        } else if (data && !Array.isArray(data)) {
            formData[formField] = [...(formData[formField] || []), data];
        }
    }
}

/**
 * Handles updating the address of the manufacturing unit in the application form.
 * 
 * @param {FertilizersManufacturingLicenseAmendments} amendmentData - The amendment data containing the proposed address of the manufacturing unit.
 * @param {FertilizersFormDataTypeForAmendmentType} formData - The application form data to be updated.
 * @param {string} [subCategory] - The sub-category of the manufacturing license (e.g. F-license, A2-license). Defaults to an empty string.
 * @returns {Result} - The result of the update operation.
 * @throws {Error} - Throws an error if the subCategory is invalid.
 */
export function handleChangeManufacturingUnitAddress(
    amendmentData: FertilizersManufacturingLicenseAmendments,
    formData: FertilizersFormDataTypeForAmendmentType,
    subCategory: string = ""
): Result {
    const handler = addressChangeRegistry[subCategory];
    if (!handler) throw new Error("Invalid Input: Invalid subCategory.");
    handler(amendmentData, formData);
}

/**
 * Handles updating the name of the manufacturing unit in the application form.
 * 
 * @param {FertilizersManufacturingLicenseAmendments} amendmentData - The amendment data containing the proposed name of the manufacturing unit.
 * @param {FertilizersFormDataTypeForAmendmentType} formData - The application form data to be updated.
 * @param {string} [subCategory] - The sub-category of the manufacturing license (e.g. F-license, A2-license). Defaults to an empty string.
 * @returns {Result} - The result of the update operation.
 * @throws {Error} - Throws an error if the subCategory is invalid.
 */
export function handleChangeManufacturingUnitName(
    amendmentData: FertilizersManufacturingLicenseAmendments,
    formData: FertilizersFormDataTypeForAmendmentType,
    subCategory: string = ""
): Result {
    const handler = nameChangeRegistry[subCategory];
    if (!handler) throw new Error("Invalid Input: Invalid subCategory.");
    handler(amendmentData, formData);
}

/**
 * Handles the inclusion of new storage addresses in the application form.
 * 
 * @param {FertilizersManufacturingLicenseAmendments} amendmentData - The amendment data containing the proposed storage addresses to be included.
 * @param {FertilizersFormDataTypeForAmendmentType} formData - The application form data to be updated.
 * @returns {Result} - The result of the update operation.
 * @throws {Error} - Throws an error if the storage address is not provided.
 */
export function handleInclusionOfStorageUnits(
    amendmentData: FertilizersManufacturingLicenseAmendments,
    formData: FertilizersFormDataTypeForAmendmentType | FertilizersFormDataTypeForRetailAndWholesale
): Result {
    const storageAddresses = amendmentData.additionOfStorageUnit?.storageAddress;
    if (!storageAddresses?.length) {
        throw new Error("Invalid Input: Storage address is required");
    }
    formData.storageAddress = [...(formData.storageAddress || []), ...storageAddresses];
}

/**
 * Handles the deletion of existing storage addresses in the application form.
 *
 * @param {FertilizersManufacturingLicenseAmendments} amendmentData - The amendment data containing the storage addresses to be deleted.
 * @param {FertilizersFormDataTypeForAmendmentType} formData - The application form data to be updated.
 * @returns {Result} - The result of the update operation.
 * @throws {Error} - Throws an error if the storage address is not provided.
 */
export function handleDeletionOfStorageUnit(
    amendmentData: FertilizersManufacturingLicenseAmendments,
    formData: FertilizersFormDataTypeForAmendmentType | FertilizersFormDataTypeForRetailAndWholesale
): Result {
    const { deletionOfStorageUnit } = amendmentData;

    if (!deletionOfStorageUnit.choosedStorageAddress?.length) {
        throw new Error("Invalid Input: Storage address is required to be deleted");
    }

    handleGenericDeletion({
        existingList: formData.storageAddress ?? [],
        indexesToDelete: sortNumberArrayAscending(deletionOfStorageUnit.indexesToDelete),
        onRetainAndDelete: (retained, deleted) => {
            if (retained.length === 0) {
                throw new Error("Deletion failed: At least one storage unit is required");
            }
            formData.storageAddress = retained;
            deletionOfStorageUnit.choosedStorageAddress = deleted;
        }
    })
}

/**
 * Handles updating the chemist details in the application form.
 * 
 * @param {FertilizersManufacturingLicenseAmendments} amendmentData - The amendment data containing the proposed chemist details to be included.
 * @param {FertilizersFormDataTypeForAmendmentType} formData - The application form data to be updated.
 * @returns {Result} - The result of the update operation.
 * @throws {Error} - Throws an error if the chemist details are not provided.
 */
export function handleChangeInChemist(
    amendmentData: FertilizersManufacturingLicenseAmendments,
    formData: FertilizersFormDataTypeForAmendmentType
): Result {
    const proposedChemist = validateField(
        amendmentData.changeInChemistDetails?.newChemist,
        "Invalid Input: Chemist details are required."
    );

    amendmentData.changeInChemistDetails!.existingChemist = formData.chemistDetails ?? amendmentData.changeInChemistDetails?.existingChemist;
    formData.chemistDetails = proposedChemist;
}

/**
 * Handles updating the responsible person in the application form.
 * 
 * @param {FertilizersManufacturingLicenseAmendments} amendmentData - The amendment data containing the proposed responsible person to be included.
 * @param {FertilizersFormDataTypeForAmendmentType} formData - The application form data to be updated.
 * @returns {Result} - The result of the update operation.
 * @throws {Error} - Throws an error if the responsible person details are not provided.
 */
export function handleChangeInResponsiblePerson(
    amendmentData: FertilizersManufacturingLicenseAmendments,
    formData: FertilizersFormDataTypeForAmendmentType | FertilizersFormDataTypeForRetailAndWholesale
): Result {
    const proposedResponsiblePerson = validateField(
        amendmentData.changeInResponsiblePerson?.newPerson,
        "Invalid Input: Responsible person details are required."
    );
    amendmentData.changeInResponsiblePerson!.existingPerson = formData.responsiblePerson ?? amendmentData.changeInResponsiblePerson?.existingPerson;
    formData.responsiblePerson = proposedResponsiblePerson;
}

/**
 * Handles the addition of fertilizers in the application form based on the type of fertilizers.
 * @param {FertilizersManufacturingLicenseAmendments} amendmentData - The amendment data containing the proposed fertilizers to be added.
 * @param {FertilizersManufacturingA2LicenseFormData} formData - The application form data to be updated.
 * @returns {Result} - The result of the update operation.
 * @throws {Error} - Throws an error if the fertilizers are not provided.
 */
export function handleAdditionOfFertilizersBasedOnFormsA2License(
    amendmentData: FertilizersManufacturingLicenseAmendments,
    formData: FertilizersManufacturingA2LicenseFormData
): Result {
    const fertilizers = validateField(
        amendmentData.additionOfFertilizersBasedOnForms,
        "Invalid Input: Fertilizers are required."
    );

    mergeFertilizerData(fertilizers, formData, {
        fertilizerType: "fertilizersType",
        formODetails: "formODetails",
        formFDetails: "formFDetails",
        formA2Details: "formA2Details",
        importedProducts: "additionalImportedProducts"
    });
}


/**
 * Handles the addition of fertilizers in the application form based on the type of fertilizers for wholesale type licenses.
 * @param {FertilizersManufacturingLicenseAmendments} amendmentData - The amendment data containing the proposed fertilizers to be added.
 * @param {FertilizersFormDataTypeForRetailAndWholesale} formData - The application form data to be updated.
 * @returns {Result} - The result of the update operation.
 * @throws {Error} - Throws an error if the fertilizers are not provided.
 */
export function handleAdditionOfFertilizersBasedOnFormsWholesaleAndRetail(
    amendmentData: FertilizersManufacturingLicenseAmendments,
    formData: FertilizersFormDataTypeForRetailAndWholesale
): Result {
    const fertilizers = validateField(
        amendmentData.additionOfFertilizersBasedOnForms,
        "Invalid Input: Fertilizers are required."
    );

    mergeFertilizerData(fertilizers, formData, {
        fertilizerType: "fertilizerType",
        formODetails: "formODetails",
        formFDetails: "formFDetails",
        formA2Details: "formA2Details",
        importedProducts: "additionalImportedProducts"
    });
}

/**
 * Handles the addition of fertilizers to the application form.
 * 
 * @param {FertilizersManufacturingLicenseAmendments} amendmentData - The amendment data containing the proposed fertilizers to be added.
 * @param {FertilizersManufacturingFLicenseFormData} formData - The application form data to be updated with the new fertilizers.
 * @returns {Result} - The result of the addition operation.
 * @throws {Error} - Throws an error if the fertilizers data is not provided or if no input is received.
 */
export function handleAdditionOfFertilizers(
    amendmentData: FertilizersManufacturingLicenseAmendments,
    formData: FertilizersManufacturingFLicenseFormData
): Result {
    const fertilizers = validateField(
        amendmentData.additionOfFertilizers,
        "Invalid Input: Fertilizers are required."
    );

    if (fertilizers.fertilizersType?.length) {
        formData.fLicenseSubCategories = [...(formData.fLicenseSubCategories || []), ...fertilizers.fertilizersType];

    }

    if (fertilizers.productWithInAPStore?.length) {
        formData.productWithInAPStore = [...(formData.productWithInAPStore || []), ...fertilizers.productWithInAPStore];
    }

    if (fertilizers.productWithOtherThanAP?.length) {
        formData.productWithOtherThanAP = [...(formData.productWithOtherThanAP || []), ...fertilizers.productWithOtherThanAP!];
    }
}

/**
 * Handles updating the name of the sale unit in the application form.
 * 
 * @param {FertilizersManufacturingLicenseAmendments} amendmentData - The amendment data containing the proposed name of the sale unit.
 * @param {FertilizersFormDataTypeForRetailAndWholesale} formData - The application form data to be updated.
 * @returns {Result} - The result of the update operation.
 * @throws {Error} - Throws an error if the subCategory is invalid.
 */
export function handleChangeInNameOfSaleUnitNameForWholesaleAndRetail(
    amendmentData: FertilizersManufacturingLicenseAmendments,
    formData: FertilizersFormDataTypeForRetailAndWholesale
): Result {
    changeBusinessName(amendmentData, formData);
}


/**
 * Handles updating the address of the manufacturing unit in the application form.
 *
 * @param {FertilizersManufacturingLicenseAmendments} amendmentData - The amendment data containing the proposed address of the manufacturing unit.
 * @param {FertilizersFormDataTypeForRetailAndWholesale} formData - The application form data to be updated.
 * @returns {Result} - The result of the update operation.
 */
export function handleUpdateSaleUnitAddressForRetailAndWholesale(
    amendmentData: FertilizersManufacturingLicenseAmendments,
    formData: FertilizersFormDataTypeForRetailAndWholesale
): Result {
    const proposedAddress = validateField(
        amendmentData.changeInAddressOfManufacturingDetails?.proposedManufaturingAddress,
        "Invalid Input: Proposed Address is required"
    );

    const addressChange = amendmentData.changeInAddressOfManufacturingDetails!;
    addressChange.existingManufacturingUnit = formData.businessDetails.nameOfConcern ?? addressChange.existingManufacturingUnit;
    addressChange.existingManufacturingUnitAddress = formData.saleAddress ?? addressChange.existingManufacturingUnitAddress;
    formData.saleAddress = proposedAddress;
}

/**
 * Handles the addition of products to the application form for A2-license.
 * 
 * @param {FertilizersManufacturingLicenseAmendments} amendmentData - The amendment data containing the proposed products to be added.
 * @param {FertilizersManufacturingA2LicenseFormData} formData - The application form data to be updated with the new products.
 * @returns {Result} - The result of the addition operation.
 * @throws {Error} - Throws an error if the products data is not provided or if no input is received.
 */
export function handleAdditionOfProductsInA2License(
    amendmentData: FertilizersManufacturingLicenseAmendments,
    formData: FertilizersManufacturingA2LicenseFormData
): Result {
    const newProducts = validateField(
        amendmentData.additionOfA2Products,
        "Invalid Input: Products are required."
    )

    if (newProducts.productDetails?.length) {
        formData.productDetails = [...(formData.productDetails || []), ...newProducts.productDetails];
    } else {
        throw new Error("Invalid Input: no products received to add.");
    }
}
