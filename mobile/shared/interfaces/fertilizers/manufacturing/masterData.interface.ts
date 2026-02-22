export enum Manufacturer {
    ManufactureF = "manufactureF",
    ManufactureA2 = "manufactureA2",
    ImportedProducts = "importedProducts",
  }
  
  export enum FertilizerType {
    NBS = "NBS",
    NonNBS = "Non NBS",
  }
  
  export interface FertilizerGrade {
    grade: string;
    type: FertilizerType;
  }
  
  export interface MasterData {
    type: Manufacturer;
    data: CategoryGrades[];
  }

  export interface CategoryGrades {
    category: string;
    grades: FertilizerGrade[];
  }
  