import { ChallanDetails } from "../../../additionalInterfaces/challanDetails.interface";
import { Document } from "../../../document/document.interface";
import { DeletionOfInsecticide } from "./deletionOfProducts";
import { DeletionOfDistributorsPrincipalCertificate, InclusionOfDistributorsPrincipalCertificate } from "./inclusionAndDeletionOfDistributorsPrincipalCertificate";
import { DeletionOfMarketers, DeletionOfMarketerPesticides,  InclusionOfMarketerPesticides, InclusionOfMarketers } from "./inclusionAndDeletionOfMarketer";
import { DeletionOfSalePoint, InclusionOfSalePoint } from "./inclusionAndDeletionOfStoragePoint";
import { DeletionOfAuthorizedPerson, DeletionOfPersonResponsibleDayToDay, DeletionOfPersonResponsibleForQualityControl, InclusionOfAuthorizedPerson, InclusionOfPersonResponsibleDayToDay, InclusionOfPersonResponsibleForQualityControl } from "./inclusionAndDeletionResponsiblePersonDayToDay";
import { InclusionOfInsecticides, ChangeOfFirmName, InclusionOfNewManufactureUnit } from "./inclusionOfProducts";

export interface MarketingAmendmentType {
    firmType: string;
    changeOfFirmName: ChangeOfFirmName;
    inclusionOfInsecticideInPC: InclusionOfInsecticides;
    deletionOfInsecticideInPC: DeletionOfInsecticide;
    inclusionOfPersonResponsibleForQualityControl: InclusionOfPersonResponsibleForQualityControl;
    deletionOfPersonResponsibleForQualityControl: DeletionOfPersonResponsibleForQualityControl;
    inclusionOfPersonResponsibleDayToDay: InclusionOfPersonResponsibleDayToDay;
    deletionOfPersonResponsibleDayToDay: DeletionOfPersonResponsibleDayToDay;
    inclusionOfAuthorizedPerson: InclusionOfAuthorizedPerson;
    deletionOfAuthorizedPerson: DeletionOfAuthorizedPerson;
    inclusionOfDistributorsPrincipalCertificate: InclusionOfDistributorsPrincipalCertificate;
    deletionOfDistributorsPrincipalCertificate: DeletionOfDistributorsPrincipalCertificate;
    inclusionOfSalePoint: InclusionOfSalePoint;
    deletionOfSalePoint: DeletionOfSalePoint;
    inclusionOfMarketerPesticides: InclusionOfMarketerPesticides;
    deletionOfMarketerPesticides: DeletionOfMarketerPesticides;
    inclusionOfMarketers: InclusionOfMarketers;
    deletionOfMarketers: DeletionOfMarketers;
    inclusionOfNewManufactureUnit: InclusionOfNewManufactureUnit;
    challanDetails: ChallanDetails;
    snapShot?: Document
}
