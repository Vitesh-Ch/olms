import { Document } from "../../document/document.interface";

export interface PesticideManufactureReqDocs {
    affidavit: Document[];
    md_undertaking: Document[];
    staffQualificationCert: Document[];
    chemistBioData: Document[];
    responsibleDaytoDayDocs: Document[];
    firmStatus: Document[];
    doctorLetter: Document[];
    incoporationCertificate: Document[];
    memorandumOfAssociation: Document[];
    industriesCertificate: Document[];
    pcbConsentOrder: Document[];
    cibrcCertificate?: Document[];
    appcbCertificate?: Document[];
    responsiblePersonDocs?: Document[];
    qualificationDocs?: Document[];
    statement?: Document[];
    feeDetails?: Document[];
    gst?: Document[];
    pan?: Document[];
}
