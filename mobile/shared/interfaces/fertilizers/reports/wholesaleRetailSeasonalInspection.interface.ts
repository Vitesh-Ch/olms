import { ApplicationStageStatus } from "../../../utilities/enum/applicationStageStatus";
import { Document } from "../../document/document.interface";

export interface WholesaleRetailSeasonalInspectionReport {
  dealerDisplayedLicenseCopy?: boolean | 'NA';
  isGodownSuitableForFertilizersStorage?: boolean | 'NA';
  checkStockRegistersMaintainedInFormN?: boolean | 'NA';
  isDealerIssuingInvoiceInFormM?: boolean | 'NA';
  isFormMContainsLicenseNumber?: boolean | 'NA';
  areStocksUpdatedAsOnDate?: boolean | 'NA';
  whetherGroundBalancesTalliedWithStockRegisterAndEPos?: string;
  areStocksMaintainedGradeWiseCompanyWise?: boolean | 'NA';
  isDealerEnteringSourceAndInvoiceNumber?: boolean | 'NA';
  didStockRegisterCertified?: boolean | 'NA';
  samplesDrawnDuringInspection?: number;
  diversion?: DiversionContravention;
  excessMRPBlackMarketing?: DetentionSeizureDiversionDetails;
  hoarding?: DetentionSeizureDiversionDetails;
  tagging?: DetentionSeizureDiversionDetails;
  spuriousFertilizers?: DetentionSeizureDiversionDetails;
  otherContraventions?: OtherContraventions;
  remarksOfFertilizerInspector?: string;
  inspectionStatus?: ApplicationStageStatus;
  fertilizerInspectionDocs?: Document[];
  photoAndLocationUpload?: {
    photo?: Document;
    latitude?: number;
    longitude?: number;
  };
  seasonalInpsectionDoc?: Document
  isAddMoreDisabled?: boolean
}

export type NatureOfLicense =
  | 'State Wholesale'
  | 'District Wholesale'
  | 'Divisional Wholesale'
  | 'Retail';

export type DetentionSeizureType = 'Detention' | 'Seizure';

export interface DiversionContravention {
  isRequired: boolean | 'NA';
  diversionToOtherStates?: DiversionDetails[];
  diversionToNonAgriculturalPurpose?: DiversionDetails[];
}

export interface WhetherLicenseDetails {
  isRequired?: boolean | 'NA';
  briefDetails?: string;
  relevantDocuments?: Document[];
}

export interface DiversionDetails {
  detentionSeizure?: DetentionSeizureType;
  category?: string;
  grade?: string;
  quantityInMTs?: string;
  valueInLakhs?: string;
  whetherSCNIssued?: WhetherLicenseDetails;
  whether6ACaseFiled?: WhetherLicenseDetails;
  whetherFIRCaseFiled?: WhetherLicenseDetails;
  whetherLicenseSuspended?: WhetherLicenseDetails;
  whetherLicenseCancelled?: WhetherLicenseDetails;
  remarks?: string;
}

export interface DetentionSeizureDiversionDetails {
  isRequired: boolean | 'NA';
  detentionSeizureDetails?: DiversionDetails[];
}

export interface OtherContraventions {
  isOtherContraventions?: boolean | 'NA';
  anyOtherContraventionNoticed?: string;
  contraventionDetails?: DiversionDetails[];
}

export interface ClassificationCount {
  manufacturing: boolean;
  wholesale: boolean;
  retail: boolean;
  total: boolean;
}

export interface DiversionSummaryColumns {
  noOfShowCauseNoticesIssued: boolean;
  noOfLicensesSuspended: boolean;
  noOfLicensesCancelled: boolean;
  noOf6ACasesFiled: boolean;
  noOfFIRCasesRegistered: boolean;
  quantityOfFertilizersDetainedInMTs: boolean;
  valueOfTheDetainedStockInLakhs: boolean;
  quantityOfFertilizersSeizedInMTs: boolean;
  valueOfTheSeizedStockInLakhs: boolean;
}

export interface WholesaleRetailProformaOne {
  sNo: number;
  district: string;
  totalNumberOfOutlets: ClassificationCount;
  privateTargetForInspection: ClassificationCount;
  noOfOutletsInspected: ClassificationCount;
  pendingInspections: ClassificationCount;
  achievement: ClassificationCount;

  diversionToIndustrialPurpose: DiversionSummaryColumns;
  diversionToOtherStates: DiversionSummaryColumns;
  totalDiversion: DiversionSummaryColumns;

  excessMRPBlackMarketing: DiversionSummaryColumns;
  hoarding: DiversionSummaryColumns;
  taggingOfProducts: DiversionSummaryColumns;
  miscellaneousContraventions: DiversionSummaryColumns;

  grandTotal: DiversionSummaryColumns;
}

export interface WholesaleRetailProformaTwo {
  sNo: number;
  district: boolean;
  totalNoOfOutlets: boolean;
  totalNoOfInspections: boolean;
  actionTaken: DiversionSummaryColumns;
}

