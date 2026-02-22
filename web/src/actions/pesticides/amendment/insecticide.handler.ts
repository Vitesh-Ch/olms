import { AmendmentHandler } from '@/actions/pesticides/amendment/amendmentHandlers.registery';
import { PesticidesApplicationFormData } from '@/sharedinterfaces/pesticides/types';
import {
    AdditionGodown,
    ChangeOfResponsiblePerson,
    ChangeOfSalePoint,
    DeletionOfGodown,
    DeletionOfSalePoint,
} from '@/sharedinterfaces/pesticides/amendment/retail/retailAllAmendments';
import { InsecticideFirmDetails } from '@/sharedinterfaces/pesticides/insecticide/insecticideFirmDetails.interface';
import { SalePointAddress } from '@/sharedinterfaces/pesticides/commericalNonFumigation/nonFumigationFormData.interface';
import { PesticideRetailAmendments } from '@/sharedinterfaces/pesticides/types/amendmentData';
import { Address } from '@/sharedinterfaces/address/address.interface';
import { InsecticideAddress } from '@/sharedinterfaces/pesticides/insecticide/insecticideAddress.interface';
import { InsecticideResponsiblePersonDetails } from '@/sharedinterfaces/pesticides/insecticide/insecticideResponciblePersonDetails.interface';
import { RetailAmendmentType } from '@/sharedinterfaces/pesticides/retail/retailAmendmentType.ts'
/**
 * Handles the change of firm name and address or ownership details in insecticide license.
 * Updates form data and retains existing firm details in amendment data.
 */
export const handleChangeOfFirmDetails: AmendmentHandler = async (
    amendmentData: PesticideRetailAmendments,
    formData: PesticidesApplicationFormData
) => {
    const { changeOfFirmName, changeOfOwnership } = amendmentData;
    const firmDetails: InsecticideFirmDetails = formData.insecticideFirmDetails;

    if (changeOfOwnership?.proposedOwnerShipDetails) {
        // Handle change of ownership
        const proposedOwnership = changeOfOwnership.proposedOwnerShipDetails;

        changeOfOwnership.existingOwnerShipDetails = { ...firmDetails };

        formData.insecticideFirmDetails = {
            ...proposedOwnership,
        };
    } else if (changeOfFirmName?.proposedFirmDetails) {
        // Handle change of firm name only
        const proposedFirmDetails = changeOfFirmName.proposedFirmDetails;

        changeOfFirmName.existingFirmDetails = { ...firmDetails };

        firmDetails.firmName = proposedFirmDetails.firmName;
        firmDetails.address = proposedFirmDetails.address;
    } else {
        console.log('Neither valid firm name change nor ownership change was provided.');
        throw new Error('Amendment failed: Missing firm name or ownership change data.');
    }
};

/**
 * Handles the amendment for sale point address change.
 * Updates the address and flags, and stores existing data in the amendment record.
 */
export const handleSalePointChange: AmendmentHandler = async (
    amendmentData: PesticideRetailAmendments,
    formData: PesticidesApplicationFormData
) => {
    const changeOfSalePoint: ChangeOfSalePoint = amendmentData.changeOfSalePoint;

    if (!changeOfSalePoint || !changeOfSalePoint.proposedSalePointAddress) {
        console.log('Invalid or null SalePointAddress provided.');
        throw new Error('Amendment failed: Proposed sale point address is missing.');
    }

    const salePointAddress: SalePointAddress = formData.salePointAddress!;
    //keep existing in amendment data
    changeOfSalePoint.existingSalePointAddress = salePointAddress;

    //replace sale point address in formdata
    salePointAddress.address = changeOfSalePoint.proposedSalePointAddress.address;
    salePointAddress.salePointType = changeOfSalePoint.proposedSalePointAddress.salePointType;
    salePointAddress.residentailAdress = changeOfSalePoint.situatedInResidentialArea;
    salePointAddress.foodArticle = changeOfSalePoint.foodArticlesInAbovePremises;
};

