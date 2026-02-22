import { Document } from "../../../document/document.interface";
export interface PesticidesCoMarketingRequiredDocs {
    ownCoMarketingDocs?:OwnOtherMarketingRequiredDocs
    coMarketingDocs?: CoMarketingRequiredDocs
}

export interface OwnOtherMarketingRequiredDocs {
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
    specimenSignature?: Document[];
    cibrcDocs?: Document[];
    leaflets: Document[];
    addressOfOffice: Document[];
    declaration: Document[];
    copiesOfPCs?: Document[];
    districtLicense: Document[];
}

export interface CoMarketingRequiredDocs {
    coMarketingRequestLetter: Document[];
    coMarketingformIII: Document[];
    coMarketingEndorsement: Document[];
    coMarketingAgreement: Document[];
    coMarketingChemistAffidavit: Document[];
    coMarketingUndertakingDocs: Document[];
    coMarketingQualityCert: Document[];
    coMarketingCIBRCCert: Document[];
    coMarketingLeaflets: Document[];
}