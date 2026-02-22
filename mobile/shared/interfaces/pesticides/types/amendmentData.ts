import { ChallanDetails } from '../../additionalInterfaces/challanDetails.interface.ts';
import { ChangeOfFirmNameOrPremises } from '../amendment/manufacturing/changeOfFirmName.interface.ts';
import {
  DeletionOfInsecticidePesticideFormulation,
  DeletionOfResponsibleAndLegalPerson,
  DeletionOfStorageStockPoint,
  InclusionOfInsecticidePesticideFormulation,
  InclusionOfResponsibleAndLegalPerson,
  InclusionOfStorageStockPoint,
  InclusionOrDeletionOfChemist,
} from '../amendment/manufacturing/inclusionAndDeletion.interface.ts';
import {
  updationOfPCBConsentFormulation,
  updationOfPCBConsentTechnicals,
} from '../amendment/manufacturing/updationOfPCBConsent.interface.ts';
import { DeletionOfMfgMarketerLicense, InclusionOfMarketerLicense } from '../amendment/manufacturing/inclusionOfMarketerLicenseFormulation.ts';
import {
  InclsuionOrDeletionOfOperator,
  DeletionOfInsecticides,
  InclusionOfInsecticide,
  UpdateOfPesticideValidity,
} from '../amendment/pco/pcoAllAmendment.interface.ts';
import { InclusionOfInsecticides, InclusionOfNewManufactureUnit } from '../amendment/marketing/inclusionOfProducts.ts';
import { DeletionOfInsecticide } from '../amendment/marketing/deletionOfProducts.ts';
import {
  DeletionOfAuthorizedPerson,
  DeletionOfPersonResponsibleDayToDay,
  DeletionOfPersonResponsibleForQualityControl,
  InclusionOfAuthorizedPerson,
  InclusionOfPersonResponsibleDayToDay,
  InclusionOfPersonResponsibleForQualityControl,
} from '../amendment/marketing/inclusionAndDeletionResponsiblePersonDayToDay.ts';
import {
  DeletionOfDistributorsPrincipalCertificate,
  InclusionOfDistributorsPrincipalCertificate,
} from '../amendment/marketing/inclusionAndDeletionOfDistributorsPrincipalCertificate.ts';
import {
  DeletionOfSalePoint,
  InclusionOfSalePoint,
} from '../amendment/marketing/inclusionAndDeletionOfStoragePoint.ts';

import {
  AdditionGodown,
  CancellationAndSurrenderOfLicense,
  ChangeOfFirmName,
  ChangeOfOwnership,
  ChangeOfResponsiblePerson,
  ChangeOfSalePoint,
  ChangeOfGodown,
  DeletionOfGodown,
  DeletionOfSalePoint as DeletionOfSalePointRetail,
  RentalAgreement,
} from '../amendment/retail/retailAllAmendments.ts';
import { DeletionOfMarketers, InclusionOfMarketers } from '../amendment/marketing/inclusionAndDeletionOfMarketer.ts';
import { ChangeOfTechnicalPerson, InclusionOfGodown, DuplicateLicense, CancellationOfLicense, PestControl, NonChangeOfResponsiblePerson } from '../amendment/non-fumigation/NonFumigation.ts';

export interface PesticideAmendmentBase {
  firmType: string;
  challanDetails: ChallanDetails;
}

export interface PesticideManufacturingAmendments extends PesticideAmendmentBase {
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
}

export interface PesticideMarketingAmendments extends PesticideAmendmentBase {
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
  inclusionOfMarketers: InclusionOfMarketers;
  deletionOfMarketers: DeletionOfMarketers;
  changeOfFirmName: ChangeOfFirmName;
  inclusionOfNewManufactureUnit: InclusionOfNewManufactureUnit

}

export interface PesticidePCOAmendments
  extends PesticideAmendmentBase,
  Pick<PesticideManufacturingAmendments, 'changeOfFirmNameOrPremises'> {
  inclusionOfInsecticides: InclusionOfInsecticide;
  DeletionOfInsecticides: DeletionOfInsecticides;
  inclusionOfOperator: InclsuionOrDeletionOfOperator;
  deletionOfOperator: InclsuionOrDeletionOfOperator;
  updateOfPesticideValidity: UpdateOfPesticideValidity;
}

export interface PesticideRetailAmendments extends PesticideAmendmentBase {
  changeOfFirmName: ChangeOfFirmName;
  changeOfOwnership: ChangeOfOwnership;
  changeOfSalePoint: ChangeOfSalePoint;
  changeOfGodwn:ChangeOfGodown;
  deletionOfSalePoint: DeletionOfSalePointRetail;
  changeOfResponsiblePerson: ChangeOfResponsiblePerson;
  inclusionOfResponsiblePerson: Pick<ChangeOfResponsiblePerson, 'proposedPerson'|'requiredDocs'>;
  additionOfGodown: AdditionGodown;
  deletionOfGodown: DeletionOfGodown;
  cancellationAndSurrenderOfLicense: CancellationAndSurrenderOfLicense;
  extensionofRentalagreement: RentalAgreement;
}

export interface PesticidesNonFumigationAmendments extends PesticideAmendmentBase {
changeOfTechnicalPerson: ChangeOfTechnicalPerson;
    changeOfResponsibleperson: NonChangeOfResponsiblePerson;
    rentalAgreement: InclusionOfGodown;
    duplicateLicense: DuplicateLicense;
    inclusionOfGodown: InclusionOfGodown;
    cancellationOfLicense: CancellationOfLicense;
    pestControl: PestControl;
}