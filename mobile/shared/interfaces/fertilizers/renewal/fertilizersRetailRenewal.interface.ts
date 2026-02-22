import { ChallanDetails } from '../../additionalInterfaces/challanDetails.interface';
import { Applicant } from '../../applicant/Applicant.interface';
import { Document } from '../../document/document.interface';
import { FertilizersRenewalData } from './fertilizersWholesaleRenewal.interface';

export interface FertilizersRetailRenewalApplication {
  id?: string;
  renewalFormData: FertilizersRetailRenewalFormData;
  challanDetails: ChallanDetails;
  snapShot?: Document;
}

export interface FertilizersRetailRenewalFormData {
  applicantDetails: Applicant;
  exsistingData?: FertilizersRenewalData;
  praposedData?: FertilizersRenewalData;
  requiredDocsForRetailRenewal: FertilizersRetailRenewalRequiredDocs;
  pdf?: Document;
  isApplicantAddressChange?: boolean;
}
export interface FertilizersRetailRenewalRequiredDocs {
  requestLetter: Document[];
  memorandumOfIntimation: Document[];
  copyOfExistingFormA2: Document[];
  challan: Document[];
  responsiblePerson: Document[];
  educationQualification: Document[];
  proofOfLeaseDeed: Document[];
  detailsOfSamples: Document[];
  productWise: Document[];
  nonConviction: Document[];
  additionalDocuments: Document[];
  intimationLetterToAllDAO: Document[];
  intimationLetterToSecretary: Document[];
  intimationLetterToDirector: Document[];
  intimationLetterToSecretaryIntegratedNutrient: Document[];
  intimationLetterToDepartmentOfFertilizers: Document[];
  intimationLetterToCentralfertilizerQualityControl: Document[];
  advertisementInTwoLocal: Document[];
}
