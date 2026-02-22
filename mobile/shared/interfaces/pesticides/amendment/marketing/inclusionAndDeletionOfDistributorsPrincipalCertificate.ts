import { DistributorDetails } from "../../../additionalInterfaces/distributorDetails";
import { Document } from "../../../document/document.interface";
export interface InclusionOfDistributorsPrincipalCertificate {
    proposedDistributors: DistributorDetails[];
    requiredDocs: RequiredDocsOfDistributors;
}

export interface DeletionOfDistributorsPrincipalCertificate {
    indexesToDelete?: number[];
    chooseDistributors: string[];
    // existingDistributors: DistributorDetails[];
    requiredDocs: RequiredDocsOfDistributors;
}

export interface RequiredDocsOfDistributors {
    copyOfPrevious?: Document[];
    requestLetter?: Document[];
    copyOfPesticide?: Document[];
    copiesOfPCs?: Document[];
}