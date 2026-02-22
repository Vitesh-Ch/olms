import { Crop } from '../../../utilities/enum/crop';
import { Address } from '../../address/address.interface';
import { Document } from '../../document/document.interface';
import { CropStockReport } from './CropStockReport ';

export interface SeedsReportsData {
  month?: string;
  year?: string;
  season?: Season;
  licenseName?: string;
  licenseDesignation?: string;
  nameOfDealer?: string;
  address?: string;
  production?: Production[];
  cropStockReports?: CropStockReport[];
  marketDetails?: MarketDetails[];
  reportType?: SeedsReportType;
  uploadSignedFormD: Document[];
}

export interface Production {
  nameOfFarmer: string;
  fatherName: string;
  address: Address;
  syNumber: string;
  nameOfCrop: string;
  nameOfVariety: string;
  areaOfProduction: string;
  classOfSeed: string;
  yeildInQtls: string;
  commercialRelease: string;
  whetherFarmerRegistered: string;
}

export interface MarketDetails {
  nameOfDistrict: string;
  nameOfCrop?: Crop;
  nameOfVariety: string;
  maxSalePrice: string;
  quantityToBeMarketed: string;
  commercialRelease: string;
}

export enum SeedsReportType {
  FORM_D = 'FORM_D',
  PRODUCTION = 'PRODUCTION',
  MARKET_PLAN = 'MARKET_PLAN',
}

export enum Season {
  Kharif = 'Kharif',
  Rabi = 'Rabi',
}
