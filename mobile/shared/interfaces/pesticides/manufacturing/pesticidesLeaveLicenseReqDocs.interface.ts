import { Document } from "../../document/document.interface";
export interface PesticidesLeaveLicenseReqDocs {
    declaration?: Document[];
    manufacturingLicense: Document[];
    formII?: Document[];
    affidavit: Document[];
    md_undertaking: Document[];
    leaveLicenseAgreement: Document[];
    cibrcCertificate: Document[];
    doctorLetter: Document[];
    udyamCertificate: Document[];
    formFour: Document[]
    pcb: Document[];
    chemistQualification: Document[]; 
    chemistBioData: Document[]; 
    daytoDayAdministrator: Document[];
    memorandumAssociation: Document[];  
    industriesCertificate: Document[];

}