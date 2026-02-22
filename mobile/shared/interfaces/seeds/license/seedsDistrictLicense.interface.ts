import { SeedsDistrictFormData } from "../district/seedsDistrictFormData";

export interface SeedsDistrictLicense {
  id?: string;
  licenseNumber: string;
  applicantId: string;
  licenseData: SeedsDistrictFormData;
  isDeleted?: boolean;
  createdTimeStamp?: Date;
  updatedTimeStamp?: Date;
  validity?: Date;
}
