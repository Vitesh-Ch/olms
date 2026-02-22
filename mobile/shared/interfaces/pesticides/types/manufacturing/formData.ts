import { Address } from '../../../address/address.interface.ts';
import { OtherStateLicense } from '../../manufacturing/otherStateLicense.interface.ts';
import { DeclarationDetails } from '../../manufacturing/declarationDetails.interface.ts';
import { PesticidesManufactureFirmDetails } from '../../manufacturing/pesticidesManfactureFirmDetails.interface.ts';
import { CibrcDetails } from '../../cibrcDeatils.interface.ts';
import { PesticidesLeaveLicenseReqDocs } from '../../manufacturing/pesticidesLeaveLicenseReqDocs.interface.ts';
import { PesticideFormulations } from '../../manufacturing/pesticideFormulations.interface.ts';
import { PesticidesTechnical } from '../../manufacturing/pesticidesTechnical.interface.ts';
import { PesticideManufactureReqDocs } from '../../manufacturing/PesticideManufactureReqDocs.interface.ts';
import {
  BaculovirusesDetails,
  BioPesticidesDetails,
  BotnicalBioPesticidesDetails,
} from '../../bioPesticides/bioPesticidesDetails.interface.ts';
import { BioPesticidesReqDocs } from '../../bioPesticides/bioPesticidesReqDocs.interface.ts';
import { CompanyDetails } from '../../../additionalInterfaces/companyDetails.interface.ts';
import { NocDetails } from '../../../additionalInterfaces/nocDetails.interface.ts';
import { PesticidesNocFormBReqDocs } from '../../manufacturing/pesticidesNocFormBReqDocs.interface.ts';
import { PesticidesApplicationFormDataBase } from '../../../application/application.types.ts';

export interface PesticidesManufacturingApplicationFormDataBase
  extends PesticidesApplicationFormDataBase {
  manufacturingAddress: Address;
  storageAddress: Address;
  additionalStockPointAddress?: Address[];

  otherStateLicense: OtherStateLicense;
  declarationDetails: DeclarationDetails;

  firmDetails: PesticidesManufactureFirmDetails;
  cibrcDetails: CibrcDetails[];

  //will be used for Leave license
  leaveLicenseRequiredDocs: PesticidesLeaveLicenseReqDocs;
  pesticidesFormulations?: PesticideFormulations;
  pesticidesTechnical?: PesticidesTechnical;
}

export interface PesticidesFormulationsAndTechnicalApplicationFormData
  extends Omit<PesticidesManufacturingApplicationFormDataBase, 'leaveLicenseRequiredDocs'> {
  pesticidesFormulations?: PesticideFormulations;
  pesticidesTechnical?: PesticidesTechnical;
  requiredDocs: PesticideManufactureReqDocs;
}

export interface BioPesticidesApplicationFormData
  extends Omit<PesticidesManufacturingApplicationFormDataBase, 'leaveLicenseRequiredDocs'> {
  microbialBioPesticides: BioPesticidesDetails;
  botanicalBioPesticides: BotnicalBioPesticidesDetails;
  baculovirusesDetails: BaculovirusesDetails;
  bioRequiredDocs: BioPesticidesReqDocs;
}

export interface PesticidesNocFormBApplicationFormData
  extends Omit<PesticidesManufacturingApplicationFormDataBase, 'leaveLicenseRequiredDocs'> {
  companyDetails: CompanyDetails[];
  nocDetails: NocDetails;
  nocRequiredDocs: PesticidesNocFormBReqDocs;
}

export interface PesticidesManufacturingApplicationFormData
  extends PesticidesManufacturingApplicationFormDataBase,
    PesticidesFormulationsAndTechnicalApplicationFormData,
    BioPesticidesApplicationFormData,
    PesticidesNocFormBApplicationFormData {}
