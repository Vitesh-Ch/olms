import { SeedsStateNonNotifiedFormData } from "../state/seedsStateNonNotifiedFormData";

export interface SeedsStateNonNotifiedLicense {
  id?: string;
  licenseNumber: string;
  applicantId: string;
  licenseData: SeedsStateNonNotifiedFormData ; 
  isDeleted?: boolean;
  createdTimeStamp?: Date;
  updatedTimeStamp?: Date;
  validity?: Date
}
