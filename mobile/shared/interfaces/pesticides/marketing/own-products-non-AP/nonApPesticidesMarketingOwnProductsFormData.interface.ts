import { ChallanDetails } from "../../../additionalInterfaces/challanDetails.interface";
import { DistributorDetails } from "../../../additionalInterfaces/distributorDetails";
import { Address } from "../../../address/address.interface";
import { Applicant } from "../../../applicant/Applicant.interface";
import { Document } from "../../../document/document.interface";
import { Person } from "../../../person/person.interface";
import { ExistingMarketerDetails } from "../../existingMarketerDetails";
import { Qualification } from "../../qualification.interface";
import { ManufacturingUnitDetails } from "../manufacturingUnitDetails.interface";
import { NonApPesticidesMarketingRequiredDocs } from "./nonApPesticidesMarketingRequriedDocs.interface";

export interface NonApPesticidesMarketingOwnProductsFormData {
    applicantDetails: Applicant;
    applicantAddress: Address;
    mainManufactureUnitDetails: ManufacturingUnitDetails;
    manufactureUnitDetails: ManufacturingUnitDetails[];
    applicantQualification: Qualification;
    chemistQualification: Qualification[];
    responsibleQualityPerson?: Person[];
    responsibleDayToDayPerson: Person[];
    responsibleAuthorizedPerson: Person[];
    saleAddress: Address[];
    isCoMarketing?: boolean;
    marketerDetails?: ExistingMarketerDetails[];
    isDristubutorExists?: boolean; // added for legacy flow
    distributors?: DistributorDetails[];
    otherApRequiredDocs: NonApPesticidesMarketingRequiredDocs;
    termsConditions?: boolean;
    pdfs?: Document[];
    snapShot?: Document;
    challanDetails?: ChallanDetails;
    licenseDoc?: Document;
    eSigned?: boolean;
    remarks?: string;
    legacyId?: string
}
