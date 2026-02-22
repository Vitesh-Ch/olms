import { Document } from '../../document/document.interface';
import { Address } from '../../address/address.interface';
import { NonNotifiedVarieties } from '../../additionalInterfaces/nonNotifiedVarieties.interface';
import { Person } from '../../person/person.interface';
import { ChallanDetails } from '../../additionalInterfaces/challanDetails.interface';
import { RandDPersonnalDetails } from '../../additionalInterfaces/rdPersonalDetails.interface';
import { RandDPersonnalFacilities } from '../../additionalInterfaces/rdPersonalFacilities.interface';
import { GermplasmDetails } from '../../additionalInterfaces/germplasmDetails.interface';
import { Kind } from '../../additionalInterfaces/notifiedKind.interface';
import {
  ProcessingAddressDetails,
  RandDFarmDetails,
  SeedsBreederDetails,
} from '../../additionalInterfaces/seedsShared.interface';
import { FirmCapacity } from '../../../utilities/enum/firmCapacity';
import { FirmType } from '../../../utilities/enum/firmType';

export interface StateAmendmentType {
  firmType: string;
  inclusionOfNewlyImportedVarieties: InclusionOfNewlyImportedVarieties;
  inclusionOfNonNotifiedVarietiesForSale: InclusionOfNonNotifiedVarietiesForSale;
  inclusionOfBothNotifiedNonNotifiedVarieties: InclusionOfBothNotifiedNonNotifiedVarities;
  inclusionOfNotifiedVarietiesForSale: InclusionOfNotifiedVarietiesForSale;
  inclusionOfTransgenicVarieties: string;
  inclusionOfProcessingUnit: ProcessingUnitInclusion;
  changeOfPersonResponsible: ChangeResponsiblePerson;
  changeOfFirmName: ChangeOfFirmName;
  changeOfFirmSaleAddress: ChangeOfFirmSaleAddress;
  inclusionOfStorageUnit: InclusionOfStorageUnitType;
  deletionOfStorageUnit: DeletionOfStorageUnit;
  purchaseOfTheFirm: PurchaseOfTheFirm;
  requestCancellationOfLicense: CancelLicenseReqDocs;
  challanDetails: ChallanDetails;
  snapShot?: Document;
}

export interface DistrictAmendmentType {
  firmType: string;
  changeOfFirmName: ChangeOfFirmName;
  changeOfFirmSaleAddress: ChangeOfFirmSaleAddress;
  inclusionOfStorageUnit: InclusionOfStorageUnitType;
  deletionOfStorageUnit: DeletionOfStorageUnit;
  changeOfPersonResponsible: ChangeResponsiblePerson;
  purchaseOfTheFirm: PurchaseOfTheFirm;
  requestCancellationOfLicense: CancelLicenseReqDocs;
  challanDetails: ChallanDetails;
  snapShot?: Document;
}
export interface ChangeOfFirmName {
  oldFirmName: string;
  firmName: string;
  requiredDocs: RequiredDocsForChangeOfFirmName;
  firmCapacity?: FirmCapacity;
  firmType?: FirmType;
  otherCapacity?: string;
  emailID?: string;
}

export interface RequiredDocsForChangeOfFirmName {
  requestLetter: Document[];
  originalSeedLicense: Document[];
  affidavit: Document[];
  declarationOfManagementChange: Document[];
  certificateOfIncorporation?: Document[];
  firmTypeDocuments: Document[];
  selfCertifiedNonConvictionCertificate: Document[];
  latestFormD: Document[];
  otherRelevantDocuments?: Document[];
}
export interface ChangeOfFirmSaleAddress {
  oldAddress: Address;
  address: Address;
  requiredDocs: DocsForFirmSaleAddressChange;
}
export interface DocsForFirmSaleAddressChange {
  requestLetter: Document[];
  originalSeedLicense: Document[];
  affidavit: Document[];
  selfCertified: Document[];
  leaseAgreement: Document[];
  latestFormD: Document[];
  otherDocuments?: Document[];
}

export interface DeletionOfStorageUnit {
  addresses: Address[];
  requiredDocs: RequiredDocsForDeletionOfStorageAddress;
}

