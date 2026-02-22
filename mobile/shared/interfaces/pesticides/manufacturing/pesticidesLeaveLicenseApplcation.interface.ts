import { Department } from "../../../utilities/enum/department";
import { FormStatus } from "../../../utilities/enum/formStatus";
import { Jurisdiction } from "../../address/jurisdiction.interface";
import { Applicant } from "../../applicant/Applicant.interface";
import { ApplicationForm } from "../../applicationForm/applicationForm.interface";
import { ManufacturingAmendmentType } from "../amendment/manufacturing/manufacturingAmendmentType";
import { PesticidesRenewalApplication } from "../renewal/pesticidesRenewalApplication";
import { PesticidesLeaveLicenseFormData } from "./pesticidesLeaveLicenseFormData.interface";

export interface PesticidesLeaveLicenseApplcation {
    id?: string;
    applicantId: string;
    jurisdictionId?: string;
    applicationFormId?: string;
    formData: PesticidesLeaveLicenseFormData;
    applicationForm?: ApplicationForm;
    applicant?: Applicant;
    jurisdiction?: Jurisdiction;
    department: Department;
    status: FormStatus;
    referenceNo: string;
    amendmentData?: ManufacturingAmendmentType;
    renewalData?: PesticidesRenewalApplication;
    isDeleted?: boolean;
    createdTimeStamp: Date;
    updatedTimeStamp?: Date;
    existingLicenseId?: string;
}