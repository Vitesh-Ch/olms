import { ChallanDetails } from '../../additionalInterfaces/challanDetails.interface';
import { Address } from '../../address/address.interface';
import { Applicant } from '../../applicant/Applicant.interface';
import { Document } from '../../document/document.interface';
import { MarketerDetails } from '../amendment/manufacturing/inclusionOfMarketerLicenseFormulation';
import { SalePointAddress } from '../commericalNonFumigation/nonFumigationFormData.interface';
import { InsecticideAddress } from './insecticideAddress.interface';
import { InsecticideApplicantQualification } from './insecticideApplicantQualification.interface';
import { InsecticideFirmDetails } from './insecticideFirmDetails.interface';
import { InsecticidePartnerDetails } from './insecticidePartnerDetails.interface';
import { InsecticideRequiredDocs } from './insecticideRequiredDocs.interface';
import { InsecticideResponsiblePersonDetails } from './insecticideResponciblePersonDetails.interface';

export interface InsecticideFormData {
  applicantDetails: Applicant;
  applicantAddress: Address;
  insecticideFirmDetails: InsecticideFirmDetails;
  stockedAddress: InsecticideAddress;
  // exhibitedAddress: RetailAddress;
  // concernAddress: Address;
  insecticideApplicantQualification: InsecticideApplicantQualification;
  isPartnerDetails?: boolean 
  partnerDetails: InsecticidePartnerDetails[];
  insecticideResponsiblePerson: InsecticideResponsiblePersonDetails[]; // added array based on legacy
  salePointAddress: SalePointAddress;
  godownAddress: InsecticideAddress[];
  // pesticides: Pesticide[];
  challanDetails: ChallanDetails;
  insecticideRequiredDocs: InsecticideRequiredDocs;
  pdf?: Document;
  snapShot?: Document;
  marketerForLicenseDetails?: MarketerDetails[];
  licenseDoc?: Document;
  eSigned?: boolean;
  remarks?: string;
  legacyId?: string
}
