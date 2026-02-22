
import { ApplicationStageStatus } from '../../../utilities/enum/applicationStageStatus';
import { Address } from '../../address/address.interface';
import { Document } from '../../document/document.interface';

export interface StateSeasonalInspectionReport {
    dateOfInspection?: Date;
    nameOfProcessingPackingUnit: string;
    locationOfProcessingPackingUnit?: Address;
    licenseNumber?: string;
    licenseIssueDate?: Date;
    licenseValidity?: Date;
    licenseIssuedBy?: string; // Agrl. Dept/Factories Dept/PCB
    apsscaRegistrationNumber?: string;
    apsscaValidity?: Date;
    numberOfUnitsMachinery?: string;
    licensesDisplayed?: string;
    prescribedRegistersAvailable?: string;
    seedProcessingRegister?: string; // Basic Register-I
    seedStockRegister?: string;
    foundationSeedDistributionRegister?: string;
    processingDetailsFurnished?: string; // As per Annexure-I
    seedProductionPlanFurnished?: string; // As per Annexure-2
    registersCertifiedByInspector?: string;
    transferCertificateMaintained?: string;
    registersMaintainedPerCompany?: string; // For custom processing plants
    stocksMaintainedVarietyLotWise?: string;
    seedPackedAfterGerminationResults?: string;
    germinationRegisterAvailable?: string;
    germinationEquipmentAvailable?: string;
    formDSubmitted?: string;
    processingType?: string; // Own seed or custom processing
    customProcessingForWhom?: string;
    storageSpaceAvailable?: string; // In Sq.ft.
    sufficientVentilation?: string;
    exhaustFansProvided?: string;
    disposalOfTreatedSeed?: string;
    stockRegisterForTreatmentChemical?: string;
    stockRegisterBalanceTallying?: string;
    processingUnitNameDisplayed?: string;
    labelsOnPackingMaterialPrescribed?: string;
    specificRemarks?: string;
    inspectionReportDoc?: Document;
    inspectionStatus?: ApplicationStageStatus;
    nameOfInspector?: string;
    headQuarters?: string;
    premisesPhoto?: Document;
}

export interface SeasonalInspectionReport {
    dateOfInspection?: Date;
    nameOfDealer: string;
    storageLocation?: Address;
    saleLocation?: Address;
    seedLicenseNumber?: string;
    licenseValidity?: Date;
    licenseDisplayed?: string;
    stockAndSalePremisesSame?: string;
    suitabilityOfPremises?: string;
    stockAndPriceBoardExhibited?: string;
    stockRegisterMaintained?: string;
    groundBalancesTallying?: string;
    groundBalancesDetails?: string; // Brand/Lot wise details
    billsInvoicesVerified?: string;
    sourceOfSupplyCertificateVerified?: string;
    containersLabeled?: string;
    coMarketingObserved?: string; // List if any co-marketing observed
    dealerInformingArrivals?: string;
    formDSubmission?: string;
    formDSubmissionFailurePeriod?: string;
    properBillsToFarmers?: string;
    farmerSignaturesOnBills?: string;
    stockDetained?: string;
    stockSeized?: string;
    seedSamplesDrawn?: string; // Crop/Variety Lot No details
    remarks?: string;
    inspectionReportDoc?: Document;
    inspectionStatus?: ApplicationStageStatus;
    nameOfInspector?: string;
    headQuarters?: string;
    premisesPhoto?: Document;
}



