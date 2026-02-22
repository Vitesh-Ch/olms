import { Address } from '../../../address/address.interface';
import { Document } from '../../../document/document.interface';
import { AppcbConsentCapacity } from '../../manufacturing/appcbConsentCapacity.interface';
import { AppcbDetails } from '../../manufacturing/appcbDeatils.interface';

export interface updationOfPCBConsentFormulation {
  existingappcbDetails: AppcbConsentCapacity;
  proposedappcbDetails: AppcbConsentCapacity;
  requiredDocs: RequiredDocsForUpdationOfPCBConsent;
}

export interface updationOfPCBConsentTechnicals {
  existingappcbEstablishment: AppcbDetails;
  proposedappcbEstablishment: AppcbDetails;
  proposedappcbOperations: UpdatePCB[];
  requiredDocs: RequiredDocsForUpdationOfPCBConsent;
}

export interface UpdatePCB {
  dropDownPCB?: string;
  existingOperations: AppcbDetails;
  proposedOperations: AppcbDetails;
}

export interface LeaveLicense {
  existingOfManufacturingPremisesAddress: Address;
}

export interface LoanLicense {
  existingOfManufacturingPremisesAddress: Address;
}
export interface RequiredDocsForUpdationOfPCBConsent {
  copyOfNewPCBConsentOrder: Document[];
  copyOfPreviousPCBConsentOrder: Document[];
  requestLetter: Document[];
  manufacturingLicense: Document[];
}
