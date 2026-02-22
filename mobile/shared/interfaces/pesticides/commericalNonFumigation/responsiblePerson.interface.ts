import { Document } from '../../document/document.interface';
import { FirmType } from '../../../utilities/enum/firmType';

export interface ResponsiblePersonNonFumigation {
  nameOfPerson: string;
  age: number;
  designation: string;
  qualification: string;
  personPhoto: Document;
  reqDocs: Document;
  aadharCard?: Document;
  aadharNumber?: string;
  mobileNumber?: string;
  dropdownValue?: string; // added for amendment
  ownerShipType?: FirmType; // added for new requirement
}
