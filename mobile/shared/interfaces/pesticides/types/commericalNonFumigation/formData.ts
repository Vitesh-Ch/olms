import { PesticidesApplicationFormDataBase } from '../../../application/application.types.ts';
import { NonFumigationRequiredDocs } from '../../commericalNonFumigation/nonFumigationRequiredDocs.interface.ts';
import { DeclarationDetails } from '../../manufacturing/declarationDetails.interface.ts';
import { InsecticideLicenseNonFumigation } from '../../commericalNonFumigation/insecticidesDetailsNonFumigationinterface.ts';
import { ResponsiblePersonNonFumigation } from '../../commericalNonFumigation/responsiblePerson.interface.ts';
import { OperatorDetailsNonFumigation } from '../../commericalNonFumigation/operatorDetailsNonFumigation.interface.ts';
import { Address } from '../../../address/address.interface.ts';
import { PesticidesManufactureFirmDetails } from '../../manufacturing/pesticidesManfactureFirmDetails.interface.ts';
import { SalePointAddress } from '../../commericalNonFumigation/nonFumigationFormData.interface.ts';
import { Document } from '../../../document/document.interface.ts';

export interface NonFumigationFormData extends PesticidesApplicationFormDataBase {
  nonFumigationFirmDetails: PesticidesManufactureFirmDetails;
  salePointAddress?: SalePointAddress;
  nonFumigationPremisesDoc: Document;
  nonFumigationoperatorTraningDetails: OperatorDetailsNonFumigation[];
  nonFumigationAddressOfPremises: Address;
  photoOfShop: Document;
  responsiblePerson: ResponsiblePersonNonFumigation[];
  safteyEpquipmemtDocument: Document;
  nonFumigationInsecticideDetails: InsecticideLicenseNonFumigation[];
  nonFumigationExistingStockParticulars: Document;
  declarationDetailsnonFumigation: DeclarationDetails;
  nonFumigationRequiredDocs: NonFumigationRequiredDocs;
}
