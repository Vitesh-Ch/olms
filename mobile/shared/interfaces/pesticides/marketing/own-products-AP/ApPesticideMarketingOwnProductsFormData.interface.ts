import { ChallanDetails } from '../../../additionalInterfaces/challanDetails.interface';
import { DistributorDetails } from '../../../additionalInterfaces/distributorDetails';
import { Address } from '../../../address/address.interface';
import { Applicant } from '../../../applicant/Applicant.interface';
import { Document } from '../../../document/document.interface';
import { Person } from '../../../person/person.interface';
import { ExistingMarketerDetails } from '../../existingMarketerDetails';
import { Qualification } from '../../qualification.interface';
import { ManufacturingUnitDetails } from '../manufacturingUnitDetails.interface';
import { ApPesticideMarketingRequiredDocs } from './ApPesticideMarketingRequiredDocs.interface';

export interface ApPesticideMarketingOwnProductsFormData {
  applicantDetails: Applicant;
  applicantAddress: Address;
  manufactureUnitDetail: ManufacturingUnitDetails;
  ownManufactureUnitDetails: ManufacturingUnitDetails[];
  applicantQualification: Qualification;
  chemistQualification: Qualification[];
  responsibleQualityPerson?: Person[] // array is required since responsibleQualityPerson can be multiple;
  responsibleDayToDayPerson: Person[] // array is required since responsibleDayToDayPerson can be multiple;
  responsibleAuthorizedPerson: Person[] // array is required since responsibleAuthorizedPerson can be multiple;
  saleAddress: Address[];
  isCoMarketing?: boolean;
  marketerDetails?: ExistingMarketerDetails[]; // added for legacy flow
  isDristubutorExists?: boolean; // added for legacy flow
  distributors?: DistributorDetails[];
  apRequiredDocs: ApPesticideMarketingRequiredDocs;
  termsConditions?: boolean;
  pdfs?: Document[];
  snapShot?: Document;
  challanDetails?: ChallanDetails
  licenseDoc?: Document;
  eSigned?: boolean;
  remarks?: string;
  legacyId?: string
}
