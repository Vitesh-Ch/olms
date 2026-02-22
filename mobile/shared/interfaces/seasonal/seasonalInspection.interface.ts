import { Category } from '../../utilities/enum/category';
import { Department } from '../../utilities/enum/department';
import { FormStatus } from '../../utilities/enum/formStatus';
import { Level } from '../../utilities/enum/level';
import { Address } from '../address/address.interface';
import { FertilizersSeasonalInspectionReport } from '../fertilizers/reports/fertilizersSeasonalInspection.interface';
import { WholesaleRetailSeasonalInspectionReport } from '../fertilizers/reports/wholesaleRetailSeasonalInspection.interface';
import { PesticidePcoInspectionReport, PesticidesBioPesticidesInspectionReport, PesticidesInsecticideInspectionReport, PesticidesManufacturingInspectionReport, PesticidesNonFumigationInspectionReport } from '../pesticides/reports/PesticideInspectionReport.interface';
import { SeasonalSeedDealerInspectionReport } from '../seeds/reports/seasonalSeedDealerInspection.interface';
import { SeasonalSeedStateInspectionReport } from '../seeds/reports/seasonalSeedStateInspection.interface';
export type PesticidesSeasonalInspectionReport=
PesticidesNonFumigationInspectionReport
| PesticidePcoInspectionReport
| PesticidesManufacturingInspectionReport 
| PesticidesBioPesticidesInspectionReport 
| PesticidesInsecticideInspectionReport

export type SeedsSeasonalInspectionReport =
  | SeasonalSeedDealerInspectionReport
  | SeasonalSeedStateInspectionReport;

export type seasonalInspectionDataType =
  | SeedsSeasonalInspectionReport
  | FertilizersSeasonalInspectionReport
  | WholesaleRetailSeasonalInspectionReport
  | PesticidesSeasonalInspectionReport;

export interface SeasonalInspection {
  id: string;
  licenseId?: string;
  inspectionData: seasonalInspectionDataType;
  year: number;
  isDeleted: boolean;
  createdTimestamp?: Date;
  updatedTimestamp?: Date;
  category: Category;
  dateOfLicenseIssue?: Date;
  dateOfValidity?: Date;
  department: Department;
  level?: Level;
  licenseNumber: string;
  processedById?: string;
  status: FormStatus;
  subCategory?: string;
  season: InspectionSeason;
  firmName?: string;
  saleAddress?: Address;
  storageAddresses?: Address[];
}
export type InspectionSeason = {
  seasonName: string; // e.g. "kharif"
  year: number; // e.g. 2025
  seasonKey: string; // e.g. "kharif 2025"
};

export interface SeasonalInspectionDetails {
  id: string;
  licenseNumber: string;
  firmName: string;
  address: Address;
  status: FormStatus;
  category: Category;
  level: Level;
  subCategory: string;
  isAddMoreDisabled?: boolean;
}

export interface SeasonsInspectionReport {
  seasonalDetails: SeasonalInspectionDetails[];
  sesaonName: string;
  totalCount: number;
  completedCount: number;
}
