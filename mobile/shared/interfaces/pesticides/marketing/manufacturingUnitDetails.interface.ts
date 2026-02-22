import { FirmType } from '../../../utilities/enum/firmType';
import { PesticidesMarketerDetails } from '../../additionalInterfaces/marketerPesticidesDetails';
import { Address } from '../../address/address.interface';
import { Pesticide } from '../pesticide.interface';

export interface ManufacturingUnitDetails {
  firmName?: string;
  firmStatus?: FirmType;
  nameOfDistributor?: string;
  name?: string;
  address?: string;
  licenseNo?: string;
  dateofIssue?: Date;
  validity?: string;
  validUpto?: Date;
  licenseAuthority?: string;
  licenseAuthorityAddress?: string;
  pesticides?: Pesticide[];
  marketerPesticidesDetails?: PesticidesMarketerDetails[]
  districtSupplies?: string[];
  manufactureAddress?: Address; // added for legacy flow
  endorsementNumber?: string;
}
