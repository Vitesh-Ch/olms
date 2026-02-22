import { Schema } from 'zod';
import React from 'react';
import { ManufacturingAmendmentType } from '@/sharedinterfaces/pesticides/amendment/manufacturing/manufacturingAmendmentType';
import { PesticidesManufacturingAmendments } from '@/sharedutilities/enum/amendments';
import {
    changeOfFirmNameOrPremisesSchema,
    deletionOfChemistSchema,
    deletionOfInsecticidePesticideFormulationSchema,
    deletionOfResponsiblePersonSchema,
    deletionOfStorageStockPointSchema,
    inclusionOfChemistSchema,
    inclusionOfInsecticidePesticideFormulationSchema,
    inclusionOfMarketerLicenseSchema,
    inclusionOfResponsibleAndLegalPersonSchema,
    inclusionOfStorageStockPointSchema,
    updationOfPCBConsentFormulationSchema,
    updationOfPCBConsentTechnicalsSchema,
    deletionOfMarketerLicenseSchema
} from '@/sharedvalidation/pesticidesManufacturingAmendmentSchema';
import { ManufactureChangeOfFirmNameOrAddresss } from './manufacturingOptions/ChangeOfFirmNameOrAddress';
import { UpdationOfPCBConsentFormulationForm } from './manufacturingOptions/updationPCBConsentFormulation';
import { ManufactureInclusionOfInsecticideOrPesticidesFormulations } from './manufacturingOptions/InclusionOfInsecticideOrPesticideFormulation';
import { ManufactureDeletionOfInsecticideOrPesticidesFormulations } from './manufacturingOptions/DeletionOfInsecticidesOrPesticidesOfFormulation';
import { InclusionOfStorageStockPointForm } from './manufacturingOptions/inclusionOfStorageStockPoint';
import { DeletionOfStorageStockPointForm } from './manufacturingOptions/deletionOfStorageStockPoint';
import { InclusionOfResponsiblePersonAndLegalForm } from './manufacturingOptions/inclusionOfPersonResponsibleAndLegal';
import { InclusionOfMarketerInTheLicense } from './manufacturingOptions/inclusionOfMarketer';
import { DeletionOfResponsibleAndLegalPersonForm } from './manufacturingOptions/deletionOfResponsibleAndLegalPerson';
import { DeletionOfChemist } from './manufacturingOptions/deletionOfChemist';
import { ManufactureInclusionOfChemist } from './manufacturingOptions/InclusionOfChemist';
import { UpdationOfPCBConsentTechnicalsForm } from './manufacturingOptions/updationOfPCBConsentTechnicals';
import { DeletionOfMarketerInTheLicense } from './manufacturingOptions/deletionOfMarketer';

export type AmendmentKey = keyof ManufacturingAmendmentType;

export type AmendmentConfig = {
    key: AmendmentKey;
    schema: Schema;
    component: React.ComponentType<{ amendmentApplication: any; form: any }>;
};

type ExcludedEnums =
    | PesticidesManufacturingAmendments.LEAVE_LICENSE
    | PesticidesManufacturingAmendments.SPARE_CAPACITY_UTILIZATION
    | PesticidesManufacturingAmendments.LOAN_LICENSE
    | PesticidesManufacturingAmendments.INCLUSION_OF_MARKETER_LICENSE_TECHNICALS;

export type PesticidesManufacturingAmendmentsEnums = Exclude<PesticidesManufacturingAmendments, ExcludedEnums>;

const commonAmendments: Record<string, AmendmentConfig> = {
    inclusionOfPesticide: {
        key: 'inclusionOfPesticide',
        schema: inclusionOfInsecticidePesticideFormulationSchema,
        component: ManufactureInclusionOfInsecticideOrPesticidesFormulations,
    },
    deletionOfPesticide: {
        key: 'deletionOfPesticide',
        schema: deletionOfInsecticidePesticideFormulationSchema,
        component: ManufactureDeletionOfInsecticideOrPesticidesFormulations,
    },
};

