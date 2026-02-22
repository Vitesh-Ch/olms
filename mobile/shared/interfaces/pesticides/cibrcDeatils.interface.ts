import { AppcbDetails } from './manufacturing/appcbDeatils.interface';

export interface CibrcDetails {
  name?: string;
  registrationNo: string;
  dateOfLicenseIssue?: Date; // added for legacy flow
  pesticidesOption?: string; // added for legacy flow
  pesticidesCategory?: string; // added for legacy flow
  validity?: Date;
  validityType?: string;
  appcbOperations?: AppcbDetails;
  isStaffRejectedProduct?: boolean;
  dateofInsecticideIssue: Date;
}
