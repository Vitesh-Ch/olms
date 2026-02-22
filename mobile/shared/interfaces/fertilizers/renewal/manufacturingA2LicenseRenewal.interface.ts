import { ChallanDetails } from "../../additionalInterfaces/challanDetails.interface";
import { Address } from "../../address/address.interface";
import { Applicant } from "../../applicant/Applicant.interface";
import { Document } from "../../document/document.interface";
import { DetailsOfChemist, PersonResponsibleDetails } from "../manufacturing/fertilizerManufacturingFLicenseFormData";
import { RequiredDocsForA2License } from "../manufacturing/FertilizersManufacturingA2LicenseFormData";
import { FertilizersRenewalData } from "./fertilizersWholesaleRenewal.interface";

export interface ManufacturingA2LicenseRenewalApplication {
    id?: string;
    renewalFormData: ManufacturingA2RenewalFormData;
    challanDetails: ChallanDetails;
    snapShot?: Document;
}

export interface ManufacturingA2RenewalFormData {
    applicantDetails: Applicant;
    storageAddress?: Address[]; //it will be added new in the renewal so old will be in existing and new will be in proposed data
    responsiblePerson: PersonResponsibleDetails[];
    addNewPerson?: boolean;
    personResponsibleForLegalMatters?: PersonResponsibleDetails[];
    chemistDetails: DetailsOfChemist[];
    addNewChemist?: boolean;
    newChemist?: DetailsOfChemist[];
    exsistingData?: FertilizersRenewalData;
    praposedData?: FertilizersRenewalData;
    a2RenewalRequiredDocs: RequiredDocsForA2License;
    legacyId?: string;
    snapShot?: Document;
    licenseDoc?: Document;
    remarks?: string;
}
