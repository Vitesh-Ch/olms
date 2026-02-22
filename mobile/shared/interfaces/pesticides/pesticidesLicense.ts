import { PesticidesFormDataType } from "../seeds/seedsTypes";
import { PesticidesFumigationFormData } from "./Fumigation/PesticidesFumigationFormData";

export interface PesticidesLicense {
    id?: string;
    licenseNumber: string;
    applicantId: string;
    licenseData: PesticidesFormDataType; 
    isDeleted?: boolean;
    createdTimeStamp?: Date;
    updatedTimeStamp?: Date;
  }