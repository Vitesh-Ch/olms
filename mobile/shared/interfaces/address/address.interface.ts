import { ProcessingType } from '../additionalInterfaces/seedsShared.interface';
import { Jurisdiction } from './jurisdiction.interface';

export interface Address {
  doorNo?: string;
  location?: string;
  vtc?: string;
  mmc?: string;
  subDivision?: string;
  district?: string;
  state?: string;
  pinCode?: string;
  jurisdiction?: Jurisdiction;
  coordinates?: string;
  isOutsideAp?: boolean;
  processingType?: ProcessingType; // added based on OLMS-1349 ticket
  dateOfProcessing?: Date; // added based on OLMS-1349 ticket
  status?: PremisesStatus;
  history?: PremiseHistoryItem[];
}

export interface PremiseHistoryItem {
  action: string;
  status: PremisesStatus;
  date: Date;
  staffId: string;
  staffName: string;
  designation: string | string[];
}

export enum PremisesStatus {
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  RECOMMENDED = 'RECOMMENDED',
  NOT_RECOMMENDED = 'NOT_RECOMMENDED'
}
