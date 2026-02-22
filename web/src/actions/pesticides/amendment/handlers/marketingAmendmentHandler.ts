import { handleGenericDeletion, handleInsecticideDeletion, handleInsecticideInclusion, sortNumberArrayAscending, typeMap } from '@/actions/amendment/utility';
import { PesticidesApplicationAmendmentData, PesticidesApplicationFormData } from "@/sharedinterfaces/pesticides/types";
import { Person } from "@/sharedinterfaces/person/person.interface";
import { Address } from "@/sharedinterfaces/address/address.interface";
import { DistributorDetails } from "@/sharedinterfaces/additionalInterfaces/distributorDetails";
import { ExistingMarketerDetails } from "@/sharedinterfaces/pesticides/existingMarketerDetails";
import { SubCategory } from "@/sharedutilities/enum/type";
import { sub } from 'date-fns';
import { ManufacturingUnitDetails } from '@/sharedinterfaces/pesticides/marketing/manufacturingUnitDetails.interface';
import { PesticidesMarketingApplicationFormData } from '@/sharedinterfaces/pesticides/types/marketing/formData';
import { MarketerDetails } from '@/sharedinterfaces/pesticides/amendment/marketing/inclusionAndDeletionOfMarketer';


type Result = void | never;

/**
 * Handles the inclusion of new insecticides into the PC application form.
 *
 * @param {PesticidesApplicationAmendmentData} amendmentData - Amendment data containing proposed insecticides.
 * @param {PesticidesApplicationFormData} formData - The existing application form data to be updated.
 * @param {string} [subCategory] - The subcategory of the insecticides to be included.
 */
export async function handleInclusionOfPesticidesInPC(
    amendmentData: PesticidesApplicationAmendmentData,
    formData: PesticidesApplicationFormData,
    subCategory?: string
): Promise<Result> {
    const inclusionData = amendmentData.inclusionOfInsecticideInPC;
    if (!inclusionData) throw new Error("Invalid Input: Please Provide insecticides to include.");
    const type = typeMap[subCategory ?? ''];
    if (type) handleInsecticideInclusion(inclusionData, formData, type);
}

export async function handleDeletionOfPesticidesInPC(
    amendmentData: PesticidesApplicationAmendmentData,
    formData: PesticidesApplicationFormData,
    subCategory?: string
): Promise<Result> {
    const deletionData = amendmentData.deletionOfInsecticideInPC;
    if (!deletionData) throw new Error("Invalid Input: Please Provide insecticides to delete.");

    const indexesToDelete = deletionData.indexesToDelete;

    const type = typeMap[subCategory ?? ''];
    if (type) handleInsecticideDeletion(deletionData, formData, indexesToDelete!, type);
    deletionData.indexesToDelete = undefined;
}

/**
 * Handles the inclusion of a new responsible day-to-day person in the application form.
 * 
 * @param {PesticidesApplicationAmendmentData} amendmentData - Amendment data containing the proposed responsible day-to-day person.
 * @param {PesticidesApplicationFormData} formData - The existing application form data to be updated.
 */
export async function handleInclusionOfResponsibleDayToDayPerson(
    amendmentData: PesticidesApplicationAmendmentData,
    formData: PesticidesApplicationFormData
): Promise<Result> {
    const { inclusionOfPersonResponsibleDayToDay } = amendmentData;
    if (!inclusionOfPersonResponsibleDayToDay) throw new Error("Invalid Input: Please Provide responsible person for Day-To-Day to include.");

    formData.responsibleDayToDayPerson = [...(formData.responsibleDayToDayPerson || []), ...inclusionOfPersonResponsibleDayToDay.proposedPersonResponsibleDayToDay];
}

/**
 * Handles the deletion of an existing responsible day-to-day person from the application form.
 * 
 * @param {PesticidesApplicationAmendmentData} amendmentData - Amendment data containing the proposed responsible day-to-day person to be deleted.
 * @param {PesticidesApplicationFormData} formData - The existing application form data to be updated.
 */
