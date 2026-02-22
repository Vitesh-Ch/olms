import { Applicant } from "../../applicant/Applicant.interface";
import { ApplicationForm } from "../../applicationForm/applicationForm.interface";
import { Jurisdiction } from "../../address/jurisdiction.interface";
import { FormStatus } from "../../../utilities/enum/formStatus";
import { Department } from "../../../utilities/enum/department";
import { SeedsDistrictFormData } from "./seedsDistrictFormData";
import { DistrictAmendmentType } from "../amendment/amendment.interface";
import { SeedsRenewalApplication } from "../renewal/renewalAmendment";

export interface SeedsDistrictApplication {
    id?: string;
    applicantId: string;
    jurisdictionId?: string;
    applicationFormId?: string;
    formData: SeedsDistrictFormData;
    applicationForm?: ApplicationForm;
    applicant?: Applicant;
    jurisdiction?: Jurisdiction;
    department: Department;
    status: FormStatus;
    referenceNo?: string;
    amendmentData?: DistrictAmendmentType;
    renewalData?: SeedsRenewalApplication;
    existingLicenseId?: string;
    isDeleted?: boolean;
    createdTimeStamp?: Date;
    updatedTimeStamp?: Date;
}
