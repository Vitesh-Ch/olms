import { Department } from "../../../../utilities/enum/department";
import { FormStatus } from "../../../../utilities/enum/formStatus";
import { Jurisdiction } from "../../../address/jurisdiction.interface";
import { Applicant } from "../../../applicant/Applicant.interface";
import { ApplicationForm } from "../../../applicationForm/applicationForm.interface";
import { StateAmendmentType } from "../../amendment/amendment.interface";
import { SeedsRenewalApplication } from "../../renewal/renewalAmendment";
import { SeedsStateBothFormData } from "./seedsStateBothFormData.interface";

export interface SeedsStateBothApplication {
    id?: string;
    applicantId: string;
    jurisdictionId?: string;
    applicationFormId?: string;
    formData: SeedsStateBothFormData;
    applicationForm?: ApplicationForm;
    applicant?: Applicant;
    jurisdiction?: Jurisdiction;
    department: Department;
    status: FormStatus;
    referenceNo?: string;
    amendmentData?: StateAmendmentType;
    renewalData?: SeedsRenewalApplication;
    existingLicenseId?: string;
    createdTimeStamp: Date;
    updatedTimeStamp?: Date;
    isDeleted?: boolean;
}