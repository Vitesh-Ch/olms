import { Department } from '../../utilities/enum/department';
import { FormStatus } from '../../utilities/enum/formStatus';
import { Jurisdiction } from '../address/jurisdiction.interface';
import { Applicant } from '../applicant/Applicant.interface';
import { ApplicationForm } from '../applicationForm/applicationForm.interface';
import { AmendmentApplicationType, ApplicationFormDataType, RenewalType } from '../seeds/seedsTypes';

export interface Application {
  id?: string;
  applicantId: string;
  jurisdictionId?: string;
  applicationFormId?: string;
  formData: ApplicationFormDataType;
  amendmentData?: AmendmentApplicationType;
  applicationForm?: ApplicationForm;
  renewalData?: RenewalType; //TODO: Add Renewal Tyoe
  applicant?: Applicant;
  reportsData?: unknown;
  jurisdiction?: Jurisdiction;
  department: Department;
  status: FormStatus;
  referenceNo?: string;
  isDeleted?: boolean;
  createdTimeStamp?: Date;
  updatedTimeStamp?: Date;
  existingLicenseId?: string;
}
