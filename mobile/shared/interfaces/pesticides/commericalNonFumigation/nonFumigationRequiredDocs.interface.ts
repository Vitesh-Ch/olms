
import { Document } from "../../document/document.interface";
export interface NonFumigationRequiredDocs {
    requestLetter?: Document[];
    additionalGodownAgreement: Document[];
    Affidavit?: Document[]; 
    copyOfGST: Document[];
    panAadhaarCard: Document[];
    trainingCertificate?: Document[];
    routeMap?: Document[];
    biodataQualification?: Document[];
    authorizationLetter?: Document[];
    // pestControlAffidavit: Document[];
    leaseAgreement: Document[];
    personResponsibleAffidavit?: Document[];
    safetyStatement?: Document[];
    principalCertificates: Document[];
    existingStock?: Document[];
    otherStateLicenses: Document[];
    feeParticulars?: Document[];
    declaration: Document[];
    formII?: Document[];
  }
