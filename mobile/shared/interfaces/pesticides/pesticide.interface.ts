import { ManufacturedByType } from "./amendment/marketing/inclusionOfProducts";

export interface Pesticide {
  name: string;
  tradeName: string;
  cibrcRegistrationNo: string;
  proposedDistrictsForSales?: string[];
  agreementPeriod?: string;
  nameOfManufacturer?: string;
  licenseNo?: string;
  cibrcDateOfIssue?: Date;
  dateOfLicenseIssue?: Date;
  validityType?: string;
  cibrcDateofIssue?: Date;
  licenseValidity?: Date;
  pesticidesOption?: string; // added for legacy
  pesticidesCategory?: string; // added for legacy
  manufacturedBy?: ManufacturedByType;
}
