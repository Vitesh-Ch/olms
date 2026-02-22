import { FertilizerA2Type } from '../../../utilities/enum/fertilizers';
import { ChallanDetails } from '../../additionalInterfaces/challanDetails.interface';
import { FirmDetails } from '../../additionalInterfaces/firmDetails.interface';
import { Address } from '../../address/address.interface';
import { Applicant } from '../../applicant/Applicant.interface';
import { Document } from '../../document/document.interface';
import {
  FertilizersQualificationPremisesInfo,
  PersonResponsibleDetails,
} from '../manufacturing/fertilizerManufacturingFLicenseFormData';
import {
  BusinessDetails,
  FormA2Details,
  FormFDetails,
  FormODetails,
  ImportedProducts,
} from '../manufacturing/FertilizersManufacturingA2LicenseFormData';
import { WholeSaleLicenseType } from '../wholesale/fertilizersWholesaleFormData.interface';
import { FertilizersRetailRequiredDocs } from './fertilizersRetailRequiredDocs.interface';

export interface FertilizersRetailFormData {
  applicantDetails: Partial<Applicant>;
  applicantAddress: Address;
  retailLicenseType?: RetailLicenseType;
  toApplyFor?: boolean;
  businessDetails: BusinessDetails;
  saleAddress: Address;
  storageAddress: Address[];
  fertilizerType?: FertilizerA2Type[];
  formODetails?: FormODetails[];
  formFDetails?: FormFDetails[];
  importedProducts?: ImportedProducts[];
  additionalImportedProducts?: ImportedProducts[];
  formA2Details?: FormA2Details[];
  responsiblePerson: PersonResponsibleDetails[];
  challanDetails: ChallanDetails;
  fertilizersRetailRequiredDocs: FertilizersRetailRequiredDocs;
  licenseDoc?: Document;
  snapShot?: Document;
  eSigned?: boolean;
  remarks?: string;
  legacyId?: string;
  firmDetails?: FirmDetails;
  wholesaleLicenseType?: WholeSaleLicenseType;
  fertilizersQualificationPremisesInfo?: FertilizersQualificationPremisesInfo;
}

export enum RetailLicenseType {
  PRIVATE_RETAIL = 'PRIVATE_RETAIL',
  CO_OPERATIVE_SOCIETY = 'Cooperative & State marketing federation',
  FARMER_PRODUCER_ORGANIZATIONS = 'Farmer producer Organizations (FPOs)',
  RSK = 'RSKs',
}

export enum UnifiedLicenseType {
  PRIVATE_RETAIL = 'PRIVATE_RETAIL',
  CO_OPERATIVE_SOCIETY = 'Cooperative & State marketing federation',
  FARMER_PRODUCER_ORGANIZATIONS = 'Farmer producer Organizations (FPOs)',
  RSK = 'RSK',
  DISTRICT_LEVEL = 'DISTRICT_LEVEL',
  DIVISION_LEVEL = 'DIVISION_LEVEL',
  WHOLESALE_DISTRICT = 'WHOLESALE_DISTRICT',
  STATE_LEVEL = 'STATE_LEVEL',
  WHOLESALE_STATE = 'WHOLESALE_STATE',
  WHOLESALE_DIVISIONAL = 'WHOLESALE_DIVISIONAL',
}
