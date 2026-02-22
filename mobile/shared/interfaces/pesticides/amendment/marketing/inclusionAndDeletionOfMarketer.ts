import { Document } from '../../../document/document.interface';
import { ManufacturingUnitDetails } from '../../marketing/manufacturingUnitDetails.interface';

export interface PesticidesDetails {
  marketerPesticides: string[],
  tradename: string
}

export interface MarketerDetails {
    marketerName: string;
    marketerFirmAddress: string;
    marketerValidity?: string;
    marketerValidUpto?: Date;
    selectedMarketerPesticides?:PesticidesDetails[]
}

export interface ManufactureUnitMarketers {
  manufactureunit: string;
  marketerDetails: MarketerDetails[]
}

export interface MarketerRequiredDocs {
  requestLetter: Document[],
  copyOfLicense?: Document[];
  marketingEndorsement?: Document[];
  marketingAgreement?: Document[];
  pesticideLicence?: Document[];
  labelsOfOtherMarketers?: Document[];

}

export interface InclusionOfMarketers {
  proposedMarketers: ManufactureUnitMarketers[]
  requiredDocs: MarketerRequiredDocs
}

export interface DeletionOfMarketers {
  proposedDeletionMarketers: DeletionMarketersData[]
  requiredDocs: RequiredDocumentsForMarketer;
}

export interface MarketerPesticides {
  marketerName: string
  pesticidesDetails: PesticidesDetails[]
  unitName?: string
  unitLicense?: string
}

export interface InclusionOfMarketerPesticides {
  ownexisitingUnitData: ManufacturingUnitDetails[];
  otherexisitingUnitData: ManufacturingUnitDetails[];
   proposedMarketerPesticides: MarketerPesticides[];
}



export interface DeletionOfMarketerPesticides {
  ownexisitingUnitData: ManufacturingUnitDetails[]
  otherexisitingUnitData: ManufacturingUnitDetails[]
    unitName?: string
    unitLicense?: string
  // indexesToDeleteMarketer?: number[];
  // indexesToDeletePesticides?: number[]
  // chooseMarketer: string[];
  // chooseMarketerPesticides: string[]
  // requiredDocs: RequiredDocumentsForMarketer;
  proposedMarketersData: MarketersData[]
  requiredDocs: RequiredDocumentsForMarketer;
  
}

export interface MarketersData {
  marketerIndex: number;
  pesticidesIndex: number[]
}

export interface DeletionMarketersData {
  marketersIndex: number[];
  manufactureUnit: string;
}

export interface RequiredDocumentsForMarketer {
  manufacturingLicenseWithNOC?: Document[];
  letterRequesting?: Document[];
  copyOfPreviousMarketing?: Document[];
  copyOfNewMarketing?: Document[];
  affidavit?: Document[];
  newSpecimen?: Document[];
  requestLetter?: Document[];
  undertaking?: Document[];
  letterStating?: Document[];
  printedLabels?: Document[];
  monthlySale?: Document[];
  nonOffenseDeclaration?: Document[];
}
