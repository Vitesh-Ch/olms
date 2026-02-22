import { Department } from "../../../utilities/enum/department";

// interfaces/fertilizers.ts
export interface FertilizersCategory {
  id: string;
  section: Department;  // Assuming Department is an enum in your schema
  name: string;
}

export interface FertilizersSubcategory {
  id: string;
  categoryId: string;
  name: string;
  grades?: FertilizersGrade[];
}

export interface FertilizersGrade {
  id: string;
  subcategoryId: string;
  name: string;
  type: FertilizersGradeType;
}

export enum FertilizersGradeType {
  NBS = 'NBS',
  NON_NBS = 'Non NBS'
}

export interface AllFertilizersCategories {
  id: string;
  name: string;
  subcategories: FertilizersSubcategory[];
}
export interface AllFertilizersSubcategory {
  id: string;
  categoryId: string;
  name: string;
  grades: FertilizersGrade[];
}