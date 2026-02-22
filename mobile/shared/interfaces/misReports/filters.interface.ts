import { Department } from '../../utilities/enum/department';
import { Type } from '../../utilities/enum/type';
import { ValidityEnum } from '../../utilities/enum/validityEnum';

export interface MISReportFilters {
  fromDate?: Date;
  toDate?: Date;
  department: Department;
  districtCode?: string;
  subDivisionCode?: string;
  mandalCode?: string;
  type?: Type[];
  validity?: ValidityEnum;
  category?: string[];
  fetchListOfLicenses?: boolean;
  slaStatus?: 'WITHIN_SLA' | 'BEYOND_SLA';
  daysToProcessApplication?: number;
  searchText?: string;
  staffDesignation?: string;
  applicationId?: string; // this is UUID application.id
  page?: number;
  limit?: number;
  misStatus?: MISStatus[];
}

export enum MISStatus {
  APPLIED = 'Applied',
  SANCTIONED = 'Sanctioned',
  RETURNED = 'Returned',
  REJECTED = 'Rejected',
  IN_PROCESS = 'InProcess',
}
