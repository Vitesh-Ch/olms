import { Document } from '../document/document.interface';
import {ResponsiblePersonType} from "../enum/responsiblePersonType";
export interface Qualification {
  name: string;
  fatherName?: string;
  age?: number | null;
  mobileNumber?: string;
  designation: string;
  qualification?: string;
  experience?: string;
  isQualified?: boolean;
  email?: string;
  qualificationDocs?: Document;
  chemistDocs?: ChemistDocs;
  dropDownName?: string; // added for amendment flow
  postalAddress?: string; // added for legacy and applicant
  aadhaar?: string; // added for legacy and applicant
  manufactureUnit?: string; // added for legacy
  responsibleFor?: ResponsiblePersonType; // added for CR
}

export interface ChemistDocs {
  qualificationDoc?: Document;
  photo?: Document;
  aadhar?: Document;
  bioData?: Document;
  authorizationLetter?: Document; // added for amendment flow
  affidavitChemist?: Document; // added for amendment flow
}
