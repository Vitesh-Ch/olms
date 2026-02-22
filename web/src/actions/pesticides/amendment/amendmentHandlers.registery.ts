import {
    BioPesticidesAendments,
    InsecticideAmandment,
    NonFumigation,
    PcoAmendment,
    PesticidesManufacturingAmendments,
    PesticidesMarketingAmendments,
} from '@/sharedutilities/enum/amendments';
import {
    handleDeletionnOfMarketerInLicense,
    handleDeletionOfChemist,
    handleDeletionOfPesticideFormulation,
    handleDeletionOfStorageStockPoint,
    handleFirmNameAddressChange,
    handleFumigationOperatorDeletion,
    handleFumigationOperatorInclusion,
    handleFumigationPesticideDeletion,
    handleFumigationPesticideInclusion,
    handleFumigationPesticideValidityUpdate,
    handleInclusionOfChemist,
    handleInclusionOfMarketerInLicense,
    handleInclusionOfPesticideFormulation,
    handleInclusionOfStorageStockPoint,
    handlePcbConsentFormulationsUpdate,
    handlePcbConsentTechnicalsUpdate,
    handleResponsiblePersonDeletion,
    handleResponsiblePersonInclusion,
    handleUpdateFumigationFirmDetails,
} from '@/actions/pesticides/amendment/amendmentHandlers';
import { Category } from '@/sharedutilities/enum/category';
import { PesticidesApplicationAmendmentData, PesticidesApplicationFormData } from '@/sharedinterfaces/pesticides/types';
import { PesticideRetailAmendments } from '@/sharedinterfaces/pesticides/types/amendmentData';
import {
    handleAdditionOfGodown,
    handleChangeOfFirmDetails,
    handleChangeResponsiblePerson,
    handleDeletionOfGodown,
    handleResponsiblePersonInclusion as handleInsecticideResponsiblePersonInclusion,
    handleSalePointChange,
    handleChangeOfGodown,
    handleSalePointDelete,
    handleRentalAgreementExtension,
} from './insecticide.handler';
import {
    handleAuthorizedPersonDeletion,
    handleAuthorizedPersonInclusion,
    handleDeletionOfDistributorInPC,
    handleDeletionOfMarketer,
    handleDeletionOfPesticidesInPC,
    handleDeletionOfResponsibleDayToDayPerson,
    handleDeletionOfResponsiblePersonQC,
    handleDeletionOfSaleOrStockPoint,
    handleInclusionOfDistributorInPC,
    handleInclusionOfMarketer,
    handleInclusionOfNewManufactureUnit,
    handleInclusionOfPesticidesInPC,
    handleInclusionOfResponsibleDayToDayPerson,
    handleInclusionOfResponsiblePersonQC,
    handleInclusionOfSaleOrStockPoint,
} from './handlers/marketingAmendmentHandler';
import { handleNonFumigationInclusionOfGodown, handleNonFumigationChangeOfResponsiblePerson, handleNonFumigationChangeOfTechnicalPerson, handleNonFumigationInclusionOfTechnicalPerson } from './nonFumigationAmendment.handler';

export type RetailAmendmentHandler = (
    amendmentData: PesticideRetailAmendments | PesticidesApplicationAmendmentData,
    formData: PesticidesApplicationFormData,
    subCategory?: string
) => void | Promise<void>;

export type ApplicationAmendmentHandler = (
    amendmentData: PesticidesApplicationAmendmentData,
    formData: PesticidesApplicationFormData,
    subCategory?: string
) => void | Promise<void>;

const noOpHandler: AmendmentHandler = async (_amendmentData: any, _formData: any) => {
    /** Intentionally no-operations are being performed here */
    //will be used in places where only required docs are being stored in amendment data, but form data will not change
};

// Final unified type
export type AmendmentHandler = RetailAmendmentHandler | ApplicationAmendmentHandler;

type AmendmentHandlerRegistry = Record<string, Record<string, AmendmentHandler>>;

const sharedPesticideHandlers: Record<string, AmendmentHandler> = {
    /** storage unit - storage address => LEAVE LICENSE and bio pesticides**/
    [BioPesticidesAendments.INCLUSION_OF_STORAGE_STOCK_POINT]: handleInclusionOfStorageStockPoint,
    [BioPesticidesAendments.DELETION_OF_STORAGE_STOCK_POINT]: handleDeletionOfStorageStockPoint,

    /** pesticides - cibrcDetails => LEAVE LICENSE and bio pesticides **/
    [BioPesticidesAendments.INCLUSION_OF_PESTICIDES]: handleInclusionOfPesticideFormulation,
    [BioPesticidesAendments.DELETION_OF_PESTICIDES]: handleDeletionOfPesticideFormulation,
};

