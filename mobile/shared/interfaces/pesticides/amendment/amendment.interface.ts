// import { Address } from '../../address/address.interface';
// import { Document } from '../../document/document.interface';
// import { CibrcDetails } from '../cibrcDeatils.interface';
// import { Qualification } from '../qualification.interface';

// export interface ManufacturingAmendmentType {
//   changeOfFirmNameOrPremises: ChangeOfFirmNameOrPremises;
//   inclusionOrDeletionOfStorageStockPoint: StorageStockPointModification;
//   inclusionOrDeletionOfInsecticidePesticideFormulation: InsecticidePesticideFormulationModification;
//   inclusionOrDeletionOfInsecticidePesticideTechnical: InsecticidePesticideTechnicalModification;
//   inclusionOrDeletionOfChemist: ChemistModification;
//   // inclusionOrDeletionOfPersonForDayToDayAdmin: AdminPersonModification;
//   // inclusionOrDeletionOfPersonForLegalMatters: LegalPersonModification;
//   // updationOfPCBConsent: PCBConsentUpdation;
//   // leaveLicense: LeaveLicenseDetails;
//   // spareCapacityUtilization: SpareCapacityUtilizationDetails;
//   // loanLicense: LoanLicenseDetails;
//   // inclusionOfMarketerInLicense: MarketerInclusionDetails;
//   // challanDetails: ChallanDetails;
// }

// export interface ChangeOfFirmNameOrPremises {
//   existedFirmName: string;
//   existedManufacturingAddress: Address;
//   proposedFirmName: string;
//   proposedManufacturingAddress: Address;
//   requiredDocs: RequiredDocsForFirmNameOrPremises;
// }

// export interface RequiredDocsForFirmNameOrPremises {
//   certificateOfIncorporation: Document[];
//   ownershipCertificate: Document[];
//   copyOfGST: Document[];
//   copyOfPAN: Document[];
//   copyOfLicense: Document[];
// }

// export interface StorageStockPointModification {
//   existedStorageAddress: Address[];
//   proposedStorageAddress: Address[];
//   requiredDocs: RequiredDocsForStorageStockPoint;
// }

// export interface RequiredDocsForStorageStockPoint {
//   ownershipCertificate: Document[];
//   proposedStorageStock: Document[];
//   copyOfLicense: Document[];
// }

// export interface InsecticidePesticideFormulationModification {
//   existedPesticideFormulation: CibrcDetails[];
//   proposedPesticideFormulation: CibrcDetails[];
//   requiredDocs: RequiredDocsForPesticideFormulationOrTechnical;
// }

// export interface InsecticidePesticideTechnicalModification {
//   existedPesticideFormulation: CibrcDetails[];
//   proposedPesticideFormulation: CibrcDetails[];
//   requiredDocs: RequiredDocsForPesticideFormulationOrTechnical;
// }

// export interface RequiredDocsForPesticideFormulationOrTechnical {
//   requestLetterOfFormulation: Document[];
//   attestedCopiesOfCIBRC: Document[];
//   pcb: Document[];
//   copyOfLicense: Document[];
// }

// export interface ChemistModification {
//   existedChemist: Qualification[];
//   proposedChemist: Qualification[];
//   requiredDocs: RequiredDocsForChemist;
// }

// export interface RequiredDocsForChemist {
//   authorizationLetter: Document[];
//   bioDataOfChemist: Document[];
//   qualificationCertificate: Document[];
//   affidavitChemist: Document[];
//   copyOfAadharCard: Document[];
// }
