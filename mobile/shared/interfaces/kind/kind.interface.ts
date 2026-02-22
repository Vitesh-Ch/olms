import { Crop } from '../../utilities/enum/crop';
import { PremiseHistoryItem, PremisesStatus } from '../address/address.interface';

export interface Kind {
  crop?: Crop;
  variety: string;
  classOfSeed: string;
  quantity: number | undefined;
  billNo: string;
  billDate?: Date | null;
  universityDetails: string;
  permittedForSaleUpTo?: Date | null;
  tagNo?: string;
  status?: PremisesStatus;
  history?: PremiseHistoryItem[];
}
