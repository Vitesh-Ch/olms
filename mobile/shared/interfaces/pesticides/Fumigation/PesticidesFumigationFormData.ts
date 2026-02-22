import { ChallanDetails } from '../../additionalInterfaces/challanDetails.interface';
import { Address } from '../../address/address.interface';
import { Applicant } from '../../applicant/Applicant.interface';
import { Document } from '../../document/document.interface';
import { MarketerDetails } from '../amendment/manufacturing/inclusionOfMarketerLicenseFormulation';
import { DeclarationDetails } from '../manufacturing/declarationDetails.interface';
import { FumigationFirmDetails } from './FumigationFirmDetails';
import { InsecticideDetails } from './InsecticideDetails';
import { OperatorTrainingDetails } from './OperatorTrainingDetails';
import { RequiredDocsForPesticidesFumigation } from './RequiredDocsForPesticidesFumigation';
import { RestrictedInsecticidePossession } from './RestrictedInsecticidePossession';
import { TechnicalExpertise } from './TechnicalExpertise';

export interface PesticidesFumigationFormData {
  applicantDetails: Applicant;
  applicantAddress: Address;
  fumigationFirmDetails: FumigationFirmDetails;
  premisesAddress: Address;
  premisesDoc: Document;
  operatorTrainingDetails: OperatorTrainingDetails[];
  //adjusted formdata interface based on new changes
  insecticideDetails: InsecticideDetails;
  restrictedInsecticidePosssession: RestrictedInsecticidePossession;
  safteyEpquipmemtDoc: Document;

  addressOfRegisteredOffice: Address;
  addressOfPremises: Address;
  approvalOfTechnicalExpertise: TechnicalExpertise;
  insecticidesRelevantInfo: string;
  detailsOfDeclarationForm: DeclarationDetails;

  challanDetails: ChallanDetails;
  requiredDocsForPesticidesFumigation: RequiredDocsForPesticidesFumigation;
  snapShot: Document;
  pdf: Document;
  licenseDoc?: Document;
  marketerForLicenseDetails?: MarketerDetails[];
  eSigned?: boolean;
  remarks?: string;
  legacyId?: string
}
