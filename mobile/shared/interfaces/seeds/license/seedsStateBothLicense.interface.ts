import { SeedsStateBothFormData } from "../state/both/seedsStateBothFormData.interface";

export interface SeedsStateBothLicense {
  id?: string;
  licenseNumber: string;
  applicantId: string;
  licenseData: SeedsStateBothFormData; 
  isDeleted?: boolean;
  createdTimeStamp?: Date;
  updatedTimeStamp?: Date;
  validity?: Date;
}
