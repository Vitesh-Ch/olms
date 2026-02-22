import { Applicant } from "../../applicant/Applicant.interface";
import { ApplicationForm } from "../../applicationForm/applicationForm.interface";
import { Jurisdiction } from "../../address/jurisdiction.interface";
import { FormStatus } from "../../../utilities/enum/formStatus";
import { Department } from "../../../utilities/enum/department";
import { PesticidesBothFormData } from "./pesticidesBothFormData.interface";
import { ManufacturingAmendmentType } from "../amendment/manufacturing/manufacturingAmendmentType";
import { PesticidesRenewalApplication } from "../renewal/pesticidesRenewalApplication";


export interface PesticidesBothApplication {
    id?: string;
    applicantId: string;
    jurisdictionId?: string;
    applicationFormId?: string;
    formData: PesticidesBothFormData;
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
