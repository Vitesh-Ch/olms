import { Document } from '../../document/document.interface';
import { OperatorTrainingDetails } from './OperatorTrainingDetails';

export interface InsecticideDetails {
  pesticideCategory: PesticideCategory;
  insecticideMethylBromide?: InsecticideLicenseFumigation;
  insecticideAluminumPhosphine?: InsecticideLicenseFumigation;
}

export interface InsecticideLicenseFumigation {
  nameOfInsecticide: string;
  nameOfManufacturer: string;
  CIBNumber: string;
  principalCertificateNumber: string;
  dateOfIssue?: Date;
  dateOfValidity?: Date;
  uploadDoc?: Document;
  operatorDetails?: OperatorTrainingDetails[];
  newValidity?: Date; //Added for Amendment
  dropDownValue?: string;
}

export enum PesticideCategory {
  METHYL_BROMIDE = 'METHYL_BROMIDE',
  ALUMINIUM_PHOSPHINE = 'ALUMINIUM_PHOSPHINE',
  BOTH_METHYLBROMIDE_AND_ALUMINIUMPHOSPHINE = 'BOTH_METHYLBROMIDE_AND_ALUMINIUMPHOSPHINE',
}