export const handleChangeOfGodown: AmendmentHandler = async (
    amendmentData: PesticideRetailAmendments,
    formData: PesticidesApplicationFormData
) => {
    const changeOfGodown = amendmentData?.changeOfGodwn;

    if (!changeOfGodown) {
        console.warn("No changeOfGodown data found in amendment");
        return;
    }

    const { indexToBeDeleted, proposedGodownAddress } = changeOfGodown;
    const currentGodownAddresses = formData?.godownAddress ?? [];

    if (typeof indexToBeDeleted !== 'number') {
        console.warn("indexToBeDeleted is not a valid number:", indexToBeDeleted);
        return;
    }

    if (
        indexToBeDeleted < 0 ||
        indexToBeDeleted >= currentGodownAddresses.length
    ) {
        console.warn(
            `Invalid indexToBeDeleted: ${indexToBeDeleted}. Array length is ${currentGodownAddresses.length}`
        );
        return;
    }

    if (!proposedGodownAddress) {
        console.warn("No proposedGodownAddress provided in amendment");
        return;
    }
    const normalizedGodownAddress = Array.isArray(proposedGodownAddress)
        ? proposedGodownAddress[0]
        : proposedGodownAddress;

    if (!normalizedGodownAddress) {
        console.warn("Proposed godown address is empty after normalization");
        return;
    }
    const existingGodownAddress =
        currentGodownAddresses[indexToBeDeleted];

    changeOfGodown.existingGodownAddress = JSON.stringify(existingGodownAddress.address);

    const updatedFormData: PesticidesApplicationFormData = {
        ...formData,
    };

    const updatedGodownAddresses = [...currentGodownAddresses];
    updatedGodownAddresses[indexToBeDeleted] = normalizedGodownAddress;
    updatedFormData.godownAddress = updatedGodownAddresses;
    Object.assign(formData, updatedFormData);
};


/**
 * Handles deletion of a sale point address from the license.
 * Clears address in form data and retains previous address in amendment data.
 */
export const handleSalePointDelete: AmendmentHandler = async (
    amendmentData: PesticideRetailAmendments,
    formData: PesticidesApplicationFormData
) => {
    const deletionOfSalePoint: DeletionOfSalePoint = amendmentData.deletionOfSalePoint;

    if (!deletionOfSalePoint || !deletionOfSalePoint.requiredDocs) {
        console.log('Invalid SalePoint or required docs missing.');
        throw new Error('Amendment failed: Missing required documents for sale point deletion.');
    }

    const salePointAddress: SalePointAddress = formData.salePointAddress!;
    //keep existing in amendment data
    deletionOfSalePoint.existingSalePointAddress = salePointAddress.address;

    //replace sale point address in formdata
    salePointAddress.address = {} as Address;
};

/**
 * Handles the inclusion of new godown addresses into the license.
 * Appends new godown entries to the form data if documents and addresses are provided.
 */
export const handleAdditionOfGodown: AmendmentHandler = async (
    amendmentData: PesticideRetailAmendments,
    formData: PesticidesApplicationFormData
) => {
    const additionOfGodown: AdditionGodown = amendmentData.additionOfGodown;

    if (!additionOfGodown || !additionOfGodown.requiredDocs || !additionOfGodown.godownAddress?.length) {
        console.log('Addition of godown failed – missing documents or address list.');
        throw new Error('Amendment failed: Missing required docs or godown addresses.');
    }

    // Append all new godown addresses to formData
    formData.godownAddress = [...formData.godownAddress, ...additionOfGodown.godownAddress];
};

/**
 * Handles removal of godown addresses from the license.
 * Filters out specified indexes from form data and logs existing addresses in amendment data.
 */
export const handleDeletionOfGodown: AmendmentHandler = async (
    amendmentData: PesticideRetailAmendments,
    formData: PesticidesApplicationFormData
) => {
    const deletionOfGodown: DeletionOfGodown = amendmentData.deletionOfGodown;

    if (!deletionOfGodown || !deletionOfGodown.requiredDocs || !deletionOfGodown.indexesOfGodownToBeDeleted?.length) {
        console.log('Deletion of godown failed – required docs or indexes missing.');
        throw new Error('Amendment failed: Missing required documents or index list for deletion.');
    }

    const currentAddresses: InsecticideAddress[] = formData.godownAddress;
    const indexes = deletionOfGodown.indexesOfGodownToBeDeleted;

    // Collect addresses to delete
    // Store removed addresses in amendment data
    deletionOfGodown.existingGodownAdress = indexes
        .filter((index) => index >= 0 && index < currentAddresses.length)
        .map((index) => currentAddresses[index]);

    // Remove selected addresses from formData
    formData.godownAddress = currentAddresses.filter((_, index) => !indexes.includes(index));
};

