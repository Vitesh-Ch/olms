import { Document } from "../../../document/document.interface";
import { Person } from "../../../person/person.interface";
import { Qualification } from "../../qualification.interface";

export interface InclusionOfPersonResponsibleDayToDay {
  chooseThePerson: string;
  selectedPerson: string;
  proposedPersonResponsibleDayToDay: Person[] // array is required since it is possible to add multiple persons;
  requiredDocs: RequiredDocsPersonResponsibleDayToDay;
}

export interface DeletionOfPersonResponsibleDayToDay {
  // indexes required for deletion
  indexesToDelete?: number[];
  chooseThePerson: string;
  existingPersonResponsibleDayToDay: Person[] // array of persons required since it is possible to delete multiple persons;
  requiredDocs: RequiredDocsForDeletionOfPersonResponsibleDayToDay;
}

export interface InclusionOfPersonResponsibleForQualityControl {
  chooseThePerson: string[];
  existingPersonResponsibleForQualityControl: Qualification[]
  proposedPerson: Qualification[] // array is required since it is possible to add multiple persons;
  requiredDocs: RequiredDocsPersonResponsible;
}

export interface DeletionOfPersonResponsibleForQualityControl {
  // indexes required for deletion
  indexesToDelete?: number[];
  chooseThePerson: string;
  existingProposedPerson: Person[] // array of persons required since it is possible to delete multiple persons;
  requiredDocs: RequiredDocsPersonResponsible;
}
export interface InclusionOfAuthorizedPerson {
  chooseThePerson: string;
  existingPersonResponsibleAuthorized: Person[]
  proposedPerson: Person[]; // array is required since it is possible to add multiple persons
  requiredDocs: RequiredDocsPersonResponsible;
}

export interface DeletionOfAuthorizedPerson {
  // indexes required for deletion
  indexesToDelete?: number[];
  chooseThePerson: string;
  existingProposedPerson: Person[]; // array of persons required since it is possible to delete multiple persons
  requiredDocs: RequiredDocsPersonResponsibleDayToDay;
}
export interface RequiredDocsPersonResponsibleDayToDay {
  copyOfPreviousEndorsement?: Document[];
  requestLetter: Document[];
  copyOfResolutionBoard?: Document[];
  affidavitFromPerson?: Document[];
  copiesOfPcs?: Document[];
  nameAndAddressOfPerson?: Document[];
}
export interface RequiredDocsPersonResponsible {
  copyOfPreviousEndorsement?: Document[];
  requestLetter: Document[];
  copyOfResolutionBoard?: Document[];
  affidavitFromPerson?: Document[];
  copiesOfPcs?: Document[];
    undertakingDocs?: Document[];
    copyOfManufacturingLicense ?: Document[];
}
export interface RequiredDocsForDeletionOfPersonResponsibleDayToDay {
  copyOfPreviousEndorsement?: Document[];
  letterOfRequestingApproval: Document[];
  copyOfResolutionBoard?: Document[];
  copiesOfPcs?: Document[];
}

