import { Document } from "../../../document/document.interface";
import { InsecticideDetails, InsecticideLicenseFumigation } from "../../Fumigation/InsecticideDetails";
import { OperatorTrainingDetails } from "../../Fumigation/OperatorTrainingDetails";

// Inclusion and Dletion Of Insecticides
export interface InclusionOfInsecticide {
    nameOfInsecticides?: string | string[];
    proposedMethylBromide?: InsecticideLicenseFumigation;
    proposedAluminumPhosphine?: InsecticideLicenseFumigation;
    existedMethylBromide?: InsecticideLicenseFumigation;
    existedAluminumPhosphine?: InsecticideLicenseFumigation;
    operatorTrainingDetails: OperatorTrainingDetails[];
    requiredDocs: InclusionOfInsecticideDocs;
}

export interface InclusionOfInsecticideDocs{
    requestLetter: Document[];
    manufacturingLicense: Document[];
    formII: Document[];
    fumigationALP?: Document[];
    accrediationALP?: Document[];
    fumigationMBR?: Document[];
    accrediationMBR?: Document[];
    educational: Document[];
    invoice: Document[];
    accessories: Document[];
}
export interface DeletionOfInsecticides {
    nameOfInsecticides?: string | string[];
    proposedMethylBromide?: InsecticideLicenseFumigation;
    proposedAluminumPhosphine?: InsecticideLicenseFumigation;
    existedMethylBromide?: InsecticideLicenseFumigation;
    existedAluminumPhosphine?: InsecticideLicenseFumigation;
    requiredDocs: InclusionOrDeletionOfInsecticidesOrPesticidesDocs;
}


export interface InclusionOrDeletionOfInsecticidesOrPesticidesDocs {
    copyOfPrincipal: Document[]
    accreditationCertificate: Document[]
    registrationCertificate: Document[]
    pcOperations?: Document[]
    fumigationEquip?: Document[]
}

// Inclusion of Operator
export interface Operator {
    nameOfOperator: string;
    durationOfTraining: string;
    CertificateAwardedDate: string;
    designation: string;
    qualification: string;
    pesticides: string[];
}

export interface OperatorDocs {
    copyOfAcademicCertificate: Document[];
    fumigationRegistrationCertificate: Document[];
    copyOfRecognitionCertificate: Document[];
}

export interface InclsuionOrDeletionOfOperator {
    nameOfOperator?: string | string[];
    existedOperator?: OperatorTrainingDetails[];
    proposedOperator: OperatorTrainingDetails[];
    requiredDocs?: OperatorDocs
}
// Update of pesticide validity

export interface UpdateOfPesticideValidity {
    existingPesticideDetails?: InsecticideDetails;
    pesticideDetails: InsecticideLicenseFumigation[];
    requiredDocs: InclusionOrDeletionOfInsecticidesOrPesticidesDocs
}
