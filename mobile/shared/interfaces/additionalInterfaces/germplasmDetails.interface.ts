import { Crop } from '../../utilities/enum/crop';

export interface GermplasmDetails {
  crop?: Crop;
  noOfLines?: number;
  country: string;
}
