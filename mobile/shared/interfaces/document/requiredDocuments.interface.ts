import { Document } from './document.interface';

export interface RequiredDocumentsForDistrict {
  uploadSignedFormA: Document[];
  requestLetter: Document[];
  proofOfOwnership: Document[];
  legalCorrespondenceBioData: Document[];
  dayToDayAdminBio: Document[];
  bothBioData: Document[];
  selfDeclaration: Document[];
  otherDocs: Document[];
  rentalSaleStorage?: Document[];
}

export interface RequiredDocumentsForNotified {
  uploadSignedFormA: Document[];
  requestLetter: Document[];
  proofOfOwnership: Document[];
  legalCorrespondenceBioData: Document[];
  dayToDayAdminBio: Document[];
  bothBioData: Document[];
  selfDeclaration: Document[];
  otherDocs: Document[];
  copyOfPlantRegistration: Document[];
  processingFacility: Document[];
  detailsOfFarmer: Document[];
  detailsOfMarketPlan: Document[];
  latestNotifiedBreeder: Document[];
  inspectionReport?: Document[];
}

export interface RequiredDocumentsForNonNotified {
  uploadSignedFormA: Document[];
  requestLetter: Document[];
  proofOfOwnership: Document[];
  legalCorrespondenceBioData: Document[];
  dayToDayAdminBio: Document[];
  bothBioData: Document[];
  selfDeclaration: Document[];
  otherDocs: Document[];
  copyOfPlantRegistration: Document[];
  processingFacility: Document[];
  detailsOfFarmer: Document[];
  detailsOfMarketPlan: Document[];
  morphologicalCharacters?: Document[];
  dateOnYeildEvaluation?: Document[];
  evaluationReports?: Document[];
  germplasmInformation?: Document[];
  inspectionReport?: Document[];
  geacApproval?: Document[];
  latestNotifiedBreeder: Document[]
}

export interface RequiredDocumentsForBoth {
  uploadSignedFormA: Document[];
  requestLetter: Document[];
  proofOfOwnership: Document[];
  legalCorrespondenceBioData: Document[];
  dayToDayAdminBio: Document[];
  bothBioData: Document[];
  selfDeclaration: Document[];
  otherDocs: Document[];
  copyOfPlantRegistration?: Document[];
  processingFacility: Document[];
  detailsOfFarmer: Document[];
  detailsOfMarketPlan: Document[];
  latestNotifiedBreeder: Document[];
  inspectionReport?: Document[];
  morphologicalCharacters?: Document[];
  dateOnYeildEvaluation?: Document[];
  evaluationReports?: Document[];
  germplasmInformation?: Document[];
}
