import { FirmCapacity } from '../../utilities/enum/firmCapacity';
import { FirmType } from '../../utilities/enum/firmType';

export interface FirmDetails {
  firmName: string;
  firmCapacity?: FirmCapacity;
  firmType?: FirmType;
  emailID?: string;
  otherCapacity?: string;
}
