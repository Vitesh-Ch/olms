import { Department } from '../../../utilities/enum/department';
import { FormStatus } from '../../../utilities/enum/formStatus';
import { Jurisdiction } from '../../address/jurisdiction.interface';
import { Applicant } from '../../applicant/Applicant.interface';
import { ApplicationForm } from '../../applicationForm/applicationForm.interface';
import { BioPesticideTypes } from '../amendment/bio-pesticide/bioPesticide.interface';
import { PesticidesRenewalApplication } from '../renewal/pesticidesRenewalApplication';
import { BioPesticidesFormData } from './bioPesticidesFormData.interface';

export interface BioPesticidesApplication {
  id?: string;
  applicantId: string;
  jurisdictionId?: string;
  applicationFormId?: string;
  formData: BioPesticidesFormData;
  applicationForm?: ApplicationForm;
  applicant?: Applicant;
  jurisdiction?: Jurisdiction;
  department: Department;
  status: FormStatus;
  referenceNo: string;
  amendmentData?: BioPesticideTypes;
  renewalData?: PesticidesRenewalApplication;
  isDeleted?: boolean;
  createdTimeStamp: Date;
  updatedTimeStamp?: Date;
  existingLicenseId?: string;
}
