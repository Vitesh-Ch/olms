import { ApplicationStageStatus } from '../../../utilities/enum/applicationStageStatus';
import { Address } from '../../address/address.interface';
import { Document } from '../../document/document.interface';
import { FandA2EquipmentInspectionReport } from './fAndA2EquipmentInspectionReport';

export interface FertilizerFandA2InspectionReport {
  address: Address;
  storageAddress?: Address[];
  manufacturingFirmName?: string;
  manufacturingLicenseNumber?: string;
  marketingLicenseNumber?: string;
  marketingValidity?: Date;
  saleInspectionDetails?: FandA2InspectionReportData;
  godownInspectionDetails?: GodownInspectionReport[];
  inspectionReportDoc?: Document;
  inspectionReportDate?: Date;
  licenseNumber?: string | undefined;
  validity?: Date | string | undefined;
  equipmentInspectionReport?: FandA2EquipmentInspectionReport;
  dateOfInspection?: Date;
  fertilizerInspectionDocs?: Document[];
  inspectionStatus?: ApplicationStageStatus;
}
export interface InspectionDocumentRemarks {
  id: string;
  document: Document;
  maoRemarks?: string;
  adaRemarks?: string;
  daoRemarks?: string;
}

export interface FertilizerRetailInspectionReport {
  address: Address;
  storageAddress?: Address[];
  firmName?: string;
  saleInspectionDetails?: RetailInspectionReportData;
  godownInspectionDetails?: GodownInspectionReport[];
  inspectionReportDoc?: Document;
  inspectionReportDate?: Date;
  licenseNumber?: string | undefined;
  validity?: Date | string | undefined;
  dateOfInspection?: Date;
  inspectionStatus?: ApplicationStageStatus;
  fertilizerInspectionDocs?: Document[];
}
export interface FandA2InspectionReportData {
  id: string;
  siteLocation: string;
  // nameOfOwner: string;
  // designationOfOwner: string;
  isDisplayedFAndA2Certificate: boolean | string;
  isFirmGrades: boolean | string;
  isListOfProducts: boolean | string;
  isDetailsRawMaterial: boolean | string;
  externalPhoto: Document;
  internalPhoto: Document;
  // isPackageMaterialLabelled: boolean | string;
  // packageMaterialInstruction: string;
  isRawMaterialRegister: boolean | string;
  isManufacturerGoodsRegister: boolean | string;
  isManufacturerLabAnalysisRegister: boolean | string;
  isManufacturerDispatchRegister: boolean | string;
  isManufacturerStockRegister: boolean | string;
  isManufacturerFinishedRegister: boolean | string;
  samplesInspection: SampleInspection[];
  numberOfActSamples?: string;
  numberOfNonStandardSamples?: string;
  stocksFCO: Stocks[];
  actionOfRectifiableOffences: string;
  actionOfNonRectifiableOffences: string;
  anyPendingCases: AnyPendingCases;
  stockRegisterRemarks?: string;
  isSigned: boolean
}

export interface AnyPendingCases {
  anyPendingCases: boolean | string;
  anyPendingCasesRemarks?: string;
}

export interface RetailInspectionReportData {
  id: string;
  nameOfApplicant: string;
  qualificationOfApplicant: string;
  designationOfApplicant: string;
  isDisplayedFAndA2Certificate: boolean | string;
  isDealerExhibitedPrice: boolean | string;
  isGodownSuitable: boolean | string;
  isNonStandardStocksAvailable: boolean | string;
  weightBag: WeightBag[];
  isDealerIssuingFormM: boolean | string;
  isBillBookCertified: boolean | string;
  isBillsPurchaseSigned: boolean | string;
  isDealerMaintainStoksInFormN: boolean | string;
  isStocksUpdated: boolean | string;
  isStocksMaintainedGradeWise: boolean | string;
  isDealerStockRegister: boolean | string;
  isStockRegisterCertified: boolean | string;
  samplesInspection?: SampleInspection[];
  numberOfActSamples?: string;
  numberOfNonStandardSamples?: string;
  actionTakenOnNonStandardFertilizers?: string;
  isDealerLicenseWithValidity: boolean | string;
  encloseDetails?: string;
  groundAndEPOsBalance: GroundAndEPOsBalance[];
  stockSeizedFCO1985: StockSeized[];
  actionOfRectifiableOffences: string;
  actionOfNonRectifiableOffences: string;
  anyPendingCases: AnyPendingCases;
  stockRegisterRemarks?: string;
  isSigned?: boolean
}

export interface FertilizerWholesaleInspectionReport {
  wholesaleFirmName?: string;
  natureOfLicense?: string;
  existingLicenseType?: string;
  existingValidity?: Date | string
  address: Address;
  storageAddress?: Address[];
  saleInspectionDetails?: WholesaleInspectionReportData;
  godownInspectionDetails?: GodownInspectionReport[];
  inspectionReportDoc?: Document;
  inspectionReportDate?: Date;
  licenseNumber?: string | undefined;
  validity?: Date | undefined;
  dateOfInspection?: Date;
  inspectionStatus?: ApplicationStageStatus;
  fertilizerInspectionDocs?: Document[];
}

export interface WholesaleInspectionReportData {
  id: string;
  isDisplayedLicenseCopy: boolean | string;
  isGodownSuitableForFertilizers: boolean | string;
  stockRegisterMaintainedDealer: boolean | string;
  businessFetilizersLicenseWithValidity: boolean | string;
  businessFertilizersNotifiedAuthority: boolean | string;
  notifiedAuthorityInstruction?: string;
  isDealerInvoiceFormM: boolean | string;
  FormMLicenseNumber: boolean | string;
  isDealerMaintainingFormN: boolean | string;
  isStocksUpdated: boolean | string;
  isStocksMaintainedGradeWise: boolean | string;
  dealerSourceAndInvoice: boolean | string;
  stocksRegisterCertified: boolean | string;
  samplesInspection?: SampleInspection[];
  cumulativeSamples: number;
  nonStandardSamples: number;
  stocksDetainedSeized: StockSeized[];
  actionOfRectifiableOffences: string;
  actionOfNonRectifiableOffences: string;
  anyPendingCases: AnyPendingCases;
  stockRegisterRemarks?: string;
  encloseDetails?: string;
  isSigned?: boolean;
  siteLocation?: string;
}

export interface SampleInspection {
  category: string;
  gradeAndComposition: string[];
  noOfSamples: string;
}

export interface Stocks {
  category: string;
  gradeAndComposition: string[];
  value: string;
  units: string;
  reasons: string;
}

export interface GodownInspectionReport {
  id: string;
  address: Address;
  plinthArea: string;
  isOtherFertilizers: boolean | string;
  isSuitabletoStore: boolean | string;
  isFertilizerPertains: boolean | string;
  plinthAreaPhoto: Document;
  additionalInfo?: string;
  godownLocation: string;
  isSigned: boolean
}

export interface WeightBag {
  nameOfWeightBag: string;
  avgWeight: string;
}

export interface GroundAndEPOsBalance {
  category: string;
  gradeAndComposition: string;
  manufactureCompany: string;
  eposBalance: string;
  bookBalance: string;
  actualBalance: string;
  remarks?: string;
}

export interface StockSeized {
  category: string;
  gradeAndComposition: string[];
  source: string;
  quantity: string;
  value: string;
}
