import { ChallanDetails } from '../../additionalInterfaces/challanDetails.interface';
import { Address } from '../../address/address.interface';
import { Applicant } from '../../applicant/Applicant.interface';
import { Document } from '../../document/document.interface';
import { Qualification } from '../../pesticides/qualification.interface';
import { FirmDetails } from '../../additionalInterfaces/firmDetails.interface';
import {
  ImportProductsCategory,
  ManufacturingA2License,
} from '../../../utilities/enum/fertilizers';
import { importGradeAndCompositionType } from '../../../utilities/enum/a2LicenseEnums';
import {FertilizersSubcategory} from "../products/fertilizersProducts.interface";
export interface FertilizersManufacturingFLicenseFormData {
  syncedData: { fullName: string; };
  applicantDetails: Partial<Applicant>;
  isManufacturer?: boolean; // added for new requirement
  firmName?: string; // added for new requirement
  firmDetails?: FirmDetails;
  fertilizersQualificationPremisesInfo: FertilizersQualificationPremisesInfo;
  applicantAddress: Address;
  premisesAddress: Address;
  storageAddress: Address[];
  isNewComer: boolean;
  order1985: boolean;
  productWithInAPStore?: ProductDetails[];
  productWithOtherThanAP?: ProductDetails[];
  responsiblePerson: PersonResponsibleDetails[];
  chemistDetails: DetailsOfChemist[];
  registrationAuthority: RegistratioAuthority;
  businessExperience: BusinessExperience;
  fertilizersQuantity: FertilizerQuantity;
  fertilizerPreparationDetails: FertilizerPreparationDetails;
  fertilizerYearlyUsages: FertilizerYearlyUsages;
  certificateRenewalReason: CertificateRenewalReason;
  fertilizersMixture: FertilizersMixtureInfo;
  challanDetails: ChallanDetails;
  requiredDocsForFLicense?: RequiredDocsForFLicense;
  fLicenseSubCategories: FertilizersSubcategory[];
  licenseDoc?: Document;
  snapShot?: Document;
  eSigned?: boolean;
  remarks?: string;
  legacyId?: string;
  licenseStatus?: FertilizerLicenseStatus;
}

// export interface AddressProof {
//   address: Address;
//   proofDocument: Document[];
// }

export enum FertilizerLicenseStatus{
  APPROVED = "APPROVED",
  CANCLED = "CANCLED"
}
export interface FertilizersMixtureInfo {
  isApplicable: boolean | undefined;
  name: string;
  addressOfPerson: Address[];
}
export interface FertilizersQualificationPremisesInfo {
  doesApplicantProcess: boolean;
  isApplicantNewCorner: boolean;
  applicantPremises: Address;
}
export interface MicroNutrirentsOptions {
  applicable: boolean;
  notApplicable: boolean;
}
export interface QunatitiesOfEachPhysical {
  none: boolean;
  mentioned: boolean;
}

export interface OrganicFertilizersoptions {
  done: boolean;
  notYet: boolean;
}

export interface DetailsOfChemist {
  detailsOfChemist: Qualification;
  presentChemistAddress: Address;
  permanentChemistAddress: Address;
  isSameAddress?: boolean; //added for storing the boolean value in FE
  isOriginal?: boolean; // added for frontend only for step five renewal fertilizers
}
export interface ProductDetails {
  category: string;
  gradeAndComposition: string[];
}

export type categoryType =
  | NPKGranulatedMixtureFertilizer
  | APMicroNutrients
  | OtherStateFormulations
  | ManufacturingA2License;

export type gradeAndCompositionType =
  | NPGradeType
  | NPKComplexType
  | NPKGranulatedMixtureFertilizerType
  | APMixtureMicroNutrientsType
  | BiharMicronutrientGrades
  | ChhattisgarhMicronutrientGrades
  | DelhiStateGrades
  | GujaratStateGrades
  | HaryanaStateGrades
  | HimachalPradeshStateGrades
  | JharkhandStateGrades
  | KarnatakaStateGrades
  | MadhyaPradeshStateGrades
  | MaharashtraStateGrades
  | OrissaStateGrades
  | PunjabStateGrades
  | RajasthanStateGrades
  | TamilNaduStateGrades
  | TelanganaStateGrades
  | UttarPradeshStateGrades
  | WestBengalStateGrades
  | AssamStateGrades;

export interface PersonResponsibleDetails {
  personResponsibleDetails: Qualification;
  presentAddressOfResponsiblePerson: Address;
  permanentAddressOfresponsiblePersons: Address;
  toApplyCertificate?: boolean; // added for Fertilizers
  isSameAddress?: boolean;
  isDelete?: boolean;
  isOriginal?: boolean; // added for frontend only for step four renewal fertilizers
}
export interface AdditionalDetails {
  certificate: Certificate[];
}