export const handleChangeResponsiblePerson: AmendmentHandler = async (
    amendmentData: PesticideRetailAmendments,
    formData: PesticidesApplicationFormData
) => {
    const change: ChangeOfResponsiblePerson = amendmentData.changeOfResponsiblePerson;
    if (!change?.indexesOfPersonToBeChanged?.length || !Array.isArray(change.proposedPerson)) {
        console.log('Change of responsible person data is incomplete or missing indexes.');
        throw new Error('Amendment failed: Missing indexes or proposed persons for responsible person change.');
    }

    const responsiblePersons: InsecticideResponsiblePersonDetails[] = formData.insecticideResponsiblePerson;

    const { indexesOfPersonToBeChanged, proposedPerson } = change;

    if (indexesOfPersonToBeChanged.length !== proposedPerson.length) {
        console.log('Mismatch between indexes and proposed person details.');
        throw new Error('Amendment failed: Index count does not match proposed person count.');
    }
    change.existingPerson = [];

    indexesOfPersonToBeChanged.forEach((index, i) => {
        const existing = responsiblePersons[index];
        if (!existing) {
            console.warn(`Invalid index: ${index}. No responsible person exists at this index.`);
            return;
        }

        change.existingPerson!.push({ ...existing });

        responsiblePersons[index] = { ...proposedPerson[i] };
    });
    // change.indexesOfPersonToBeChanged = undefined;
};

export const handleResponsiblePersonInclusion: AmendmentHandler = async (
    amendmentData: PesticideRetailAmendments,
    formData: PesticidesApplicationFormData
) => {
    const addition: ChangeOfResponsiblePerson = amendmentData.inclusionOfResponsiblePerson;

    if (!addition || !Array.isArray(addition.proposedPerson) || addition.proposedPerson.length === 0) {
        console.log('Invalid inclusion data for responsible person.');
        throw new Error('Amendment failed: No proposed responsible persons provided.');
    }

    formData.insecticideResponsiblePerson.push(...addition.proposedPerson.map((person) => ({ ...person })));
};

/**
 * Handles the extension of rental agreement amendments.
 * Updates lease dates for Sale Point or Godown addresses based on the selection.
 */
export const handleRentalAgreementExtension: AmendmentHandler = async (
    amendmentData: PesticideRetailAmendments,
    formData: PesticidesApplicationFormData
) => {
    const rentalAgreement = amendmentData.extensionofRentalagreement;

    if (!rentalAgreement) {
        console.log('No rental agreement extension data found.');
        return;
    }

    const { addressType, salePointExtension, godownExtension } = rentalAgreement;

    // Handle Sale Point Logic
    if ((addressType === 'SALE_POINT' || addressType === 'BOTH') && salePointExtension?.leaseDate) {
        if (formData.salePointAddress) {
            formData.salePointAddress.leaseDate = salePointExtension.leaseDate;
            // Trigger update
            formData.salePointAddress = { ...formData.salePointAddress };
        } else {
            console.warn('Sale point address not found in form data for lease extension.');
        }
    }

    // Handle Godown Logic
    if ((addressType === 'GODOWN' || addressType === 'BOTH') && godownExtension && godownExtension.length > 0) {
        if (formData.godownAddress) {
            godownExtension.forEach((extension) => {
                const { godownIndex, leaseDate } = extension;
                if (typeof godownIndex === 'number' && formData.godownAddress[godownIndex]) {
                    formData.godownAddress[godownIndex].goDownleaseDate = leaseDate;
                } else {
                    console.warn(`Invalid godown index: ${godownIndex} or godown address not found.`);
                }
            });
            // Trigger update
            formData.godownAddress = [...formData.godownAddress];
        } else {
            console.warn('Godown addresses not found in form data for lease extension.');
        }
    }
};
