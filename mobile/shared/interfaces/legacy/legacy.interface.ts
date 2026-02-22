import { Category } from '../../utilities/enum/category';
import { Department } from '../../utilities/enum/department';
import { Level } from '../../utilities/enum/level';
import { SubCategory } from '../../utilities/enum/type';
import { Document } from '../document/document.interface';
import {
  FertilizerFormDataType,
  PesticidesFormDataType,
  SeedsFormDataType,
} from '../seeds/seedsTypes';
import { LegacyStatus } from '../staff/staff.interface';

export interface LegacySeedsDetails {
  id?: string;
  category: Category;
  level: Level;
  department: Department;
  subCategory?: SubCategory;
  licenseNumber?: string;
  dateOfLicenseIssue?: Date;
  dateOfValidity?: Date;
  licenseData: SeedsFormDataType;
  documentUpload: Document;
  status?: LegacyStatus;
  applicantId?: string;
  updatedTimeStamp?: Date;
  createdTimeStamp: Date;
}
export interface LegacyPesticidesDetails {
  id?: string;
  level: Level;
  category: Category;
  department: Department;
  subCategory?: SubCategory;
  licenseNumber?: string;
  dateOfLicenseIssue?: Date;
  dateOfValidity?: Date;
  licenseData: PesticidesFormDataType;
  documentUpload?: Document;
  applicantId?: string;
  status?: LegacyStatus;
  updatedTimeStamp?: Date;
  createdTimeStamp: Date;
}
export interface LegacyFertilizerDetails {
  id?: string;
  category: Category;
  department: Department;
  subCategory?: SubCategory;
  licenseNumber?: string;
  oldLicenseNumber?: string;
  dateOfLicenseIssue?: Date;
  licenseData?: FertilizerFormDataType;
  dateOfValidity?: Date;
  status?: LegacyStatus;
  formData: FertilizerFormDataType;
  applicantId?: string;
  documentUpload?: Document;
  updatedTimeStamp?: Date;
  createdTimeStamp: Date;
  level?: Level;
}

export interface SearchLicenseDetails {
    oldLicenseNumber: string | null;
    licenseNumber: string | null;
    firmName: string;
    category: Category;
    subCategory: SubCategory;
    district: string;
    subDivision: string;
    mandal: string;
    licenseIssueDate: Date;
    licenseValidity: Date;
}