export interface RequiredDocsForDeletionOfStorageAddress {
  requestLetter: Document[];
  originalSeedLicense: Document[];
  validLeaseAgreement: Document[];
  selfDeclarationAuthorized: Document[];
  selfCertifiedNonConvictionCertificate: Document[];
  latestFormD: Document[];
  otherRelevantDocuments?: Document[];
}
export interface InclusionOfStorageUnitType {
  oldStorageAddresses?: Address[];
  storageAddresses: Address[];
  requiredDocs: RequiredDocsForInclusionOfStorageUnit;
}
export interface RequiredDocsForInclusionOfStorageUnit {
  requestLetter: Document[];
  originalSeedLicense: Document[];
  latestFormD: Document[];
  selfCertifiedNonConvictionCertificate: Document[];
  validLeaseNonJudicialStamp: Document[];
  otherRelevantDocuments?: Document[];
  detailsOfProcessing?: Document[];
}

export interface SelectedCropAndVariety {
  crop: string;
  variety: string;
}
export interface PurchaseOrTakeoverOfFirmDocs {
  requestLetterOfTheFirm: Document[];
  originalCSLs: Document[];
  registeredDocumentOfMerger: Document[];
  certificateIssuedByRegistrar: Document[];
  transferAgreement: Document[];
  letterOfBindingOver: Document[];
  selfCertifiedNonConvictionCertificate: Document[];
  latestFormD: Document[];
  otherRelevantDocuments?: Document[];
}

export interface PurchaseOfTheFirm {
  selectedLicense: string;
  selectedCropsAndVarieties: SelectedCropAndVariety[];
  requiredDocs: PurchaseOrTakeoverOfFirmDocs;
}

export interface CancelLicenseReqDocs {
  requestLetter: Document[];
  originalSeedLicense: Document[];
  nonConvictionCertificate: Document[];
}

export interface InclusionOfNotifiedVarietiesForSale {
  oldNotifiedKinds?: Kind[];
  notifiedKinds: Kind[];
  requiredDocs: RequiredDocsForNotifiedVarieties;
}

export interface RequiredDocsForNotifiedVarieties {
  requestLetter: Document[];
  originalSeedLicense: Document[];
  nonConvitionCertificate: Document[];
  latestFormD: Document[];
  seedProductionPlan: Document[];
  districtMarketPlan: Document[];
  purchaseBills: Document[];
  otherDocs: Document[];
}

export interface InclusionOfNonNotifiedVarietiesForSale {
  oldNonNotifiedVarieties?: NonNotifiedVarieties[];
  nonNotifiedVarieties: NonNotifiedVarieties[];
  rdPersonalDetails: RandDPersonnalDetails;
  rdPersonalFacilities: RandDPersonnalFacilities;
  rdGermplasmDetails: GermplasmDetails[];
  // rdSeedMultiplicationFarm: SeedMulitplicationFarm[];
  // growOutTestingFarmDetails: SeedMulitplicationFarm[];
  rAndDFarm: RandDFarmDetails[];
  // researchFarm: SeedMulitplicationFarm[];
  // seedProcessingRegistration: SeedProcessingRegistration[];
  seedTestingLaboratories: boolean;
  // seedTestingLaboratories: SeedsTestingLaboratories[];
  detailedRDFacilitiesDoc?: Document;
  breederDetails: SeedsBreederDetails[];
  nonNotifiedRequiredDocuments: RequiredDocsForNonNotifiedVarieties;
}

export interface RequiredDocsForNonNotifiedVarieties {
  requestLetter: Document[];
  originalSeedLicense: Document[];
  nonConvitionCertificate?: Document[];
  selfCertified: Document[];
  latestFormD?: Document[];
  morphologicalCharacters?: Document[];
  germplasmInfo?: Document[];
  yeildEvaluation?: Document[];
  evaluationReports?: Document[];
  farmerDetails: Document[];
  marketplan?: Document[];
  otherDocs: Document[];
  seedProductionPlan?: Document[];
}

