import { Applicant } from '../../applicant/Applicant.interface';
import { ChallanDetails } from '../../additionalInterfaces/challanDetails.interface';
import { NocDetails } from '../../additionalInterfaces/nocDetails.interface';
import { CompanyDetails } from '../../additionalInterfaces/companyDetails.interface';
import { PesticidesNocFormBReqDocs } from './pesticidesNocFormBReqDocs.interface';
import { Address } from '../../address/address.interface';
import { Document } from '../../document/document.interface';
import { MarketerDetails } from '../amendment/manufacturing/inclusionOfMarketerLicenseFormulation';

export interface PesticidesNocFormBFormData {
  applicantDetails: Applicant;
  applicantAddress: Address;
  nocDetails: NocDetails;
  manufacturingAddress: Address;
  storageAddress?: Address;
  additionalStockPointAddress?: Address[];
  companyDetails: CompanyDetails[];
  challanDetails: ChallanDetails;
  nocRequiredDocs: PesticidesNocFormBReqDocs;
  snapShot: Document;
  pdf: Document;
  marketerForLicenseDetails?: MarketerDetails[];
  licenseDoc?: Document;
  remarks?: string;
  legacyId?: string
}
