import { Document } from '../../document/document.interface';

export interface RestrictedInsecticidePossession {
  IsrestrictedInsecticides?: boolean;
  quantityOfRestrictedInsecticide: string;
  copyOfStatementInsecticides: Document;
}