export async function handleDeletionOfResponsibleDayToDayPerson(
    amendmentData: PesticidesApplicationAmendmentData,
    formData: PesticidesApplicationFormData): Promise<Result> {
    const { deletionOfPersonResponsibleDayToDay } = amendmentData;
    if (!deletionOfPersonResponsibleDayToDay?.indexesToDelete?.length) {
        throw new Error("Invalid input: Please provide the responsible day-to-day person to be deleted.");
    }

    handleGenericDeletion({
        existingList: formData.responsibleDayToDayPerson ?? [],
        indexesToDelete: sortNumberArrayAscending(deletionOfPersonResponsibleDayToDay.indexesToDelete),
        onRetainAndDelete: (retained: Person[], deleted: Person[]) => {
            formData.responsibleDayToDayPerson = retained;
            deletionOfPersonResponsibleDayToDay.existingPersonResponsibleDayToDay = deleted;
            deletionOfPersonResponsibleDayToDay.indexesToDelete = undefined;
        },
    });
}

/**
 * Handles the inclusion of a new responsible person for quality control in the application form.
 * 
 * @param {PesticidesApplicationAmendmentData} amendmentData - Amendment data containing the proposed responsible person to be included.
 * @param {PesticidesApplicationFormData} formData - The existing application form data to be updated.
 */
export async function handleInclusionOfResponsiblePersonQC(
    amendmentData: PesticidesApplicationAmendmentData,
    formData: PesticidesApplicationFormData
): Promise<Result> {
    const { inclusionOfPersonResponsibleForQualityControl } = amendmentData;
    if (!inclusionOfPersonResponsibleForQualityControl) throw new Error("Invalid Input: Please Provide responsible person for Quality Control to include.");

    formData.responsibleQualityPerson = [...(formData.responsibleQualityPerson || []), ...inclusionOfPersonResponsibleForQualityControl.proposedPerson];
}

/**
 * Handles the deletion of an existing responsible person for quality control from the application form.
 * 
 * @param {PesticidesApplicationAmendmentData} amendmentData - Amendment data containing the proposed responsible person for quality control to be deleted.
 * @param {PesticidesApplicationFormData} formData - The existing application form data to be updated.
 */
export async function handleDeletionOfResponsiblePersonQC(
    amendmentData: PesticidesApplicationAmendmentData,
    formData: PesticidesApplicationFormData
): Promise<Result> {
    const { deletionOfPersonResponsibleForQualityControl } = amendmentData;
    if (!deletionOfPersonResponsibleForQualityControl?.indexesToDelete?.length) {
        throw new Error("Invalid input: Please provide the responsible person for quality control to be deleted.");
    }

    handleGenericDeletion({
        existingList: formData.responsibleQualityPerson ?? [],
        indexesToDelete: sortNumberArrayAscending(deletionOfPersonResponsibleForQualityControl.indexesToDelete),
        onRetainAndDelete: (retained: Person[], deleted: Person[]) => {
            formData.responsibleQualityPerson = retained;
            deletionOfPersonResponsibleForQualityControl.existingProposedPerson = deleted;
            deletionOfPersonResponsibleForQualityControl.indexesToDelete = undefined;
        },
    });
}

/**
 * Handles the inclusion of a new authorized person in the application form.
 * 
 * @param {PesticidesApplicationAmendmentData} amendmentData - Amendment data containing the proposed authorized person to be included.
 * @param {PesticidesApplicationFormData} formData - The existing application form data to be updated.
 */
export async function handleAuthorizedPersonInclusion(
    amendmentData: PesticidesApplicationAmendmentData,
    formData: PesticidesApplicationFormData
): Promise<Result> {
    const { inclusionOfAuthorizedPerson } = amendmentData;
    if (!inclusionOfAuthorizedPerson) throw new Error("Invalid Input: Please Provide authorized person to include.");

    formData.responsibleAuthorizedPerson = [...(formData.responsibleAuthorizedPerson || []), ...inclusionOfAuthorizedPerson.proposedPerson];
}

/**
 * Handles the deletion of an existing authorized person from the application form.
 * 
 * @param {PesticidesApplicationAmendmentData} amendmentData - Amendment data containing the proposed authorized person to be deleted.
 * @param {PesticidesApplicationFormData} formData - The existing application form data to be updated.
 */