export interface Certificate {
  state: string;
  resgistringAuthority: string;
  typeOfLicense: string;
  licenseNumber: string;
  firmDetails: string;
  productDetails: string;
  sourceCertificate?: Document[];
}

export enum FertilizerType {
  ORGANIC_FERTILIZERS = 'Organic Fertilizers',
  STRAIGHT_POTASSIUM_FERTILIZERS = 'Straight Potassium Fertilizers',
  NPK_COMPLEX_FERTILIZERS = 'NPK Complex Fertilizers',
  BIO_FERTILIZERS = 'Bio Fertilizers',
}

export enum FertilizerGradeType {
  GRADE_12_32 = 'Grade: 12-32-16 | Formulation: Granulated Mixture',
  GRADE_14_35 = 'Grade: 14-35-14 | Formulation: Powder',
}

export interface RequiredDocsForFLicense {
  requestLetter?: Document[];
  uploadFormD?: Document[];
  responsiblePerson?: Document[];
  chemistPerson?: Document[];
  proofOfLeaseDeed?: Document[];
  copyOfSSI?: Document[];
  listofLabEquipment?: Document[];
  listOfProductsToBeManufactured?: Document[];
  listOfSourceOfRawMaterial?: Document[];
  chemistAppointment?: Document[];
  gazetteNotificationAssam?: Document[];
  gazetteNotificationBihar?: Document[];
  gazetteNotificationChhattisgarh?: Document[];
  gazetteNotificationDelhi?: Document[];
  gazetteNotificationGujarat?: Document[];
  gazetteNotificationHaryana?: Document[];
  gazetteNotificationHimachalPradesh?: Document[];
  gazetteNotificationJharkhand?: Document[];
  gazetteNotificationKarnataka?: Document[];
  gazetteNotificationMaharashtra?: Document[];
  gazetteNotificationMadhyaPradesh?: Document[];
  gazetteNotificationOrissa?: Document[];
  gazetteNotificationPunjab?: Document[];
  gazetteNotificationRajasthan?: Document[];
  gazetteNotificationTamilNadu?: Document[];
  gazetteNotificationUttarPradesh?: Document[];
  gazetteNotificationWestBengal?: Document[];
  aadharOfApplicant?: Document[];
  detailsOfSamples?: Document[];
  productWiseSale?: Document[];
  nonConvictionCertificate?: Document[];
  copyOfExixtingFormF?: Document[];
}

export enum NPKGranulatedMixtureFertilizer {
  NP_COMPLEX_FERTILIZERS = 'NP Complex Fertilizers',
  NPK_COMPLEX_FERTILIZERS = 'NPK Complex Fertilizers',
  NPK_GRANULATED_MIXTURE_FERTILIZERS = 'NPK Granulated Mixture Fertilizers',
}

export enum APMicroNutrients {
  AP_MIXTURE_OF_MICRO_NUTRIENTS = 'AP Mixture of Micro Nutrients',
}

export enum OtherStateFormulations {
  ASSAM_STATE_GRADES = 'Assam State Grades',
  BIHAR_STATE_GRADES = 'Bihar State Grades',
  CHHATTISGARH_STATE_GRADES = 'Chhattisgarh State Grades',
  DELHI_SATE_GRADES = 'Delhi State Grades',
  GUJARAT_STATE_GRADES = 'Gujarat State Grades',
  HARYANA_STATE_GRADES = 'Haryana State Grades',
  HIMACHAL_PRADESH_STATE_GRADES = 'Himachal Pradesh State Grades',
  JHARKHAND_STATE_GRADES = 'Jharkhand State Grades',
  KARNATAKA_STATE_GRADES = 'Karnataka State Grades',
  MADHTA_PRADESH_STATE_GRADES = 'Madhya Pradesh State Grades',
  MAHARASHTRA_STATE_GRADES = 'Maharashtra State Grades',
  ORRISHA_STATE_GRADES = 'Orissa State Grades',
  PUNJAB_STATE_GRADES = 'Punjab State Grades',
  RAJASTHAN_STATE_GRADES = 'Rajasthan State Grades',
  TAMIL_NADU_STATE_GRADES = 'Tamil Nadu State Grades',
  UTTAR_PRADESH_STATE_GRADES = 'Uttar Pradesh State Grades',
  WEST_BENGAL_STATE_GRADES = 'West Bengal State Grades',
}

