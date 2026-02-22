import { ResponsiblePersonType } from '../../utilities/enum/responsiblePersonType';
import { Address } from '../address/address.interface';

export interface Person {
  name: string;
  age?: string;
  fatherName: string;
  designation: string;
  residentialAddress?: string; // changed to string because in both applicant and legacy habve text fields
  postalAddress?: Address;
  mobileNumber?: string;
  address?: Address;
  isMobileNumberVerified?: boolean;
  aadharNumber?: string; // change for legacy
  responsibleFor?: ResponsiblePersonType;
  createdTimeStamp?: string;
  updatedTimeStamp?: string;
  qualification?: string;
  emailId?: string;
  presentAddress?: string; // added for legacy
  permanentAddress?: string; // added for legacy
}

export interface SeedsPersonResponsible {
  name: string;
  age?: string;
  fatherName: string;
  designation: string;
  residentialAddress?: Address;
  postalAddress?: Address;
  mobileNumber?: string;
  isMobileNumberVerified?: boolean;
  aadharNumber?: string;
  responsibleFor?: ResponsiblePersonType;
  createdTimeStamp?: string;
  updatedTimeStamp?: string;
  qualification?: string;
  emailID?: string;
}
