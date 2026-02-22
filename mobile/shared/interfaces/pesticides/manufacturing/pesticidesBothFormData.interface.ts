import { ChallanDetails } from '../../additionalInterfaces/challanDetails.interface';
import { Address } from '../../address/address.interface';
import { Applicant } from '../../applicant/Applicant.interface';
import { Document } from '../../document/document.interface';
import { MarketerDetails } from '../amendment/manufacturing/inclusionOfMarketerLicenseFormulation';
import { CibrcDetails } from '../cibrcDeatils.interface';
import { Qualification } from '../qualification.interface';
import { DeclarationDetails } from './declarationDetails.interface';
import { OtherStateLicense } from './otherStateLicense.interface';
import { PesticideFormulations } from './pesticideFormulations.interface';
import { PesticideManufactureReqDocs } from './PesticideManufactureReqDocs.interface';
import { PesticidesManufactureFirmDetails } from './pesticidesManfactureFirmDetails.interface';
import { PesticidesTechnical } from './pesticidesTechnical.interface';

export interface PesticidesBothFormData {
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
  pesticidesFormulations: PesticideFormulations;
  pesticidesTechnical: PesticidesTechnical;
  otherStateLicense: OtherStateLicense;
  declarationDetails: DeclarationDetails;
  challanDetails: ChallanDetails;
  requiredDocs: PesticideManufactureReqDocs;
  snapShot: Document;
  pdf: Document;
  marketerForLicenseDetails?: MarketerDetails[];
  licenseDoc?: Document;
  eSigned?: boolean;
  remarks?: string;
  legacyId?: string
}
