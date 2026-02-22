import { FertilizersManufacturingA2Amendments, FertilizersManufacturingFAmendments, FertilizersManufacturingWholeSaleAmendments } from '@/sharedutilities/enum/amendments';
import { Category } from '@/sharedutilities/enum/category';
import { handleAdditionOfFertilizers, handleAdditionOfFertilizersBasedOnFormsA2License, handleAdditionOfFertilizersBasedOnFormsWholesaleAndRetail, handleAdditionOfProductsInA2License, handleChangeInChemist, handleChangeInNameOfSaleUnitNameForWholesaleAndRetail, handleChangeInResponsiblePerson, handleChangeManufacturingUnitAddress, handleChangeManufacturingUnitName, handleDeletionOfStorageUnit, handleInclusionOfStorageUnits, handleUpdateSaleUnitAddressForRetailAndWholesale } from './handlers/manufacturingHandlers';

export type AmendmentHandler = (_amendmentData: any, _formData: any) => void;

type AmendmentHandlerRegistry = Record<string, Record<string, AmendmentHandler>>;

const noOpHandler: AmendmentHandler = async (_amendmentData: any, _formData: any) => {
    /** Intentionally no-operations are being performed here */
    //will be used in places where only required docs are being stored in amendment data, but form data will not change
};

export const handlerRegistry: AmendmentHandlerRegistry = {

    [Category.MANUFACTURING]: {
        //TODO change noOpHandler to actual handler

        /** Manufacturing unit address*/
        [FertilizersManufacturingFAmendments.CHANGE_IN_ADDRESS_OF_MANUFACTURING_DETAILS]: handleChangeManufacturingUnitAddress,

        /** Manufacturing unit name*/
        [FertilizersManufacturingFAmendments.CHANGE_IN_NAME_OF_MANUFACTURING_UNIT]: handleChangeManufacturingUnitName,

        /** Chemist */
        [FertilizersManufacturingFAmendments.CHANGE_IN_CHEMIST_DETAILS]: handleChangeInChemist,

        /** responsible person */
        [FertilizersManufacturingFAmendments.CHANGE_IN_RESPONSIBLE_PERSON]: handleChangeInResponsiblePerson,

        /** Storage units */
        [FertilizersManufacturingFAmendments.ADDITION_OF_STORAGE_UNIT]: handleInclusionOfStorageUnits,
        [FertilizersManufacturingFAmendments.DELETION_OF_STORAGE_UNIT]: handleDeletionOfStorageUnit,

        /** cancellation */
        [FertilizersManufacturingFAmendments.CANCELLATION_OF_LICENSE]: noOpHandler,

        /** fertilizers */
        [FertilizersManufacturingFAmendments.ADDITION_OF_FERTILIZERS]: handleAdditionOfFertilizers,
        [FertilizersManufacturingA2Amendments.ADDITION_OF_FERTILIZERS_BASED_ON_FORMS]: handleAdditionOfFertilizersBasedOnFormsA2License,

        /** products */
        [FertilizersManufacturingA2Amendments.ADDITION_OF_PRODUCTS]: handleAdditionOfProductsInA2License
    },

    [Category.RETAIL]: {
        /** responsible person */
        [FertilizersManufacturingWholeSaleAmendments.CHANGE_IN_RESPONSIBLE_PERSON]: handleChangeInResponsiblePerson,

        /** Storage units */
        [FertilizersManufacturingWholeSaleAmendments.ADDITION_OF_STORAGE_UNIT]: handleInclusionOfStorageUnits,
        [FertilizersManufacturingWholeSaleAmendments.DELETION_OF_STORAGE_UNIT]: handleDeletionOfStorageUnit,

        /** fertilizers */
        [FertilizersManufacturingWholeSaleAmendments.ADDITION_OF_FERTILIZERS]: handleAdditionOfFertilizersBasedOnFormsWholesaleAndRetail,

        /** cancellation */
        [FertilizersManufacturingWholeSaleAmendments.CANCELLATION_OF_LICENSE]: noOpHandler,

        /** sale unit */
        [FertilizersManufacturingWholeSaleAmendments.CHANGE_OF_SALE_UNIT_NAME]: handleChangeInNameOfSaleUnitNameForWholesaleAndRetail,
        [FertilizersManufacturingWholeSaleAmendments.CHANGE_IN_ADDRESS_OF_SALE_UNIT]: handleUpdateSaleUnitAddressForRetailAndWholesale
    },

    [Category.WHOLESALE]: {
        /** responsible person */
        [FertilizersManufacturingWholeSaleAmendments.CHANGE_IN_RESPONSIBLE_PERSON]: handleChangeInResponsiblePerson,

        /** Storage units */
        [FertilizersManufacturingWholeSaleAmendments.ADDITION_OF_STORAGE_UNIT]: handleInclusionOfStorageUnits,
        [FertilizersManufacturingWholeSaleAmendments.DELETION_OF_STORAGE_UNIT]: handleDeletionOfStorageUnit,

        /** fertilizers */
        [FertilizersManufacturingWholeSaleAmendments.ADDITION_OF_FERTILIZERS]: handleAdditionOfFertilizersBasedOnFormsWholesaleAndRetail,

        /** cancellation */
        [FertilizersManufacturingWholeSaleAmendments.CANCELLATION_OF_LICENSE]: noOpHandler,

        /** sale unit */
        [FertilizersManufacturingWholeSaleAmendments.CHANGE_OF_SALE_UNIT_NAME]: handleChangeInNameOfSaleUnitNameForWholesaleAndRetail,
        [FertilizersManufacturingWholeSaleAmendments.CHANGE_IN_ADDRESS_OF_SALE_UNIT]: handleUpdateSaleUnitAddressForRetailAndWholesale
    }
};