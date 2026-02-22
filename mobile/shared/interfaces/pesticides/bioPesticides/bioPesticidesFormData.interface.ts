import { Address } from '../../address/address.interface';
import { Applicant } from '../../applicant/Applicant.interface';
import { ChallanDetails } from '../../additionalInterfaces/challanDetails.interface';
import { CibrcDetails } from '../cibrcDeatils.interface';
import { DeclarationDetails } from '../manufacturing/declarationDetails.interface';
import { OtherStateLicense } from '../manufacturing/otherStateLicense.interface';
import { PesticidesManufactureFirmDetails } from '../manufacturing/pesticidesManfactureFirmDetails.interface';
import { Qualification } from '../qualification.interface';
import {
  BaculovirusesDetails,
  BioPesticidesDetails,
  BotnicalBioPesticidesDetails,
} from './bioPesticidesDetails.interface';
import { BioPesticidesReqDocs } from './bioPesticidesReqDocs.interface';
import { Document } from '../../document/document.interface';
import { MarketerDetails } from '../amendment/manufacturing/inclusionOfMarketerLicenseFormulation';

export interface BioPesticidesFormData {
  applicantDetails: Applicant;
  applicantAddress: Address;
  firmDetails: PesticidesManufactureFirmDetails;
  manufacturingAddress: Address;
  storageAddress: Address;
  additionalStockPointAddress?: Address[];
  cibrcDetails: CibrcDetails[];
  applicantQualification: Qualification;
  chemistQualification: Qualification[];
  responsiblePersonQualification: Qualification[];

  microbialBioPesticides: BioPesticidesDetails;
  botanicalBioPesticides: BotnicalBioPesticidesDetails;
  baculovirusesDetails: BaculovirusesDetails;

  otherStateLicense: OtherStateLicense;
  declarationDetails: DeclarationDetails;
  challanDetails: ChallanDetails;
  bioRequiredDocs: BioPesticidesReqDocs;
  snapShot: Document;
  pdf: Document;
  marketerForLicenseDetails?: MarketerDetails[];
  licenseDoc?: Document;
  eSigned?: boolean;
  remarks?: string;
  legacyId?: string
}
