import { ChallanDetails } from '../../../additionalInterfaces/challanDetails.interface';
import { ConvictedDetails } from '../../../additionalInterfaces/convicted.interface';
import { FirmDetails } from '../../../additionalInterfaces/firmDetails.interface';
import { GermplasmDetails } from '../../../additionalInterfaces/germplasmDetails.interface';
import { NonNotifiedVarieties } from '../../../additionalInterfaces/nonNotifiedVarieties.interface';
import { RandDPersonnalDetails } from '../../../additionalInterfaces/rdPersonalDetails.interface';
import { RandDPersonnalFacilities } from '../../../additionalInterfaces/rdPersonalFacilities.interface';
// import { SeedMulitplicationFarm } from "../../../additionalInterfaces/seedMultiplicationFarm.interface";
// import { SeedProcessingRegistration } from "../../../additionalInterfaces/seedsProcessingRegistration.interface";
import {
  ProcessingAddressDetails,
  RandDFarmDetails,
  SeedsBreederDetails,
} from '../../../additionalInterfaces/seedsShared.interface';
// import { SeedsTestingLaboratories } from "../../../additionalInterfaces/seedsTestingLaboratories.interface";
import { Address } from '../../../address/address.interface';
import { Applicant } from '../../../applicant/Applicant.interface';
import { Document } from '../../../document/document.interface';
import { RequiredDocumentsForBoth } from '../../../document/requiredDocuments.interface';
import { Kind } from '../../../kind/kind.interface';
import { SeedsPersonResponsible } from '../../../person/person.interface';

export interface SeedsStateBothFormData {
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
  challanDetails: ChallanDetails;
  notifiedKinds: Kind[];
  requiredDocumenetsForBoth: RequiredDocumentsForBoth;
  snapShot: Document;
  licenseDoc?: Document;
  eSigned?: boolean;
  remarks?: string;
  legacyId?: string;
  isLegacyLicense?: boolean;
  isFirstRenewal?: boolean;
}