export enum NPGradeType {
  DIAMMONIUM_PHOSPHATE = 'Diammonium Phosphate - 18:46:00',
  AMMONIUM_PHOSHPATE_SULPHATE = 'Ammonium Phosphate Sulphate - 16:20:00',
  AMMONIUM_PHOSHPATE_SULPHATE1 = 'Ammonium Phosphate Sulphate - 20:20:00',
  AMMONIUM_PHOSPHATE_SULPAHTE_NITRATE = 'Ammonium Phosphate Sulphate Nitrate - 20:20:00',
  NITRO_SULPHATE = 'Nitro Sulphate - 20:20:00',
  UREA_AMMONIUM_PHOSPHATE = 'Urea Ammonium Phosphate - 28:28:00',
  UREA_AMMONIUM_PHOSPHATE1 = 'Urea Ammonium Phosphate - 24:24:00',
  UREA_AMMONIUM_PHOSPHATE2 = 'Urea Ammonium Phosphate - 20:20:00',
  MONO_AMMONIUM_PHOSPHATE = 'Mono Ammonium Phosphate - 11:52:00',
  AMMONIUM_NITARTE_PHOSPHATE = 'Ammonium Nitrate Phosphate - 23:23:00',
  AMMONIUM_PLOYPHOSPHATE = 'Ammonium Poly-Phosphate(Liquid) - 10:34:00',
  AMMONIUM_PHOSPHATE = 'Ammonium Phosphate - 14:28:00',
  NPK_13_33_00 = 'NPK 13:33:0:15(S) - 13:33:0:15(S)',
  NITRO_PHOSPHATE = 'Nitro Phosphate - 24:24:00',
  NEEM_COATED_UREA = 'Neem Coated Urea Ammonium Phosphate - 28:28:00',
  NITRO_PHOSPHATE_POTASH = 'Nitro Phosphate with Potash - 15:15:15',
}

export enum NPKComplexType {
  NPK_10_26_26 = 'NPK 10:26:26 - 10:26:26',
  NPK_12_32_16 = 'NPK 12:32:16 - 12:32:16',
  NPK_14_35_14 = 'NPK 14:35:14 - 14:35:14',
  NPK_22_22_11 = 'NPK 22:11:11 - 22:11:11',
  NPK_17_17_17 = 'NPK 17:17:17 - 17:17:17',
  NPK_20_10_10 = 'NPK 20:10:10 - 20:10:10',
  NPK_15_15_15 = 'NPK 15:15:15 - 15:15:15',
  NPK_15_15_15_9 = 'NPK 15:15:15:9(S) - 15:15:15:9(S)',
  NPK_12_11_18 = 'NPK 12:11:18 - 12:11:18',
  NPK_16_16_16 = 'NPK 16:16:16 - 16:16:16',
  NPK_14_28_14 = 'NPK 14:28:14 - 14:28:14',
  NPK_19_19_19 = 'NPK 19:19:19 - 19:19:19',
  NITRO_PHOSPHATE_POTASH1 = 'Nitro Phosphate with Potash - NPK 14:14:21',
  NITRO_PHOSPHATE_POTASH2 = 'Nitro Phosphate with Potash - NPK 21:06:13',
  NITRO_PHOSPHATE_POTASH3 = 'Nitro Phosphate with Potash - NPK 20:10:10',
  NITRO_PHOSPHATE_POTASH_GRADE2 = 'Nitro Phosphate with Potash Grade II - NPK 15:15:15',
  NITRO_PHOSPHATE_POTASH_GRADE2_ = 'Nitro Phosphate with Potash Grade II - NPK 15:09:20',
}

export enum NPKGranulatedMixtureFertilizerType {
  NPK_6_18_12_S = 'Grade: 6:18:12 (S) - 6:18:12 (S)',
  NPK_18_18_09 = 'Grade: 18:18:09 - 18:18:09',
  NPK_05_15_15_MGO2 = 'Grade: 05:15:15 + 2 (MgO) - 05:15:15 + 2 (MgO)',
  NPK_22_00_11 = 'Grade: 22:00:11 - 22:00:11',
}

