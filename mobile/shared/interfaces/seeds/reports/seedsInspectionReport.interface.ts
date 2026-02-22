import { ApplicationStageStatus } from '../../../utilities/enum/applicationStageStatus';
import { Type } from '../../../utilities/enum/type';
import { Address } from '../../address/address.interface';
import { Document } from '../../document/document.interface';

export interface SeedsInspectionReport {
  nameOfInspector: string;
  headQuarters: string;
  dateOfInspection?: Date;
  firmName: string;
  firmAddress: Address;
  applicationType?: Type;
  licenseNumber?: string;
  validity?: Date;
  saleInspectionDetails?: AddressInspectionReport;
  storageInspectionDetails?: AddressInspectionReport[];
  processingInspectionDetails?: AddressInspectionReport[];
  inspectionReportDoc?: Document;
  inspectionStatus?: ApplicationStageStatus;
  sameSaleStorageProcessingDetails?: AddressInspectionReport;
}



export interface AddressInspectionReport {
  siteAddress: Address;
  sitePhoto: Document;
  nameBoard: string;
  stockBoard: string;
  usedForSale: string;
  space: string;
  ventilation: string;
  ifProcessAndPacking: string;
  processingMachinery: string;
  apsscaRegNo: string;
  apsscaValidity?: Date;
  stockRegisters: string;
  cashOrCredit: string;
  packingPremises: string;
  formD: string;
  underSuspension: string;
  anyCases: string;
  history: string;
  recommendation?: string;
  specificRecommendations: string;
}
