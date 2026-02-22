import { Crop } from '../../utilities/enum/crop';
import { Suitability } from '../../utilities/enum/nonNotified';
import { PremisesStatus, PremiseHistoryItem } from '../address/address.interface';
import { Document } from '../document/document.interface';
import { NonNotifiedDOC } from './nonNotifiedDoc.interface';
import { SeedsBreederDetails } from './seedsShared.interface';

export interface NonNotifiedVarieties {
  NameOfCrop?: Crop;
  nameOfVariety: string;
  suitability?: Suitability[];
  adaptability?: boolean;
  responseToPest: string;
  expectedYeild: string;
  averageYield?: string;
  howManyTrails: string;
  locationTrails: string;
  seasonAndYear: string;
  nonNotifiedDoc: NonNotifiedDOC;
  // isTrailConducted?: boolean;
  trailDoc?: Document;
  breederDetails?: SeedsBreederDetails;
  testReport?: Document;
  varietyNotification?: Document;
  status?: PremisesStatus;
  history?: PremiseHistoryItem[];
}
