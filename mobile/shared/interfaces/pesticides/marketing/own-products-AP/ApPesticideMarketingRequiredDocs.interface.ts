import { Document } from "../../../document/document.interface";

export interface ApPesticideMarketingRequiredDocs {
    requestLetter: Document[];
    formIII: Document[];
    affidavit: Document[];
    undertakingDocs: Document[];
    productRegistrationCertificate?: Document[];
    qualityPerformanceCertificate: Document[];
    resolutionCopy: Document[];
    responsiblePersonDocs: Document[]; 
    authorizedPersonDocs: Document[];
    monthlySalesReport?: Document[];
    nonOffenceCertificate: Document[];
    leaflets: Document[];
    addressOfOffice: Document[];
    declaration: Document[];
    copiesOfPCs?: Document[];
    districtLicense: Document[];
    specimenSignature?: Document[];
    otherDocs?: Document[];
}
