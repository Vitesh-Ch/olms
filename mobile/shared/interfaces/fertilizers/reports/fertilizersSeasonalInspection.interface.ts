import { ApplicationStageStatus } from "../../../utilities/enum/applicationStageStatus";
import { Document } from "../../document/document.interface";
import { DiversionDetails, OtherContraventions } from "./wholesaleRetailSeasonalInspection.interface";

export interface FertilizersSeasonalInspectionReport {
  dealerDisplayedLicense?: boolean | 'NA';
  isGodownSuitableForFertilizersStorage?: boolean | 'NA';
  listOfProductsManufacturing?: ProductManufacturingDetails[];
  rawMaterialsPurchasedDetails?: RawMaterialDetails[];
  isRawMaterialRegister?: boolean | 'NA';
  isFinishedGoodsRegister?: boolean | 'NA';
  isLabAnalysisRegister?: boolean | 'NA';
  isDispatchRegister?: boolean | 'NA';
  isStockRegisterFormN?: boolean | 'NA';
  groundBalancesTallied?: boolean | 'NA';
  groundBalanceDetails?: GroundBalanceDetails[];
  stockReportDocument?: Document;
  didStockRegisterCertified?: boolean | 'NA';
  isRequiredEquipmentAvailable?: boolean | 'NA';
  samplesDrawnDuringInspection?: number;
  productionOfDenotifiedNPK?: ProductionDenotifiedNPKContravention;
  productionOfFertilizersNotInLicense?: ProductionNotInLicenseContravention;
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
  | 'Manufacturing F'
  | 'Manufacturing A2'
  | 'Both';

export type DetentionSeizureType = 'Detention' | 'Seizure';

export interface ProductManufacturingDetails {
  category?: string;
  grade?: string;
  productionCapacityMTs?: string;
  totalQtyProducedPreviousYearMTs?: string;
  overallQtySoldPreviousYearMTs?: string;
  totalQtySoldAPPreviousYearMTs?: string;
  totalQtyProducedCurrentYearMTs?: string;
  overallQtySoldCurrentYearMTs?: string;
  totalQtySoldAPCurrentYearMTs?: string;
}

export interface RawMaterialDetails {
  category?: string;
  nameOfRawMaterial?: string;
  openingBalanceAsOn01AprilMTs?: string;
  rawMaterialProcuredFrom01AprilMTs?: string;
  totalAvailabilityMTs?: string;
  rawMaterialConsumedMTs?: string;
  balanceAvailableAsOnDateMTs?: string;
}

export interface GroundBalanceDetails {
  category?: string;
  grade?: string;
  groundBalanceMTs?: string;
  balanceAsPerStockRegisterMTs?: string;
  differenceOfStocksMTs?: string;
  stockReportDocument?: Document;
}

export interface ProductionDenotifiedNPKContravention {
  isProductionOfDenotifiedNPK: boolean | 'NA';
  contraventionDetails?: DiversionDetails[];
}

export interface ProductionNotInLicenseContravention {
  isProductionNotInLicense: boolean | 'NA';
  contraventionDetails?: DiversionDetails[];
}

export interface MfgInspectionOneDataItem {
  sNo: number;
  category: string;
  grade: string;
  district: string;
  mfgUnitName: string;
  address: string;
  productionDetails: {
    previousYear: string;
    currentYear: string;
  };
  overallSaleDetails: {
    previousYear: string;
    currentYear: string;
  };
  saleInAPState: {
    previousYear: string;
    currentYear: string;
  };
}

export type MfgInspectionOneReport = {
  reportData: MfgInspectionOneDataItem[];
  totalCount: number;
};

