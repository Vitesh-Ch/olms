import { SalePointType } from '../../../utilities/enum/salePoint';

import { ChallanDetails } from '../../additionalInterfaces/challanDetails.interface';
import { Address } from '../../address/address.interface';
import { Applicant } from '../../applicant/Applicant.interface';
import { Document } from '../../document/document.interface';
import { DeclarationDetails } from '../manufacturing/declarationDetails.interface';
import { PesticidesManufactureFirmDetails } from '../manufacturing/pesticidesManfactureFirmDetails.interface';
import { NonFumigationRequiredDocs } from './nonFumigationRequiredDocs.interface';
import { InsecticideLicenseNonFumigation } from './insecticidesDetailsNonFumigationinterface';
import { OperatorDetailsNonFumigation } from './operatorDetailsNonFumigation.interface';
import { ResponsiblePersonNonFumigation } from './responsiblePerson.interface';
import { MarketerDetails } from '../amendment/manufacturing/inclusionOfMarketerLicenseFormulation';

export interface NonFumigationFormData {
  applicantDetails: Applicant;
  applicantAddress: Address;
  nonFumigationFirmDetails: PesticidesManufactureFirmDetails;
  premisesAddress: Address;
  salePointAddress?: SalePointAddress; // added for legacy
  godownAddress: SalePointAddress[];
  nonFumigationPremisesDoc: Document;
  nonFumigationoperatorTraningDetails: OperatorDetailsNonFumigation[];
  nonFumigationAddressOfPremises: Address;
  photoOfShop: Document;
  responsiblePerson: ResponsiblePersonNonFumigation; // change array to object because of new requirement.
  safteyEpquipmemtDocument: Document;
  nonFumigationInsecticideDetails: InsecticideLicenseNonFumigation[];
  nonFumigationExistingStockParticulars?: Document;
  declarationDetailsnonFumigation: DeclarationDetails;
  // nonFumigationChallanDetails: ChallanDetails;
  challanDetails: ChallanDetails;
  nonFumigationRequiredDocs: NonFumigationRequiredDocs;
  pdf?: Document;
  snapShot?: Document;
  marketerForLicenseDetails?: MarketerDetails[];
  licenseDoc?: Document;
  eSigned?: boolean;
  remarks?: string;
  legacyId?: string
}

export interface SalePointAddress {
  address: Address;
  salePointType?: SalePointType;
  photo?: Document;
  residentailAdress?: boolean; // added for amendment
  foodArticle?: boolean; // added for amendment
  leaseDate?: Date
}
