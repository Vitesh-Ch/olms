import { Department } from '../../../utilities/enum/department';
import { FormStatus } from '../../../utilities/enum/formStatus';
import { Jurisdiction } from '../../address/jurisdiction.interface';
import { Applicant } from '../../applicant/Applicant.interface';
import { ApplicationForm } from '../../applicationForm/applicationForm.interface';
import { FertilizersManufacturingLicenseAmendments } from '../amendment/manufacturing/fertilizersLicenseAmendments';
import { FertilizersRetailRenewalApplication } from '../renewal/fertilizersRetailRenewal.interface';
import {
  FertilizersRetailFormData,
  RetailLicenseType,
} from './fertilizersRetailFormData.interface';

export interface FertilizerRetailApplication {
  id?: string;
  applicantId: string;
  jurisdictionId?: string;
  applicationFormId?: string;
  formData: FertilizersRetailFormData;
  applicationForm?: ApplicationForm;
  applicant?: Applicant;
  department: Department;
  status: FormStatus;
  referenceNo?: string;
  jurisdiction?: Jurisdiction;
  amendmentData?: FertilizersManufacturingLicenseAmendments;
  renewalData?: FertilizersRetailRenewalApplication;
  createdTimeStamp: Date;
  updatedTimeStamp?: Date;
  existingLicenseId?: string;
  isDeleted?: boolean;
  subCategory?: RetailLicenseType;
}
