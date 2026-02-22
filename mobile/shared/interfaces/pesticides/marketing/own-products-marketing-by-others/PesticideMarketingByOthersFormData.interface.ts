
import { Applicant } from "../../../applicant/Applicant.interface";
import { ManufacturingUnitDetails } from "../manufacturingUnitDetails.interface";
import { Qualification } from "../../qualification.interface";
import { Person } from "../../../person/person.interface";
import { PesticideMarketingByOthersRequiredDocs } from "./PesticideMarketingByOthersRequiredDocs.interface";
import { DistributorDetails } from "../../../additionalInterfaces/distributorDetails";
import { Address } from "../../../address/address.interface";
import { ExistingMarketerDetails } from "../../existingMarketerDetails";
import { Document } from "../../../document/document.interface";
import { ChallanDetails } from "../../../additionalInterfaces/challanDetails.interface";

export interface PesticideMarketingByOthersFormData {
    applicantDetails: Applicant;
    applicantAddress: Address;
    applicantQualification: Qualification;
    chemistQualification: Qualification[];
    responsibleQualityPerson?: Person[];
    responsibleDayToDayPerson: Person[];
    responsibleAuthorizedPerson: Person[];
    mainManufacturingUnitWithinAp: ManufacturingUnitDetails;
    manufacturingUnitWithinAp: ManufacturingUnitDetails[];
    manufacturingUnitsOtherThanAp: ManufacturingUnitDetails[];
    coMarketingbyOthersManufacturingUnit: ManufacturingUnitDetails[];
    saleAddress: Address[];
    isDristubutorExists?: boolean; // added for legacy flow
    distributors?: DistributorDetails[];
    isCoMarketing?: boolean;
    marketerDetails?: ExistingMarketerDetails;
    marketingByOthersRequiredDocs: PesticideMarketingByOthersRequiredDocs;
    snapShot?: Document;
    pdfs?: Document[];
    challanDetails?: ChallanDetails;
    licenseDoc?: Document;
    eSigned?: boolean;
    remarks?: string;
    legacyId?: string
}