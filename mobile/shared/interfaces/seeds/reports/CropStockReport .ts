import { Crop } from '../../../utilities/enum/crop';

export interface CropStockReport {
  cropName: Crop | Crop[];
  variety: string;
  classOfSeed: string;
  openingStock: number;
  quantityPurchased: number;
  totalQuantityImported: number;
  totalCount: number;
  totalQuantitySold: number;
  totalQuantityExported: number;
  closingStock: number;
}
