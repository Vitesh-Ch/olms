import { ChallanDetails } from "../../../additionalInterfaces/challanDetails.interface";
import { Address } from "../../../address/address.interface";
import { Document } from "../../../document/document.interface";
import { OperatorDetailsNonFumigation } from "../../commericalNonFumigation/operatorDetailsNonFumigation.interface";
import { ResponsiblePersonNonFumigation } from "../../commericalNonFumigation/responsiblePerson.interface";
import { RentalAgreement } from "../retail/retailAllAmendments";

export interface NonFumigationAmendmentType {
    firmType: string;
    changeOfTechnicalPerson: ChangeOfTechnicalPerson;
    inclusionOfTechnicalPerson: InclusionOfTechnicalPerson;
    changeOfResponsibleperson: NonChangeOfResponsiblePerson;
    rentalAgreement: RentalAgreement;
    // duplicateLicense: DuplicateLicense;
    inclusionOfGodown: InclusionOfGodown;
    cancellationOfLicense: CancellationOfLicense;
    // pestControl: PestControl;
    challanDetails: ChallanDetails;
    snapShot?: Document;
}

export interface InclusionOfGodown {
    godownDetails?: Address[];
    requiredDocs: RequiredDocsForInclusionOfGodown;
}

export interface RequiredDocsForInclusionOfGodown {
    rentalAgreement: Document[];
    gst: Document[];
    licenseCopy: Document[];
}

export interface DuplicateLicense {
    requiredDocs: RequiredDocsForDuplicateLicense;
}

export interface RequiredDocsForDuplicateLicense {
    representationOfDealer: Document[];
    inspectionReport: Document[];
    gst: Document[];
    photos: Document[];
}

export interface NonChangeOfResponsiblePerson {
    responsiblePersonDetails: ResponsiblePersonDetails;
    requiredDocs: RequiredDocsForNonFumigationResponsiblePerson;
}
export interface ResponsiblePersonDetails {
    dropDownName: string;
    index?: number;
    responsiblePerson: ResponsiblePersonNonFumigation;
}

export interface RequiredDocsForNonFumigationResponsiblePerson {
    responsiblePersonWillingLetter: Document[];
    declarationOfResponsiblePerson: Document[];
    copyOfLicense: Document[];
    gst: Document[];
}

export interface ChangeOfTechnicalPerson {
    operatorDetails: operatorDetails[];
    requiredDocs: RequiredDocsForChangeOfTechnicalPerson;
}
export interface InclusionOfTechnicalPerson {
    proposedOperatorDetails: OperatorDetailsNonFumigation[];
    requiredDocs: RequiredDocsForChangeOfTechnicalPerson;
}

export interface operatorDetails {
    dropDownName?: string;
    index?: number;
    nameOfOperator?: string;
    nameOfTrainig?: string;
    durationOfTraining?: string;
    certificateAwardedDate: string;
    proposedOperatorDetails: OperatorDetailsNonFumigation;
}

export interface RequiredDocsForChangeOfTechnicalPerson {
    underTakingTechnicalPerson: Document[];
    responsiblePerson: Document[];
    inspectionReport: Document[];
    copyOfLicense: Document[];
}

export interface CancellationOfLicense {
    requiredDocs: RequiredDocsForCancellationOfLicense;
}

export interface RequiredDocsForCancellationOfLicense {
    licenseCopy: Document[];
    inspectionReport: Document[];
}
export interface PestControl {
    requiredDocs: RequiredDocsForPestControl;
}

export interface RequiredDocsForPestControl {
    licenseCopy: Document[];
    gst: Document[];
    photos: Document[];
    aadharCard: Document[];
    responsiblePerson: Document[];
    rentalAgreement: Document[];
    bachelorOfScience: Document[];
}