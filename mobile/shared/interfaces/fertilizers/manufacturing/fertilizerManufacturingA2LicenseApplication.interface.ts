import { Department } from "../../../utilities/enum/department";
import { FormStatus } from "../../../utilities/enum/formStatus";
import { Jurisdiction } from "../../address/jurisdiction.interface";
import { Applicant } from "../../applicant/Applicant.interface";
import { ApplicationForm } from "../../applicationForm/applicationForm.interface";
import { FertilizersManufacturingLicenseAmendments } from "../amendment/manufacturing/fertilizersLicenseAmendments";
import { ManufacturingA2LicenseRenewalApplication } from "../renewal/manufacturingA2LicenseRenewal.interface";
import { FertilizersManufacturingA2LicenseFormData } from "./FertilizersManufacturingA2LicenseFormData";

export interface FertilizerManufacturingA2LicenseApplication {
    id?: string;
    applicantId: string;
    jurisdictionId?: string;
    applicationFormId?: string;
    formData: FertilizersManufacturingA2LicenseFormData;
    applicationForm?: ApplicationForm;
    applicant?: Applicant;
    department: Department;
    status: FormStatus;
    referenceNo?: string;
    jurisdiction?: Jurisdiction;
    amendmentData?: FertilizersManufacturingLicenseAmendments;
    renewalData?: ManufacturingA2LicenseRenewalApplication;
    createdTimeStamp: Date;
    updatedTimeStamp?: Date;
    existingLicenseId?: string;
    isDeleted?: boolean;
}