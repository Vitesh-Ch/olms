import { Document } from '../../document/document.interface';

export interface PesticidesNocFormBReqDocs {
    appliedPersonLicenseCopy: Document[];
    premisesProviderLicenseCopy: Document[];
    leaveAgreement: Document[];
    cibrcCertificate: Document[];
}