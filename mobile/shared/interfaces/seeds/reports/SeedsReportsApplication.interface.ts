import { Department } from "../../../utilities/enum/department";
import { FormStatus } from "../../../utilities/enum/formStatus";
import { Jurisdiction } from "../../address/jurisdiction.interface";
import { Applicant } from "../../applicant/Applicant.interface";
import { ApplicationForm } from "../../applicationForm/applicationForm.interface";
import { SeedsFormDataType } from "../seedsTypes";
import { SeedsReportsData } from "./SeedsReportsData";

export interface SeedsReportsApplication {
    id?: string;
    applicantId: string;
    jurisdictionId?: string;
    applicationFormId?: string;
    formData: SeedsFormDataType;
    applicationForm?: ApplicationForm;
    applicant?: Applicant;
    jurisdiction?: Jurisdiction;
    department: Department;
    status: FormStatus;
    reportsData: SeedsReportsData;
    referenceNo?: string;
    createdTimeStamp: Date;
    updatedTimeStamp?: Date;
    isDeleted?: boolean;
}