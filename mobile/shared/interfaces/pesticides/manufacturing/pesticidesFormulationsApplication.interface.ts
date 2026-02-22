import { Department } from "../../../utilities/enum/department";
import { FormStatus } from "../../../utilities/enum/formStatus";
import { Jurisdiction } from "../../address/jurisdiction.interface";
import { Applicant } from "../../applicant/Applicant.interface";
import { ApplicationForm } from "../../applicationForm/applicationForm.interface";
import { ManufacturingAmendmentType } from "../amendment/manufacturing/manufacturingAmendmentType";
import { PesticidesRenewalApplication } from "../renewal/pesticidesRenewalApplication";
import { PesticidesFormulationsFormData } from "./pesticidesFormulationsFormData.interface";

export interface PesticidesFormulationsApplication {
    id?: string;
    applicantId: string;
    jurisdictionId?: string;
    applicationFormId?: string;
    formData: PesticidesFormulationsFormData;
    applicationForm?: ApplicationForm;
    applicant?: Applicant;
    jurisdiction?: Jurisdiction;
    department: Department;
    status: FormStatus;
    referenceNo: string;
    isDeleted?: boolean;
    amendmentData?: ManufacturingAmendmentType;
    renewalData?: PesticidesRenewalApplication;
    createdTimeStamp: Date;
    updatedTimeStamp?: Date;
    existingLicenseId?: string;
}