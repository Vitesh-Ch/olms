import { Applicant } from '../../applicant/Applicant.interface';
import {
  PersonResponsibleDetails,
  DetailsOfChemist,
  ProductDetails,
} from './fertilizerManufacturingFLicenseFormData';
import { Address } from '../../address/address.interface';
import { A2ProductDetails } from './FertilizersManufacturingA2LicenseFormData';

export interface FertilizersFormOAndA2 {
  licenseId: string;
  category: string;
  subCategory: string;
  licenseNumber: string;
  applicantFullName: string;
  applicantMobileNumber: string;
  applicantDetails: Applicant;
  firmName: string;
  importedProducts?: ImportCategory[];
  ownProducts?: A2ProductDetails[];// added for Wholesale State Form O changes.
  productWithInAPStore?: ProductDetails[];
  productWithOtherThanAP?: ProductDetails[];
  manufacturingUnitAddress: Address;
  responsiblePerson: PersonResponsibleDetails[];
  chemistDetails: DetailsOfChemist[];
  licenseIssuanceDate: Date;
  licenseValidity: Date;
}

export interface ImportCategory {
  chooseFertilizerCategory: string;
  gradeAndComposition: string[];
}
