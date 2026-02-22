import { Department } from "../../../utilities/enum/department";
import { FormStatus } from "../../../utilities/enum/formStatus";
import { Jurisdiction } from "../../address/jurisdiction.interface";
import { Applicant } from "../../applicant/Applicant.interface";
import { ApplicationForm } from "../../applicationForm/applicationForm.interface";
import { NonFumigationAmendmentType } from "../amendment/non-fumigation/NonFumigation";
import { PesticidesRenewalApplication } from "../renewal/pesticidesRenewalApplication";
import { NonFumigationFormData } from "./nonFumigationFormData.interface";

export interface NonFumigationApplication {
    id?: string;
    applicantId: string;
    jurisdictionId?: string;
    applicationFormId?: string;
    formData: NonFumigationFormData;
    amendmentData?: NonFumigationAmendmentType;
    applicationForm?: ApplicationForm;
    applicant?: Applicant;
    jurisdiction?: Jurisdiction;
    department: Department;
    status: FormStatus;
    renewalData?: PesticidesRenewalApplication;
    referenceNo: string;
    isDeleted?: boolean;
    createdTimeStamp: Date;
    updatedTimeStamp?: Date;
    existingLicenseId?: string;
}