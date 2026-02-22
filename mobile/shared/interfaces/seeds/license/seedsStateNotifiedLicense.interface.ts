import { SeedsStateNotifiedFormData } from "../state/seedsStateNotifiedFormData";

export interface SeedsStateNotifiedLicense {
  id?: string;
  licenseNumber: string;
  applicantId: string;
  licenseData: SeedsStateNotifiedFormData ; 
  isDeleted?: boolean;
  createdTimeStamp?: Date;
  updatedTimeStamp?: Date;
  validity?: Date
}