export enum APMixtureMicroNutrientsType {
  AP_FORMULATION_1_LIQUID = 'AP Formulation No. 1 (Liquid ) - Fe:Mn:Zn::06:01.5:05',
  AP_FORMULATION_1_POWDER = 'AP Formulation No. 1 (Powder ) - Fe:Mn:Zn::06:01.5:05',
  AP_FORMULATION_2_LIQUID = 'AP Formulation No. 2 (Liquid ) - Fe:Mn:Zn::02:02:06',
  AP_FORMULATION_2_POWDER = 'AP Formulation No. 2 (Powder ) - Fe:Mn:Zn::02:02:06',
  AP_FORMULATION_3_SOIL = 'AP Formulation No. 3 (Soil Application) - Only Zinc Sulphate Soil Application.',
  AP_FORMULATION_4_LIQUID = 'AP Formulation No. 4 (Liquid) - Fe:Mn:Zn:Cu:Mo:B::04:03:06:01:0.05:02',
  AP_FORMULATION_4_POWDER = 'AP Formulation No. 4 (Powder) - Fe:Mn:Zn:Cu:Mo:B::04:03:06:01:0.05:02',
  AP_FORMULATION_5_POWDER = 'AP Formulation No. 5 (Powder) - Fe:Mn:Zn:B::01:01:05:0.5',
  AP_FORMULATION_5_LIQUID = 'AP Formulation No. 5 (Liquid) - Fe:Mn:Zn:B::01:01:05:0.5',
  AP_FORMULATION_6_LIQUID = 'AP Formulation No. 6 (Liquid ) - Fe:Mn:Zn:B::02:02:05:0.5',
  AP_FORMULATION_6_POWDER = 'AP Formulation No. 6 (Powder ) - Fe:Mn:Zn:B::02:02:05:0.5',
  AP_FORMULATION_7_SOIL = 'AP Formulation No. 7 (Soil Application) - Fe:Mn:Zn::0.5:0.5:06',
}

