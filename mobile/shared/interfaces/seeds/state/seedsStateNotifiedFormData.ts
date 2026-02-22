import { Address } from "../../address/address.interface";
import { Applicant } from "../../applicant/Applicant.interface";
import { ConvictedDetails } from "../../additionalInterfaces/convicted.interface";
import { RequiredDocumentsForNotified } from "../../document/requiredDocuments.interface";
import { FirmDetails } from "../../additionalInterfaces/firmDetails.interface";
import { SeedsPersonResponsible } from "../../person/person.interface";
import { ChallanDetails } from "../../additionalInterfaces/challanDetails.interface";
import { Kind } from "../../kind/kind.interface";
import { Document } from "../../document/document.interface";
import { ProcessingAddressDetails } from "../../additionalInterfaces/seedsShared.interface";
import { NonNotifiedVarieties } from "../../additionalInterfaces/nonNotifiedVarieties.interface";

export interface SeedsStateNotifiedFormData {
  applicantDetails: Applicant;
  postalAddress: Address;
  permanentAddress: Address;
  firmDetails: FirmDetails;
  saleAddress: Address;
  storageAddresses: Address[];
  processingAddresses: ProcessingAddressDetails[];
  convictedDetails: ConvictedDetails;
  responsiblePersons: SeedsPersonResponsible[];
  notifiedKinds: Kind[];
  nonNotifiedVarieties?: NonNotifiedVarieties[];
  challanDetails: ChallanDetails;
  notifiedRequiredDocuments: RequiredDocumentsForNotified;
  snapShot:Document;
  licenseDoc?: Document;
  eSigned?: boolean;
  remarks?: string;
  legacyId?: string;
  isLegacyLicense?: boolean;
  isFirstRenewal?: boolean
}