export const handlerRegistry: AmendmentHandlerRegistry = {
    [Category.MANUFACTURING]: {
        /** firm name - manufacturing address */
        [PesticidesManufacturingAmendments.CHANGE_OF_FIRM_NAME_ADDRESS]: handleFirmNameAddressChange,

        /** pcb consent - pcb consent */
        [PesticidesManufacturingAmendments.UPDATION_PCB_CONSENT_FORMULATION]: handlePcbConsentFormulationsUpdate,
        [PesticidesManufacturingAmendments.UPDATION_PCB_CONSENT_TECHNICALS]: handlePcbConsentTechnicalsUpdate,

        /** responsible person */
        [PesticidesManufacturingAmendments.INCLUSION_OF_RESPONSIBLE_AND_LEGAL_PERSON]: handleResponsiblePersonInclusion,
        [PesticidesManufacturingAmendments.DELETION_OF_RESPONSIBLE_AND_LEGAL_PERSON]: handleResponsiblePersonDeletion,

        /** marketer */
        [PesticidesManufacturingAmendments.INCLUSION_OF_MARKETER_LICENSE]: handleInclusionOfMarketerInLicense,
        [PesticidesManufacturingAmendments.DELETION_OF_MARKETER_LICENSE]: handleDeletionnOfMarketerInLicense,
        [PesticidesManufacturingAmendments.INCLUSION_OF_MARKETER_LICENSE_TECHNICALS]: handleInclusionOfMarketerInLicense,

        /** storage unit - storage address **/
        [PesticidesManufacturingAmendments.INCLUSION_OF_STORAGE_STOCK_POINT]: handleInclusionOfStorageStockPoint,
        [PesticidesManufacturingAmendments.DELETION_OF_STORAGE_STOCK_POINT]: handleDeletionOfStorageStockPoint,

        /** formulation - cibrcDetails */
        [PesticidesManufacturingAmendments.INCLUSION_OF_INSECTICIDE_FORMULATION]: handleInclusionOfPesticideFormulation,
        [PesticidesManufacturingAmendments.DELETION_OF_INSECTICIDE_FORMULATION]: handleDeletionOfPesticideFormulation,

        /** Technical - cibrcDetails */
        [PesticidesManufacturingAmendments.INCLUSION_OF_INSECTICIDE_TECHNICALS]: handleInclusionOfPesticideFormulation,
        [PesticidesManufacturingAmendments.DELETION_OF_INSECTICIDE_TECHNICALS]: handleDeletionOfPesticideFormulation,

        /** chemist - chemist Qualification => Formulations and Technicals, LEAVE LICENSE **/
        [PesticidesManufacturingAmendments.INCLUSION_OF_CHEMIST]: handleInclusionOfChemist,
        [PesticidesManufacturingAmendments.DELETION_OF_CHEMIST]: handleDeletionOfChemist,

        ...sharedPesticideHandlers,
    },

    [Category.BIO_PESTICIDES]: {
        /** firm name - firm address */
        [BioPesticidesAendments.CHANGE_OF_FIRM_NAME_OR_PREMISES]: handleFirmNameAddressChange,

        /** responsible person */
        [BioPesticidesAendments.INCLUSION_OF_PERSON_RESPONSIBLE]: handleResponsiblePersonInclusion,
        [BioPesticidesAendments.DELETION_OF_PERSON_RESPONSIBLE]: handleResponsiblePersonDeletion,

        [BioPesticidesAendments.INCLUSION_OF_CHEMIST]: handleInclusionOfChemist,
        [BioPesticidesAendments.DELETION_OF_CHEMIST]: handleDeletionOfChemist,

        /** marketer */
        [BioPesticidesAendments.INCLUSION_OF_MARKETER_LICENSE]: handleInclusionOfMarketerInLicense,

        ...sharedPesticideHandlers,
    },

    [Category.PCO]: {
        [PcoAmendment.CHANGE_OF_FIRM_NAME_OR_PREMISES]: handleUpdateFumigationFirmDetails,

        /** insecticides inclusion/deletion */
        [PcoAmendment.INCLUSION_OF_INSECTICIDES]: handleFumigationPesticideInclusion,
        [PcoAmendment.DELETION_OF_INSECTICIDES]: handleFumigationPesticideDeletion,

        /** operator inclusion/deletion */
        [PcoAmendment.INCLUSION_OF_OPERATOR]: handleFumigationOperatorInclusion,
        [PcoAmendment.DELETION_OF_OPERATOR]: handleFumigationOperatorDeletion,

        /** validity update */
        [PcoAmendment.UPDATE_OF_PESTICIDE_VALIDITY]: handleFumigationPesticideValidityUpdate,
    },

    [Category.MARKETING]: {
        /** responsible person Day-To-Day */
        [PesticidesMarketingAmendments.INCLUSION_OF_PERSON_RESPONSIBLE_FOR_DAY_TO_DAY_ADMINISTRATION]:
            handleInclusionOfResponsibleDayToDayPerson,
        [PesticidesMarketingAmendments.DELETION_OF_PERSON_RESPONSIBLE_FOR_DAY_TO_DAY_ADMINISTRATION]:
            handleDeletionOfResponsibleDayToDayPerson,

        /** responsible person Quality Control*/
        [PesticidesMarketingAmendments.INCLUSION_OF_PERSON_RESPONSIBLE_QUALITY_CONTROL]: handleInclusionOfResponsiblePersonQC,
        [PesticidesMarketingAmendments.DELETION_OF_PERSON_RESPONSIBLE_QUALITY_CONTROL]: handleDeletionOfResponsiblePersonQC,

        /** authorized person */
        [PesticidesMarketingAmendments.INCLUSION_OF_AUTHORIZED_PERSONNEL_TO_SIGN_ON_PRINCIPAL_CERTIFICATE]:
            handleAuthorizedPersonInclusion,
        [PesticidesMarketingAmendments.DELETION_OF_AUTHORIZED_PERSONNEL_TO_SIGN_ON_PRINCIPAL_CERTIFICATE]:
            handleAuthorizedPersonDeletion,

        /** sale or stock point */
        [PesticidesMarketingAmendments.INCLUSION_OF_SALE_STOCK_POINT]: handleInclusionOfSaleOrStockPoint,
        [PesticidesMarketingAmendments.DELETION_OF_SALE_STOCK_POINT]: handleDeletionOfSaleOrStockPoint,

        /** distributors */
        [PesticidesMarketingAmendments.INCLUSION_OF_DISTRIBUTORS_FOR_PRINCIPAL_CERTIFICATE]: handleInclusionOfDistributorInPC,
        [PesticidesMarketingAmendments.DELETION_OF_DISTRIBUTORS_FOR_PRINCIPAL_CERTIFICATE]: handleDeletionOfDistributorInPC,

        /** marketer */
        [PesticidesMarketingAmendments.INCLUSION_OF_MARKETERS]: handleInclusionOfMarketer, //clarification required on pesticides and validUpto fields.
        [PesticidesMarketingAmendments.DELETION_OF_MARKETERS]: handleDeletionOfMarketer,

        /** pesticides in Principal Certificate */
        [PesticidesMarketingAmendments.INCLUSION_OF_PESTICIDES_PRINCIPAL_CERTIFICATE]: handleInclusionOfPesticidesInPC,
        [PesticidesMarketingAmendments.DELETION_OF_PESTICIDES_PRINCIPAL_CERTIFICATE]: handleDeletionOfPesticidesInPC,

        [PesticidesMarketingAmendments.INCLUSION_OF_NEW_MANUFACTURING_UNIT]: handleInclusionOfNewManufactureUnit as unknown as AmendmentHandler,
    },

    [Category.INSECTICIDE_LICENSE]: {
        /** change of firm name and address in insecticide license.*/
        [InsecticideAmandment.CHANGE_OF_FIRM_NAME]: handleChangeOfFirmDetails,
        /** change of ownership details in insecticide license.*/
        [InsecticideAmandment.CHANGE_OF_OWNERSHIP]: handleChangeOfFirmDetails,

        /** replace responsible person details in insecticide license.*/
        [InsecticideAmandment.CHANGE_OF_RESPONSIBLE_PERSON]: handleChangeResponsiblePerson,
        /** inclusion of responsible person details in insecticide license.*/
        [InsecticideAmandment.INCLUSION_OF_RESPONSIBLE_PERSON]: handleInsecticideResponsiblePersonInclusion,

        /** amendment for sale point address change. */
        [InsecticideAmandment.CHANGE_OF_SALE_POINT]: handleSalePointChange,
        /** amendment for godown address change. */
        [InsecticideAmandment.CHANGE_OF_GODOWN]: handleChangeOfGodown,
        /** amendment for sale point address removal.*/
        [InsecticideAmandment.DELETION_OF_SALE_POINT]: handleSalePointDelete,
        /** change of go-down in insecticide license.*/
        [InsecticideAmandment.ADDITION_OF_GODOWN_IN_THE_LICENSE]: handleAdditionOfGodown,
        /** removal of go-down in insecticide license.*/
        [InsecticideAmandment.DELETION_OF_GODOWN]: handleDeletionOfGodown,

        [InsecticideAmandment.CANCELLATION_AND_SURRENDER_OF_LICENSE]: noOpHandler,
        [InsecticideAmandment.EXTENSION_OF_RENTAL_AGREEMENT]: handleRentalAgreementExtension,
    },

    [Category.COMMERCIAL_PCO_NON_FUMIGATION]: {
        [NonFumigation.INCLUSION_OF_GODOWN]: handleNonFumigationInclusionOfGodown,
        [NonFumigation.CHANGE_OF_TECHNICAL_PERSON]: handleNonFumigationChangeOfTechnicalPerson,
        [NonFumigation.CHANGE_OF_RESPONSIBLE_PERSON]: handleNonFumigationChangeOfResponsiblePerson,
        [NonFumigation.INCLUSION_OF_TECHNICAL_PERSON]: handleNonFumigationInclusionOfTechnicalPerson,
        [NonFumigation.RENTAL_AGREEMENT]: handleRentalAgreementExtension,
        [NonFumigation.CANCELLATION_OF_LICENSE]: noOpHandler,
    },
};