export interface WholesaleRetailProformaTwoDataItem {
  sNo: number;
  district: string;
  totalNoOfOutlets: number;
  totalNoOfInspections: number;
  noOfShowCauseNoticesIssued: number;
  noOfLicensesSuspended: number;
  noOfLicensesCancelled: number;
  noOf6ACasesFiled: number;
  noOfFIRCasesRegistered: number;
  quantityOfFertilizersDetainedInMTs: number;
  valueOfTheDetainedStockInLakhs: number;
  quantityOfFertilizersSeizedInMTs: number;
  valueOfTheSeizedStockInLakhs: number;
}

export interface WholesaleRetailProformaTwoReport {
  reportData: WholesaleRetailProformaTwoDataItem[];
  totalCount: number;
}


export interface Proforma3BaseDetails {
  sNo: number;
  nameOfFirm: boolean;
  village: boolean;
  mandal: boolean;
  licenseNumberAndValidity: boolean;
  contravention: boolean;
  quantityDetainedInMTs: boolean;
  valueDetainedInLakhs: boolean;
  quantitySeizedInMTs: boolean;
  valueSeizedInLakhs: boolean;
  remarks?: boolean;
}

export interface Proforma3SuspendedLicense extends Proforma3BaseDetails {
  status: boolean;
}

export interface Proforma3CancelledLicense extends Proforma3BaseDetails {
  status: boolean;
}

export interface Proforma3SixACase extends Proforma3BaseDetails {
  caseNumberAndDate: boolean;
  statusOfCase: boolean;
}

export interface Proforma3FIR extends Proforma3BaseDetails {
  firNumberAndDate: boolean;
  statusOfCase: boolean;
}

export interface WholesaleRetailProformaThree {
  suspendedLicenses?: Proforma3SuspendedLicense[];
  cancelledLicenses?: Proforma3CancelledLicense[];
  sixACases?: Proforma3SixACase[];
  firCases?: Proforma3FIR[];
  miscellaneous?: Proforma3BaseDetails[];
}


export interface Proforma3BaseDataItem {
  sNo?: number;
  nameOfFirm?: string;
  village?: string;
  mandal?: string;
  licenseNumberAndValidity?: string;
  contravention?: string;
  quantityDetainedInMTs?: number;
  valueDetainedInLakhs?: number;
  quantitySeizedInMTs?: number;
  valueSeizedInLakhs?: number;
  remarks?: string;
}

export interface Proforma3SuspendedLicenseItem extends Proforma3BaseDataItem {
  status?: string;
}

export interface Proforma3CancelledLicenseItem extends Proforma3BaseDataItem {
  status?: string;
}

export interface Proforma3SixACaseItem extends Proforma3BaseDataItem {
  caseNumberAndDate?: string;
  statusOfCase?: string;
}

export interface Proforma3FIRItem extends Proforma3BaseDataItem {
  firNumberAndDate?: string;
  statusOfCase?: string;
}

export interface WholesaleRetailProformaThreeReport {
  suspendedLicenses?: Proforma3SuspendedLicenseItem[];
  cancelledLicenses?: Proforma3CancelledLicenseItem[];
  sixACases?: Proforma3SixACaseItem[];
  firCases?: Proforma3FIRItem[];
  miscellaneous?: Proforma3BaseDataItem[];
  districtName?: string;
  totalCount?: number;
}

// ===== Proforma 1 Interfaces =====

/**
 * Classification count structure for Manufacturing, Wholesale, Retail, and Total
 */
export interface ClassificationCountData {
  manufacturing?: number;
  wholesale?: number;
  retail?: number;
  total?: number;
}

/**
 * Action taken summary data (9 columns used across multiple sections)
 */
export interface DiversionSummaryData {
  noOfShowCauseNoticesIssued?: number;
  noOfLicensesSuspended?: number;
  noOfLicensesCancelled?: number;
  noOf6ACasesFiled?: number;
  noOfFIRCasesRegistered?: number;
  quantityOfFertilizersDetainedInMTs?: number;
  valueOfTheDetainedStockInLakhs?: number;
  quantityOfFertilizersSeizedInMTs?: number;
  valueOfTheSeizedStockInLakhs?: number;
}

/**
 * Single row/district data item for Wholesale Retail Proforma 1
 */
export interface WholesaleRetailProformaOneDataItem {
  sNo?: number;
  district?: string;
  
  // Outlets Classification
  totalNumberOfOutlets?: ClassificationCountData;
  
  // Targets
  prorataTargetForInspection?: ClassificationCountData;
  
  // Inspected
  noOfOutletsInspected?: ClassificationCountData;
  
  // Pending
  pendingInspections?: ClassificationCountData;
  
  // Achievement (%)
  achievement?: ClassificationCountData;
  
  // Diversion Section
  diversionToIndustrialPurpose?: DiversionSummaryData;
  diversionToOtherStates?: DiversionSummaryData;
  totalDiversion?: DiversionSummaryData;
  
  // Other Contraventions
  excessMRPBlackMarketing?: DiversionSummaryData;
  hoarding?: DiversionSummaryData;
  taggingOfProducts?: DiversionSummaryData;
  miscellaneousContraventions?: DiversionSummaryData;
  
  // Grand Total
  grandTotal?: DiversionSummaryData;
}

/**
 * Wholesale Retail Proforma 1 Report Response
 */
export interface WholesaleRetailProformaOneReport {
  reportData: WholesaleRetailProformaOneDataItem[];
  totalCount: number;
}

