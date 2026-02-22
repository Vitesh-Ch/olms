import { PesticidesApplicationAmendmentData, PesticidesApplicationFormData } from "@/sharedinterfaces/pesticides/types";
import { NonFumigationFormData, SalePointAddress } from '@/sharedinterfaces/pesticides/commericalNonFumigation/nonFumigationFormData.interface';
import { NonFumigationAmendmentType } from '@/sharedinterfaces/pesticides/amendment/non-fumigation/NonFumigation';
import { Address } from '@/sharedinterfaces/address/address.interface';

/**
 * Handles the inclusion of godown in the non-fumigation application form.
 *
 * @param {NonFumigationAmendmentType} amendmentData - Amendment data containing the proposed inclusion of godown.
 * @param {PesticidesApplicationFormData} formData - The existing non-fumigation form data to be updated.
 * @returns {Promise<Result>} - The result of the update operation.
 */
export async function handleNonFumigationInclusionOfGodown(
    amendmentData: PesticidesApplicationAmendmentData,
    formData: PesticidesApplicationFormData
) {
    const data = amendmentData as unknown as NonFumigationAmendmentType;
    const form = formData as unknown as NonFumigationFormData;

    const inclusion = data.inclusionOfGodown;

    if (!inclusion || !inclusion.godownDetails || !Array.isArray(inclusion.godownDetails)) {
        throw new Error("Invalid Input: Godown details are missing or invalid.");
    }

    if (inclusion.godownDetails.length === 0) {
        console.warn("handleInclusionOfGodown: No godown details provided in inclusion data.");
        return;
    }

    const newGodowns: SalePointAddress[] = inclusion.godownDetails.map((addr: Address) => ({
        address: addr,
    }));

    if (!form.godownAddress) {
        form.godownAddress = [];
    }

    form.godownAddress.push(...newGodowns);
}


/**
 * Handles the inclusion of godown in the non-fumigation application form.
 *
 * @param {NonFumigationAmendmentType} amendmentData - Amendment data containing the proposed change of responsible person.
 * @param {PesticidesApplicationFormData} formData - The existing non-fumigation form data to be updated.
 * @returns {Promise<Result>} - The result of the update operation.
 */

export async function handleNonFumigationChangeOfResponsiblePerson(
    amendmentData: PesticidesApplicationAmendmentData,
    formData: PesticidesApplicationFormData
): Promise<void> {
    const data = amendmentData as unknown as NonFumigationAmendmentType;
    const form = formData as unknown as NonFumigationFormData;

    const changeDetails = data.changeOfResponsibleperson;

    if (!changeDetails || !changeDetails.responsiblePersonDetails) {
        console.warn("handleNonFumigationChangeOfResponsiblePerson: No details provided.");
        return;
    }

    // Replace the existing responsible person object with the new proposed one from the amendment
    if (changeDetails.responsiblePersonDetails.responsiblePerson) {
        form.responsiblePerson = changeDetails.responsiblePersonDetails.responsiblePerson;
    }
}


/**
 * Handles the change of technical person in the non-fumigation application form.
 *
 * @param {NonFumigationAmendmentType} amendmentData - Amendment data containing the proposed change of technical person.
 * @param {PesticidesApplicationFormData} formData - The existing non-fumigation form data to be updated.
 * @returns {Promise<void>}
 */
export async function handleNonFumigationChangeOfTechnicalPerson(
    amendmentData: PesticidesApplicationAmendmentData,
    formData: PesticidesApplicationFormData
): Promise<void> {
    const data = amendmentData as unknown as NonFumigationAmendmentType;
    const form = formData as unknown as NonFumigationFormData;

    const changeDetails = data.changeOfTechnicalPerson;

    if (!changeDetails || !changeDetails.operatorDetails || !Array.isArray(changeDetails.operatorDetails)) {
        console.warn("handleNonFumigationChangeOfTechnicalPerson: No details provided.");
        return;
    }

    if (!form.nonFumigationoperatorTraningDetails) {
        form.nonFumigationoperatorTraningDetails = [];
    }

    for (const change of changeDetails.operatorDetails) {
        if (
            change.index !== undefined &&
            change.index !== null &&
            change.index >= 0 &&
            change.index < form.nonFumigationoperatorTraningDetails.length
        ) {
            // Update existing operator with new details based on index
            form.nonFumigationoperatorTraningDetails[change.index] = change.proposedOperatorDetails;
        } else {
            console.warn(`Invalid or missing index for technical person update: ${change.index}`);
        }
    }
}

/**
 * Handles the inclusion of technical person in the non-fumigation application form.
 *
 * @param {NonFumigationAmendmentType} amendmentData - Amendment data containing the proposed inclusion of technical person.
 * @param {PesticidesApplicationFormData} formData - The existing non-fumigation form data to be updated.
 * @returns {Promise<void>}
 */
export async function handleNonFumigationInclusionOfTechnicalPerson(
    amendmentData: PesticidesApplicationAmendmentData,
    formData: PesticidesApplicationFormData
): Promise<void> {
    const data = amendmentData as unknown as NonFumigationAmendmentType;
    const form = formData as unknown as NonFumigationFormData;

    const inclusionDetails = data?.inclusionOfTechnicalPerson;

    if (!inclusionDetails || !inclusionDetails.proposedOperatorDetails || !Array.isArray(inclusionDetails.proposedOperatorDetails)) {
        console.warn("handleNonFumigationInclusionOfTechnicalPerson: No details provided.");
        return;
    }

    if (!form.nonFumigationoperatorTraningDetails) {
        form.nonFumigationoperatorTraningDetails = [];
    }

    form.nonFumigationoperatorTraningDetails.push(...inclusionDetails.proposedOperatorDetails);
}