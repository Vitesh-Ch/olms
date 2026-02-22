import { ChallanDetails } from '../../../additionalInterfaces/challanDetails.interface';
import { Document } from '../../../document/document.interface';
import {
  AdditionGodown,
  CancellationAndSurrenderOfLicense,
  ChangeOfFirmName,
  ChangeOfOwnership,
  ChangeOfResponsiblePerson,
  ChangeOfSalePoint,
  ChangeOfGodown,
  DeletionOfGodown,
  DeletionOfSalePoint,
  RentalAgreement,
} from './retailAllAmendments';

export interface RetailAmendmentType {
  firmType: string;
  changeOfFirmName: ChangeOfFirmName;
  changeOfOwnership: ChangeOfOwnership;
  changeOfSalePoint: ChangeOfSalePoint;
  changeOfGodwn: ChangeOfGodown;
  deletionOfSalePoint: DeletionOfSalePoint;
  changeOfResponsiblePerson: ChangeOfResponsiblePerson;
  inclusionOfResponsiblePerson: Pick<ChangeOfResponsiblePerson, 'proposedPerson' | 'requiredDocs'>;
  additionOfGodown: AdditionGodown;
  deletionOfGodown: DeletionOfGodown;
  cancellationAndSurrenderOfLicense: CancellationAndSurrenderOfLicense;
  extensionofRentalagreement: RentalAgreement;
  challanDetails: ChallanDetails;
  snapShot?: Document;
}
