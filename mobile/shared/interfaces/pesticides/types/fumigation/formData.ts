import { PesticidesApplicationFormDataBase } from '../../../application/application.types.ts';
import { RestrictedInsecticidePossession } from '../../Fumigation/RestrictedInsecticidePossession.ts';
import { RequiredDocsForPesticidesFumigation } from '../../Fumigation/RequiredDocsForPesticidesFumigation.ts';
import { Address } from '../../../address/address.interface.ts';
import { DeclarationDetails } from '../../manufacturing/declarationDetails.interface.ts';
import { TechnicalExpertise } from '../../Fumigation/TechnicalExpertise.ts';
import { InsecticideDetails } from '../../Fumigation/InsecticideDetails.tsx';
import { OperatorTrainingDetails } from '../../Fumigation/OperatorTrainingDetails.ts';
import { FumigationFirmDetails } from '../../Fumigation/FumigationFirmDetails.ts';
import { Document } from '../../../document/document.interface.ts';

export interface PesticidesFumigationFormData extends PesticidesApplicationFormDataBase {
  fumigationFirmDetails: FumigationFirmDetails;
  premisesDoc: Document;
  operatorTrainingDetails: OperatorTrainingDetails[];
  insecticideDetails: InsecticideDetails;
  restrictedInsecticidePosssession: RestrictedInsecticidePossession;
  safteyEpquipmemtDoc: Document;
  addressOfRegisteredOffice: Address;
  addressOfPremises: Address;
  approvalOfTechnicalExpertise: TechnicalExpertise;
  insecticidesRelevantInfo: string;
  detailsOfDeclarationForm: DeclarationDetails;
  requiredDocsForPesticidesFumigation: RequiredDocsForPesticidesFumigation;
}
