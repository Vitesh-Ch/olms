import { 
  BeneficialElementFertilizersType, 
  BioFertilizersType, 
  BioStimulantsType, 
  CustomizedFertilizersType, 
  FortifiedFertilizersType, 
  LiquidFertilizersType, 
  NanoFertilizersType, 
  NonEdibleDeOiledCakesType, 
  OrganicFertilizersType, 
  ProvisionalFertilizersType, 
  StraightMicroNutrientsType, 
  StraightNitrogenousFertilizersType, 
  StraightPhosphorousFertilizersType, 
  StraightPotassiumFertilizersType, 
  StraightSulphurFertilizersType, 
  WaterSolubleComplexFertilizersType, 
  WaterSolubleMixtureFertilizersType 
} from '../../../shared/utilities/enum/a2LicenseEnums';

// Shared category options for all staff components
export const SHARED_CATEGORY_OPTIONS = [
  // F License options (from web)
  { value: 'NPK_GRANULATED_MIXTURE', label: 'NPK Granulated Mixture' },
  { value: 'AP_MICRO_NUTRIENTS', label: 'AP mixtures of micronutrients' },
  // Manufacturing A2 License options (from web)
  { value: 'STRAIGHT_MICRO_NUTRIENTS', label: 'Straight Micronutrients' },
  { value: 'BIO_FERTILIZERS', label: 'Bio-fertilizers' },
  { value: 'ORGANIC_FERTILIZERS', label: 'Organic Fertilizers' },
  { value: 'NON_EDIBLE_DE_OILED_CAKES', label: 'Non-edible De-oiled Cakes' },
  { value: '100%_WATER_SOLUBLE_COMPLEX_FERTILIZERS', label: '100% Water-soluble Complex Fertilizers' },
  { value: '100%_WATER_SOLUBLE_MIXTURE_FERTILIZERS', label: '100% Water-soluble Mixture Fertilizers' },
  { value: 'STRAIGHT_NITROGENOUS_FERTILIZERS', label: 'Straight Nitrogenous Fertilizers' },
  { value: 'STRAIGHT_PHOSPHOROUS_FERTILIZERS', label: 'Straight Phosphorous Fertilizers' },
  { value: 'STRAIGHT_POTASSIUM_FERTILIZERS', label: 'Straight Potassium Fertilizers' },
  { value: 'STRAIGHT_SULPHUR_FERTILIZERS', label: 'Straight Sulphur Fertilizers' },
  { value: 'FORTIFIED_FERTILIZERS', label: 'Fortified Fertilizers' },
  { value: 'BENEFICIAL_ELEMENT_FERTILIZERS', label: 'Beneficial Element Fertilizers' },
  { value: 'LIQUID_FERTILIZERS', label: 'Liquid Fertilizers' },
  { value: 'CUSTOMIZED_FERTILIZERS', label: 'Customized Fertilizers' },
  { value: 'PROVISIONAL_FERTILIZERS', label: 'Provisional Fertilizers' },
  { value: 'BIO_STIMULANTS', label: 'Bio-stimulants' },
  { value: 'NANO_FERTILIZERS', label: 'Nano Fertilizers' },
];

// Manufacturing-specific category options (includes OTHER_STATE_FORMULATIONS)
export const MANUFACTURING_CATEGORY_OPTIONS = [
  ...SHARED_CATEGORY_OPTIONS,
  { value: 'OTHER_STATE_FORMULATIONS', label: 'Other State Formulations' },
];

// Wholesale-specific category options (same as manufacturing - includes OTHER_STATE_FORMULATIONS)
export const WHOLESALE_CATEGORY_OPTIONS = [
  ...SHARED_CATEGORY_OPTIONS,
  { value: 'OTHER_STATE_FORMULATIONS', label: 'Other State Formulations' },
];

// Retail-specific category options (excludes OTHER_STATE_FORMULATIONS)
export const RETAIL_CATEGORY_OPTIONS = SHARED_CATEGORY_OPTIONS;

// Shared NPK grades from web component
export const NPK_GRADES = [
  { value: 'NPK_6_18_12_S', label: 'Grade: 6:18:12 (S) - 6:18:12 (S) ' },
  { value: 'NPK_18_18_09', label: 'Grade: 18:18:09 - 18:18:09' },
  { value: 'NPK_05_15_15_MGO2', label: 'Grade: 05:15:15 + 2 (MgO) - 05:15:15 + 2 (MgO)' },
  { value: 'NPK_22_00_11', label: 'Grade: 22:00:11 - 22:00:11' },
];