export enum BiharMicronutrientGrades {
  CALCAREOUS_SOUTH_FOLIAR = 'Calcareous Soil & South Bihar Plain (Foliar) - Fe:Mn:Zn:Cu:Mo:B::3:0.5:8/5:0.2:0.01:1.5',
  CALCAREOUS_SOUTH_SOIL = 'Calcareous Soil & South Bihar Plain (Soil) - Fe:Mn:Zn:Cu:Mo:B::4:0.5:10/5:0.2:0.02:2',
  NORTH_NON_CALCAREOUS_FOLIAR = 'North Bihar Non Calcareous Recent Alluvium (Foliar) - Fe:Mn:Zn:Cu:Mo:B::0.5:0.2:5/3:0.5:0.02:0.5',
  NORTH_NON_CALCAREOUS_SOIL = 'North Bihar Non Calcareous Recent Alluvium (Soil) - Fe:Mn:Zn:Cu:Mo:B::1:0.2:8/4:1:0.03:1',
  TAL_ACIDIC_FOLIAR = 'Tal Land & Acidic Soil (Foliar) - Zn:Mo:B::2/1:0.05:1.5',
  TAL_ACIDIC_SOIL = 'Tal Land & Acidic Soil (Soil) - Zn:Mo:B::4/2:0.05:2',
}
export enum ChhattisgarhMicronutrientGrades {
  MICRONUTRIENT_MIXTURE_NO_1 = 'Micronutrient Mixture No.1 - Zn:B:Mo::3:1:0.02',
  MICRONUTRIENT_MIXTURE_NO_2 = 'Micronutrient Mixture No.2 - Zn:Mn:B:Mo::3:0.5:1:0.02',
  MICRONUTRIENT_MIXTURE_NO_3 = 'Micronutrient Mixture No.3 - Zn:Mn:B:Fe::1:0.5:0.1:1',
}
export enum DelhiStateGrades {
  ALL_CROPS = 'All Crops - Fe:Mn:Zn:Cu:Mo:B::2:2:5:0.5:0.05:0.5',
}
export enum GujaratStateGrades {
  NORMAL_GRADE_FOLIAR = 'Normal Grade (Foliar) - Fe:Mn:Zn:Cu:B::2:0.5:4:0.3:0.5',
  FE_DEFICIENT_FOLIAR = 'Fe Deficient (Foliar) - Fe:Mn:Zn:Cu:B::6:1:4:0.3:0.5',
  ZN_DEFICIENT_FOLIAR = 'Zn Deficient (Foliar) - Fe:Mn:Zn:Cu:B::2:0.5:8:0.5:0.5',
  FE_ZN_DEFICIENT_FOLIAR = 'Fe & Zn deficient (Foliar) - Fe:Mn:Zn:Cu:B::4:1:6:0.5:0.5',
  NORMAL_GRADE_SOIL = 'Normal Grade (Soil Application) - Fe:Mn:Zn:Cu:B::2:0.5:5:0.2:0.5',
}
export enum HaryanaStateGrades {
  FOLIAR_SPRAY_GENERAL_CROPS = 'Foliar Spray Liquid/powder for General Crops - Fe:Mn:Zn:Cu:B::8:0.5:9:0.5:0.25',
  FOLIAR_SPRAY_VEGETABLES_FRUITS = 'Foliar Spray for Vegetables, fruit plants, Mustard, sunflower, cotton - Fe:Mn:Zn:Cu:B::6:3:7:0.5:1.5',
}
export enum HimachalPradeshStateGrades {
  TEMPERATE_FRUITS_FOLIAR = 'Temperate Fruits (Foliar) (Liquid/Powder) - Zn:Cu:Mn:Fe:B:Mo:Mg:Ca::2:0.5:0.5:0:1:0.2:0:1',
  SUB_TROPICAL_FRUITS_VEGETABLES_FOLIAR = 'Sub-Tropical Fruits & Vegetables (Foliar) (Liquid/Powder) - Zn:Cu:Mn:Fe:B:Mo:Mg:Ca::5:0.5:2:2:1.5:0.1:1:0',
  VEGETABLES_ALL_OTHER_CROPS_SOIL = 'Vegetables & all other crops (Inorganic Soil application) - Zn:Cu:Mn:Fe:B:Mo:Mg:Ca::5:0.5:2:2:1.5:0.1:1:0',
}
export enum JharkhandStateGrades {
  GRADE_I = 'Grade-I - B:Zn:Mo:Cu::2:2:0.05:0.5',
  GRADE_II = 'Grade-II - B:Zn:Mo:Cu::1:1:0.02:0.2',
  GRADE_III = 'Grade-III - B:Zn:Mo:Cu::1:4:0:0.1',
  GRADE_IV = 'Grade-IV - B:Zn:Mo:Cu::0.5:2:0:0.2',
}
export enum KarnatakaStateGrades {
  BLACK_SOIL_ALKALINE_FOLIAR = 'Black Soil with Alkaline reaction (Foliar) - Zn:Fe:Mn:B::03:02:01:0.5',
  RED_LATERITE_SOILS_ACIDIC_FOLIAR = 'Red and Laterite Soils with Acidic reaction (Foliar) - Zn:Fe:Mn:B::03:0.5:0.2:0.5',
  HILLY_COASTAL_ACIDIC_PH_FOLIAR = 'Hilly and Coastal region with acidic pH (Foliar) - Zn:Fe:Mn:B::03:00:00:0.5',
  BLACK_SOIL_ALKALINE_SOIL_APPLICATION = 'Black Soil with Alkaline reaction (Soil Application) - Zn:Fe:Mn:B::10:05:02:0.3',
  RED_LATERITE_SOILS_HILLY_COASTAL_ACIDIC_SOIL_APPLICATION = 'Red and Laterite Soils and Hilly and Coastal region with Acidic reaction (Soil Application) - Zn:Fe:Mn:B::10:00:00:0.5',
}
export enum MadhyaPradeshStateGrades {
  INORGANIC_FOLIAR_SPRAY = 'Inorganic Foliar Spray - Zn:Mn:B::03:0.5:0.1',
  INORGANIC_SOIL_APPLICATION = 'Inorganic Soil Application - Zn:Mn:B:Cu::05:1:0.5:0.5',
}
export enum MaharashtraStateGrades {
  GRADE_I_INORGANIC_CHELATED_SOIL_APPLICATION = 'Grade-I (Inorganic/Chelated Soil Application) - Zn:Cu:Fe:Mn:B::05:0.5:02:01:01',
  GRADE_II_INORGANIC_CHELATED_FOLIAR_APPLICATION = 'Grade-II (Inorganic/Chelated Foliar Application) - Zn:Cu:Fe:Mn:B:Mo::03:01:2.5:01:0.5:0.1',
  GRADE_III_SOIL_APPLICATION_FOR_ACIDIC_SOIL = 'Grade-III (Soil Application for Acidic Soil) - Fe:Mn:Zn:Cu:B::03:02:05:0.5:0.5',
  GRADE_IV_SOIL_APPLICATION_FOR_ALKALINE_SOIL = 'Grade-IV (Soil Application for Alkaline Soil) - Fe:Mn:Zn:Cu:B::04:03:06:0.8:0.8',
  GRADE_V_FOLIAR_APPLICATION_FOR_ACID_SOIL = 'Grade-V (Foliar Application for Acid Soil) - Fe:Mn:Zn:Cu:Mo:B::02:01:03:0.5:0.10:0.8',
  GRADE_VI_FOLIAR_APPLICATION_FOR_ALKALINE_SOIL = 'Grade-VI (Foliar Application for Alkaline Soil) - Fe:Mn:Zn:Cu:Mo:B::04:03:06:0.8:0.10:1.2',
  GRADE_VII_SOIL_APPLICATION_FOR_ACIDIC_SOIL_ZINC_DEFICIENCY = 'Grade-VII (Soil Application for Acidic Soil for Zinc Deficiency) - Zn:B::10:0.5',
  GRADE_VIII_SOIL_APPLICATION_FOR_ALKALINE_SOIL_FOR_FERROUS_ZINC_DEFICIENCY = 'Grade-VIII (Soil Application for Alkaline Soil for Ferrous Zinc deficiency) - Fe:Zn::05:10',
  GRADE_IX_FOLIAR_APPLICATION_FOR_ACID_SOIL_FOR_ZINC_DEFICIENCY = 'Grade-IX (Foliar Application for Acid Soil (For Zinc deficiency)) - Zn:B::03:0.5',
  GRADE_X_FOLIAR_APPLICATION_FOR_ALKALINE_SOIL_FOR_PULSE_CROP = 'Grade-X (Foliar Application for Alkaline Soil (For Pulse Crop)) - Zn:Fe:B:Mo::05:2.5:0.5:0.1',
  GRADE_XI_FOLIAR_APPLICATION_FOR_ALKALINE_SOIL_FOR_COTTON_CROP = 'Grade-XI (Foliar Application for Alkaline Soil (For Cotton Crop)) - Zn:fe:B::05:2.5:0.5',
}
export enum OrissaStateGrades {
  MICRO_NUTRIENT_MIXTURE_FOLIAR_1 = 'Micro Nutrient Mixture (Foliar) - Zn:Cu:Mn:B:Mo:Fe::03:01:02:0.2:0.005:0.2:00',
  MICRO_NUTRIENT_MIXTURE_FOLIAR_2 = 'Micro Nutrient Mixture (Foliar) - Zn:Cu:Mn:B:Mo:Fe::12:00:00:0.4:0.005:00:00',
  MICRO_NUTRIENT_MIXTURE_FOLIAR_3 = 'Micro Nutrient Mixture (Foliar) - Zn:Cu:Mn:B:Mo:Fe::07:01:02:0.6:0.005:00:0.5',
  MICRO_NUTRIENT_MIXTURE_FOLIAR_4 = 'Micro Nutrient Mixture (Foliar) - Zn:Cu:Mn:B:Mo:Fe::03:0.05:01:01:0.005:00:0.5',
  MICRO_NUTRIENT_MIXTURE_SOIL_APPLICATION_1 = 'Micro Nutrient Mixture (Soil Application) - Zn:Cu:Mn:B:Mo:Fe::05:00:0.2:01:0.05:01:00',
  MICRO_NUTRIENT_MIXTURE_SOIL_APPLICATION_2 = 'Micro Nutrient Mixture (Soil Application) - Zn:Cu:Mn:B:Mo:Fe::06:0.5:0.5:00:00:0.5',
}
export enum PunjabStateGrades {
  GRADE_I = 'Grade-I - Zn:Mo:Fe:Mg::04:15:00:1.5',
  GRADE_II = 'Grade-II - Zn:Mo:Fe:Mg::05:00:7.5:0.5',
  GRADE_III = 'Grade-III - Zn:Mo:Fe:Mg::6.5:03:3.5:01',
}
export enum RajasthanStateGrades {
  GRADE_I = 'Grade-I - Fe:Mn:Zn:Cu:Mg:B::2:2:5:0.05:0.5',
  GRADE_II = 'Grade-II - Fe:Mn:Zn:Cu:Mg:B::2:2:5:0.05:0.5',
  GRADE_III = 'Grade-III - Fe:Mn:Zn:Cu:Mg:B::2:2:5:0.05:0.5',
  GRADE_IV = 'Grade-IV - Fe:Mn:Zn:Cu:Mg:B::2:2:5:0.05:0.5',
}
export enum TamilNaduStateGrades {
  MICRONUTRIENT_MIXTURE_I_FOR_GROUNDNUT = 'Micronutrient Mixture No. I for Groundnut - Fe:Mn:Zn:B:Cu:Mo:Mg::3.8:1.46:4.2:1.57:00:0.07:00',
  MICRONUTRIENT_MIXTURE_II_FOR_MILLETS = 'Micronutrient Mixture No. II for Millets - Fe:Mn:Zn:B:Cu:Mo:Mg::5.7:9.15:2.31:0.52:01:00:00',
  MICRONUTRIENT_MIXTURE_III_FOR_COTTON = 'Micronutrient Mixture No. III for Cotton - Fe:Mn:Zn:B:Cu:Mo:Mg::3.8:2.99:3.15:3.15:1.25:0.07:00',
  MICRONUTRIENT_MIXTURE_IV_FOR_COCONUT = 'Micronutrient Mixture No. IV for Coconut - Fe:Mn:Zn:B:Cu:Mo:Mg::3.8:4.8:05:1.6:0.5:00:00',
  MICRONUTRIENT_MIXTURE_V_FOR_CITRUS = 'Micronutrient Mixture No. V for Citrus - Fe:Mn:Zn:B:Cu:Mo:Mg::2.6:4.2:7.06:0.6:02:0.05:00',
  MICRONUTRIENT_MIXTURE_VI_FOR_VEGETABLES = 'Micronutrient Mixture No. VI for Vegetables - Fe:Mn:Zn:B:Cu:Mo:Mg::7.6:1.22:1.68:2.48:01:0.14:00',
  MICRONUTRIENT_MIXTURE_VII_FOR_PULSES = 'Micronutrient Mixture No. VII for Pulses - Fe:Mn:Zn:B:Cu:Mo:Mg::3.8:6.1:04:2.1:00:0.35:00',
  MICRONUTRIENT_MIXTURE_VIII_FOR_SUGARCANE_FOLIAR = 'Micronutrient Mixture No. VIII for Sugarcane (Foliar) - Fe:Mn:Zn:B:Cu:Mo:Mg::03:1.5:5.5:0.8:0.1:0.1:1.3',
  MICRONUTRIENT_MIXTURE_IX_FOR_COTTON_FOLIAR = 'Micronutrient Mixture No. IX for Cotton (Foliar) - Fe:Mn:Zn:B:Cu:Mo:Mg::02:01:2.5:0.1:0.1:0.01:04',
  MICRONUTRIENT_MIXTURE_X_FOR_PADDY_FOLIAR = 'Micronutrient Mixture No. X for Paddy (Foliar) - Fe:Mn:Zn:B:Cu:Mo:Mg::01:0.5:05:0.05:0.35:00:06',
  MICRONUTRIENT_MIXTURE_XI_FOR_PADDY_BASAL_APPLICATION = 'Micronutrient Mixture No. XI for Paddy (Basal Application) - Fe:Mn:Zn:B:Cu:Mo:Mg::1.6:0.3:03:0.2:0.4:00:04',
  MICRONUTRIENT_MIXTURE_XII_FOR_SUGARCANE_BASAL_APPLICATION = 'Micronutrient Mixture No. XII for Sugarcane (Basal Application) - Fe:Mn:Zn:B:Cu:Mo:Mg::4.75:0.35:06:0.2:0.2:00:1.25',
  MICRONUTRIENT_MIXTURE_XIII_FOR_BANANA_BASAL_APPLICATION = 'Micronutrient Mixture No. XIII for Banana (Basal Application) - Fe:Mn:Zn:B:Cu:Mo:Mg::3.04:3.66:4.2:2.1:01:00:00',
  MICRONUTRIENT_MIXTURE_XIV_FOR_CHILLIES_BASAL_APPLICATION = 'Micronutrient Mixture for XIV for Chillies (Basal Application) - Fe:Mn:Zn:B:Cu:Mo:Mg::3.81:4.58:7.35:2.1:2.5:00:00',
}
export enum TelanganaStateGrades {
  FORMULATION_NO_1_LIQUID = 'Telangana State Formulation No 1 (Liquid ) - Fe:Mn:Zn::06:01.5:05',
  FORMULATION_NO_1_POWDER = 'Telangana State Formulation No 1 (Powder ) - Fe:Mn:Zn::06:01.5:05',
  FORMULATION_NO_2_LIQUID = 'Telangana State Formulation No 2 (Liquid ) - Fe:Mn:Zn::02:02:06',
  FORMULATION_NO_2_POWDER = 'Telangana State Formulation No 2 (Powder ) - Fe:Mn:Zn::02:02:06',
  FORMULATION_NO_3_SOIL_APPLICATION = 'Telangana State Formulation No 3 (Soil Application) - Only Zinc Sulphate Soil Application',
  FORMULATION_NO_4_LIQUID = 'Telangana State Formulation No 4 (Liquid) - Fe:Mn:Zn:Cu:Mo:B::04:03:06:01:0.05:02',
  FORMULATION_NO_4_POWDER = 'Telangana State Formulation No 4 (Powder) - Fe:Mn:Zn:Cu:Mo:B::04:03:06:01:0.05:02',
  FORMULATION_NO_5_POWDER = 'Telangana State Formulation No 5 (Powder) - Fe:Mn:Zn:B::01:01:05:0.5',
  FORMULATION_NO_5_LIQUID = 'Telangana State Formulation No 5 (Liquid) - Fe:Mn:Zn:B::01:01:05:0.5',
  FORMULATION_NO_6_LIQUID = 'Telangana State Formulation No 6 (Liquid ) - Fe:Mn:Zn:B::02:02:05:0.5',
  FORMULATION_NO_6_POWDER = 'Telangana State Formulation No 6 (Powder ) - Fe:Mn:Zn:B::02:02:05:0.5',
  FORMULATION_NO_7_SOIL_APPLICATION = 'Telangana State Formulation No 7 (Soil Application) - Fe:Mn:Zn::0.5:0.5:06',
}
export enum UttarPradeshStateGrades {
  GRADE_I_FOLIAR = 'Grade-I (Foliar) - Zn:Fe:Mn:Cu:B::04:02:0.5:0.5:00',
  GRADE_II_FOLIAR = 'Grade-II (Foliar) - Zn:Fe:Mn:Cu:B::03:1.5:00:0.5:0.5',
  GRADE_III_SOIL_APPLICATION = 'Grade-III (Soil Application) - Zn:Fe:Mn:Cu:B::06:03:1.5:0.5:00',
  GRADE_IV_SOIL_APPLICATION = 'Grade-IV (Soil Application) - Zn:Fe:Mn:Cu:B::06:03:02:01:01',
  GRADE_V_FOLIAR = 'Grade-V (Foliar) - Zn:Fe:Mn:Cu:B::10:05:02:01:01',
}
export enum WestBengalStateGrades {
  MICRO_NUTRIENT_MIXTURE_GRADE_I_FOLIAR = 'Micro Nutrient Mixture Grade-I (Foliar) - B:Zn:Mo:Cu:Mn::01:7.5:0.5:00:00',
  MICRO_NUTRIENT_MIXTURE_GRADE_II_FOLIAR = 'Micro Nutrient Mixture Grade-II (Foliar) - B:Zn:Mo:Cu:Mn::0.5:05:0.25:00:00',
  MICRO_NUTRIENT_MIXTURE_GRADE_III_FOLIAR = 'Micro Nutrient Mixture Grade-III (Foliar) - B:Zn:Mo:Cu:Mn::0.5:08:00:00:00',
  MICRO_NUTRIENT_MIXTURE_GRADE_IV_FOLIAR = 'Micro Nutrient Mixture Grade-IV(Foliar) - B:Zn:Mo:Cu:Mn::0.5:05:00:00:00',
  MICRO_NUTRIENT_MIXTURE_GRADE_V_FOLIAR = 'Micro Nutrient Mixture Grade-V (Foliar) - B:Zn:Mo:Cu:Mn::01:5.3:0.1:2.4:05',
  MICRO_NUTRIENT_MIXTURE_GRADE_I_SOIL_APPLICATION_1 = 'Micro Nutrient Mixture Grade-I (Soil Application) - Fe:Mn:Zn:B:Cu::6.6:4.3:3.6:0.7:0.8',
  MICRO_NUTRIENT_MIXTURE_GRADE_I_SOIL_APPLICATION_2 = 'Micro Nutrient Mixture Grade-I (Soil Application) - Fe:Mn:Zn:B:Cu::00:00:3.6:0.7:0.8',
}
export interface RegistratioAuthority {
  isRegistrationAuthority: boolean | undefined;
  certificate?: Certificate[];
}