export async function handleAuthorizedPersonDeletion(
    amendmentData: PesticidesApplicationAmendmentData,
    formData: PesticidesApplicationFormData
): Promise<Result> {
    const { deletionOfAuthorizedPerson } = amendmentData;
    if (!deletionOfAuthorizedPerson?.indexesToDelete?.length) {
        throw new Error("Invalid input: Please provide the authorized person to be deleted.");
    }

    handleGenericDeletion({
        existingList: formData.responsibleAuthorizedPerson ?? [],
        indexesToDelete: sortNumberArrayAscending(deletionOfAuthorizedPerson.indexesToDelete),
        onRetainAndDelete: (retained: Person[], deleted: Person[]) => {
            formData.responsibleAuthorizedPerson = retained;
            deletionOfAuthorizedPerson.existingProposedPerson = deleted;
            deletionOfAuthorizedPerson.indexesToDelete = undefined;
        },
    });
}

/**
 * Handles the inclusion of a new sale or stock point in the application form.
 * 
 * @param {PesticidesApplicationAmendmentData} amendmentData - Amendment data containing the proposed sale or stock point to be included.
 * @param {PesticidesApplicationFormData} formData - The existing application form data to be updated.
 */
export async function handleInclusionOfSaleOrStockPoint(
    amendmentData: PesticidesApplicationAmendmentData,
    formData: PesticidesApplicationFormData
): Promise<Result> {
    const { inclusionOfSalePoint } = amendmentData;
    if (!inclusionOfSalePoint) throw new Error("Invalid Input: Please Provide sale or stock point to include.");

    formData.saleAddress = [...(formData.saleAddress || []), ...inclusionOfSalePoint.proposedSaleAddress];
}

/**
 * Handles the deletion of an existing sale or stock point from the application form.
 * 
 * @param {PesticidesApplicationAmendmentData} amendmentData - Amendment data containing the proposed sale or stock point to be deleted.
 * @param {PesticidesApplicationFormData} formData - The existing application form data to be updated.
 */
export async function handleDeletionOfSaleOrStockPoint(
    amendmentData: PesticidesApplicationAmendmentData,
    formData: PesticidesApplicationFormData
): Promise<Result> {
    const { deletionOfSalePoint } = amendmentData;
    if (!deletionOfSalePoint?.indexesToDelete?.length) {
        throw new Error("Invalid input: Please provide the sale or stock point to be deleted.");
    }

    handleGenericDeletion({
        existingList: formData.saleAddress ?? [],
        indexesToDelete: sortNumberArrayAscending(deletionOfSalePoint.indexesToDelete),
        onRetainAndDelete: (retained: Address[], deleted: Address[]) => {
            formData.saleAddress = retained;
            deletionOfSalePoint.existingSaleAddress = deleted;
            deletionOfSalePoint.indexesToDelete = undefined;
        },
    });

}


/**
 * Handles the inclusion of new distributors into the principal certificate application form.
 * 
 * @param {PesticidesApplicationAmendmentData} amendmentData - Amendment data containing the proposed distributors to be included.
 * @param {PesticidesApplicationFormData} formData - The existing application form data to be updated.
 * @returns {Promise<Result>} - The result of the update operation.
 * @throws {Error} - Throws an error if no distributors are provided for inclusion.
 */
export async function handleInclusionOfDistributorInPC(
    amendmentData: PesticidesApplicationAmendmentData,
    formData: PesticidesApplicationFormData
): Promise<Result> {
    const { inclusionOfDistributorsPrincipalCertificate } = amendmentData;
    if (!inclusionOfDistributorsPrincipalCertificate) throw new Error("Invalid Input: Please Provide distributors to include.");

    formData.distributors = [...(formData.distributors || []), ...inclusionOfDistributorsPrincipalCertificate.proposedDistributors];
}

/**
 * Handles the deletion of existing distributors in the principal certificate application form.
 * 
 * @param {PesticidesApplicationAmendmentData} amendmentData - Amendment data containing the proposed distributors to be deleted.
 * @param {PesticidesApplicationFormData} formData - The existing application form data to be updated.
 * @returns {Promise<Result>} - The result of the update operation.
 * @throws {Error} - Throws an error if no distributors are provided for deletion.
 */
