import { Applicant } from "../../applicant/Applicant.interface";
import { ApplicationForm } from "../../applicationForm/applicationForm.interface";
import { Jurisdiction } from "../../address/jurisdiction.interface";
import { FormStatus } from "../../../utilities/enum/formStatus";
import { Department } from "../../../utilities/enum/department";
import { PesticidesFumigationFormData} from "./PesticidesFumigationFormData";
import { PcoAmendmentType } from "../amendment/pco/pcoAmendment.interface";
import { PesticidesRenewalApplication } from "../renewal/pesticidesRenewalApplication";

export interface PesticidesFumigationApplication {
    id?: string;
    applicantId : string;
    jurisdictionId?: string;
    applicationFormId?: string;
    formData: PesticidesFumigationFormData;
    applicationForm?: ApplicationForm;
    applicant?: Applicant;
    department: Department;
    status: FormStatus;
    referenceNo?:string;
    jurisdiction?: Jurisdiction;
    amendmentData?: PcoAmendmentType;
    renewalData?: PesticidesRenewalApplication;
    createdTimeStamp: Date;
    updatedTimeStamp?: Date;
    existingLicenseId?: string;
    isDeleted?: boolean
}