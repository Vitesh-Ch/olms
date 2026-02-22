import { ApplicationStageStatus } from '../../utilities/enum/applicationStageStatus';
import { Applicant } from '../applicant/Applicant.interface';
import { Application } from '../application/Application.interface';
import { Action } from '../applicationForm/applicationForm.interface';
import { Document } from '../document/document.interface';
import { InspectionReportType } from '../seeds/seedsTypes';

export interface ApplicationStatus {
  id?: string;
  applicationId: string;
  status?: ApplicationStageStatus;
  sequenceNumber: number;
  verificationData?: InspectionReportType;
  stepNumber: string;
  actionTaken: ActionsTaken;
  designationId: string;
  processedById?: string;
  designation?: string;
  processedBy?: string;
  application?: Application;
  parentStepNumber?: string;
  isDeleted: boolean;
  applicant?: Applicant;
  createdTimeStamp?: Date;
  updatedTimeStamp?: Date;
  username?: string;
}

export interface ActionsTaken {
  actions: Action[];
  documents: Document[];
  status?: StepStatus;
  remarks?: string;
  inspectionDocs?: Document[];
}

export enum StepStatus {
  PENDING = 'PENDING',
  INSPECTION_PENDING = 'INSPECTION_PENDING',
  INSPECTION_COMPLETED = 'INSPECTION_COMPLETED',
  RECEIVED = 'RECEIVED',
  FORWARDED = 'FORWARDED',
  APPROVED = 'APPROVED',
  RETURNED = 'RETURNED',
  RETURN_TO_MAO = 'Return to MAO',
  RETURN_TO_APPLICANT = 'Return to Applicant',
  REJECTED = 'REJECTED',
}
