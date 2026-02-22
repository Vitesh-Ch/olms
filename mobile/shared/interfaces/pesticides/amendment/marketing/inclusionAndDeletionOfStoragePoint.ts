import { Address } from '../../../address/address.interface';
import { Document } from '../../../document/document.interface';

export interface InclusionOfSalePoint {
  proposedSaleAddress: Address[];
  requiredDocs: RequiredDocsForSaleStockPoint;
}
export interface DeletionOfSalePoint {
  // indexes are required
  indexesToDelete?: number[];
  nameOfAddress: string[];
  existingSaleAddress: Address[];
  requiredDocs: RequiredDocsForSaleStockPoint;
}
export interface RequiredDocsForSaleStockPoint {
  copyOfPrevious: Document[];
  letterRequesting: Document[];
  copyOfPesticide: Document[];
  addressOfOffice?: Document[];
  copiesOfPCs: Document[];
}
