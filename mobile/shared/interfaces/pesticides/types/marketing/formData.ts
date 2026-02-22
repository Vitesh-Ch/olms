import { PesticidesApplicationFormDataBase } from '../../../application/application.types';
import { Person } from '../../../person/person.interface';
import { Address } from '../../../address/address.interface.ts';
import { DistributorDetails } from '../../../additionalInterfaces/distributorDetails.ts';
import { ManufacturingUnitDetails } from '../../marketing/manufacturingUnitDetails.interface.ts';
import { ExistingMarketerDetails } from '../../existingMarketerDetails.ts';
import { PesticideMarketingByOthersRequiredDocs } from '../../marketing/own-products-marketing-by-others/PesticideMarketingByOthersRequiredDocs.interface.ts';
import { PesticidesCoMarketingRequiredDocs } from '../../marketing/co-marketing/PesticideCoMarketingRequiredDocs.ts';
import { NonApPesticidesMarketingRequiredDocs } from '../../marketing/own-products-non-AP/nonApPesticidesMarketingRequriedDocs.interface.ts';
import { ApPesticideMarketingRequiredDocs } from '../../marketing/own-products-AP/ApPesticideMarketingRequiredDocs.interface.ts';
import { PesticidesMarketerDetails } from '../../../additionalInterfaces/marketerPesticidesDetails.ts';

export interface PesticidesMarketingApplicationFormDataBase
  extends PesticidesApplicationFormDataBase {
  responsibleQualityPerson?: Person[]; // array is required since responsibleQC person can be multiple
  responsibleDayToDayPerson: Person[]; // array is required since responsibleDayToDayPerson can be multiple
  responsibleAuthorizedPerson: Person[]; // array is required since responsibleAuthorizedPerson can be multiple

  saleAddress: Address[];
  isDristubutorExists?: boolean; // legacy flow
  distributors?: DistributorDetails[];

  isCoMarketing?: boolean;
}

export interface PesticidesMarketingApplicationFormData
  extends PesticidesMarketingApplicationFormDataBase {
  mainManufacturingUnitWithinAp: ManufacturingUnitDetails;
  manufacturingUnitWithinAp: ManufacturingUnitDetails[];
  manufacturingUnitsOtherThanAp: ManufacturingUnitDetails[];

  coMarketingbyOthersManufacturingUnit: ManufacturingUnitDetails[];

  marketerDetails?: ExistingMarketerDetails[];
  marketingByOthersRequiredDocs: PesticideMarketingByOthersRequiredDocs;
  marketerPesticidesDetails?: PesticidesMarketerDetails[];
  mainManufactureUnitDetails: ManufacturingUnitDetails;
  ownManufactureUnitDetails: ManufacturingUnitDetails[];
  otherManufactureUnitDetails: ManufacturingUnitDetails[];
  coMarketingManufactureUnitDetails: ManufacturingUnitDetails[];

  coMarketingApRequiredDocs: PesticidesCoMarketingRequiredDocs;

  manufactureUnitDetails: ManufacturingUnitDetails[];

  otherApRequiredDocs: NonApPesticidesMarketingRequiredDocs;
  termsConditions?: boolean;
  manufactureUnitDetail: ManufacturingUnitDetails;

  apRequiredDocs: ApPesticideMarketingRequiredDocs;
}