// Shared AP Micro Nutrients from web component
export const AP_MICRO_NUTRIENTS = [
  { value: 'AP_FORMULATION_1_LIQUID', label: 'AP Formulation No. 1 (Liquid ) - Fe:Mn:Zn::06:01.5:05' },
  { value: 'AP_FORMULATION_1_POWDER', label: 'AP Formulation No. 1 (Powder ) - Fe:Mn:Zn::06:01.5:05 ' },
  { value: 'AP_FORMULATION_2_LIQUID', label: 'AP Formulation No. 2 (Liquid ) - Fe:Mn:Zn::02:02:06 ' },
  { value: 'AP_FORMULATION_2_POWDER', label: 'AP Formulation No. 2 (Powder ) - Fe:Mn:Zn::02:02:06 ' },
  { value: 'AP_FORMULATION_3_SOIL', label: 'AP Formulation No. 3 (Soil Application) - Only Zinc Sulphate Soil Application.' },
  { value: 'AP_FORMULATION_4_LIQUID', label: 'AP Formulation No. 4 (Liquid) - Fe:Mn:Zn:Cu:Mo:B::04:03:06:01:0.05:02 ' },
  { value: 'AP_FORMULATION_4_POWDER', label: 'AP Formulation No. 4 (Powder) - Fe:Mn:Zn:Cu:Mo:B::04:03:06:01:0.05:02 ' },
  { value: 'AP_FORMULATION_5_POWDER', label: 'AP Formulation No. 5 (Powder) - Fe:Mn:Zn:B::01:01:05:0.5 ' },
  { value: 'AP_FORMULATION_5_LIQUID', label: 'AP Formulation No. 5 (Liquid) - Fe:Mn:Zn:B::01:01:05:0.5 ' },
  { value: 'AP_FORMULATION_6_LIQUID', label: 'AP Formulation No. 6 (Liquid ) - Fe:Mn:Zn:B::02:02:05:0.5 ' },
  { value: 'AP_FORMULATION_6_POWDER', label: 'AP Formulation No. 6 (Powder ) - Fe:Mn:Zn:B::02:02:05:0.5 ' },
  { value: 'AP_FORMULATION_7_SOIL', label: 'AP Formulation No. 7 (Soil Application) - Fe:Mn:Zn::0.5:0.5:06 ' },
];

// Helper function to convert enum to dropdown options
export const enumToDropdownOptions = (e: object) =>
  Object.values(e).map((v) => ({ label: String(v), value: String(v) }));

// Shared grade enum mapping for all categories
export const createGradeEnumMap = (includeOtherStateFormulations = false) => {
  const baseMap = {
    // NPK grades from web component
    NPK_GRANULATED_MIXTURE: NPK_GRADES,
    // AP Micro Nutrients from web component
    AP_MICRO_NUTRIENTS: AP_MICRO_NUTRIENTS,
    // Other categories using enum types
    STRAIGHT_MICRO_NUTRIENTS: StraightMicroNutrientsType,
    BIO_FERTILIZERS: BioFertilizersType,
    ORGANIC_FERTILIZERS: OrganicFertilizersType,
    NON_EDIBLE_DE_OILED_CAKES: NonEdibleDeOiledCakesType,
    '100%_WATER_SOLUBLE_COMPLEX_FERTILIZERS': WaterSolubleComplexFertilizersType,
    '100%_WATER_SOLUBLE_MIXTURE_FERTILIZERS': WaterSolubleMixtureFertilizersType,
    STRAIGHT_NITROGENOUS_FERTILIZERS: StraightNitrogenousFertilizersType,
    STRAIGHT_PHOSPHOROUS_FERTILIZERS: StraightPhosphorousFertilizersType,
    STRAIGHT_POTASSIUM_FERTILIZERS: StraightPotassiumFertilizersType,
    STRAIGHT_SULPHUR_FERTILIZERS: StraightSulphurFertilizersType,
    FORTIFIED_FERTILIZERS: FortifiedFertilizersType,
    BENEFICIAL_ELEMENT_FERTILIZERS: BeneficialElementFertilizersType,
    CUSTOMIZED_FERTILIZERS: CustomizedFertilizersType,
    PROVISIONAL_FERTILIZERS: ProvisionalFertilizersType,
    LIQUID_FERTILIZERS: LiquidFertilizersType,
    NANO_FERTILIZERS: NanoFertilizersType,
    BIO_STIMULANTS: BioStimulantsType,
  };

  // Add OTHER_STATE_FORMULATIONS only for manufacturing
  if (includeOtherStateFormulations) {
    return {
      ...baseMap,
      OTHER_STATE_FORMULATIONS: SHARED_CATEGORY_OPTIONS,
    };
  }

  return baseMap;
};

// Shared grade options mapping function
export const getGradeOptionsForCategory = (category: string, includeOtherStateFormulations = false) => {
  const gradeEnumMap = createGradeEnumMap(includeOtherStateFormulations);
  const enumObj = gradeEnumMap[category as keyof typeof gradeEnumMap];
  
  if (enumObj) {
    // Check if it's already an array (for NPK, AP specific mappings)
    if (Array.isArray(enumObj)) {
      return enumObj;
    }
    // Convert enum to dropdown options
    return enumToDropdownOptions(enumObj);
  }
  return [];
};

// Shared category change handler factory
export const createCategoryChangeHandler = (
  watch: any,
  setValue: any,
  fieldPath: string,
  index: number
) => {
  return (newCategory: string) => {
    const currentGrades = watch(`${fieldPath}.${index}.gradeAndComposition`);
    if (currentGrades && currentGrades.length > 0) {
      // Clear grades when category changes
      setValue(`${fieldPath}.${index}.gradeAndComposition`, []);
    }
  };
};

// Shared validation helper for current form validity
export const isCurrentFormValid = (watch: any, fieldPath: string, index: number, additionalFields: string[] = []) => {
  const item = watch(`${fieldPath}.${index}`);
  if (!item?.category) return false;
  
  const grades = item?.gradeAndComposition;
  if (!grades || (Array.isArray(grades) && grades.length === 0)) return false;
  
  // Check additional required fields
  for (const field of additionalFields) {
    if (!item[field]) return false;
  }
  
  return true;
};
