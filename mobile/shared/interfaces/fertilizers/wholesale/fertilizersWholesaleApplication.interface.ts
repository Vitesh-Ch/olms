import { Department } from '../../../utilities/enum/department';
import { FormStatus } from '../../../utilities/enum/formStatus';
import { Jurisdiction } from '../../address/jurisdiction.interface';
import { Applicant } from '../../applicant/Applicant.interface';
import { ApplicationForm } from '../../applicationForm/applicationForm.interface';
import { FertilizersManufacturingLicenseAmendments } from '../amendment/manufacturing/fertilizersLicenseAmendments';
import { FertilizersWholesaleRenewalApplication } from '../renewal/fertilizersWholesaleRenewal.interface';
import {
  FertilizersWholesaleFormData,
  WholeSaleLicenseType,
} from './fertilizersWholesaleFormData.interface';

export interface FertilizersWholesaleApplication {
  id?: string;
  applicantId: string;
  jurisdictionId?: string;
  applicationFormId?: string;
  formData: FertilizersWholesaleFormData;
  applicationForm?: ApplicationForm;
  applicant?: Applicant;
  department: Department;
  status: FormStatus;
  referenceNo?: string;
  jurisdiction?: Jurisdiction;
  amendmentData?: FertilizersManufacturingLicenseAmendments;
  renewalData?: FertilizersWholesaleRenewalApplication;
  createdTimeStamp: Date;
  updatedTimeStamp?: Date;
  existingLicenseId?: string;
  isDeleted?: boolean;
  subCategory?: WholeSaleLicenseType;
}
