import { Category } from '../../utilities/enum/category';
import { Department } from '../../utilities/enum/department';
import { FormStatus } from '../../utilities/enum/formStatus';
import { Level } from '../../utilities/enum/level';
import { FormType, SubCategory } from '../../utilities/enum/type';

export interface Form {
  id: string;
  number: string;
  lastUpdatedDate: Date;
  level: Level;
  department: Department;
  status: FormStatus;
  type: FormType;
  subCategory?: SubCategory;
  category: Category;
  amendmentType?: string;
  responsiblePerson?: string;
  validity?: Date;
  isAmendmentAvailable?: boolean;
  isRenewalAvailable?: boolean;
  isCancellationOfLicense?: boolean;
  isLegacy?: boolean;
  companyName?: string;
  isApplicationReturned?: boolean;
  remarks?: string;
  isLegacyLicense?: boolean;
}
