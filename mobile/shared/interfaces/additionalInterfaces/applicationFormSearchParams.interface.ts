import { Category } from '../../utilities/enum/category';
import { Department } from '../../utilities/enum/department';
import { FormStatus } from '../../utilities/enum/formStatus';
import { Level } from '../../utilities/enum/level';
import { Type, SubCategory, FormType } from '../../utilities/enum/type';
import { SeedsReportType } from '../seeds/reports/SeedsReportsData';
import { FertilizersSubcategory } from '../fertilizers/products/fertilizersProducts.interface';

export interface ApplicationFormSearchParams {
  id?: string;
  companyName?: string;
  lasteUpdate?: Date;
  status?: FormStatus;
  department: Department;
  level: Level;
  category: Category;
  subCategory?: SubCategory;
  type: Type;
  applicantId: string;
  applicationId?: string;
  licenseId?: string;
  fLicenseSubCategories?: FertilizersSubcategory[];
  a2LicenseSubCategories?: FertilizersSubcategory[];
  reportType?: SeedsReportType;
  amendmentType?: string;
  isLegacy?: boolean;
  referenceNo?: string;
}

export interface DownloadParams {
    licenseId: string;
    applicationId: string;
    level: Level;
    status: FormStatus;
    subCategory?: SubCategory;
    department: Department;
    category: Category;
    formType: FormType;
    accessToken?: string;
}