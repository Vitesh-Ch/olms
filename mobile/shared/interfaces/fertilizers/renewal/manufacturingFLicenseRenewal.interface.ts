import { ChallanDetails } from '../../additionalInterfaces/challanDetails.interface';
import { Address } from '../../address/address.interface';
import { Applicant } from '../../applicant/Applicant.interface';
import { Document } from '../../document/document.interface';
import {
  BusinessExperience,
  CertificateRenewalReason,
  DetailsOfChemist,
  FertilizerPreparationDetails,
  FertilizerQuantity,
  FertilizersMixtureInfo,
  FertilizerYearlyUsages,
  PersonResponsibleDetails,
  ProductDetails,
  RegistratioAuthority,
  RequiredDocsForFLicense,
} from '../manufacturing/fertilizerManufacturingFLicenseFormData';
import { FertilizersSubcategory } from '../products/fertilizersProducts.interface';

export interface FertilizerManufacturingFLicenseRenewalApplication {
  id?: string;
  renewalFormData: FertilizerManufacturingFLicenseRenewalFormData;
  challanDetails: ChallanDetails;
  snapShot?: Document;
}

export interface FertilizerManufacturingFLicenseRenewalFormData {
  applicantDetails: Applicant;
  isManufacturer?: boolean; // added for new requirement
  firmName?: string; //added for new requirement
  isQualified: boolean;
  isApplicantAddressChange?: boolean;
  isPremisesAddressChange?: boolean;
  isApplicantNewComer: boolean;
  responsiblePerson: PersonResponsibleDetails[];
  addNewPerson?: boolean;
  storageAddress?: Address[];
  newPersonResponsible?: PersonResponsibleDetails[];
  chemistDetails: DetailsOfChemist[];
  addNewChemist?: boolean;
  newChemist?: DetailsOfChemist[];
  exsistingData?: FertilizersFlicenseRenewalData;
  praposedData?: FertilizersFlicenseRenewalData;
  fLicenseSubCategories?: FertilizersSubcategory[];
  fRenewalRequiredDocs: RequiredDocsForFLicense;
  challanDetails: ChallanDetails;
}

export interface GranulateProducts {
  isDone: boolean;
  notYet: boolean;
  isApplicable: boolean;
  isNotApplicable: boolean;
  productdetails: Products[];
}
export interface ApplicantionRenewal {
  isApplicable: boolean;
  isNotApplicable: boolean;
  description: string;
}

export interface Products {
  productName: string;
  fertilizerType: string;
  specification: string;
  fromYear: string;
  place: string;
}

export interface FertilizersFlicenseRenewalData {
  manufacturingUnitName?: string;
  applicantAddress?: Address | undefined;
  premisesAddress?: Address;
  storageAddress?: Address[];

  productWithInAPStore?: ProductDetails[];
  productWithOtherThanAP?: ProductDetails[];

  registrationAuthority?: RegistratioAuthority;
  businessExperience?: BusinessExperience;
  fertilizersQuantity?: FertilizerQuantity;
  fertilizerPreparationDetails?: FertilizerPreparationDetails;
  fertilizerYearlyUsages?: FertilizerYearlyUsages;
  certificateRenewalReason?: CertificateRenewalReason;
  fertilizersMixture?: FertilizersMixtureInfo;

  granulatedProducts?: GranulateProducts;
  granulatedmixture?: GranulateProducts;
  isApllicationRenewal?: ApplicantionRenewal;
}
