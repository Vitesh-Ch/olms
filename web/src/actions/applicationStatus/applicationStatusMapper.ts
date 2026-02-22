import {
  ActionsTaken,
  ApplicationStatus,
} from "@/sharedinterfaces/applicationStatus/applicationStatus.interface";
import { Document } from "@/sharedinterfaces/document/document.interface";
import { ApplicationStageStatus } from "@/sharedutilities/enum/applicationStageStatus";
import {
  Application,
  ApplicationForm,
  ApplicationStatus as PrismaApplicationStatus,
} from "@prisma/client";
import { mapApplicationToStaffApplication } from "../application/applicationMapper";
import { InspectionReportType } from "@/sharedinterfaces/seeds/seedsTypes";

export const mapApplicationStatusToStaffApplication = (
  applicationStatus: ApplicationStatus,
  application: Application,
  applicationForm: ApplicationForm,
  designation?: string,
  processedBy?: string,
  username?: string | null,
): ApplicationStatus => {
  return {
    id: applicationStatus.id,
    applicationId: applicationStatus.applicationId,
    status: applicationStatus.status as unknown as ApplicationStageStatus,
    sequenceNumber: applicationStatus.sequenceNumber,
    verificationData: JSON.parse(JSON.stringify(applicationStatus.verificationData)) as InspectionReportType,
    stepNumber: applicationStatus.stepNumber,
    actionTaken: applicationStatus.actionTaken as unknown as ActionsTaken,
    designationId: applicationStatus.designationId,
    processedById: applicationStatus.processedById ?? undefined,
    designation: designation ?? undefined,
    processedBy: processedBy ?? undefined,
    application: mapApplicationToStaffApplication(application, applicationForm),
    applicant: applicationStatus.application?.applicant,
    isDeleted: applicationStatus.isDeleted,
    createdTimeStamp: applicationStatus.createdTimeStamp ?? undefined,
    updatedTimeStamp: applicationStatus.updatedTimeStamp ?? undefined,
    parentStepNumber: applicationStatus.parentStepNumber ?? undefined,
    username: username ?? undefined,
  };
};
