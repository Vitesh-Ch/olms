import { Department } from '../../utilities/enum/department';
import { Jurisdiction } from '../address/jurisdiction.interface';
import { Privilege, Role } from '../auth/role.interface';
import { Document } from '../document/document.interface';

export interface Staff {
  id?: string;
  name: string;
  gender: Gender;
  empId: string;
  address?: string;
  email?: string;
  mobileNumber?: string;
  dob?: Date;
  photo?: Document;
  designationId?: string;
  designation: string;
  department: Department;
  status: Status;
  officialEmail?: string;
  username?: string;
  password?: string;
  role?: Role;
  privileges: Privilege[];
  loginType: LoginType;
  isDeleted?: boolean;
  createdTimeStamp?: Date;
  updatedTimeStamp?: Date;
  staffDesignations?: StaffDesignation[];
  lastLoginTime?: Date;
}

export interface Designation {
  id?: string;
  department?: Department;
  designation?: DesignationName;
  isDeleted?: boolean;
  createdTimeStamp?: Date;
  updatedTimeStamp?: Date | null;
}

export interface StaffDesignation {
  id?: string;
  staffId: string;
  designationId: string;
  jurisdictionId?: string;
  createdTimeStamp: Date;
  updatedTimeStamp?: Date;
  isDeleted?: boolean;
  staff?: Staff;
  designation?: Designation;
  jurisdiction?: Jurisdiction;
}

export enum Status {
  ACTIVE = 'ACTIVE',
  IN_ACTIVE = 'IN_ACTIVE',
}

export enum LegacyStatus {
  PENDING = 'PENDING',
  COMPLETED = 'COMPLETED',
}

export enum Gender {
  MALE = 'MALE',
  FEMALE = 'FEMALE',
  OTHER = 'OTHER',
}

export enum LoginType {
  USERNAME_PASSWORD = 'USERNAME_PASSWORD',
  OTP = 'OTP',
}

export enum DesignationName {
  MAO = 'MAO',
  DAO = 'DAO',
  SRASST_PP = 'SRASST_PP',
  SUPDT_PP = 'SUPDT_PP',
  ADA_R = 'ADA (R)',
  JUNIOR_OFFICE_ASSISTANT_DAO = 'Junior Office Assistant (O/o DAO)',
  SENIOR_OFFICE_ASSISTANT_DAO = 'Senior Office Assistant (O/o DAO)',
  JUNIOR_OFFICE_ASSISTANT_ADA = 'Junior Office Assistant (O/o ADA)',
  SENIOR_OFFICE_ASSISTANT_ADA = 'Senior Office Assistant (O/o ADA)',
  ADA = 'ADA',
  AO_TECHNICAL = 'AO Technical',
  ADDL_DIRECTOR_OF_AGRICULTURE = 'Addl. Director of Agriculture',
  JOINT_DIRECTOR_OF_AGRICULTURE_SEEDS = 'Joint Director of Agriculture (Seeds)',
  DEPUTY_DIRECTOR_OF_AGRICULTURE_SEEDS = 'Deputy Director of Agriculture (Seeds)',
  ASSISTANT_DIRECTOR_OF_AGRICULTURE_SRC = 'Assistant Director of Agriculture (SRC)',
  AGRICULTURAL_OFFICER_SRC_I = 'Agricultural Officer(SRC)-I',
  AGRICULTURAL_OFFICER_SRC_II = 'Agricultural Officer(SRC)-II',
  SUPERINTENDENT = 'Superintendent',
  SENIOR_OFFICE_ASSISTANT = 'Senior Office Assistant',
  SUPERINTENDENT_DAO = 'Superintendent (O/o DAO)',
  DDA = 'DDA',
  C_AND_DA = 'C & DA',
  ADDL_DIRECTOR_OF_AGRICULTURE_PESTICIDES = 'Addl. Director of Agriculture (Pesticides)',
  JOINT_DIRECTOR_OF_AGRICULTURE_PESTICIDES = 'Joint Director of Agriculture (Pesticides)',
  ASSISTANT_DIRECTOR_OF_AGRICULTURE_PESTICIDES = 'Assistant Director of Agriculture (Pesticides)',
  AGRICULTURAL_OFFICER_PESTICIDES = 'Agricultural Officer (Pesticides)',
  SENIOR_OFFICE_ASSISTANT_I_C_AND_DA = 'Senior Office Assistant-I (O/o C & DA)',
  SENIOR_OFFICE_ASSISTANT_II_C_AND_DA = 'Senior Office Assistant-II (O/o C & DA)',
  JOINT_DIRECTOR_OF_AGRICULTURE_FERTILIZERS = 'Joint Director of Agriculture (Fertilizers)',
  SENIOR_OFFICE_ASSISTANT_FERTILIZERS = "Senior Office Assistant (Fertilizers)",
  SUPERINTENDENT_FERTILIZERS = "Superintendent (Fertilizers)",
  AGRICULTURAL_OFFICER_FERTILIZERS = "Agricultural Officer (Fertilizers)",
  ASSISTANT_DIRECTOR_OF_AGRICULTURE_FERTILIZERS = "Assistant Director of Agriculture (Fertilizers)",
  DEPUTY_DIRECTOR_OF_AGRICULTURE_FERTILIZERS = "Deputy Director of Agriculture (Fertilizers)",
  ADDL_DIRECTOR_OF_AGRICULTURE_FERTILIZERS = "Addl. Director of Agriculture (Fertilizers)",
}

