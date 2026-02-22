import { Category } from '../../utilities/enum/category';
import { Department } from '../../utilities/enum/department';
import { Level } from '../../utilities/enum/level';
import { Type, SubCategory } from '../../utilities/enum/type';
import { DesignationName } from '../staff/staff.interface';

export interface ApplicationForm {
  id: string;
  name: string;
  department: Department;
  category: Category;
  level: Level;
  subCategory: SubCategory;
  type: Type;
  flowConfig: WorkFlow;
  version: number;
  createdTimeStamp: Date;
  updatedTimeStamp?: Date;
  isDeleted: boolean;
}

export interface WorkFlow {
  name: string;
  steps: Step[];
}

export interface Step {
  stepNumber: string;
  designation: DesignationName;
  actions: Action[];
  documents: string[];
  timeline:number
}

export enum Action {
  INSPECT = 'Inspect',
  FORWARD = 'Forward',
  RETURN = 'Return',
  APPROVE = 'Approve',
  REJECT = 'Reject',
  VERIFY = 'Verify',
  RETURN_TO_MAO = 'Return to MAO',
  RETURN_TO_APPLICANT = 'Return to Applicant',
  CHILD_INSPECT = 'Child Inspect',
  APPROVE_PREMISES = 'Approve Premises',
  REJECT_PREMISES = 'Reject Premises',
  APPROVE_VARIETIES = 'Approve Varieties',
  REJECT_VARIETIES = 'Reject Varieties',
  PREVIEW = 'Preview',
}
