import { Address } from 'react-native-maps';
import { Document } from '../../../document/document.interface';


export interface InclusionOfMarketerLicense {
  proposedMarketerDetails: MarketerDetails[];
  requiredDocs: RequiredDocsForMarketer;
}

export interface MarketerDetails {
  nameOfMarketer: string;
  marketerAddress: Address;
  marketerPesticides: string[]
  validUpto: Date;
}

export interface RequiredDocsForMarketer {
  requestLetter: Document[],
  copyOfLicense?: Document[];
  marketingEndorsement?: Document[];
  marketingAgreement?: Document[];
  pesticideLicence?: Document[];
  labelsOfOtherMarketers?: Document[];
}


export interface DeletionOfMfgMarketerLicense {
  marketerNameIndex?: number[];
  deletedMarketers?: MarketerDetails[];
  requestLetter: Document[];
}