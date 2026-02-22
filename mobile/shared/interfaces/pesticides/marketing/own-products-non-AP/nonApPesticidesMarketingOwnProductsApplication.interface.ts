import { Department } from "../../../../utilities/enum/department";
import { FormStatus } from "../../../../utilities/enum/formStatus";
import { Jurisdiction } from "../../../address/jurisdiction.interface";
import { Applicant } from "../../../applicant/Applicant.interface";
import { ApplicationForm } from "../../../applicationForm/applicationForm.interface";
import { MarketingAmendmentType } from "../../amendment/marketing/marketingAmendmentType";
import { PesticidesRenewalApplication } from "../../renewal/pesticidesRenewalApplication";
import { NonApPesticidesMarketingOwnProductsFormData } from "./nonApPesticidesMarketingOwnProductsFormData.interface";

export interface NonApPesticidesMarketingOwnProductsApplication{
    id?: string;
    applicantId: string;
    jurisdictionId?: string;
    applicationFormId?: string;
    formData: NonApPesticidesMarketingOwnProductsFormData;
    renewalData?: PesticidesRenewalApplication;
    amendmentData?: MarketingAmendmentType;
    applicationForm?: ApplicationForm;
    applicant?: Applicant;
    jurisdiction?: Jurisdiction;
    department: Department;
    status: FormStatus;
    referenceNo: string;
    isDeleted?: boolean;
    createdTimeStamp: Date;
    updatedTimeStamp?: Date;
    existingLicenseId?: string;
}
