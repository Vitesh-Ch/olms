import { Document } from "../document/document.interface";

export interface NonNotifiedDOC {
    morphology: Document[];
    agronomic: Document[];
    dnaFingerprint: Document[];
    dusReport: Document[];
    labelOfVariety: Document[];
    multiLocation: Document[];
    geacApproval: Document[];
    leafLet: Document[];
    sauTrailReport: Document[];
}