export interface InclusionOfBothNotifiedNonNotifiedVarities {
  oldNotifiedKinds?: Kind[];
  oldNonNotifiedVarieties?: NonNotifiedVarieties[];
  notifiedKinds: Kind[];
  nonNotifiedVarieties: NonNotifiedVarieties[];
  rdPersonalDetails: RandDPersonnalDetails;
  rdPersonalFacilities: RandDPersonnalFacilities;
  rdGermplasmDetails: GermplasmDetails[];
  // rdSeedMultiplicationFarm: SeedMulitplicationFarm[];
  // growOutTestingFarmDetails: SeedMulitplicationFarm[];
  rAndDFarm: RandDFarmDetails[];
  // researchFarm: SeedMulitplicationFarm[];
  // seedProcessingRegistration: SeedProcessingRegistration[];
  seedTestingLaboratories: boolean;
  // seedTestingLaboratories: SeedsTestingLaboratories[];
  detailedRDFacilitiesDoc?: Document;
  breederDetails: SeedsBreederDetails[];
  requiredDocumenetsForBoth: RequiredDocsForBothVarieties;
}

export interface RequiredDocsForBothVarieties {
  requestLetter: Document[];
  originalSeedLicense: Document[];
  nonConvitionCertificate: Document[];
  latestFormD: Document[];
  purchaseBills: Document[];
  otherDocs: Document[];
  morphologicalCharacters?: Document[];
  germplasmInfo?: Document[];
  yeildEvaluation?: Document[];
  evaluationReports?: Document[];
  farmerDetails: Document[];
  marketplan: Document[];
}

export interface ProcessingUnitInclusion {
  oldProcessingAddresses?: ProcessingAddressDetails[];
  addresses: ProcessingAddressDetails[];
  requiredDocs: RequiredDocsForProcessingUnit;
}
export interface RequiredDocsForProcessingUnit {
  requestLetter: Document[];
  originalSeedLicense: Document[];
  leaseAgreementNonJudicialStamp: Document[];
  detailsOfProcessingfacility: Document[];
  selfCertifiedNonConvictionCertificate: Document[];
  latestFormD: Document[];
  otherRelevantDocuments?: Document[];
}
export interface ChangeResponsiblePerson {
  oldPerson: Person[];
  newPerson: Person[];
  requiredDocs: ResponsiblePersonChangeDocs;
}

export interface ResponsiblePersonChangeDocs {
  requestLetter: Document[];
  originalSeedLicense: Document[];
  bioDataPerson: Document[];
  nomination: Document[];
  nonConvitionCertificate: Document[];
  latestFormD: Document[];
  otherRelevantDocuments?: Document[];
  both?: Document[];
}

export interface InclusionOfNewlyImportedVarieties {
  oldNonNotifiedVarieties?: NonNotifiedVarieties[];
  nonNotifiedVarieties: NonNotifiedVarieties[];
  rdPersonalDetails: RandDPersonnalDetails;
  rdPersonalFacilities: RandDPersonnalFacilities;
  rdGermplasmDetails: GermplasmDetails[];
  // rdSeedMultiplicationFarm: SeedMulitplicationFarm[];
  // growOutTestingFarmDetails: SeedMulitplicationFarm[];
  rAndDFarm: RandDFarmDetails[];
  // researchFarm: SeedMulitplicationFarm[];
  // seedProcessingRegistration: SeedProcessingRegistration[];
  seedTestingLaboratories: boolean;
  // seedTestingLaboratories: SeedsTestingLaboratories[];
  detailedRDFacilitiesDoc?: Document;
  breederDetails: SeedsBreederDetails[];
  newlyImportedRequiredDocuments: RequiredDocsForNewlyImported;
  challanDetails?: ChallanDetails;
}
export interface RequiredDocsForNewlyImported {
  requestLetter: Document[];
  originalSeedLicense: Document[];
  selfCertifiedNonConvictionCertificate: Document[];
  latestFormD: Document[];
  morphologicalCharactersAndAttributes?: Document[];
  seedProductionPlan: Document[];
  marketPlan: Document[];
  multiLocationTrialData?: Document[];
  foreignCompanyAgreementAndQualityCert: Document[];
  quarantineOrPhytosanitaryCertificate: Document[];
  importPermit: Document[];
  otherRelevantDocuments?: Document[];
}
