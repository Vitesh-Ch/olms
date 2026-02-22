import { FertilizerA2Type } from '../../../utilities/enum/fertilizers';
import { ChallanDetails } from '../../additionalInterfaces/challanDetails.interface';
import { Address } from '../../address/address.interface';
import { Applicant } from '../../applicant/Applicant.interface';
import { Document } from '../../document/document.interface';
import {
  DetailsOfChemist,
  PersonResponsibleDetails,
  ProductDetails,
} from '../manufacturing/fertilizerManufacturingFLicenseFormData';
import {
  BusinessDetails,
  FormODetails,
  FormFDetails,
  ImportedProducts,
  FormA2Details,
  A2ProductDetails,
} from '../manufacturing/FertilizersManufacturingA2LicenseFormData';
import { RetailLicenseType } from '../retail/fertilizersRetailFormData.interface';
import { WholeSaleLicenseType } from '../wholesale/fertilizersWholesaleFormData.interface';

export interface FertilizersWholesaleRenewalApplication {
  id?: string;
  renewalFormData: FertilizersWholesaleRenewalFormData;
  challanDetails: ChallanDetails;
  snapShot?: Document;
}

export interface FertilizersWholesaleRenewalFormData {
  applicantDetails: Applicant;
  exsistingData?: FertilizersRenewalData;
  praposedData?: FertilizersRenewalData;
  requiredDocsForWholesale?: FertilizersWholesaleRenewalRequiredDocs;
  pdf?: Document;
  isApplicantAddressChange?: boolean;
}
export interface FertilizersWholesaleRenewalRequiredDocs {
  requestLetter: Document[];
  memorandumOfIntimation: Document[];
  responsiblePerson: Document[];
  proofOfLeaseDeed: Document[];
  gst?: Document[];
  detailsOfSamples: Document[];
  productWise: Document[];
  nonConviction: Document[];
  intimationLetterToAllDAO: Document[];
  intimationLetterToSecretary: Document[];
  intimationLetterToDirector: Document[];
  intimationLetterToSecretaryIntegratedNutrient: Document[];
  intimationLetterToDepartmentOfFertilizers: Document[];
  intimationLetterToCentralfertilizerQualityControl: Document[];
  advertisementInTwoLocal: Document[];
  copyOfExistingFormA2?: Document[];
  challan?: Document[];
  additionalDocuments?: Document[];
}
export interface FertilizersRenewalData {
  applicantAddress?: Address;
  wholesaleLicenseType?: WholeSaleLicenseType;
  isNewFirm?: boolean;
  businessDetails?: BusinessDetails;
  saleAddress?: Address;
  storageAddress?: Address[];
  formODetails?: FormODetails[];
  formFDetails?: FormFDetails[];
  importedProducts?: ImportedProducts[];
  formA2Details?: FormA2Details[];
  responsiblePerson?: PersonResponsibleDetails[];
  retailLicenseType?: RetailLicenseType;
  toApplyFor?: boolean;
  productDetails?: ProductDetails[];
  productA2Details?: A2ProductDetails[];
  fertilizerType?: FertilizerA2Type[];
  addressOfManufacturingUnit?: Address;
  isApplicantAddressChanged?: boolean;
  isSaleAddressChanged?: boolean;
  isManfactureAddressChanged?: boolean;
  isNameOfTheFirmChanged?: boolean;
  chemistDetails?: DetailsOfChemist[];
}
