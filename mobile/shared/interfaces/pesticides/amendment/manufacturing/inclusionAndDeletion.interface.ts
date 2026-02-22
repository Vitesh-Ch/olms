import { Address } from '../../../address/address.interface';
import { Document } from '../../../document/document.interface';
import { CibrcDetails } from '../../cibrcDeatils.interface';
import { Qualification } from '../../qualification.interface';

export interface InclusionOfStorageStockPoint {
  existingPremisesAddress?: Address[];
  proposedStorageAddress: Address[];
  requiredDocs: RequiredDocsForStorageStockPoint;
}

export interface DeletionOfStorageStockPoint {
  indexesOfStorageAddressToBeDeleted?: number[] | undefined;
  existedStorageAddress: Address[];
  requiredDocs: RequiredDocsForStorageStockPoint;
}

export interface InclusionOfInsecticidePesticideFormulation {
  proposedPesticideFormulation: CibrcDetails[];
  existingManufacturing: boolean;
  requiredDocs: RequiredDocsForPesticideFormulationOrTechnical;
}

export interface DeletionOfInsecticidePesticideFormulation {
  existedPesticideFormulation: CibrcDetails[];
  existingManufacturing: boolean;
  requiredDocs: RequiredDocsForPesticideFormulationOrTechnical;
}

export interface InclusionOfInsecticidePesticideTechnical {
  proposedPesticideTechnicals: CibrcDetails[];
  existingManufacturing: boolean;
  requiredDocs: RequiredDocsForPesticideFormulationOrTechnical;
}

export interface DeletionOfInsecticidePesticideTechnical {
  existedPesticideFormulation: CibrcDetails[];
  existingManufacturing: boolean;
  requiredDocs: RequiredDocsForPesticideFormulationOrTechnical;
}

export interface InclusionOrDeletionOfChemist {
  indexesOfChemistToBeDeleted?: number[];
  chemistDetails: Qualification[];
  existingChemist: Qualification[];
  requestLetter?: Document[];
}

// export interface DeletionChemist {
//   existingChemist: ProposedChemitDetails[];
// }

export interface InclusionOfResponsibleAndLegalPerson {
  proposedResponsibleAndLegalPerson: Qualification[];
  requiredDocs: RequiredDocsForResponsiblePerson;
}

export interface DeletionOfResponsibleAndLegalPerson {
  indexesOfResponsiblePersonToBeDeleted?: number[];
  existedPersonResponsiblePerson: Qualification[];
  requiredDocs: RequiredDocsForResponsiblePerson;
}

export interface DeletionOfResponsiblePerson {
  existedPersonResponsiblePerson: Qualification[];
  requiredDocs: RequiredDocsForResponsiblePerson;
}

// export interface ProposedChemitDetails {

// }

export interface RequiredDocsForResponsiblePerson {
  copyOfAuthorisationLetter?: Document[];
  copyOfManufacturingLicense?: Document[];
  requestLetter: Document[];
}

export interface RequiredDocsForChemist {
  uploadChemistPhoto: Document[];
  authorizationLetter: Document[];
  bioDataOfChemist: Document[];
  qualificationCertificate: Document[];
  affidavitChemist: Document[];
  copyOfAadharCard: Document[];
  requestLetter: Document[];
}

export interface RequiredDocsForStorageStockPoint {
  ownershipCertificate: Document[];
  proposedStorageStock: Document[];
  copyOfLicense: Document[];
  requestLetter: Document[];
}

export interface RequiredDocsForPesticideFormulationOrTechnical {
  copyOfManufacturingLicense: Document[];
  copyOfFormII: Document[];
  feeForEachProduct?: Document[];
  attestedCopiesOfCIBRC: Document[];
  consentLetter: Document[];
  authorizationLetter: Document[];
  affidavit: Document[];
  undertakingOfMD: Document[];
  additionalFactory: Document[];
  changeOfCompany: Document[];
  requestLetter?: Document[];
}

export interface ResponsiblePerson {
  nameOfPerson?: string;
  designation?: string;
  qualification?: string;
  experience?: string;
}
