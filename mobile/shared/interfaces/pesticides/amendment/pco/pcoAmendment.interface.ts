import { ChallanDetails } from "../../../additionalInterfaces/challanDetails.interface";
import { Document } from "../../../document/document.interface";
import { ChangeOfPCOFirmNameOrPremises } from "../manufacturing/changeOfFirmName.interface";
import { InclsuionOrDeletionOfOperator, DeletionOfInsecticides, UpdateOfPesticideValidity,InclusionOfInsecticide } from "./pcoAllAmendment.interface";

export interface PcoAmendmentType {
    firmType: string;
    changeOfFirmNameOrPremises: ChangeOfPCOFirmNameOrPremises;
    inclusionOfInsecticides: InclusionOfInsecticide;
    DeletionOfInsecticides: DeletionOfInsecticides;
    inclusionOfOperator: InclsuionOrDeletionOfOperator;
    deletionOfOperator: InclsuionOrDeletionOfOperator;
    updateOfPesticideValidity: UpdateOfPesticideValidity;
    challanDetails: ChallanDetails;
    snapShot?: Document;
}