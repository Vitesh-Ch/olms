import { ChallanDetails } from '../../additionalInterfaces/challanDetails.interface';
import { Document } from '../../document/document.interface';
import { FirmDetails } from '../../additionalInterfaces/firmDetails.interface';
import { Address } from '../../address/address.interface';
import { Applicant } from '../../applicant/Applicant.interface';
import { RandDPersonnalDetails } from '../../additionalInterfaces/rdPersonalDetails.interface';
import { RandDFarmDetails } from '../../additionalInterfaces/seedsShared.interface';
import { ProcessingAddressDetails } from '../../additionalInterfaces/seedsShared.interface';
import { SeedsPersonResponsible } from '../../person/person.interface';
import { Kind } from '../../additionalInterfaces/notifiedKind.interface';
import { NonNotifiedVarieties } from '../../additionalInterfaces/nonNotifiedVarieties.interface';

export interface SeedsRenewalApplication {
  id?: string;
  formData: SeedsRenewalFormData;
  challanDetails: ChallanDetails;
  snapShot?: Document;
}

export interface SeedsRenewalFormData {
  applicantDetails: Applicant;
  postalAddress: Address;
  firmDetails: FirmDetails;
  saleAddress: Address;
  storageAddresses: Address[];
  processingAddresses: ProcessingAddressDetails[];
  rdPersonalDetails: RandDPersonnalDetails;
  rAndDFarm: RandDFarmDetails[];
  requiredDocsForDistrict?: RenewalDistrictDocs;
  requiredDocsForState?: StateRenewalDocs;
  isVerified?: boolean;
  responsiblePersons: SeedsPersonResponsible[];
  legacyId?: string;
  isLegacyLicense?: boolean;
  isFirstRenewal?: boolean;
  notifiedKinds?: Kind[];
  nonNotifiedVarieties?: NonNotifiedVarieties[];
}

export interface RenewalDistrictDocs {
  applicationInFormB?: Document[];
  requestLetter?: Document[];
  applicationInFormC?: Document[];
  proofOfOwnership?: Document[];
  legalCorrespondenceBioData?: Document[];
  dayToDayActivities?: Document[];
  selfDeclaration?: Document[];
  sourceCertificate?: Document[];
  formC?: Document[];
  otherDocs?: Document[];
  originalLicense?: Document[];
  seedSale?: Document[];
  rentalPremises?: Document[];
  selfCertified?: Document[];
}

export interface StateRenewalDocs {
  requestLetterOfTheFirm?: Document[];
  formC?: Document[];
  applicationInFormC?: Document[];
  originalSeedLicense?: Document[];
  latestFormD?: Document[];
  seedSales?: Document[];
  nonConvictionCertificate?: Document[];
  rentalPremises?: Document[];
  proofOfOwnership?: Document[];
  validRandDCertificate?: Document[];
  RandDFacilities?: Document[];
  validLeaseAgreement?: Document[];
  legalCorrespondenceBioData?: Document[];
  authorizedSignatoryNomination?: Document[];
  selfDeclaration?: Document[];
  proofOfOwnershipOrLease?: Document[];
  processingFacilityDetails?: Document[];
  seedProductionPlan?: Document[];
  districtWiseMarketPlan?: Document[];
  purchaseBillsForSeeds?: Document[];
  inspectionReport?: Document[];
  otherDocs?: Document[];
}
