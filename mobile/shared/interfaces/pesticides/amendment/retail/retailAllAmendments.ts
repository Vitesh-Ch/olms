import { Address } from '../../../address/address.interface';
import { Document } from '../../../document/document.interface';
import { SalePointAddress } from '../../commericalNonFumigation/nonFumigationFormData.interface';
import { InsecticideAddress } from '../../insecticide/insecticideAddress.interface';
import { InsecticideFirmDetails } from '../../insecticide/insecticideFirmDetails.interface';
import { InsecticideResponsiblePersonDetails } from '../../insecticide/insecticideResponciblePersonDetails.interface';

export interface ChangeOfFirmName {
  existingFirmDetails?: InsecticideFirmDetails;
  // existingFirmAddress?: Address;
  proposedFirmDetails: InsecticideFirmDetails;
  // proposedFirmAddress?: Address;
  requiredDocs: RequiredDocsForChangeOfFirmName;
}

export interface ChangeOfOwnership {
  proposedOwnerShipDetails: InsecticideFirmDetails;
  existingOwnerShipDetails?: InsecticideFirmDetails;
  // proposedConcernAddress?: Address;
  // existingConcernAddress?: Address;
  requiredDocs: RequiredDocsForChangeOfOwnership;
}

export interface ChangeOfSalePoint {
  existingSalePointAddress?: SalePointAddress;
  proposedSalePointAddress: SalePointAddress;
  situatedInResidentialArea: boolean;
  foodArticlesInAbovePremises: boolean;
  requiredDocs: RequiredDocsChangeOfSalePoint;
}
export interface ChangeOfGodown {
  indexToBeDeleted: number;
  existingGodownAddress: string;
  proposedGodownAddress: InsecticideAddress[];
  requiredDocs: RequiredDocsChangeOfSalePoint;
}
export interface ChangeOfResponsiblePerson {
  indexesOfPersonToBeChanged?: number[];
  existingPerson?: InsecticideResponsiblePersonDetails[];
  proposedPerson: InsecticideResponsiblePersonDetails[];
  // qualificationCertificate: Document[];
  requiredDocs: RequiredDocsOfResponsiblePerson;
}

export interface AdditionGodown {
  godownAddress: InsecticideAddress[];
  requiredDocs: RequiredDocsForAdditionGodown;
}

export interface DeletionOfGodown {
  indexesOfGodownToBeDeleted?: number[];
  chosenGodownAddress: string;
  existingGodownAdress: InsecticideAddress[];
  requiredDocs: RequiredDocsForAdditionGodown;
}

export interface DeletionOfSalePoint {
  existingSalePointAddress?: Address;
  requiredDocs: RequiredDocsForDeletionOfSalePoint;
}

// export interface GodownAddress{
//     godownAddress: Address;
//     situatedInResidentialArea: boole
// an;
//     foodArticlesInAbovePremises: boolean;
//     godownPhoto: Document[];
// }
export interface CancellationAndSurrenderOfLicense {
  requiredDocs: RequiredDocsForSurrenderLicense;
}

export interface RentalAgreement {
  requiredDocs: RequiredDocsRentalAgreement;
  addressType?: 'SALE_POINT' | 'GODOWN';
  salePointExtension?: {
    leaseDate: Date;
  };
  godownExtension?: {
    godownIndex: number;
    leaseDate: Date;
  }[];
}

// Documents required for each amendment type

export interface RequiredDocsForChangeOfFirmName {
  formII: Document[];
  affidivateFirm: Document[];
  ownershipDoc: Document[];
}

export interface RequiredDocsOfResponsiblePerson {
  formII: Document[];
  affidivateFirm: Document[];
  bioDataOfPerson: Document[];
}

export interface RequiredDocsForChangeOfOwnership {
  formII: Document[];
  affidivateFirm: Document[];
  autherizationDocument: Document[];
}

export interface RequiredDocsChangeOfSalePoint {
  formII: Document[];
  affidivateFirm: Document[];
  ownershipDoc: Document[];
}

export interface RequiredDocsForAdditionGodown {
  formII: Document[];
  affidivateFirm: Document[];
  ownershipDoc: Document[];
}
export interface RequiredDocsForSurrenderLicense {
  formII: Document[];
  affidivateFirm: Document[];
  originalLicense: Document[];
}
export interface RequiredDocsRentalAgreement {
  copyOfRentalAgreement: Document[];
  originalLicense: Document[];
}
export interface RequiredDocsForDeletionOfSalePoint {
  formII: Document[];
  affidivateFirm: Document[];
  ownershipDoc: Document[];
}
