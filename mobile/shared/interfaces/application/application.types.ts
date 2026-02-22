import { ApplicationForm } from '../applicationForm/applicationForm.interface.ts';
import { Applicant } from '../applicant/Applicant.interface.ts';
import { Jurisdiction } from '../address/jurisdiction.interface.ts';
import { Department } from '../../utilities/enum/department.ts';
import { FormStatus } from '../../utilities/enum/formStatus.ts';
import { Address } from '../address/address.interface.ts';
import { Qualification } from '../pesticides/qualification.interface.ts';
import { ChallanDetails } from '../additionalInterfaces/challanDetails.interface.ts';
import { Document } from '../document/document.interface.ts';
import {
  PesticidesApplicationAmendmentData,
  PesticidesApplicationFormData,
  PesticidesApplicationRenewalData,
} from '../pesticides/types';
import { MarketerDetails } from '../pesticides/amendment/manufacturing/inclusionOfMarketerLicenseFormulation.ts';
import { PesticideRetailAmendments } from '../pesticides/types/amendmentData.ts';
import {
  FertilizersManufacturingLicenseAmendments
} from '../fertilizers/amendment/manufacturing/fertilizersLicenseAmendments.ts';
import { FertilizersFormDataTypeForAmendmentType } from '../seeds/seedsTypes.ts';
import { PesticideFormulations } from '../pesticides/manufacturing/pesticideFormulations.interface.ts';
import { PesticidesTechnical } from '../pesticides/manufacturing/pesticidesTechnical.interface.ts';

export interface Application<F, A, R> {
  id?: string;
  applicantId: string;
  jurisdictionId?: string;
  applicationFormId?: string;
  applicationForm?: ApplicationForm;
  applicant?: Applicant;
  jurisdiction?: Jurisdiction;
  department: Department;
  status: FormStatus;
  referenceNo?: string;
  isDeleted?: boolean;
  createdTimeStamp?: Date;
  updatedTimeStamp?: Date;
  formData: F;
  amendmentData?: A;
  renewalData?: R;
}

export interface PesticidesApplicationFormDataBase {
  applicantDetails: Applicant;
  applicantAddress: Address;

  applicantQualification: Qualification;
  chemistQualification: Qualification[];
  responsiblePersonQualification: Qualification[];

  challanDetails: ChallanDetails;
  snapShot: Document;
  pdf: Document;

  marketerForLicenseDetails?: MarketerDetails[];
  formIII?: Document;
  licenseDoc?: Document;

  pesticidesFormulations?: PesticideFormulations;
  pesticidesTechnical?: PesticidesTechnical;
}

export type PesticidesApplication = Application<
  PesticidesApplicationFormData,
  PesticidesApplicationAmendmentData | PesticideRetailAmendments,
  PesticidesApplicationRenewalData
>;

export type FertilizersApplication = Application<
  FertilizersFormDataTypeForAmendmentType,
  FertilizersManufacturingLicenseAmendments,
  any
>