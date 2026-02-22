import { OperatorTrainingDetails } from "./OperatorTrainingDetails";

export interface TechnicalExpertise {
  technicalExpertiseType?: boolean;
  methylBromide?: MethylBromideAndAluminumPhosphine;
  aluminumPhosphine?: MethylBromideAndAluminumPhosphine;
  pesticidesType?: string; //added for legacy
}

export interface MethylBromideAndAluminumPhosphine {
  stateReferenceNumber: string;
  nameOfRestrictedInsecticides: string;
  dateOfIssue?: Date;
  dateOfValidity?: Date;
  operatorDetails: OperatorTrainingDetails[];
}