export enum AssamStateGrades {
  GRADE_I = 'Grade - I (Foliar Powder or Liquid) - Zn:B:Mg:Cu:Mo::5:2.5:2:0.5:0.02',
  GRADE_II = 'Grade - II (Solid Mixture for Soil Application) - Zn:B:Cu:Mo::7:5:0.5:0.03',
}

export interface BusinessExperience {
  isApplicable: boolean | undefined;
  experience?: Experience[];
}

export interface Experience {
  fertiliserCategory: ImportProductsCategory;
  yearsOfExperience: string;
  monthOfExperience: string;
}

export interface FertilizerQuantity {
  isMentioned: boolean | undefined;
  quantity?: Quantity[];
}

export interface Quantity {
  fertiliserCategory: ImportProductsCategory;
  quantity: string;
  units: string;
}
export interface FertilizerPreparationDetail {
  fertiliserCategory: ImportProductsCategory;
  gradeAndComposition: importGradeAndCompositionType[];
  year: string;
}

export interface FertilizerPreparationDetails {
  isApplicable: boolean | undefined;
  fertilizerPreparationDetails: FertilizerPreparationDetail[];
}

export interface FertilizerYearlyUsage {
  fertiliserCategory: ImportProductsCategory;
  gradeAndComposition: importGradeAndCompositionType[];
  quantity: string;
  units: string;
  year: string;
}
export interface FertilizerYearlyUsages {
  isApplicable: boolean | undefined;
  fertilizerYearlyUsages: FertilizerYearlyUsage[];
}

export interface CertificateRenewalReason {
  isApplicable: boolean | undefined;
  reason: string;
}
