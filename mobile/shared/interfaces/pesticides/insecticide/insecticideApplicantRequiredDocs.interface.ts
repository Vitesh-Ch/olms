import { Document } from "../../document/document.interface";

export interface InsecticideApplicantRequiredDocs {
    proofOfAge:Document[];
    proofOfExperience:Document[];
    salesTurnOver?:Document[];
    aadharCard:Document[];
    qualificationCertificate:Document[];
}