import { ChallanDetails } from '../../../additionalInterfaces/challanDetails.interface';
import { Document } from '../../../document/document.interface';
import { ChangeOfFirmNameOrPremises } from '../manufacturing/changeOfFirmName.interface';
import {
    DeletionOfInsecticidePesticideFormulation,
    DeletionOfResponsibleAndLegalPerson,
    DeletionOfStorageStockPoint,
    InclusionOrDeletionOfChemist,
    InclusionOfInsecticidePesticideFormulation,
    InclusionOfResponsibleAndLegalPerson,
    InclusionOfStorageStockPoint,
} from '../manufacturing/inclusionAndDeletion.interface';
import { DeletionOfMfgMarketerLicense, InclusionOfMarketerLicense } from '../manufacturing/inclusionOfMarketerLicenseFormulation';

export interface LeaveLicenseAmendmentType {
    firmType: string;
    changeOfFirmNameOrPremises: ChangeOfFirmNameOrPremises;
    inclusionOfStorageStockPoint: InclusionOfStorageStockPoint;
    deletionOfStorageStockPoint: DeletionOfStorageStockPoint;
    inclusionOfPesticide: InclusionOfInsecticidePesticideFormulation;
    deletionOfPesticide: DeletionOfInsecticidePesticideFormulation;
    inclusionOfChemist: InclusionOrDeletionOfChemist;
    deletionOfChemist: InclusionOrDeletionOfChemist;
    inclusionOfResponsibleAndLegalPerson: InclusionOfResponsibleAndLegalPerson;
    deletionOfResponsibleAndLegalPerson: DeletionOfResponsibleAndLegalPerson;
    inclusionOfMarketerLicense: InclusionOfMarketerLicense;
    deletionOfMarketerLicense: DeletionOfMfgMarketerLicense;
    challanDetails: ChallanDetails;
    snapShot?: Document;
}
