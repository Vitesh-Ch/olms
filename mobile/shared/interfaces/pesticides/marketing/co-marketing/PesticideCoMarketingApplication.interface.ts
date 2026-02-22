import { Department } from '../../../../utilities/enum/department';
import { FormStatus } from '../../../../utilities/enum/formStatus';
import { Jurisdiction } from '../../../address/jurisdiction.interface';
import { Applicant } from '../../../applicant/Applicant.interface';
import { ApplicationForm } from '../../../applicationForm/applicationForm.interface';
import { MarketingAmendmentType } from '../../amendment/marketing/marketingAmendmentType';
import { PesticidesRenewalApplication } from '../../renewal/pesticidesRenewalApplication';
import { PesticideCoMarketingFormData } from './PesticideCoMarketingFormData.interface';

export interface PesticideCoMarketingApplication {
  id?: string;
  applicantId: string;
  jurisdictionId?: string;
  applicationFormId?: string;
  formData: PesticideCoMarketingFormData;
  amendmentData?: MarketingAmendmentType;
  renewalData?: PesticidesRenewalApplication;
  applicationForm?: ApplicationForm;
  applicant?: Applicant;
  jurisdiction?: Jurisdiction;
  department: Department;
  status: FormStatus;
  referenceNo: string;
  isDeleted?: boolean;
  createdTimeStamp: Date;
  updatedTimeStamp?: Date;
  existingLicenseId?: string;
}
