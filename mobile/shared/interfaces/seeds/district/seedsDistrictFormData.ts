import { Address } from '../../address/address.interface';
import { Applicant } from '../../applicant/Applicant.interface';
import { ConvictedDetails } from '../../additionalInterfaces/convicted.interface';
import { RequiredDocumentsForDistrict } from '../../document/requiredDocuments.interface';
import { FirmDetails } from '../../additionalInterfaces/firmDetails.interface';
import { SeedsPersonResponsible } from '../../person/person.interface';
import { SourceCertificate } from '../../additionalInterfaces/sourceCertificate.interface';
import { ChallanDetails } from '../../additionalInterfaces/challanDetails.interface';
import { Document } from '../../document/document.interface';
import { Kind } from '../../additionalInterfaces/notifiedKind.interface';
import { NonNotifiedVarieties } from '../../additionalInterfaces/nonNotifiedVarieties.interface';

export interface SeedsDistrictFormData {
  applicantDetails: Applicant;
  postalAddress: Address;
  permanentAddress: Address;
  firmDetails: FirmDetails;
  saleAddress: Address;
  storageAddresses: Address[];
  convictedDetails: ConvictedDetails;
  responsiblePersons: SeedsPersonResponsible[];
  sourceCertificateDetails: SourceCertificate[];
  challanDetails: ChallanDetails;
  requiredDocuments: RequiredDocumentsForDistrict;
  snapShot: Document;
  licenseDoc?: Document;
  eSigned?: boolean;
  remarks?: string;
  legacyId?: string;
  isLegacyLicense?: boolean;
  isFirstRenewal?: boolean;
  notifiedKinds?: Kind[];
  nonNotifiedVarieties?: NonNotifiedVarieties[];
}
