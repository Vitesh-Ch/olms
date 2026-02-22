import { Department } from "../../../utilities/enum/department";
import { FormStatus } from "../../../utilities/enum/formStatus";
import { Jurisdiction } from "../../address/jurisdiction.interface";
import { Applicant } from "../../applicant/Applicant.interface";
import { ApplicationForm } from "../../applicationForm/applicationForm.interface";
import { RetailAmendmentType } from "../amendment/retail/retailAmendmentType";
import { PesticidesRenewalApplication } from "../renewal/pesticidesRenewalApplication";
import { InsecticideFormData } from "./insecticideFormData.interface";

export interface InsecticideApplication {
    id?: string;
    applicantId: string;
    jurisdictionId?: string;
    applicationFormId?: string;
    formData: InsecticideFormData;
    amendmentData?: RetailAmendmentType;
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