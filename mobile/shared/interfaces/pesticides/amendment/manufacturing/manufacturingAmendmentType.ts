import { ChallanDetails } from '../../../additionalInterfaces/challanDetails.interface';
import { Document } from '../../../document/document.interface';
import { ChangeOfFirmNameOrPremises } from '../manufacturing/changeOfFirmName.interface';
import {
  DeletionOfInsecticidePesticideFormulation,
  DeletionOfResponsibleAndLegalPerson,
  DeletionOfStorageStockPoint,
  InclusionOfInsecticidePesticideFormulation,
  InclusionOfResponsibleAndLegalPerson,
  InclusionOfStorageStockPoint,
  InclusionOrDeletionOfChemist,
} from './inclusionAndDeletion.interface';
import { DeletionOfMfgMarketerLicense, InclusionOfMarketerLicense } from './inclusionOfMarketerLicenseFormulation';
import {
  updationOfPCBConsentFormulation,
  updationOfPCBConsentTechnicals,
} from './updationOfPCBConsent.interface';
export interface ManufacturingAmendmentType {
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
  updationOfPCBConsentFormulation: updationOfPCBConsentFormulation;
  updationOfPCBConsentTechnicals: updationOfPCBConsentTechnicals;
  inclusionOfMarketerLicense: InclusionOfMarketerLicense;
  deletionOfMarketerLicense: DeletionOfMfgMarketerLicense;
  challanDetails: ChallanDetails;
  snapShot?: Document;
}