export async function handleDeletionOfDistributorInPC(
    amendmentData: PesticidesApplicationAmendmentData,
    formData: PesticidesApplicationFormData
): Promise<Result> {
    const { deletionOfDistributorsPrincipalCertificate } = amendmentData;
    if (!deletionOfDistributorsPrincipalCertificate.indexesToDelete?.length) {
        throw new Error("Invalid input: Please provide the distributors to be deleted.");
    }

    handleGenericDeletion({
        existingList: formData.distributors ?? [],
        indexesToDelete: sortNumberArrayAscending(deletionOfDistributorsPrincipalCertificate.indexesToDelete),
        onRetainAndDelete: (retained: DistributorDetails[], deleted: DistributorDetails[]) => {
            formData.distributors = retained;
            deletionOfDistributorsPrincipalCertificate.chooseDistributors = deleted.map((distributor) => distributor.distributorName!);
            deletionOfDistributorsPrincipalCertificate.indexesToDelete = undefined;
        },
    });
}

/**
 * Handles the inclusion of a new marketer in the application form.
 * 
 * @param {PesticidesApplicationAmendmentData} amendmentData - Amendment data containing the proposed marketer details.
 * @param {PesticidesApplicationFormData} formData - The existing application form data to be updated.
 * @returns {Promise<Result>} - The result of the update operation.
 * @throws {Error} - Throws an error if no marketer details are provided for inclusion.
 */
//clarification required on pesticides and validUpto fields.
export async function handleInclusionOfMarketer(
    amendmentData: PesticidesApplicationAmendmentData,
    formData: PesticidesApplicationFormData
): Promise<Result> {
    console.log(
        "amendmentData handleInclusionOfMarketer",
        JSON.stringify(amendmentData.inclusionOfMarketers, null, 2)
    );
    const { inclusionOfMarketers } = amendmentData;
    console.log(inclusionOfMarketers, "inclusionOfMarketers");

    if (!inclusionOfMarketers?.proposedMarketers?.length) {
        throw new Error("Invalid Input: Please Provide marketer details to include.");
    }

    // Take the first manufacture unit (or loop if multiple)
    const firstManufactureUnit = inclusionOfMarketers.proposedMarketers[0];

    // Take the first marketer (or loop if multiple)
    const firstMarketer = firstManufactureUnit.marketerDetails[0];

    const marketerToBeIncluded: MarketerDetails = {
        marketerName: firstMarketer.marketerName,
        marketerFirmAddress: firstMarketer.marketerFirmAddress,
        marketerValidity: firstMarketer.marketerValidity,
        marketerValidUpto: firstMarketer.marketerValidUpto,
        selectedMarketerPesticides: firstMarketer.selectedMarketerPesticides?.map(p => ({
            tradename: p.tradename,
            marketerPesticides: Array.isArray(p.marketerPesticides)
                ? p.marketerPesticides
                : [p.marketerPesticides], // normalize into array
        })),
    };


    formData.marketerPesticidesDetails = [...(formData.marketerPesticidesDetails || []), marketerToBeIncluded];
}

/**
 * Handles the deletion of an existing marketer from the application form.
 * 
 * @param {PesticidesApplicationAmendmentData} amendmentData - Amendment data containing the proposed marketer details.
 * @param {PesticidesApplicationFormData} formData - The existing application form data to be updated.
 * @returns {Promise<Result>} - The result of the update operation.
 * @throws {Error} - Throws an error if no marketer details are provided for deletion.
 */
// export async function handleDeletionOfMarketer(
//     amendmentData: PesticidesApplicationAmendmentData,
//     formData: PesticidesApplicationFormData
// ): Promise<Result> {
//     const { deletionOfMarketer } = amendmentData;
//     if (!deletionOfMarketer.indexesToDelete?.length) {
//         throw new Error("Invalid input: Please provide the marketer details to be deleted.");
//     }

