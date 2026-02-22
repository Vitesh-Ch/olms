import { Crop } from '../../utilities/enum/crop';
import { PremisesStatus, PremiseHistoryItem } from '../address/address.interface';
import { Document } from '../document/document.interface';

export interface SourceCertificate {
  firmName: string;
  firmAddress: string;
  licenseNumber: string;
  expiryDate?: Date;
  url?: string;
  cropKind?: Crop[];
  sourceCertificate?: Document[];
  status?: PremisesStatus;
  history?: PremiseHistoryItem[];
}