export enum PesticidesDesignationName {
  MAO = 'MAO-(district,subdivision,mandal)',
  ADA_R = 'ADA (R)-(district,subdivision,mandal)',
  DAO = 'DAO-(district)',
  JUNIOR_OFFICE_ASSISTANT_DAO = 'Junior Office Assistant (O/o DAO)-(district)',
  SENIOR_OFFICE_ASSISTANT_DAO = 'Senior Office Assistant (O/o DAO)-(district)',
  JUNIOR_OFFICE_ASSISTANT_ADA = 'Junior Office Assistant (O/o ADA)-(district,subdivision)',
  SENIOR_OFFICE_ASSISTANT_ADA = 'Senior Office Assistant (O/o ADA)-(district,subdivision)',
  ADA = 'ADA-(district)',
  AO_TECHNICAL = 'AO Technical-(district)',
  SUPERINTENDENT = 'Superintendent-(district)',
  SENIOR_OFFICE_ASSISTANT = 'Senior Office Assistant-(district)',
  SUPERINTENDENT_DAO = 'Superintendent (O/o DAO -(district))',
  DDA = 'DDA-(district)',

  C_AND_DA = 'C & DA',
  ADDL_DIRECTOR_OF_AGRICULTURE_PESTICIDES = 'Addl. Director of Agriculture',
  JOINT_DIRECTOR_OF_AGRICULTURE_PESTICIDES = 'Joint Director of Agriculture',
  ASSISTANT_DIRECTOR_OF_AGRICULTURE_PESTICIDES = 'Assistant Director of Agriculture',
  AGRICULTURAL_OFFICER_PESTICIDES = 'Agricultural Officer',
  SENIOR_OFFICE_ASSISTANT_I_C_AND_DA = 'Senior Office Assistant-I (O/o C & DA)',
  SENIOR_OFFICE_ASSISTANT_II_C_AND_DA = 'Senior Office Assistant-II (O/o C & DA)',
  SUPDT_PP = 'SUPDT (O/o C & DA)',
}

export enum SeedsDesignationName {
  MAO = 'MAO-(district,subdivision,mandal)',

  ADA_R = 'ADA (R)(district,subdivision)',
  JUNIOR_OFFICE_ASSISTANT_ADA = 'Junior Office Assistant (O/o ADA)-(district,subdivision)',
  SENIOR_OFFICE_ASSISTANT_ADA = 'Senior Office Assistant (O/o ADA)-(district,subdivision)',

  DAO = 'DAO-(district)',
  JUNIOR_OFFICE_ASSISTANT_DAO = 'Junior Office Assistant (O/o DAO)-(district)',
  SENIOR_OFFICE_ASSISTANT_DAO = 'Senior Office Assistant (O/o DAO)-(district)',
  ADA = 'ADA-(district)',
  AO_TECHNICAL = 'AO Technical-(district)',
  SUPERINTENDENT_DAO = 'Superintendent (O/o DAO)-(district)',
  DDA = 'DDA-(district)',

  ADDL_DIRECTOR_OF_AGRICULTURE = 'Addl. Director of Agriculture',
  JOINT_DIRECTOR_OF_AGRICULTURE_SEEDS = 'Joint Director of Agriculture (Seeds)',
  DEPUTY_DIRECTOR_OF_AGRICULTURE_SEEDS = 'Deputy Director of Agriculture (Seeds)',
  ASSISTANT_DIRECTOR_OF_AGRICULTURE_SRC = 'Assistant Director of Agriculture (SRC)',
  AGRICULTURAL_OFFICER_SRC_I = 'Agricultural Officer(SRC)-I',
  AGRICULTURAL_OFFICER_SRC_II = 'Agricultural Officer(SRC)-II',
  SUPERINTENDENT = 'Superintendent',
  SENIOR_OFFICE_ASSISTANT = 'Senior Office Assistant',
}

export enum FertilizersDesignationName {
  MAO = 'MAO-(district,subdivision,mandal)',
  DAO = 'DAO  (district)',
  ADA_R = 'ADA (R)-(district, subdivision)',
  JUNIOR_OFFICE_ASSISTANT_DAO = 'Junior Office Assistant (O/o DAO)-(district)',
  SENIOR_OFFICE_ASSISTANT_DAO = 'Senior Office Assistant (O/o DAO)-(district)',
  JUNIOR_OFFICE_ASSISTANT_ADA = 'Junior Office Assistant (O/o ADA)-(district,subdivision)',
  SENIOR_OFFICE_ASSISTANT_ADA = 'Senior Office Assistant (O/o ADA)-(district,subdivision)',
  ADA = 'ADA-(district)',
  AO_TECHNICAL = 'AO Technical-(district)',
  SUPERINTENDENT_DAO = 'Superintendent (O/o DAO)-(district)',
  JOINT_DIRECTOR_OF_AGRICULTURE_FERTILIZERS = 'Joint Director of Agriculture',
  SUPDT_FCO = 'SUPDT_FCO',
  DDA = 'DDA',
  C_AND_DA = 'C & DA',
  SENIOR_OFFICE_ASSISTANT_I_C_AND_DA = 'Senior Office Assistant-I (O/o C & DA)',
  SENIOR_OFFICE_ASSISTANT_II_C_AND_DA = 'Senior Office Assistant-II (O/o C & DA)',
  ADDL_DIRECTOR_OF_AGRICULTURE = 'Addl. Director of Agriculture',
  AGRICULTURAL_OFFICER = 'Agricultural Officer',
}
