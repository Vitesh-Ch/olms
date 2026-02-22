import { Address } from '../../address/address.interface';
import { Applicant } from '../../applicant/Applicant.interface';
import { ConvictedDetails } from '../../additionalInterfaces/convicted.interface';
import { RequiredDocumentsForNonNotified } from '../../document/requiredDocuments.interface';
import { FirmDetails } from '../../additionalInterfaces/firmDetails.interface';
import { SeedsPersonResponsible } from '../../person/person.interface';
import { RandDPersonnalFacilities } from '../../additionalInterfaces/rdPersonalFacilities.interface';
import { RandDPersonnalDetails } from '../../additionalInterfaces/rdPersonalDetails.interface';
import { GermplasmDetails } from '../../additionalInterfaces/germplasmDetails.interface';
// import { SeedMulitplicationFarm } from "../../additionalInterfaces/seedMultiplicationFarm.interface";
import { NonNotifiedVarieties } from '../../additionalInterfaces/nonNotifiedVarieties.interface';
// import { SeedProcessingRegistration } from "../../additionalInterfaces/seedsProcessingRegistration.interface";
// import { SeedsTestingLaboratories } from "../../additionalInterfaces/seedsTestingLaboratories.interface";
import { ChallanDetails } from '../../additionalInterfaces/challanDetails.interface';
import { Document } from '../../document/document.interface';
import {
  ProcessingAddressDetails,
  RandDFarmDetails,
  SeedsBreederDetails,
} from '../../additionalInterfaces/seedsShared.interface';
import { Kind } from '../../additionalInterfaces/notifiedKind.interface';

export interface SeedsStateNonNotifiedFormData {
  applicantDetails: Applicant;
  postalAddress: Address;
  permanentAddress: Address;
  firmDetails: FirmDetails;
  saleAddress: Address;
  storageAddresses: Address[];
  processingAddresses: ProcessingAddressDetails[];
  convictedDetails: ConvictedDetails;
  responsiblePersons: SeedsPersonResponsible[];
  rdPersonalDetails: RandDPersonnalDetails;
  rdPersonalFacilities: RandDPersonnalFacilities;
  rdGermplasmDetails: GermplasmDetails[];
  notifiedKinds?: Kind[];
  // rdSeedMultiplicationFarm: SeedMulitplicationFarm[];
  // growOutTestingFarmDetails: SeedMulitplicationFarm[];
  rAndDFarm: RandDFarmDetails[];
  // researchFarm: SeedMulitplicationFarm[];
  // seedProcessingRegistration: SeedProcessingRegistration[];
  seedTestingLaboratories?: boolean;
  // seedTestingLaboratories: SeedsTestingLaboratories[];
  detailedRDFacilitiesDoc: Document;
  nonNotifiedVarieties: NonNotifiedVarieties[];
  breederDetails: SeedsBreederDetails[];
  nonNotifiedRequiredDocuments: RequiredDocumentsForNonNotified;
  challanDetails: ChallanDetails;
  snapShot: Document;
  licenseDoc?: Document;
  eSigned?: boolean;
  remarks?: string;
  legacyId?: string;
  isLegacyLicense?: boolean;
  isFirstRenewal?: boolean;
}
