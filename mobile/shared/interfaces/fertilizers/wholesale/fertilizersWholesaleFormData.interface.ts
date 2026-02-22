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
  A2ProductDetails,
  BusinessDetails,
  FormA2Details,
  FormFDetails,
  FormODetails,
  ImportedProducts,
} from '../manufacturing/FertilizersManufacturingA2LicenseFormData';
import { FertilizersWholesaleRequiredDocs } from './fertilizersWholesaleRequiredDocs.interface';

export interface FertilizersWholesaleFormData {
  applicantDetails: Partial<Applicant>;
  applicantAddress: Address; //It is required in the first step
  wholesaleLicenseType?: WholeSaleLicenseType;
  toApplyFor?: boolean;
  businessDetails: BusinessDetails;
  saleAddress: Address;
  fertilizerType: FertilizerA2Type[];
  storageAddress: Address[];
  formODetails?: FormODetails[];
  formFDetails?: FormFDetails[];
  importedProducts?: ImportedProducts[];
  additionalImportedProducts?: ImportedProducts[];
  formA2Details?: FormA2Details[];
  responsiblePerson: PersonResponsibleDetails[];
  challanDetails: ChallanDetails;
  requiredDocsForWholesale: FertilizersWholesaleRequiredDocs;
  pdf?: Document;
  snapShot?: Document;
  licenseDoc?: Document;
  eSigned?: boolean;
  remarks?: string;
  legacyId?: string;
  firmDetails?: FirmDetails;
  fertilizersQualificationPremisesInfo?: FertilizersQualificationPremisesInfo;
  productDetails?: A2ProductDetails[];// added for Fertilizers Form-O changes.
}

export enum WholeSaleLicenseType {
  STATE_LEVEL = 'State level (issued by Addl.DA)',
  DISTRICT_LEVEL = 'District level (issued by DAO)',
  DIVISION_LEVEL = 'Divisional level (issued by ADA(R))',
  WHOLESALE_DISTRICT = 'WHOLESALE_DISTRICT',
  WHOLESALE_DIVISIONAL = 'WHOLESALE_DIVISIONAL',
  WHOLESALE_STATE = 'WHOLESALE_STATE',
}
