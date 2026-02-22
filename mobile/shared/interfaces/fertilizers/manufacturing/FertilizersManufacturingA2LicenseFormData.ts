import {
  importGradeAndCompositionType,
} from '../../../utilities/enum/a2LicenseEnums';
import {
  F2ApplicationType,
  FertilizerA2Type,
} from '../../../utilities/enum/fertilizers';
import { OtherIndianStates } from '../../../utilities/enum/states';
import { ChallanDetails } from '../../additionalInterfaces/challanDetails.interface';
import { FirmDetails } from '../../additionalInterfaces/firmDetails.interface';
import { Address } from '../../address/address.interface';
import { Applicant } from '../../applicant/Applicant.interface';
import { Document } from '../../document/document.interface';
import { FertilizersSubcategory } from '../products/fertilizersProducts.interface';
import {
  DetailsOfChemist,
  FertilizerLicenseStatus,
  FertilizersQualificationPremisesInfo,
  PersonResponsibleDetails,
  ProductDetails,
} from './fertilizerManufacturingFLicenseFormData';

export interface FertilizersManufacturingA2LicenseFormData {
  applicantDetails: Partial<Applicant>;
  applicantAddress: Address; //It is required in the first step
  businessDetails: BusinessDetails;
  productDetails: A2ProductDetails[];
  fertilizersType?: FertilizerA2Type[];
  formODetails?: FormODetails[];
  formFDetails?: FormFDetails[];
  importedProducts?: ImportedProducts[];
  additionalImportedProducts?: ImportedProducts[];
  formA2Details?: FormA2Details[];
  addressOfManufacturingUnit: Address;
  storageAddress: Address[];
  responsiblePerson: PersonResponsibleDetails[];
  chemistDetails: DetailsOfChemist[];
  challanDetails: ChallanDetails;
  requiredDocsForA2License: RequiredDocsForA2License;
  a2LicenseSubCategories: FertilizersSubcategory[];
  fertilizerType?: FertilizerA2Type[]; //It is required as we need a global one in A2 license
  licenseDoc?: Document;
  snapShot?: Document;
  eSigned?: boolean;
  remarks?: string;
  legacyId?: string;
  firmDetails: FirmDetails;
  fertilizersQualificationPremisesInfo?: FertilizersQualificationPremisesInfo;
  licenseStatus?: FertilizerLicenseStatus;
}

export interface A2ProductDetails {
  id?: string;
  nameOfProduct: string;
  chooseGrades: string[];
}

export interface BusinessDetails {
  nameOfConcern: string;
  f2ApplicationType: F2ApplicationType;
}

export interface FormA2Details {
  fertilizerA2Type: FertilizerA2Type;
  selectState: OtherIndianStates; //Made change in the enum as we dont want the AP to be included
  formA2License: string;
  dateOfIssuance?: Date; //kept optional to defined the types similar to Form O details
  dateOfValidity?: Date;
  uploadNotarizedFormA2: Document[];
  firmName?: string;
}

export interface FormFDetails {
  fertilizerA2Type: FertilizerA2Type;
  licensenumber: string;
  firmName?: string;
  dateOfIssue?: Date;
  dateOfValidity?: Date;
  uploadFormF: Document[];
  productDetails: ProductDetails[];
}

export interface ImportedProducts {
  fertilizerA2Type?: FertilizerA2Type;
  importCategory: ImportCategory;
  certificateIssueDate?: Date;
  uploadCopyOfImportCertificate: Document[];
}
export interface ImportCategory {
  chooseFertilizerCategory: string;
  gradeTypes: string[];
  fertilizerGrade: FertilizerGrade[];
  // firmName?: string;
}

export interface FertilizerGrade {
  grade: importGradeAndCompositionType;
  uploadBillOfLading: Document[];
  uploadCertificateOfOrigin: Document[];
  uploadCommercialInvoice: Document[];
  uploadAnalyticalReportFromRFQCL: Document[];
}
export interface FormODetails {
  fertilizerA2Type: FertilizerA2Type;
  formOIssuerLicenseNumber: string;
  dateOfIssue?: Date;
  dateOfValidity?: Date;
  uploadFormO: Document[];
  firmName?: string;
}

export interface RequiredDocsForA2License {
  requestLetter?: Document[];
  memorandumFormD?: Document[];
  challan?: Document[];
  responsiblePerson?: Document[];
  chemistDetailsDoc?: Document[];
  proofOfLeaseDeed?: Document[];
  copyOfSSICertificate?: Document[];
  listofLabEquipment?: Document[];
  listOfProductsToBeManufactured?: Document[];
  listOfSourceOfRawMaterial?: Document[];
  chemistAppointment?: Document[];
  additionalDocuments?: Document[];
  intimationLetterToAllDAO?: Document[];
  intimationLetterToSecretary?: Document[];
  intimationLetterToDirector?: Document[];
  intimationLetterToSecretaryIntegratedNutrient?: Document[];
  intimationLetterToDepartmentOfFertilizers?: Document[];
  intimationLetterToCentralfertilizerQualityControl?: Document[];
  advertisementInTwoLocal?: Document[];
  copyofFormA2?: Document[];
  detailsofSamplesParticulars?: Document[];
  nonConvictionCertificate?: Document[];
  ProductWiseSale5Years?: Document[];
  existingFormA2?: Document[];
}