//     handleGenericDeletion({
//         existingList: formData.marketerDetails ?? [],
//         indexesToDelete: sortNumberArrayAscending(deletionOfMarketer.indexesToDelete),
//         onRetainAndDelete: (retained: ExistingMarketerDetails[], deleted: ExistingMarketerDetails[]) => {
//             formData.marketerDetails = retained;
//             deletionOfMarketer.chooseMarketer = deleted.map((marketer) => marketer.nameOfMarketer);
//             deletionOfMarketer.indexesToDelete = undefined;
//         },
//     });
// }
export async function handleDeletionOfMarketer(
    amendmentData: PesticidesApplicationAmendmentData,
    formData: PesticidesApplicationFormData
): Promise<Result> {
    const { deletionOfMarketers } = amendmentData;
    console.log(deletionOfMarketers, "deletionOfMarketers");

    // Validation
    if (!deletionOfMarketers?.proposedDeletionMarketers?.length) {
        throw new Error("Invalid input: Please provide the marketer details to be deleted.");
    }

    // Combine all marketersIndex into a single array
    const indexesToDelete = deletionOfMarketers.proposedDeletionMarketers.flatMap(
        (p) => p.marketersIndex
    );

    if (!indexesToDelete.length) {
        throw new Error("Invalid input: No marketer indexes provided for deletion.");
    }

    handleGenericDeletion({
        existingList: formData.marketerDetails ?? [],
        indexesToDelete: sortNumberArrayAscending(indexesToDelete),
        onRetainAndDelete: (retained: ExistingMarketerDetails[], deleted: ExistingMarketerDetails[]) => {
            formData.marketerDetails = retained;

            // If you want to store which marketers got deleted
            deletionOfMarketers.proposedDeletionMarketers.forEach((p) => {
                p["deletedMarketers"] = deleted.map((m) => m.nameOfMarketer);
            });
        },
    });
}


/**
 * Handles the deletion of an existing marketer from the application form.
 * 
 * @param {PesticidesApplicationAmendmentData} amendmentData - Amendment data of inclusion of new manufacture unit.
 * @param {PesticidesApplicationFormData} formData - The existing application form data to be updated.
 * @returns {Promise<Result>} - The result of the update operation.
 * @throws {Error} - Throws an error if no marketer details are provided for deletion.
 */
export async function handleInclusionOfNewManufactureUnit(
    amendmentData: PesticidesApplicationAmendmentData,
    formData: PesticidesMarketingApplicationFormData,
    subCategory?: SubCategory
): Promise<Result> {
    const { inclusionOfNewManufactureUnit } = amendmentData;

    if (!inclusionOfNewManufactureUnit) {
        throw new Error('Invalid Input: Please provide manufacture unit to include.');
    }

    const proposedUnits = Array.isArray(inclusionOfNewManufactureUnit.proposedManufactureUnit)
        ? inclusionOfNewManufactureUnit.proposedManufactureUnit
        : [inclusionOfNewManufactureUnit.proposedManufactureUnit];

    const proposedChemists = Array.isArray(inclusionOfNewManufactureUnit.proposedChemistQualification)
        ? inclusionOfNewManufactureUnit.proposedChemistQualification
        : [inclusionOfNewManufactureUnit.proposedChemistQualification];

    if (!proposedUnits.length) {
        throw new Error('proposedManufactureUnit is empty or invalid');
    }
    if (!proposedChemists.length) {
        throw new Error('proposedChemistQualification is empty or invalid');
    }

    const categoryToFieldMap: Record<string, keyof PesticidesMarketingApplicationFormData> = {
        'own-unit-ap': 'ownManufactureUnitDetails',
        'own-unit-other': 'otherManufactureUnitDetails',
        'own-unit-ap(co-marketing)': 'ownManufactureUnitDetails',
        'own-unit-other(co-marketing)': 'otherManufactureUnitDetails',
        'own-and-comarketing(co-marketing)': 'coMarketingManufactureUnitDetails',
        'own-unit-ap(other-marketing)': 'manufacturingUnitWithinAp',
        'own-unit-other(other-marketing)': 'manufacturingUnitsOtherThanAp',
        'own-and-comarketing(other-marketing)': 'coMarketingbyOthersManufacturingUnit',
    };

    const targetField = categoryToFieldMap[inclusionOfNewManufactureUnit.manufactureUnitCategory];
    console.log("targetField", targetField);

    if (!targetField) {
        throw new Error(`Invalid manufactureUnitCategory: ${inclusionOfNewManufactureUnit.manufactureUnitCategory}`);
    }

    if (!formData[targetField]) {
        (formData[targetField] as unknown as ManufacturingUnitDetails[]) = [];
    }

    (formData[targetField] as ManufacturingUnitDetails[]) = [
        ...((formData[targetField] as ManufacturingUnitDetails[]) || []),
        ...proposedUnits,
    ];

    formData.chemistQualification = [
        ...(formData.chemistQualification || []),
        ...proposedChemists,
    ];

    console.log("formData after", JSON.stringify(formData, null, 2));
}