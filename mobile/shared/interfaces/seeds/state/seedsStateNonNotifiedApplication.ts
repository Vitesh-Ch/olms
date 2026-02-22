import { Applicant } from "../../applicant/Applicant.interface";
import { ApplicationForm } from "../../applicationForm/applicationForm.interface";
import { Jurisdiction } from "../../address/jurisdiction.interface";
import { FormStatus } from "../../../utilities/enum/formStatus";
import { Department } from "../../../utilities/enum/department";
import { SeedsStateNonNotifiedFormData } from "./seedsStateNonNotifiedFormData";
import { StateAmendmentType } from "../amendment/amendment.interface";
import { SeedsRenewalApplication } from "../renewal/renewalAmendment";

export interface SeedsStateNonNotifiedApplication {
    id?: string;
    applicantId: string;
    jurisdictionId?: string;
    applicationFormId?: string;
    formData: SeedsStateNonNotifiedFormData;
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
