import { Document } from "../document/document.interface";

export interface Applicant {
  id?: string;
  fullName: string;
  fatherName?: string;
  age?:  number;
  mobileNumber: string;
  alternateMobileNumber?: string;
  aadharNumber: string;
  companyName?: string;
  gstNumber?: string;
  landLineNumber?: string;
  panNumber?: string;
  emailID?: string;
  photo?: Document;
  signature?: Document;
  addressProof?: Document;
  designation?: string;
  isDeleted?: boolean;
  createdTimeStamp?: Date;
  updatedTimeStamp?: Date;
  recaptcha?: string; // reCAPTCHA token
  qualification?: string;
  txn?:string;
}
