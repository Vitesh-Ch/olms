import { Department } from '../../../utilities/enum/department';
import { FormStatus } from '../../../utilities/enum/formStatus';
import { Jurisdiction } from '../../address/jurisdiction.interface';
import { Applicant } from '../../applicant/Applicant.interface';
import { ApplicationForm } from '../../applicationForm/applicationForm.interface';
import { FertilizersManufacturingLicenseAmendments } from '../amendment/manufacturing/fertilizersLicenseAmendments';
import { FertilizerManufacturingFLicenseRenewalApplication } from '../renewal/manufacturingFLicenseRenewal.interface';
import { FertilizersManufacturingFLicenseFormData } from './fertilizerManufacturingFLicenseFormData';

export interface FertilizersManufacturingFLicenseApplication {
  id?: string;
  applicantId: string;
  jurisdictionId?: string;
  applicationFormId?: string;
  formData: FertilizersManufacturingFLicenseFormData;
  applicationForm?: ApplicationForm;
  applicant?: Applicant;
  department: Department;
  status: FormStatus;
  referenceNo?: string;
  jurisdiction?: Jurisdiction;
  amendmentData?: FertilizersManufacturingLicenseAmendments;
  renewalData?: FertilizerManufacturingFLicenseRenewalApplication
  createdTimeStamp: Date;
  updatedTimeStamp?: Date;
  existingLicenseId?: string;
  isDeleted?: boolean;
}
