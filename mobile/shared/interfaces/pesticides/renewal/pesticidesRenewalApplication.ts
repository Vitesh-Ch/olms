import { ChallanDetails } from "../../additionalInterfaces/challanDetails.interface";
import { Document } from "../../document/document.interface";

export interface PesticidesRenewalApplication {
  id?: string;
  formData?: PesticidesRenewalFormData;
  challanDetails: ChallanDetails;
  snapShot?: Document;
}

export interface PesticidesRenewalFormData {
    requiredDocs?: RequiredDocsPesticidesRenewal;
}

export interface RequiredDocsPesticidesRenewal {
    uploadFormAWithSignature?: Document[];
    requestLetterFirm?: Document[];
    originalSeedLicense?: Document[];
    latestFormD?: Document[];
    selfCertifiedNonConviction?: Document[];
    bioDataPersonResponsible?: Document[];
    nominationOfAuthorized?: Document[];
    copyOfSelfDeclaration?: Document[];
    proofOfOwnership?: Document[];
    detailsOfProcessingFacility?: Document[];
    seedProductionPlan?: Document[];
    districtWiseMarketPlan?: Document[];
    latestAuthenticCopies?: Document[];
    inspectionReport?: Document[];
    otherDocs?: Document[];
}