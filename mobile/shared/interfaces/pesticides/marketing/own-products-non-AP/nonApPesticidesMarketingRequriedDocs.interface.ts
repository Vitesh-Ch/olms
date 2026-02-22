import { Document } from "../../../document/document.interface";

export interface NonApPesticidesMarketingRequiredDocs {
    requestLetter: Document[];
    formIII: Document[];
    affidavit: Document[];
    undertakingDocs: Document[];
    resolutionCopy: Document[];
    responsiblePersonDocs: Document[];
    authorizedPersonDocs: Document[];
    monthlySalesReport?: Document[];
    nonOffenceCertificate: Document[];
    qualityPerformanceCertificate: Document[];
    cibrcDocs?: Document[];
    leaflets: Document[];
    addressOfOffice: Document[];
    declaration: Document[];
    copiesOfPCs?: Document[];
    districtLicense?: Document[];
    principaCertificatePdf?: Document;
    marketingEndorsmentPdf?: Document;
    annxurePdf?: Document;
    applicationPdf?: Document;
    otherDocs?: Document[];
    productRegistrationCertificate?: Document[];
    specimenSignature?: Document[]
}