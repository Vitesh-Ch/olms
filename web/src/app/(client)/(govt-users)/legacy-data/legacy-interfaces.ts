import { NonNotifiedVarieties } from "@/sharedinterfaces/additionalInterfaces/nonNotifiedVarieties.interface";
import { Kind } from "@/sharedinterfaces/additionalInterfaces/notifiedKind.interface";
import { Address } from "@/sharedinterfaces/address/address.interface";
import { Person } from "@/sharedinterfaces/person/person.interface";
import { Category } from "@/sharedutilities/enum/category";
import { Level } from "@/sharedutilities/enum/level";
import { SubCategory } from "@/sharedutilities/enum/type";
import {
  Document,
} from "@/sharedinterfaces/document/document.interface";
import { LegacyStatus } from "@/sharedinterfaces/staff/staff.interface";
export interface LegacySeedsType {
  licenseLevel?: Level;
  licenseCategory?: Category;
  licenseType?: SubCategory;
  firmName: string;
  applicantPostalAddress?: Address;
  emailID?: string;
  licenseNumber: string;
  dateOfLicenseIssue?: Date;
  dateOfValidity?: Date;
  phoneNumber: string;
  aadharNumber: string;
  applicantFullName: string;
  saleAddress: Address;
  storageAddresses: Address[];
  processingAddresses?: Address[];
  responsiblePersons?: Person[];
  notifiedKinds?: Kind[];
  nonNotifiedVarieties?: NonNotifiedVarieties[];
  documentUpload: Document
}
export interface LegacyPesticidesType {
  licenseLevel?: Level;
  licenseType?: Category;
  firmName: string;
  licenseNumber: string;
  phoneNumber: string;
  aadharNumber: string;
  applicantFullName: string;
  dateOfLicenseIssue?: Date;
  dateOfValidity?: Date;
  documentUpload?: Document;
  status?: LegacyStatus;
}
export interface LegacyFertilizerType {
  licenseCategory?: Category;
  licenseType?: SubCategory;
  oldLicenseNumber: string;
  firmName: string;
  dateOfLicenseIssue?: Date;
  dateOfValidity?: Date;
  applicantPremises: Address;
  documentUpload?: Document;
}