export const manufacturingAmendmentSchemaAndComponents: Record<PesticidesManufacturingAmendmentsEnums, AmendmentConfig> = {
    //common amendments
    [PesticidesManufacturingAmendments.CHANGE_OF_FIRM_NAME_ADDRESS]: {
        key: 'changeOfFirmNameOrPremises',
        schema: changeOfFirmNameOrPremisesSchema,
        component: ManufactureChangeOfFirmNameOrAddresss,
    },

    [PesticidesManufacturingAmendments.INCLUSION_OF_STORAGE_STOCK_POINT]: {
        key: 'inclusionOfStorageStockPoint',
        schema: inclusionOfStorageStockPointSchema,
        component: InclusionOfStorageStockPointForm,
    },

    [PesticidesManufacturingAmendments.DELETION_OF_STORAGE_STOCK_POINT]: {
        key: 'deletionOfStorageStockPoint',
        schema: deletionOfStorageStockPointSchema,
        component: DeletionOfStorageStockPointForm,
    },

    [PesticidesManufacturingAmendments.INCLUSION_OF_RESPONSIBLE_AND_LEGAL_PERSON]: {
        key: 'inclusionOfResponsibleAndLegalPerson',
        schema: inclusionOfResponsibleAndLegalPersonSchema,
        component: InclusionOfResponsiblePersonAndLegalForm,
    },

    [PesticidesManufacturingAmendments.DELETION_OF_RESPONSIBLE_AND_LEGAL_PERSON]: {
        key: 'deletionOfResponsibleAndLegalPerson',
        schema: deletionOfResponsiblePersonSchema,
        component: DeletionOfResponsibleAndLegalPersonForm,
    },

    [PesticidesManufacturingAmendments.INCLUSION_OF_CHEMIST]: {
        key: 'inclusionOfChemist',
        schema: inclusionOfChemistSchema,
        component: ManufactureInclusionOfChemist,
    },

    [PesticidesManufacturingAmendments.DELETION_OF_CHEMIST]: {
        key: 'deletionOfChemist',
        schema: deletionOfChemistSchema,
        component: DeletionOfChemist,
    },

    [PesticidesManufacturingAmendments.INCLUSION_OF_MARKETER_LICENSE]: {
        key: 'inclusionOfMarketerLicense',
        schema: inclusionOfMarketerLicenseSchema,
        component: InclusionOfMarketerInTheLicense,
    },
    [PesticidesManufacturingAmendments.DELETION_OF_MARKETER_LICENSE]: {
        key: 'deletionOfMarketerLicense',
        schema: deletionOfMarketerLicenseSchema,
        component: DeletionOfMarketerInTheLicense,
    },

    /** Technical Amendment*/
    [PesticidesManufacturingAmendments.INCLUSION_OF_INSECTICIDE_TECHNICALS]: {
        ...commonAmendments['inclusionOfPesticide'],
    },

    [PesticidesManufacturingAmendments.DELETION_OF_INSECTICIDE_TECHNICALS]: {
        ...commonAmendments['deletionOfPesticide'],
    },

    [PesticidesManufacturingAmendments.UPDATION_PCB_CONSENT_TECHNICALS]: {
        key: 'updationOfPCBConsentTechnicals',
        schema: updationOfPCBConsentTechnicalsSchema,
        component: UpdationOfPCBConsentTechnicalsForm,
    },

    /** Formulation Amendment*/
    [PesticidesManufacturingAmendments.INCLUSION_OF_INSECTICIDE_FORMULATION]: {
        ...commonAmendments['inclusionOfPesticide'],
    },

    [PesticidesManufacturingAmendments.DELETION_OF_INSECTICIDE_FORMULATION]: {
        ...commonAmendments['deletionOfPesticide'],
    },

    [PesticidesManufacturingAmendments.UPDATION_PCB_CONSENT_FORMULATION]: {
        key: 'updationOfPCBConsentFormulation',
        schema: updationOfPCBConsentFormulationSchema,
        component: UpdationOfPCBConsentFormulationForm,
    },
};
