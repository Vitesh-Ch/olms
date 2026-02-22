import { Applicant } from '../applicant/Applicant.interface.ts';
import { FirmDetails } from '../additionalInterfaces/firmDetails.interface.ts';
import { Document } from '../document/document.interface.ts';

export interface FertilizersFormDataBase {
  applicantDetails: Applicant;
  firmDetails?: FirmDetails;
  licenseDoc?: Document;
}