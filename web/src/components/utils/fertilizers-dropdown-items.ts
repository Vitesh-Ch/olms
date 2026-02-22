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
    WaterSolubleMixtureFertilizersType,
} from '@/sharedutilities/enum/a2LicenseEnums';
import { DropdownItem } from './dropdown-options';
import { FLicenseEnums, ManufacturingA2License } from '@/sharedutilities/enum/fertilizers';
import {
    NPKGranulatedMixtureFertilizer,
    APMicroNutrients,
    OtherStateFormulations,
} from '@/sharedinterfaces/fertilizers/manufacturing/fertilizerManufacturingFLicenseFormData';
import { RetailLicenseType } from '@/sharedinterfaces/fertilizers/retail/fertilizersRetailFormData.interface';
import { WholeSaleLicenseType } from '@/sharedinterfaces/fertilizers/wholesale/fertilizersWholesaleFormData.interface';

export const ManufacturingA2LicenseOptions: DropdownItem[] = [
    { value: ManufacturingA2License.STRAIGHT_MICRO_NUTRIENTS, label: 'Straight Micronutrients' },
    { value: ManufacturingA2License.BIO_FERTILIZERS, label: 'Bio-fertilizers' },
    { value: ManufacturingA2License.ORGANIC_FERTILIZERS, label: 'Organic Fertilizers' },
    { value: ManufacturingA2License.NON_EDIBLE_DE_OILED_CAKES, label: 'Non-edible De-oiled Cakes' },
    { value: ManufacturingA2License['100%_WATER_SOLUBLE_COMPLEX_FERTILIZERS'], label: '100% Water-soluble Complex Fertilizers' },
    { value: ManufacturingA2License['100%_WATER_SOLUBLE_MIXTURE_FERTILIZERS'], label: '100% Water-soluble Mixture Fertilizers' },
    { value: ManufacturingA2License.STRAIGHT_NITROGENOUS_FERTILIZERS, label: 'Straight Nitrogenous Fertilizers' },
    { value: ManufacturingA2License.STRAIGHT_PHOSPHOROUS_FERTILIZERS, label: 'Straight Phosphorous Fertilizers' },
    { value: ManufacturingA2License.STRAIGHT_POTASSIUM_FERTILIZERS, label: 'Straight Potassium Fertilizers' },
    { value: ManufacturingA2License.STRAIGHT_SULPHUR_FERTILIZERS, label: 'Straight Sulphur Fertilizers' },
    { value: ManufacturingA2License.FORTIFIED_FERTILIZERS, label: 'Fortified Fertilizers' },
    { value: ManufacturingA2License.BENEFICIAL_ELEMENT_FERTILIZERS, label: 'Beneficial Element Fertilizers' },
    { value: ManufacturingA2License.LIQUID_FERTILIZERS, label: 'Liquid Fertilizers' },
    { value: ManufacturingA2License.CUSTOMIZED_FERTILIZERS, label: 'Customized Fertilizers' },
    { value: ManufacturingA2License.PROVISIONAL_FERTILIZERS, label: 'Provisional Fertilizers' },
    { value: ManufacturingA2License.HUMIC_ACID_BIO_STIMULANTS, label: 'Humic Acid & Fulvic Acid & their derivatives - Bio Stimulants' },
    { value: ManufacturingA2License.SEA_WEED_BIO_STIMULANTS, label: 'Sea weed extract - Bio Stimulants' },
    { value: ManufacturingA2License.BOTANICAL_BIO_STIMULANTS, label: 'Botanical Extract - Bio Stimulants' },
    { value: ManufacturingA2License.MIXED_FORMULATIONS_BIO_STIMULANTS, label: 'Mixed Formulations of Bio Stimulants' },
    { value: ManufacturingA2License.PROTEIN_HYDROLYSATES_BIO_STIMULANTS, label: 'Protein Hydrolysates & Amino Acids - Bio Stimulants' },
    { value: ManufacturingA2License.CELL_FREE_BIO_STIMULANTS, label: 'Cell free Microbial Products- Bio Stimulants'},
    { value: ManufacturingA2License.LIVE_MICROORGANISMS_BIO_STIMULANTS, label: 'Live Microorganisms - Bio Stimulants' },
    { value: ManufacturingA2License.BIO_CHEMICALS_BIO_STIMULANTS, label: 'Bio chemicals- Bio Stimulants' },
    { value: ManufacturingA2License.NANO_FERTILIZERS, label: 'Nano Fertilizers' },
];
export const FLicenseOptions: DropdownItem[] = [
    { value: FLicenseEnums.NPK_GRANULATED_MIXTURE, label: 'NPK Granulated Mixture' },
    { value: FLicenseEnums.AP_MICRO_NUTRIENTS, label: 'AP mixtures of micronutrients' },
];

// export const retailLicenseTypeDropdownItems = [
//     { label: 'Private retail License', value: RetailLicenseType.PRIVATE_RETAIL },
//     { label: 'Cooperative & State marketing federation', value: RetailLicenseType.CO_OPERATIVE_SOCIETY },
//     { label: 'Farmer producer Organizations (FPOs)', value: RetailLicenseType.FARMER_PRODUCER_ORGANIZATIONS },
//     { label: 'RSKs', value: RetailLicenseType.RSK },
// ];

export const retailLicenseTypeDropdownItems = [
    { label: RetailLicenseType.PRIVATE_RETAIL, value: RetailLicenseType.PRIVATE_RETAIL },
    { label: RetailLicenseType.CO_OPERATIVE_SOCIETY, value: RetailLicenseType.CO_OPERATIVE_SOCIETY },
    { label: RetailLicenseType.FARMER_PRODUCER_ORGANIZATIONS, value: RetailLicenseType.FARMER_PRODUCER_ORGANIZATIONS },
    { label: RetailLicenseType.RSK, value: RetailLicenseType.RSK },
];

export const wholeSaleLicenseTypeDropdownItems = [
    { label: WholeSaleLicenseType.STATE_LEVEL, value: 'WHOLESALE_STATE' },
    { label: WholeSaleLicenseType.DISTRICT_LEVEL, value: 'WHOLESALE_DISTRICT' },
    { label: WholeSaleLicenseType.DIVISION_LEVEL, value: 'WHOLESALE_DIVISIONAL' },
];

// export const wholeSaleLicenseTypeDropdownItems = [
//     { label: 'State level (issued by Addl.DA)', value: WholeSaleLicenseType.STATE_LEVEL },
//     { label: 'District level (issued by DAO)', value: WholeSaleLicenseType.DISTRICT_LEVEL },
//     { label: 'Divisional level (issued by ADA(R))', value: WholeSaleLicenseType.DIVISION_LEVEL },
// ];

export const CombinedFertilizerCategory: DropdownItem[] = [...ManufacturingA2LicenseOptions, ...FLicenseOptions];

export const APMicroNutrientsOptions: DropdownItem[] = [
    { value: APMicroNutrients.AP_MIXTURE_OF_MICRO_NUTRIENTS, label: 'AP Mixture of Micro Nutrients' },
];
export const StraightMicroNutrientsOptions: DropdownItem[] = [
    { value: StraightMicroNutrientsType.ZINC_SULPHATE_HEPTAHYDRATE, label: 'Zinc Sulphate Heptahydrate | 21%' },
    { value: StraightMicroNutrientsType.ZINC_SULPHATE_MONOHYDRATE, label: 'Zinc Sulphate Monohydrate | 33%' },
    { value: StraightMicroNutrientsType.COPPER_SULPHATE, label: 'Copper Sulphate | 24%' },
    { value: StraightMicroNutrientsType.FERROUS_SULPHATE, label: 'Ferrous Sulphate | 19%' },
    { value: StraightMicroNutrientsType.CHELATED_ZINC_AS_ZN_EDTA, label: 'Chelated zinc as Zn EDTA | 12%' },
    { value: StraightMicroNutrientsType.MAGNESIUM_SULPHATE, label: 'Magnesium Sulphate | Mg::9.5%' },
    { value: StraightMicroNutrientsType.DI_SODIUM_OCTA_BORATE_TETRA_HYDRATE, label: 'Di-Sodium Octa Borate Tetra Hydrate | 20%' },
    { value: StraightMicroNutrientsType.CHELATED_IRON_AS_FE_EDTA, label: 'Chelated Iron as Fe EDTA | 12%' },
    { value: StraightMicroNutrientsType.MANGANESE_SULPHATE, label: 'Manganese Sulphate | Mn:30.5%' },
    { value: StraightMicroNutrientsType.BORIC_ACID, label: 'Boric Acid | B:17%' },
    {
        value: StraightMicroNutrientsType.DI_SODIUM_TETRA_BORATE_PENTA_HYDRATE,
        label: 'Di Sodium Tetra Borate Penta Hydrate (Granular) | B:14.5%',
    },
    {
        value: StraightMicroNutrientsType.BORAX_SODIUM_TETRABORATE,
        label: 'Borax (Sodium Tetraborate) for Soil application | B:10.5%',
    },
    { value: StraightMicroNutrientsType.AMMONIUM_MOLYBDATE, label: 'Ammonium Molybdate | Mo:52%' },
    {
        value: StraightMicroNutrientsType.ZINC_SULPHATE_MONOHYDRATE_GRANULAR,
        label: 'Zinc Sulphate Monohydrate (Granular) | Zn:33%',
    },
    {
        value: StraightMicroNutrientsType.ZINC_OXIDE_SUSPENSION_CONCENTRATE,
        label: 'Zinc Oxide Suspension Concentrate | Zn 39.5%',
    },
    { value: StraightMicroNutrientsType.ANHYDROUS_BORAX, label: 'Anhydrous Borax | B:20.5%' },
    {
        value: StraightMicroNutrientsType.DI_SODIUM_TETRA_BORATE_PENTA_CRYSTALLINE,
        label: 'Di-Sodium Tetra Borate Penta Hydrate (Free Flowing Crystalline) | 14.50%',
    },
    { value: StraightMicroNutrientsType.CONCENTRATED_LIQUID_CALCIUM, label: 'Concentrated Liquid Calcium | 11%' },
    { value: StraightMicroNutrientsType.ZINC_POLYPHOSPHATE, label: 'Zinc Polyphosphate | 16%' },
    { value: StraightMicroNutrientsType.CHELATED_ZINC_AS_ZN_HEDP, label: 'Chelated Zinc as Zn-HEDP | 17%' },
    { value: StraightMicroNutrientsType.CHELATED_IRON_AS_FE_HEDP, label: 'Chelated Iron as Fe-HEDP | 17%' },
    { value: StraightMicroNutrientsType.COLEMANITE, label: 'Colemanite | B-11%' },
    { value: StraightMicroNutrientsType.BORON_ETHANOLAMINE, label: 'Boron Ethanolamine | B-10%' },
    {
        value: StraightMicroNutrientsType.MAGNESIUM_HYDROXIDE_AND_ZINC_PHOSPHATE,
        label: 'Magnesium Hydroxide and Zinc Phosphate | Mg-24%, Zn-10%',
    },
    { value: StraightMicroNutrientsType.CHELATED_CALCIUM_AS_CA_EDTA, label: 'Chelated Calcium as Ca-EDTA | Ca:9%' },
    { value: StraightMicroNutrientsType.CHELATED_MAGNESIUM_AS_MG_EDTA, label: 'Chelated Magnesium as Mg-EDTA | Mg:5%' },
    { value: StraightMicroNutrientsType.CHELATED_MANGANESE_AS_MN_EDTA, label: 'Chelated Manganese as Mn-EDTA | Mn:10%' },
    { value: StraightMicroNutrientsType.CHELATED_COPPER_AS_CU_EDTA, label: 'Chelated Copper as Cu-EDTA | Cu:12%' },
];

export const BioFertilizersOptions: DropdownItem[] = [
    { value: BioFertilizersType.AZOTOBACTER, label: 'Azotobacter ' },
    { value: BioFertilizersType.RHIZOBIUM, label: 'Rhizobium ' },
    {
        value: BioFertilizersType.PHOSPHATE_SOLUBILISING_BACTERIA_PSB,
        label: 'Phosphate Solubilising Bacteria (PSB) ',
    },
    { value: BioFertilizersType.MYCORRHIZAL_BIOFERTILIZERS, label: 'Mycorrhizal Biofertilizers ' },
    {
        value: BioFertilizersType.POTASSIUM_MOBILIZING_BIOFERTILIZERS_KMB,
        label: 'Potassium Mobilizing Biofertilizers (KMB)',
    },
    {
        value: BioFertilizersType.ZINC_SOLUBILIZING_BIOFERTILIZERS_ZSB,
        label: 'Zinc Solubilizing Biofertilizers (ZSB) ',
    },
    { value: BioFertilizersType.ACETOBACTER, label: 'Acetobacter | Acetobacter' },
    {
        value: BioFertilizersType.CARRIER_BASED_CONSORTIA,
        label: 'Carrier Based Consortia | Rhizobium or Azotobacter or Azospirillum + PSB + KMB',
    },
    {
        value: BioFertilizersType.LIQUID_CONSORTIA,
        label: 'Liquid Consortia | Rhizobium or Azotobacter or Azospirillum + PSB + KMB',
    },
    {
        value: BioFertilizersType.PHOSPHATE_SOLUBILIZING_FUNGAL_BIOFERTILIZER,
        label: 'Phosphate Solubilizing Fungal Biofertilizer ',
    },
    { value: BioFertilizersType.AZOSPIRILLUM, label: 'Azospirillum ' },
];

export const OrganicFertilizersOptions: DropdownItem[] = [
    { value: OrganicFertilizersType.CITY_COMPOST, label: 'City Compost ' },
    { value: OrganicFertilizersType.VERMI_COMPOST, label: 'Vermi Compost ' },
    {
        value: OrganicFertilizersType.PHOSPHATE_RICH_ORGANIC_MANURE,
        label: 'Phoshate Rich Organic Manure (PROM)',
    },
    { value: OrganicFertilizersType.ORGANIC_MANURE, label: 'Organic Manure | Organic Manure' },
    {
        value: OrganicFertilizersType.BIO_ENRICHED_ORGANIC_MANURE,
        label: 'Bio-enriched Organic Manure ',
    },
    { value: OrganicFertilizersType.BONE_MEAL_RAW, label: ' Bone Meal (Raw)' },
    { value: OrganicFertilizersType.BONE_MEAL_STEAMED, label: ' Bone Meal (Steamed)' },
    {
        value: OrganicFertilizersType.POTASH_DERIVED_FROM_RHODOPHYTES,
        label: 'Potash Derived from Rhodophytes ',
    },
    { value: OrganicFertilizersType.FERMENTED_ORGANIC_MANURE, label: ' Fermented Organic Manure' },
    {
        value: OrganicFertilizersType.LIQUID_FERMENTED_ORGANIC_MANURE,
        label: ' Liquid Fermented Organic Manure',
    },
];

export const NonEdibleDeOiledCakesOptions: DropdownItem[] = [
    { value: NonEdibleDeOiledCakesType.CASTOR_DE_OILED_CAKE, label: 'CASTOR DE-OILED CAKE' },
    { value: NonEdibleDeOiledCakesType.NEEM_DE_OILED_CAKE, label: 'NEEM DE-OILED CAKE' },
    { value: NonEdibleDeOiledCakesType.KARANJ_DE_OILED_CAKE, label: 'Karanj De-oiled Cake' },
    { value: NonEdibleDeOiledCakesType.MAHUA_DE_OILED_CAKE, label: 'Mahua De-oiled Cake' },
    { value: NonEdibleDeOiledCakesType.JATROPHA_DE_OILED_CAKE, label: ' Jatropha De-oiled Cake' },
];

export const WaterSolubleComplexFertilizersOptions: DropdownItem[] = [
    { value: WaterSolubleComplexFertilizersType.POTASSIUM_NITRATE, label: 'Potassium Nitrate | 13:00:45' },
    { value: WaterSolubleComplexFertilizersType.MONO_POTASSIUM_PHOSPHATE, label: 'Mono Potassium Phosphate | 0:52:34' },
    { value: WaterSolubleComplexFertilizersType.POTASSIUM_MAGNESIUM_SULPHATE, label: 'Potassium Magnesium Sulphate | 22:18:20' },
    {
        value: WaterSolubleComplexFertilizersType.MONO_AMMONIUM_PHASPHATE,
        label: 'Mono Ammonium Phasphate:: 12:61:00',
    },
    { value: WaterSolubleComplexFertilizersType.CALCIUM_NITRATE, label: 'Calcium Nitrate' },
    { value: WaterSolubleComplexFertilizersType.UREA_PHOSPHATE, label: 'Urea Phosphate | 17:44:00' },
    {
        value: WaterSolubleComplexFertilizersType.POTASSIUM_NITRATE_PRI,
        label: 'Potassium Nitrate (Prilled) (13-0-45) (Soil Application) | 13:00:45',
    },
    { value: WaterSolubleComplexFertilizersType.WSC_24_24_0, label: '24-24-0 | 24-24-0' },
    { value: WaterSolubleComplexFertilizersType.POTASSIUM_METAPHOSPHATE_DIMER, label: 'Potassium Metaphosphate Dimer | 0-40-40' },
];

export const WaterSolubleMixtureFertilizersOptions: DropdownItem[] = [
    { value: WaterSolubleMixtureFertilizersType.NPK_19_19_19, label: ' N:P:K 19-19-19' },
    { value: WaterSolubleMixtureFertilizersType.NPK_13_40_13, label: 'N:P:K 13-40-13' },
    { value: WaterSolubleMixtureFertilizersType.NPK_13_05_26, label: ' N:P:K 13-05-26' },
    { value: WaterSolubleMixtureFertilizersType.NPK_16_08_24, label: 'N:P:K 16-08-24' },
    { value: WaterSolubleMixtureFertilizersType.NPK_20_20_20, label: ' N:P:K 20-20-20' },
    { value: WaterSolubleMixtureFertilizersType.NPK_12_00_42, label: ' N:P:K 12-00-42' },
    { value: WaterSolubleMixtureFertilizersType.NPK_11_00_37, label: ' N:P:K 11-00-37' },
    { value: WaterSolubleMixtureFertilizersType.NPK_S_10_08_34_02, label: ' N:P:K:S 10-08-34-02' },
    { value: WaterSolubleMixtureFertilizersType.NPK_13_12_26, label: ' N:P:K 13-12-26' },
    { value: WaterSolubleMixtureFertilizersType.NPK_10_05_36, label: ' N:P:K 10-05-36' },
    { value: WaterSolubleMixtureFertilizersType.NPK_S_21_12_16_02, label: ' N:P:K:S 21-12-16-02' },
    { value: WaterSolubleMixtureFertilizersType.NPK_S_14_05_32_02, label: ' N:P:K:S 14-05-32-02' },
    { value: WaterSolubleMixtureFertilizersType.NPK_S_08_14_31_04, label: ' N:P:K:S 08-14-31-04' },
    { value: WaterSolubleMixtureFertilizersType.NPK_12_26_20, label: ' N:P:K 12-26-20' },
    { value: WaterSolubleMixtureFertilizersType.NPK_S_08_14_27_04, label: ' N:P:K:S 08-14-27-04' },
    { value: WaterSolubleMixtureFertilizersType.NPK_10_07_35, label: ' N:P:K 10-07-35' },
    {
        value: WaterSolubleMixtureFertilizersType.NPK_MGO_S_10_28_16_03_02,
        label: 'N:P:K:MgO:S 10-28-16-03-02 ',
    },
    { value: WaterSolubleMixtureFertilizersType.NPK_S_12_00_38_02, label: 'N:P:K:S 12-00-38-02 ' },
    { value: WaterSolubleMixtureFertilizersType.NPK_06_12_36, label: 'N:P:K 06-12-36 ' },
    { value: WaterSolubleMixtureFertilizersType.NPK_12_30_15, label: 'N:P:K 12-30-15 ' },
    { value: WaterSolubleMixtureFertilizersType.NPK_12_32_14, label: 'N:P:K 12-32-14 ' },
    { value: WaterSolubleMixtureFertilizersType.NPK_18_18_18, label: 'N:P:K 18-18-18 ' },
    {
        value: WaterSolubleMixtureFertilizersType.NPK_ZN_B_12_00_35_01_03,
        label: 'N:P:K:Zn:B 12-00-35-01-03 ',
    },
    { value: WaterSolubleMixtureFertilizersType.NPK_16_16_12, label: 'N:P:K 16-16-12' },
    { value: WaterSolubleMixtureFertilizersType.NPK_B_20_20_20_0_02, label: 'N:P:K:B 20-20-20-0.02 ' },
    { value: WaterSolubleMixtureFertilizersType.NPK_B_13_40_13_0_02, label: 'N:P:K:B 13-40-13-0.02 ' },
    {
        value: WaterSolubleMixtureFertilizersType.NPKMgB_15_05_30_2_002,
        label: 'N:P:K:Mg:B 15-05-30-2-0.02 ',
    },
    { value: WaterSolubleMixtureFertilizersType.NPKB_0_37_37_002, label: 'N:P:K:B 0-37-37-0.02 ' },
    { value: WaterSolubleMixtureFertilizersType.NPKB_30_10_10_002, label: 'N:P:K:B 30-10-10-0.02 ' },
    { value: WaterSolubleMixtureFertilizersType.NPKB_10_54_10_002, label: 'N:P:K:B 10-54-10-0.02 ' },
    { value: WaterSolubleMixtureFertilizersType.NPKB_05_15_45_002, label: 'N:P:K:B 05-15-45-0.02 ' },
    { value: WaterSolubleMixtureFertilizersType.NPKZn_06_12_36_1, label: 'N:P:K:Zn 06-12-36-1 ' },
    { value: WaterSolubleMixtureFertilizersType.NPKMgS_8_44_8_3_48, label: 'N:P:K:Mg:S 8-44-8-3-4.8 ' },
    { value: WaterSolubleMixtureFertilizersType.NPK_00_09_46, label: 'N:P:K 00-09-46 ' },
    { value: WaterSolubleMixtureFertilizersType.NPK_06_27_00, label: 'N:P:K 06-27-00 ' },
    { value: WaterSolubleMixtureFertilizersType.NPK_06_10_32, label: 'N:P:K 06-10-32 ' },
    { value: WaterSolubleMixtureFertilizersType.NPK_06_10_42, label: 'N:P:K 06-10-42 ' },
    { value: WaterSolubleMixtureFertilizersType.NPK_15_05_30, label: 'N:P:K 15-05-30 ' },
    { value: WaterSolubleMixtureFertilizersType.NPK_07_12_40, label: 'N:P:K 07-12-40' },
    { value: WaterSolubleMixtureFertilizersType.NPK_12_42_5_0, label: 'N:P:K 12-42.5-0 ' },
    { value: WaterSolubleMixtureFertilizersType.NPK_00_34_3_25_4, label: 'N:P:K 00-34.3-25.4 ' },
    { value: WaterSolubleMixtureFertilizersType.NPK_00_47_31, label: 'N:P:K 00-47-31 ' },
    { value: WaterSolubleMixtureFertilizersType.NPK_00_40_40, label: 'N:P:K 00-40-40 ' },
    { value: WaterSolubleMixtureFertilizersType.NPK_25_16_12, label: 'N:P:K 25-16-12 ' },
    { value: WaterSolubleMixtureFertilizersType.NPK_28_28_00, label: 'N:P:K 28-28-00 ' },
    { value: WaterSolubleMixtureFertilizersType.NPK_24_24_00, label: 'N:P:K 24-24-00 ' },
    { value: WaterSolubleMixtureFertilizersType.NPK_20_20_00, label: 'N:P:K 20-20-00 ' },
    { value: WaterSolubleMixtureFertilizersType.NPK_15_25_10, label: 'N:P:K 15-25-10 ' },
    { value: WaterSolubleMixtureFertilizersType.NPK_09_27_18, label: 'N:P:K 09-27-18 ' },
    { value: WaterSolubleMixtureFertilizersType.NPK_00_44_29, label: 'N:P:K 00-44-29 ' },
    { value: WaterSolubleMixtureFertilizersType.NPK_16_16_16, label: 'N:P:K 16-16-16 ' },
    { value: WaterSolubleMixtureFertilizersType.NPK_09_40_09, label: 'N:P:K 09-40-09 ' },
    { value: WaterSolubleMixtureFertilizersType.NPK_08_05_29, label: 'N:P:K 08-05-29 ' },
    { value: WaterSolubleMixtureFertilizersType.NPK_00_28_28, label: 'N:P:K 00-28-28 ' },
    { value: WaterSolubleMixtureFertilizersType.NPK_00_60_20, label: 'N:P:K 00-60-20 ' },
    { value: WaterSolubleMixtureFertilizersType.NPK_11_36_24, label: 'N:P:K 11-36-24 ' },
    { value: WaterSolubleMixtureFertilizersType.NPK_08_16_39, label: 'N:P:K 08-16-39 ' },
    { value: WaterSolubleMixtureFertilizersType.NPK_00_49_32, label: 'N:P:K 00-49-32 ' },
    { value: WaterSolubleMixtureFertilizersType.NPKS_15_00_10_19, label: 'N:P:K:S 15-00-10-19 ' },
    { value: WaterSolubleMixtureFertilizersType.NPK_00_16_16, label: 'N:P:K 00-16-16 ' },
    {
        value: WaterSolubleMixtureFertilizersType.NPKMnZnS_00_15_15_15_2_5_12,
        label: 'N:P:K:Mn:Zn:S 00-15-15-15-2.5-12 ',
    },
    {
        value: WaterSolubleMixtureFertilizersType.NPKZnMgBS_00_20_13_10_02_0_5_08,
        label: 'N:P:K:Zn:Mg:B:S 00-20-13-10-02-0.5-08 ',
    },
    {
        value: WaterSolubleMixtureFertilizersType.NPKBMO_09_00_32_0_9_0_6,
        label: 'N:P:K:B:MO 09-00-32-0.9-0.6 ',
    },
    { value: WaterSolubleMixtureFertilizersType.NPK_00_47_47, label: 'N:P:K 00-47-47 ' },
    { value: WaterSolubleMixtureFertilizersType.NPK_10_09_46, label: 'N:P:K 10-09-46 ' },
    { value: WaterSolubleMixtureFertilizersType.NPK_05_03_15, label: 'N:P:K 05-03-15 ' },
    { value: WaterSolubleMixtureFertilizersType.NPK_18_32_00, label: 'N:P:K 18-32-00 ' },
    { value: WaterSolubleMixtureFertilizersType.NPK_06_54_17, label: 'N:P:K 06-54-17 ' },
    { value: WaterSolubleMixtureFertilizersType.NPKS_15_08_35_4_5, label: 'N:P:K:S 15-08-35-4.5 ' },
    { value: WaterSolubleMixtureFertilizersType.NPKMgO_21_11_21_02, label: 'N:P:K:Mgo 21-11-21-02 ' },
    { value: WaterSolubleMixtureFertilizersType.NPK_15_30_15, label: 'N:P:K 15-30-15 ' },
    {
        value: WaterSolubleMixtureFertilizersType.NPKCaMgB_14_00_16_06_2_5_0_7,
        label: 'N:P:K:Ca:Mg:B 14-00-16-06-2.5-0.7 ',
    },
    { value: WaterSolubleMixtureFertilizersType.NPKS_12_19_17_06, label: 'N:P:K:S 12-19-17-06 ' },
    { value: WaterSolubleMixtureFertilizersType.NPKS_05_39_19_05, label: 'N:P:K:S 05-39-19-05 ' },
    { value: WaterSolubleMixtureFertilizersType.NPKS_14_14_19_07, label: 'N:P:K:S 14-14-19-07 ' },
    { value: WaterSolubleMixtureFertilizersType.NPKS_16_24_07_08, label: 'N:P:K:S 16-24-07-08 ' },
    { value: WaterSolubleMixtureFertilizersType.NPKS_05_09_32_05, label: 'N:P:K:S 05-09-32-05 ' },
    { value: WaterSolubleMixtureFertilizersType.NPKS_05_11_35_05, label: 'N:P:K:S 05-11-35-05 ' },
    { value: WaterSolubleMixtureFertilizersType.NPKS_00_05_26_13, label: 'N:P:K:S 00-05-26-13 ' },
];

export const StraightNitrogenousFertilizersOptions: DropdownItem[] = [
    { value: StraightNitrogenousFertilizersType.AMMONIUM_SULPHATE, label: 'Ammonium Sulphate | N:20.5%' },
    { value: StraightNitrogenousFertilizersType.UREA, label: 'Urea | N:46%' },
    { value: StraightNitrogenousFertilizersType.AMMONIUM_CHLORIDE, label: 'Ammonium Chloride | N:25%' },
    { value: StraightNitrogenousFertilizersType.CALCIUM_AMMONIUM_NITRATE, label: 'Calcium Ammonium Nitrate | N:25%' },
    { value: StraightNitrogenousFertilizersType.UREA_SUPER_GRANULATED, label: 'Urea super granulated | N:46%' },
    { value: StraightNitrogenousFertilizersType.UREA_GRANULAR, label: 'Urea Granular | N:46%' },
    { value: StraightNitrogenousFertilizersType.UREA_AMMONIUM_NITRATE_LIQUID, label: 'Urea Ammonium Nitrate (Liquid) | N:32%' },
    { value: StraightNitrogenousFertilizersType.NEEM_COATED_UREA, label: 'Neem Coated Urea | N:46%' },
    { value: StraightNitrogenousFertilizersType.UREA_BRIQUETTES, label: 'Urea Briquettes | N:46%' },
    { value: StraightNitrogenousFertilizersType.SULPHUR_COATED_UREA, label: 'Sulphur Coated Urea | N:37%' },
    { value: StraightNitrogenousFertilizersType.NEEM_COATED_UREA_GRANULAR, label: 'Neem Coated Urea (Granular) | N:46%' },
    { value: StraightNitrogenousFertilizersType.CALCIUM_CYANAMIDE, label: 'Calcium Cynamide | N:19.5%' },
];

export const StraightPhosphorousFertilizersOptions: DropdownItem[] = [
    {
        value: StraightPhosphorousFertilizersType.SINGLE_SUPER_PHOSPHATE_POWDERED,
        label: 'Single Super Phosphate (16% P2O5 Powdered) | AP::16%',
    },
    {
        value: StraightPhosphorousFertilizersType.SINGLE_SUPER_PHOSPHATE_GRANULATED,
        label: 'Single Super Phosphate (16% P2O5 Granulated) | AP::16%',
    },
    { value: StraightPhosphorousFertilizersType.TRIPLE_SUPER_PHOSPHATE, label: 'Triple Super Phosphate | P2O5:46%' },
    { value: StraightPhosphorousFertilizersType.ROCK_PHOSPHATE, label: 'Rock Phosphate | P2O5:18%' },
    {
        value: StraightPhosphorousFertilizersType.SUPER_PHOSPHORIC_ACID,
        label: 'Super Phosphoric Acid (70% P2O5 Liquid) | P2O5:70%',
    },
];

export const StraightPotassiumFertilizersOptions: DropdownItem[] = [
    {
        value: StraightPotassiumFertilizersType.POTASSIUM_CHLORIDE_MURIATE_OF_POTASH,
        label: 'Potassium Chloride (Muriate of Potash) | K2O:60%',
    },
    { value: StraightPotassiumFertilizersType.POTASSIUM_SULPHATE, label: 'Potassium Sulphate | K2O:50%' },
    { value: StraightPotassiumFertilizersType.POTASSIUM_SCHEONITE, label: 'Potassium Scheonite | K2O:23%' },
    {
        value: StraightPotassiumFertilizersType.POTASSIUM_CHLORIDE_GRANULAR,
        label: 'Potassium Chloride (Muriate of Potash) (Granular) | K2O:60%',
    },
    { value: StraightPotassiumFertilizersType.POTASSIUM_FROM_MOLASSES, label: 'Potassium derived from Molasses | K2O:14.50%' },
    { value: StraightPotassiumFertilizersType.DIHYDRATE_POLY_HALITE, label: 'Dihydrate poly halite | K2O- 13.5%' },
    {
        value: StraightPotassiumFertilizersType.POTASSIUM_MAGNESIUM_SULPHATE_GRANULAR,
        label: 'Potassium Magnesium Sulphate (Granular) | K2O:30%',
    },
];

export const StraightSulphurFertilizersOptions: DropdownItem[] = [
    { value: StraightSulphurFertilizersType.SULPHUR_GRANULAR, label: 'Sulphur (Granular) | S:90%' },
    { value: StraightSulphurFertilizersType.SULPHUR_POWDER, label: 'Sulphur (Powder) | S:90%' },
    { value: StraightSulphurFertilizersType.SULPHUR_DISPERSABLE_GRANULAR, label: 'Sulphur (Dispersable Granule) | S:90%' },
];

export const FortifiedFertilizersOptions: DropdownItem[] = [
    { value: FortifiedFertilizersType.BORONATED_NPK_COMPLEX_24_24_00, label: 'Boronated NPK Complex 24:24:0 | NPK::24:24:00' },
    {
        value: FortifiedFertilizersType.ZINCATED_PHOSPHATE_SUSPENSION,
        label: 'Zincated Phosphate (Suspension) for seed treatment | TP2O5:14% & Zn:17.5%',
    },
    {
        value: FortifiedFertilizersType.BORONATED_SINGLE_SUPER_PHOSPHATE_GRANULAR,
        label: 'Boronated Single Super Phosphate (Granular) | P2O5:16%, B:0.2-0.3',
    },
    { value: FortifiedFertilizersType.BORONATED_NPK_COMPLEX_10_26_26, label: 'Boronated NPK Complex 10:26:26 | 10:26:26' },
    { value: FortifiedFertilizersType.ZINCATED_NPK_COMPLEX_12_32_16, label: 'Zincated NPK Complex 12:32:16 | 12:32:16' },
    {
        value: FortifiedFertilizersType.BORONATED_DIAMMONIUM_PHOSPHATE_18_46_00,
        label: 'Boronated Diammonium Phosphate | 18:46:00',
    },
    { value: FortifiedFertilizersType.ZINCATED_NPK_COMPLEX_10_26_26, label: 'Zincated NPK Complex 10:26:26 | 10:26:26' },
    { value: FortifiedFertilizersType.BORONATED_NPK_COMPLEX_12_32_16, label: 'Boronated NPK Complex 12:32:16 | 12:32:16' },
    { value: FortifiedFertilizersType.BORONATED_CALCIUM_NITRATE_14_5_B, label: 'Boronated Calcium Nitrate | B::14.5%' },
    {
        value: FortifiedFertilizersType.BORONATED_SSP_P2_O5_16,
        label: 'Boronated Single Super Phosphate (Powdered) |P2O5:16%, B:0.2-0.3',
    },
    {
        value: FortifiedFertilizersType.BORONATED_NITRO_PHOSPHATE_WITH_POTASH_15_15_15,
        label: 'Boronated Nitro Phosphate with Potash | 15:15:15',
    },
    { value: FortifiedFertilizersType.ZINCATED_DAP_18_46_00, label: 'Zincated DAP | 18:46:00' },
    { value: FortifiedFertilizersType.ZINCATED_SSP_16, label: 'Zincated SSP | AP::16%' },
    {
        value: FortifiedFertilizersType.ZINCATED_BENTONITE_SULPHUR_S65_ZN18,
        label: 'Zincated Bentonite Sulphur | S: 65%, Zn: 18%',
    },
    { value: FortifiedFertilizersType.ZINCATED_UREA_N43, label: 'Zincated Urea | N::43' },
    {
        value: FortifiedFertilizersType.ZINCATED_UREA_AMMONIUM_PHOSPHATE_28_28_00,
        label: 'Zincated Urea Ammonium Phosphate | 28:28:00',
    },
    { value: FortifiedFertilizersType.ZINCATED_NPK_14_35_14, label: 'Zincated NPK 14:35:14 | NPK:: 14:35:14' },
    {
        value: FortifiedFertilizersType.ZINCATED_AMMONIUM_PHOSPHATE_SULPHATE_20_20_00_13,
        label: 'Zincated Ammonium Phosphate Sulphate | 20:20:00:13',
    },
    { value: FortifiedFertilizersType.NP24_24_00_WITH_SULPHUR, label: 'NP 24:24:00 fortified with Sulphur | NP::24:24:00' },
    {
        value: FortifiedFertilizersType.BORONATED_AMMONIUM_PHOSPHATE_SULPHATE_20_20_00,
        label: 'Boronated Ammonium Phosphate Sulphate | 20:20:00',
    },
    {
        value: FortifiedFertilizersType.NPK_14_35_14_WITH_ZN_B,
        label: 'NPK 14:35:14 fortified with Zinc and Boron | NPKZnB:: 14:35:14:0.5:0.3',
    },
    {
        value: FortifiedFertilizersType.SSP_WITH_ZN_B_GRANULAR,
        label: 'SSP Fortified with Zinc and Boron (Granular) | PZnB:: 16:0.5:0.2',
    },
    { value: FortifiedFertilizersType.BORONATED_SULPHUR_GRANULAR_80_1_2, label: 'Boronated Sulphur (Granular) | S: 80%, B:1.2%' },
    {
        value: FortifiedFertilizersType.UREA_AMMONIUM_PHOSPHATE_20_20_00_WITH13_S,
        label: 'Urea Ammonium Phosphate 20:20:00 fortified with 13% Sulphur | NPKS:: 20:20:00:13%',
    },
    { value: FortifiedFertilizersType.ZINCATED_SSP_GRANULAR_P_ZN_16_0_5, label: 'Zincated SSP (Granular) | PZn:: 16:0.5' },
    {
        value: FortifiedFertilizersType.ELEMENTAL_SULPHUR_WITH_ZN_O_MICROGRANULE,
        label: 'Elemental Sulphur fortified with Zinc Oxide in microgranule form | SZn:: 67:14',
    },
    {
        value: FortifiedFertilizersType.DIAMMONIUM_PHOSPHATE,
        label: 'Diammonium Phosphate fortified with 4% Sulphur | NPS: 18:46:4',
    },
    {
        value: FortifiedFertilizersType.NPK_9_24_24,
        label: 'NPK 9:24:24 fortified with Mg, S,Zn and B | N:P:K:Mg:S:Zn:B:: 9:24:24:0.3:2.1:0.6:0.2-0.3',
    },
    { value: FortifiedFertilizersType.BORONATED_NP, label: 'Boronated NP 28:28:0 | NPB 28:28:0.2' },
    {
        value: FortifiedFertilizersType.NPK_11_30_14,
        label: 'NPK 11:30:14 fortified with Mg, S,Zn and B | N:P:K:Mg:S:Zn:B:: 11:30:14:0.4:1.2:1.0:0.2-0.3',
    },
    {
        value: FortifiedFertilizersType.SSP_FORTIFIED,
        label: 'SSP Fortified with Magnesium, Zinc and Boron (Granular) | P:Mg:Zn:B:: 16:0.5:0.5:0.2',
    },
    {
        value: FortifiedFertilizersType.AMMONIUM_PHOSPHATE_SULPHATE,
        label: 'Ammonium Phosphate Sulphate (16:20:0) fortified with Magnesium | N:P:K:S:Mg:: 16:20:0:13:0.6',
    },
    { value: FortifiedFertilizersType.POTASH_FORTIFIED, label: 'Potash Fortified with Silicon | K2O:Si(OH)4::18:12' },
    {
        value: FortifiedFertilizersType.SSP_FORTIFIED_W_ZN,
        label: 'Single Super Phosphate fortified with Zinc, Iron and Boron | P:Fe:Zn:B::16:0.25:0.5:0.2',
    },
    {
        value: FortifiedFertilizersType.NPK_SI_CA_MG_1_4,
        label: 'N:P:K:Si:Ca:Mg::1.4:4:5:5:2:1.5 | N:P:K:Si:Ca:Mg::1.4:4:5:5:2:1.5',
    },
    {
        value: FortifiedFertilizersType.NPK_SI_CA_B_2_5,
        label: 'N:P:K:Si:Ca:B::2.5:1:10:5:1.5:2 | N:P:K:Si:Ca:B::2.5:1:10:5:1.5:2',
    },
    { value: FortifiedFertilizersType.SULPHUR_W_ZINC, label: 'Sulphur with Zinc (Granule) | S:Zn::70:8' },
];

export const BeneficialElementFertilizersOptions: DropdownItem[] = [
    {
        value: BeneficialElementFertilizersType.ORTHO_SILICIC_ACID_OSA_2_0_WSL,
        label: 'ORTHO SILICIC ACID(OSA)2.0% WSL | Si(OH)4 - 2.0%',
    },
    { value: BeneficialElementFertilizersType.DIATOMITE_SILICON, label: 'Diatomite Silicon | Si(OH)4 - 0.08%' },
    { value: BeneficialElementFertilizersType.SODIUM_SILICATE_LIQUID, label: 'Sodium Silicate (Liquid) | SiO2-23.8%' },
    {
        value: BeneficialElementFertilizersType.ORTHO_SILICIC_ACID_18_LIQUID,
        label: 'Ortho Silicic Acid (18%) Liquid | Si(OH)4 - 18.0%',
    },
    {
        value: BeneficialElementFertilizersType.POTASSIUM_NITRATE_WITH_IODINE,
        label: 'Potassium Nitrate With Iodine | N:P:K::13:00:45:0.1',
    },
];

export const CustomizedFertilizersOptions: DropdownItem[] = [
    {
        value: CustomizedFertilizersType.NPK_23_00_12,
        label: 'NPK | 23:00:12 (For Paddy Top Dressing in East Godavari and West Godavari only)',
    },
    { value: CustomizedFertilizersType.NPK_27_00_10, label: 'NPK | 27:00:10 (For Paddy Top Dressig in Krishna and Guntur only)' },
    {
        value: CustomizedFertilizersType.N_P2O5_K2O_S_ZN_B_08_16_21,
        label: 'N:P2O5:K2O:S:Zn:B | 08:16:21:0:0.5 (For Sugarcane Basal Application in Vizianagaram and Vishakhapatnam only)',
    },
    {
        value: CustomizedFertilizersType.N_P2O5_K2O_S_ZN_12_24_0_0_0_5,
        label: 'N:P2O5:K2O:S:Zn | 12:24:0:0:0.5 (For Cotton Basal Application in Guntur and Prakasam only)',
    },
    {
        value: CustomizedFertilizersType.N_P_K_24_00_16,
        label: 'N:P:K | 24:00:16 (For Cotton Top Dressing in Krishna, Guntur and Prakasam only)',
    },
];

export const ProvisionalFertilizersOptions: DropdownItem[] = [
    { value: ProvisionalFertilizersType.PHOSPHOGYPSUM, label: 'Phosphogypsum | S:13%' },
    {
        value: ProvisionalFertilizersType.UREA_PHOSPHATE_FORTIFIED_WITH_CALCIUM,
        label: 'Urea Phosphate Fortified with Calcium | N:P:Ca::10:50:10',
    },
    { value: ProvisionalFertilizersType.BORIC_ACID_FORTIFIED_WITH_MO, label: 'Boric Acid Fortified with Mo | B:18%, Mo:0.004' },
];

export const LiquidFertilizersOptions: DropdownItem[] = [
    { value: LiquidFertilizersType.NPK_8_8_8_LIQUID, label: 'N:P:K ::8:8:8(Liquid) (for Sugarcane Crop) |N:P:K:: 8:8:8' },
    {
        value: LiquidFertilizersType.CALCIUM_DI_HYDROGEN_PHOSPHATE_LIQUID,
        label: 'Calcium Di hydrogen Phosphate (Liquid) | P2O5:: 22.0%',
    },
    { value: LiquidFertilizersType.CHELATED_ZINC_GLYCINE, label: 'Chelated Zinc as Zinc-Glycine (liquid) | Zn::6.80%' },
    { value: LiquidFertilizersType.CHELATED_CALCIUM_GLYCINE, label: 'Chelated Calcium as Calcium-Glycine (liquid) | Ca::6.00%' },
    { value: LiquidFertilizersType.CHELATED_BORON_GLYCINE, label: 'Chelated Boron as Boron-Glycine (liquid) | B::5.0%' },
    {
        value: LiquidFertilizersType.NK_06_00_18_FORTIFIED,
        label: 'NK 06:00:18 Fortified with Calcium, Magnesium & Boron (Suspension) | N:K:Ca:Mg:B:: 06:18:05:2.0:0.5-0.8',
    },
    {
        value: LiquidFertilizersType.NPK_11_11_08_ZN_B_FORTIFIED,
        label: 'NPK 11:11:08 Fortified with Zinc & Boron (Suspension) | N:P:K:Zn:B::11:11:08:0.7-0.5-0.7',
    },
    {
        value: LiquidFertilizersType.CALCIUM_NITRATE_MAGNESIUM,
        label: 'Calcium Nitrate Fortified with Magnesium (Suspension) | N:Ca:Mg:: 10:15:2',
    },
    { value: LiquidFertilizersType.POTASSIUM_THIOSULPHATE, label: 'Potassium Thiosulphate | K2O ::25%' },
    { value: LiquidFertilizersType.CALCIUM_THIOSULPHATE, label: 'Calcium Thiosulphate | Ca::6.0%' },
    { value: LiquidFertilizersType.FORTIFIED_NP_7_21_0, label: 'Fortified NP(7:21:0) Liquid | N:P:K:Zn::7.0:21.0:0:0.2' },
    { value: LiquidFertilizersType.FORTIFIED_CALCIUM_SUSPENSION, label: 'Fortified Calcium Suspension | Ca:B:Zn:: 21.0:0.1:1.5' },
    { value: LiquidFertilizersType.ZINC_GLUCONATE, label: 'Zinc Gluconate | Zn::12%' },
    { value: LiquidFertilizersType.UREA_AMMONIUM_SULPHATE_LIQUID, label: 'Urea Ammonum Sulphate (Liquid) | N:S::18.5:5.2' },
];

export const NanoFertilizersOptions: DropdownItem[] = [
    { value: NanoFertilizersType.NANO_NITROGEN, label: 'Nano Nitrogen' },
    { value: NanoFertilizersType.NANO_NITROGEN_PHOSPHORUS, label: 'Nano Nitrogen and Phosphorus ' },
    { value: NanoFertilizersType.NANO_PHOSPHORUS, label: 'Nano Phosphorus ' },
    { value: NanoFertilizersType.NANO_ZINC, label: 'Nano Zinc ' },
    { value: NanoFertilizersType.NANO_COPPER, label: 'Nano Copper ' },
];

// export const BioStimulantsOptions: DropdownItem[] = [
//     {
//         value: BioStimulantsType.HUMIC_ACID_5_POWDER,
//         label: 'Humic Acid and Fulvic Acid and their derivatives | Humic Acid 5% (Powder)',
//     },
//     {
//         value: BioStimulantsType.POTASSIUM_HUMATE_49_POWDER,
//         label: 'Humic Acid and Fulvic Acid and their derivatives | Potassium Humate 49% (Powder)',
//     },
//     {
//         value: BioStimulantsType.HUMATES_FULVATES_22_LIQUID,
//         label: 'Humic Acid and Fulvic Acid and their derivatives | Humates and Fulvates-22% (Liquid)',
//     },
//     {
//         value: BioStimulantsType.HUMATES_12_5_LIQUID,
//         label: 'Humic Acid and Fulvic Acid and their derivatives | Humates and Fulvates-22% (Liquid).',
//     },
//     {
//         value: BioStimulantsType.HUMIC_ACID_51_GRANULAR,
//         label: 'Humic Acid and Fulvic Acid and their derivatives | Humic Acid 51% (Granular)',
//     },
//     { value: BioStimulantsType.ASCOPHYLLUM_NODOSUM_15_LIQUID, label: 'Seed Weed Extract | Ascophyllum nodosum 15% (Liquid)' },
//     { value: BioStimulantsType.SARGASSUM_TENERRIMUM_2_GRANULAR, label: 'Seed Weed Extract | Sargassum tenerrimum 2% (Granular)' },
//     { value: BioStimulantsType.KAPPAPHYCUS_ALVAREZII_24_LIQUID, label: 'Seed Weed Extract | Kappaphycus alvarezii 24% (Liquid)' },
//     { value: BioStimulantsType.SARGASSUM_TENERRIMUM_10_LIQUID, label: 'Seed Weed Extract | Sargassum tenerrimum 10% (Liquid)' },
//     { value: BioStimulantsType.ADHATODA_VASSICA_POWDER, label: 'Botanical Extract | Adhatoda vassica (Powder)' },
//     {
//         value: BioStimulantsType.MIXED_HUMIC_AMINO_VITAMIN,
//         label: 'Mixed formulations of Biostimulants | Mixture of Humic Acid, Amino Acid, Vitamins and Bio-Chemicals (Powder)',
//     },
// ];

export const HumicAcidBioStimulantsOptions: DropdownItem[] = [
    {
        value: 'HUMIC_ACID_5_POWDER',
        label: 'Humic Acid 5% (Powder)',
    },
    {
        value: 'POTASSIUM_HUMATE_49_POWDER',
        label: 'Potassium Humate 49% (Powder)',
    },
    {
        value: 'HUMATES_AND_FULVATES_22_LIQUID',
        label: 'Humates and Fulvates-22% (Liquid)',
    },
    {
        value: 'HUMATES_12_5_LIQUID',
        label: 'Humates (12.5%) Liquid',
    },
    {
        value: 'HUMIC_ACID_51_GRANULAR',
        label: 'Humic Acid 51% (Granular)',
    },
    {
        value: 'HUMIC_ACID_6_LIQUID',
        label: 'Humic Acid 6% (Liquid)',
    },
    {
        value: 'HUMIC_ACID_1_5_GRANULES',
        label: 'Humic Acid 1.5% (Granules)',
    },
    {
        value: 'HUMIC_ACID_AND_FULVIC_ACID_25_05_LIQUID',
        label: 'Humic acid and Fulvic acid 25.05% (Liquid)',
    },
    {
        value: 'HUMIC_ACID_AND_FULVIC_ACID_76_POWDER',
        label: 'Humic acid and Fulvic acid 76% (Powder)',
    },
];

export const SeaWeedExtractBioStimulantsOptions: DropdownItem[] = [
    {
        value: 'ASCOPHYLLUM_NODOSUM_15_LIQUID',
        label: 'Ascophyllum nodosum 15% (Liquid)',
    },
    {
        value: 'SARGASSUM_TENERRIMUM_2_GRANULAR',
        label: 'Sargassum tenerrimum 2% (Granular)',
    },
    {
        value: 'KAPPAPHYCUS_ALVAREZII_24_LIQUID',
        label: 'Kappaphycus alvarezii 24% (Liquid)',
    },
    {
        value: 'SARGASSUM_TENERRIMUM_10_LIQUID',
        label: 'Sargassum tenerrimum 10% (Liquid)',
    },
    {
        value: 'ASCOPHYLLUM_NODOSUM_7_LIQUID',
        label: 'Ascophyllum nodosum 7% (Liquid)',
    },
    {
        value: 'KAPPAPHYCUS_ALVAREZII_7_2_LIQUID',
        label: 'Kappaphycus alvarezii 7.2% (Liquid)',
    },
    {
        value: 'KAPPAPHYCUS_ALVAREZII_9_5_LIQUID',
        label: 'Kappaphycus alvarezii 9.5% (Liquid)',
    },
    {
        value: 'KAPPAPHYCUS_ALVAREZII_AND_SARGASSUM_SWARTZII_1_1_LIQUID',
        label: 'Kappaphycus alvarezii and Sargassum swartzii in ratio of 1:1 (Liquid)',
    },
];

export const BotanicalExtractBioStimulantsOptions: DropdownItem[] = [
    {
        value: 'ADHATODA_VASSICA_POWDER',
        label: 'Adhatoda vassica (Powder)',
    },
    {
        value: 'SPIRULINA_10_LIQUID',
        label: 'Spirulina 10% (Liquid)',
    },
    {
        value: 'ADHATODA_VASICA_EXTRACT_2_LIQUID',
        label: 'Adhatoda vasica extract 2% (Liquid)',
    },
];

export const MixedFormulationsBioStimulantsOptions: DropdownItem[] = [
    {
        value: 'MIXTURE_HUMIC_ACID_AMINO_ACID_VITAMINS_BIOCHEMICALS_POWDER',
        label: 'Mixture of Humic Acid, Amino Acid, Vitamins and Bio-Chemicals (Powder)',
    },
    {
        value: 'MIXTURE_SEAWEED_ALGAL_EXTRACT_LIQUID',
        label: 'Mixture of seaweed extract and algal extract (Liquid)',
    },
    {
        value: 'MIXTURE_SEAWEED_HUMIC_FULVIC_AMINO_VITAMINS_LIQUID',
        label: 'Mixture of Seaweed extract; Humic and Fulvic acid, Amino acids and Vitamins (Liquid)',
    },
    {
        value: 'MIXTURE_ANTIOXIDANT_VITAMINS_POWDER',
        label: 'Mixture of Antioxidant and Vitamins (Powder)',
    },
    {
        value: 'MIXTURE_HUMIC_SEAWEED_LIQUID',
        label: 'Mixture of Humic acid and Seaweed extract (Liquid)',
    },
    {
        value: 'MIXTURE_HUMIC_SEAWEED_POWDER',
        label: 'Mixture of Humic acid and Seaweed extract (Powder)',
    },
    {
        value: 'MIXTURE_HUMIC_SEAWEED_GRANULES',
        label: 'Mixture of Humic acid and Seaweed extract (Granules)',
    },
    {
        value: 'MIXTURE_BOTANICAL_SEAWEED_LIQUID',
        label: 'Mixture of Botanical extract and Seaweed extract (Liquid)',
    },
];

export const ProteinHydrolysatesBioStimulantsOptions: DropdownItem[] = [
    {
        value: 'PROTEIN_HYDROLYSATE_62_1_ANIMAL_LIQUID',
        label: 'Protein hydrolysate 62.1% (Animal Source) (Liquid)',
    },
    {
        value: 'PROTEIN_HYDROLYSATES_36_04_ANIMAL_LIQUID',
        label: 'Protein Hydrolysates 36.04% (Animal Source) (Liquid)',
    },
    {
        value: 'PROTEIN_HYDROLYSATES_25_PLANT_LIQUID',
        label: 'Protein Hydrolysates 25% (Plant Source) (Liquid)',
    },
    {
        value: 'VINASSE_RESIDUE_GLUTAMIC_ACID_18_LIQUID',
        label: 'Vinasse residue (Glutamic acid 18%) (Liquid)',
    },
    {
        value: 'PROTEIN_HYDROLYSATE_16_9_PLANT_LIQUID',
        label: 'Protein hydrolysate 16.9% (Plant Source) (Liquid)',
    },
    {
        value: 'BACTERIAL_BIOMASS_HYDROLYSATE_AMINO_ACIDS_2_LIQUID',
        label: 'Bacterial biomass hydrolysate (Amino acids 2%) (Liquid)',
    },
    {
        value: 'PROTEIN_HYDROLYSATE_1_5_PLANT_GRANULES',
        label: 'Protein hydrolysate 1.5 % (Plant Source) (Granules)',
    },
    {
        value: 'PROTEIN_HYDROLYSATE_62_5_ANIMAL_LIQUID',
        label: 'Protein hydrolysate 62.5 % (Animal Source) (Liquid)',
    },
    {
        value: 'PROTEIN_HYDROLYSATE_AMINO_ACIDS_10_PLANT_LIQUID',
        label: 'Protein hydrolysate (Amino acids 10 %) (Plant Source) (Liquid)',
    },
    {
        value: 'PROTEIN_HYDROLYSATE_AMINO_ACIDS_5_PLANT_POWDER',
        label: 'Protein hydrolysate (Amino acids 5 %) (Plant Source) (Powder)',
    },
    {
        value: 'PROTEIN_HYDROLYSATE_AMINO_ACIDS_20_PLANT_LIQUID',
        label: 'Protein hydrolysate (Amino acids 20 %) (Plant Source) (Liquid)',
    },
    {
        value: 'PROTEIN_HYDROLYSATE_27_PLANT_POWDER',
        label: 'Protein hydrolysate 27% (Plant Source) (Powder)',
    },
];

export const CellFreeMicrobialProductsBioStimulantsOptions: DropdownItem[] = [
    {
        value: 'LIPO_CHITOOLIGOSACCHARIDES_E_COLI_LIQUID',
        label: 'Lipo-chitooligosaccharides from Escherichia coli (Liquid)',
    },
    {
        value: 'LIPASE_S_CEREVISIAE_POWDER',
        label: 'Lipase from Saccharomyces cerevisiae (Powder)',
    },
];

export const LiveMicroorganismsBioStimulantsOptions: DropdownItem[] = [
    {
        value: 'MICROBIAL_CELL_METHYLOCOCCUS_CAPSULATUS_1E9_POWDER',
        label: 'Microbial cell (Methylococcus capsulatus): 1 x 109 cfu/g (Powder)',
    },
    {
        value: 'MICROBIAL_CONSORTIUM_1E7',
        label: 'Microbial Consortium 1 x 107 cfu/g',
    },
];

export const BioChemicalsBioStimulantsOptions: DropdownItem[] = [
    {
        value: 'BROMO_INDOL3_CARBOXALDEHYDE_1PPM_LIQUID',
        label: '2- Bromo- (l H)- Indole- 3 Carboxaldehyde 1ppm (Liquid)',
    },
];

export const CombinedFertilizerOptions: DropdownItem[] = [
    { value: NPKGranulatedMixtureFertilizer.NPK_GRANULATED_MIXTURE_FERTILIZERS, label: 'NPK Granulated Mixture Fertilizers' },
    { value: APMicroNutrients.AP_MIXTURE_OF_MICRO_NUTRIENTS, label: 'AP Mixture of Micro Nutrients' },
];

export const NPGradeOptions: DropdownItem[] = [
    { value: 'DIAMMONIUM_PHOSPHATE', label: 'Diammonium Phosphate - 18:46:00 ' },
    {
        value: 'AMMONIUM_PHOSHPATE_SULPHATE',
        label: 'Ammonium Phosphate Sulphate - 16:20:00 ',
    },
    {
        value: 'AMMONIUM_PHOSHPATE_SULPHATE1',
        label: 'Ammonium Phosphate Sulphate - 20:20:00 ',
    },
    {
        value: 'AMMONIUM_PHOSPHATE_SULPAHTE_NITRATE',
        label: 'Ammonium Phosphate Sulphate Nitrate - 20:20:00 ',
    },
    { value: 'NITRO_SULPHATE', label: 'Nitro Sulphate - 20:20:00 | Nitro Sulphate - 20:20:00' },
    { value: 'UREA_AMMONIUM_PHOSPHATE', label: 'Urea Ammonium Phosphate - 28:28:00 ' },
    { value: 'UREA_AMMONIUM_PHOSPHATE1', label: 'Urea Ammonium Phosphate - 24:24:00 ' },
    { value: 'UREA_AMMONIUM_PHOSPHATE2', label: 'Urea Ammonium Phosphate - 20:20:00 ' },
    { value: 'MONO_AMMONIUM_PHOSPHATE', label: 'Mono Ammonium Phosphate - 11:52:00 ' },
    {
        value: 'AMMONIUM_NITARTE_PHOSPHATE',
        label: 'Ammonium Nitrate Phosphate - 23:23:00 ',
    },
    {
        value: 'AMMONIUM_PLOYPHOSPHATE',
        label: 'Ammonium Poly-Phosphate(Liquid) - 10:34:00 ',
    },
    { value: 'AMMONIUM_PHOSPHATE', label: 'Ammonium Phosphate - 14:28:00 ' },
    { value: 'NPK_13_33_00', label: 'NPK 13:33:0:15(S) - 13:33:0:15(S) ' },
    { value: 'NITRO_PHOSPHATE', label: 'Nitro Phosphate - 24:24:00 ' },
    {
        value: 'NEEM_COATED_UREA',
        label: 'Neem Coated Urea Ammonium Phosphate - 28:28:00 ',
    },
    { value: 'NITRO_PHOSPHATE_POTASH', label: 'Nitro Phosphate with Potash - 15:15:15 ' },
];

export const NPKComplexOptions: DropdownItem[] = [
    { value: 'NPK_10_26_26', label: 'NPK 10:26:26 - 10:26:26 ' },
    { value: 'NPK_12_32_16', label: 'NPK 12:32:16 - 12:32:16 ' },
    { value: 'NPK_14_35_14', label: 'NPK 14:35:14 - 14:35:14 ' },
    { value: 'NPK_22_22_11', label: 'NPK 22:11:11 - 22:11:11 ' },
    { value: 'NPK_17_17_17', label: 'NPK 17:17:17 - 17:17:17 ' },
    { value: 'NPK_20_10_10', label: 'NPK 20:10:10 - 20:10:10 ' },
    { value: 'NPK_15_15_15', label: 'NPK 15:15:15 - 15:15:15 ' },
    { value: 'NPK_15_15_15_9', label: 'NPK 15:15:15:9(S) - 15:15:15:9(S) ' },
    { value: 'NPK_12_11_18', label: 'NPK 12:11:18 - 12:11:18 ' },
    { value: 'NPK_16_16_16', label: 'NPK 16:16:16 - 16:16:16 ' },
    { value: 'NPK_14_28_14', label: 'NPK 14:28:14 - 14:28:14 ' },
    { value: 'NPK_19_19_19', label: 'NPK 19:19:19 - 19:19:19 ' },
    {
        value: 'NITRO_PHOSPHATE_POTASH1',
        label: 'Nitro Phosphate with Potash - NPK 14:14:21 ',
    },
    {
        value: 'NITRO_PHOSPHATE_POTASH2',
        label: 'Nitro Phosphate with Potash - NPK 21:06:13 ',
    },
    {
        value: 'NITRO_PHOSPHATE_POTASH3',
        label: 'Nitro Phosphate with Potash - NPK 20:10:10 ',
    },
    {
        value: 'NITRO_PHOSPHATE_POTASH_GRADE2',
        label: 'Nitro Phosphate with Potash Grade II - NPK 15:15:15 ',
    },
    {
        value: 'NITRO_PHOSPHATE_POTASH_GRADE2_',
        label: 'Nitro Phosphate with Potash Grade II - NPK 15:09:20',
    },
];

export const NPKGranulatedMixtureFertilizerOptions: DropdownItem[] = [
    { value: 'NPK_6_18_12_S', label: 'Grade: 6:18:12 (S) - 6:18:12 (S) ' },

    { value: 'NPK_18_18_09', label: 'Grade: 18:18:09 - 18:18:09' },
    {
        value: 'NPK_05_15_15_MGO2',
        label: 'Grade: 05:15:15 + 2 (MgO) - 05:15:15 + 2 (MgO)',
    },
    { value: 'NPK_22_00_11', label: 'Grade: 22:00:11 - 22:00:11' },
];

export const APMixtureMicroNutrientsOptions: DropdownItem[] = [
    {
        value: 'AP_FORMULATION_1_LIQUID',
        label: 'AP Formulation No. 1 (Liquid ) - Fe:Mn:Zn::06:01.5:05',
    },
    {
        value: 'AP_FORMULATION_1_POWDER',
        label: 'AP Formulation No. 1 (Powder ) - Fe:Mn:Zn::06:01.5:05 ',
    },
    {
        value: 'AP_FORMULATION_2_LIQUID',
        label: 'AP Formulation No. 2 (Liquid ) - Fe:Mn:Zn::02:02:06 ',
    },
    {
        value: 'AP_FORMULATION_2_POWDER',
        label: 'AP Formulation No. 2 (Powder ) - Fe:Mn:Zn::02:02:06 ',
    },
    {
        value: 'AP_FORMULATION_3_SOIL',
        label: 'AP Formulation No. 3 (Soil Application) - Only Zinc Sulphate Soil Application.',
    },
    {
        value: 'AP_FORMULATION_4_LIQUID',
        label: 'AP Formulation No. 4 (Liquid) - Fe:Mn:Zn:Cu:Mo:B::04:03:06:01:0.05:02 ',
    },
    {
        value: 'AP_FORMULATION_4_POWDER',
        label: 'AP Formulation No. 4 (Powder) - Fe:Mn:Zn:Cu:Mo:B::04:03:06:01:0.05:02 ',
    },
    {
        value: 'AP_FORMULATION_5_POWDER',
        label: 'AP Formulation No. 5 (Powder) - Fe:Mn:Zn:B::01:01:05:0.5 ',
    },
    {
        value: 'AP_FORMULATION_5_LIQUID',
        label: 'AP Formulation No. 5 (Liquid) - Fe:Mn:Zn:B::01:01:05:0.5 ',
    },
    {
        value: 'AP_FORMULATION_6_LIQUID',
        label: 'AP Formulation No. 6 (Liquid ) - Fe:Mn:Zn:B::02:02:05:0.5 ',
    },
    {
        value: 'AP_FORMULATION_6_POWDER',
        label: 'AP Formulation No. 6 (Powder ) - Fe:Mn:Zn:B::02:02:05:0.5 ',
    },
    {
        value: 'AP_FORMULATION_7_SOIL',
        label: 'AP Formulation No. 7 (Soil Application) - Fe:Mn:Zn::0.5:0.5:06 ',
    },
];

export const BiharMicronutrientGradesOptions: DropdownItem[] = [
    {
        value: 'CALCAREOUS_SOUTH_FOLIAR',
        label: 'Calcareous Soil & South Bihar Plain (Foliar) - Fe:Mn:Zn:Cu:Mo:B::3:0.5:8/5:0.2:0.01:1.5',
    },
    {
        value: 'CALCAREOUS_SOUTH_SOIL',
        label: 'Calcareous Soil & South Bihar Plain (Soil) - Fe:Mn:Zn:Cu:Mo:B::4:0.5:10/5:0.2:0.02:2 ',
    },
    {
        value: 'NORTH_NON_CALCAREOUS_FOLIAR',
        label: 'North Bihar Non Calcareous Recent Alluvium (Foliar) - Fe:Mn:Zn:Cu:Mo:B::0.5:0.2:5/3:0.5:0.02:0.5 ',
    },
    {
        value: 'NORTH_NON_CALCAREOUS_SOIL',
        label: 'North Bihar Non Calcareous Recent Alluvium (Soil) - Fe:Mn:Zn:Cu:Mo:B::1:0.2:8/4:1:0.03:1 ',
    },
    {
        value: 'TAL_ACIDIC_FOLIAR',
        label: 'Tal Land & Acidic Soil (Foliar) - Zn:Mo:B::2/1:0.05:1.5 ',
    },
    {
        value: 'TAL_ACIDIC_SOIL',
        label: 'Tal Land & Acidic Soil (Soil) - Zn:Mo:B::4/2:0.05:2 ',
    },
];

export const ChhattisgarhMicronutrientGradesOptions: DropdownItem[] = [
    {
        value: 'MICRONUTRIENT_MIXTURE_NO_1',
        label: 'Micronutrient Mixture No.1 - Zn:B:Mo::3:1:0.02 ',
    },
    {
        value: 'MICRONUTRIENT_MIXTURE_NO_2',
        label: 'Micronutrient Mixture No.2 - Zn:Mn:B:Mo::3:0.5:1:0.02 ',
    },
    {
        value: 'MICRONUTRIENT_MIXTURE_NO_3',
        label: 'Micronutrient Mixture No.3 - Zn:Mn:B:Fe::1:0.5:0.1:1 ',
    },
];

export const DelhiStateGradesOptions: DropdownItem[] = [
    {
        value: 'ALL_CROPS',
        label: 'All Crops - Fe:Mn:Zn:Cu:Mo:B::2:2:5:0.5:0.05:0.5 ',
    },
];

export const GujaratStateGradesOptions: DropdownItem[] = [
    {
        value: 'NORMAL_GRADE_FOLIAR',
        label: 'Normal Grade (Foliar) - Fe:Mn:Zn:Cu:B::2:0.5:4:0.3:0.5 ',
    },
    {
        value: 'FE_DEFICIENT_FOLIAR',
        label: 'Fe Deficient (Foliar) - Fe:Mn:Zn:Cu:B::6:1:4:0.3:0.5 ',
    },
    {
        value: 'ZN_DEFICIENT_FOLIAR',
        label: 'Zn Deficient (Foliar) - Fe:Mn:Zn:Cu:B::2:0.5:8:0.5:0.5 ',
    },
    {
        value: 'FE_ZN_DEFICIENT_FOLIAR',
        label: 'Fe & Zn deficient (Foliar) - Fe:Mn:Zn:Cu:B::4:1:6:0.5:0.5 ',
    },
    {
        value: 'NORMAL_GRADE_SOIL',
        label: 'Normal Grade (Soil Application) - Fe:Mn:Zn:Cu:B::2:0.5:5:0.2:0.5 ',
    },
];

export const HaryanaStateGradesOptions: DropdownItem[] = [
    {
        value: 'FOLIAR_SPRAY_GENERAL_CROPS',
        label: 'Foliar Spray Liquid/powder for General Crops - Fe:Mn:Zn:Cu:B::8:0.5:9:0.5:0.25',
    },
    {
        value: 'FOLIAR_SPRAY_VEGETABLES_FRUITS',
        label: 'Foliar Spray for Vegetables, fruit plants, Mustard, sunflower, cotton - Fe:Mn:Zn:Cu:B::6:3:7:0.5:1.5',
    },
];

export const HimachalPradeshStateGradesOptions: DropdownItem[] = [
    {
        value: 'TEMPERATE_FRUITS_FOLIAR',
        label: 'Temperate Fruits (Foliar) (Liquid/Powder) - Zn:Cu:Mn:Fe:B:Mo:Mg:Ca::2:0.5:0.5:0:1:0.2:0:1 ',
    },
    {
        value: 'SUB_TROPICAL_FRUITS_VEGETABLES_FOLIAR',
        label: 'Sub-Tropical Fruits & Vegetables (Foliar) (Liquid/Powder) - Zn:Cu:Mn:Fe:B:Mo:Mg:Ca::5:0.5:2:2:1.5:0.1:1:0 ',
    },
    {
        value: 'VEGETABLES_ALL_OTHER_CROPS_SOIL',
        label: 'Vegetables & all other crops (Inorganic Soil application) - Zn:Cu:Mn:Fe:B:Mo:Mg:Ca::5:0.5:2:2:1.5:0.1:1:0 ',
    },
];

export const JharkhandStateGradesOptions: DropdownItem[] = [
    { value: 'GRADE_I', label: 'Grade-I - B:Zn:Mo:Cu::2:2:0.05:0.5 ' },
    { value: 'GRADE_II', label: 'Grade-II - B:Zn:Mo:Cu::1:1:0.02:0.2 ' },
    { value: 'GRADE_III', label: 'Grade-III - B:Zn:Mo:Cu::1:4:0:0.1 ' },
    { value: 'GRADE_IV', label: 'Grade-IV - B:Zn:Mo:Cu::0.5:2:0:0.2 ' },
];

export const KarnatakaStateGradesOptions: DropdownItem[] = [
    {
        value: 'BLACK_SOIL_ALKALINE_FOLIAR',
        label: 'Black Soil with Alkaline reaction (Foliar) - Zn:Fe:Mn:B::03:02:01:0.5 ',
    },
    {
        value: 'RED_LATERITE_SOILS_ACIDIC_FOLIAR',
        label: 'Red and Laterite Soils with Acidic reaction (Foliar) - Zn:Fe:Mn:B::03:0.5:0.2:0.5 ',
    },
    {
        value: 'HILLY_COASTAL_ACIDIC_PH_FOLIAR',
        label: 'Hilly and Coastal region with acidic pH (Foliar) - Zn:Fe:Mn:B::03:00:00:0.5 ',
    },
    {
        value: 'BLACK_SOIL_ALKALINE_SOIL_APPLICATION',
        label: 'Black Soil with Alkaline reaction (Soil Application) - Zn:Fe:Mn:B::10:05:02:0.3 ',
    },
    {
        value: 'RED_LATERITE_SOILS_HILLY_COASTAL_ACIDIC_SOIL_APPLICATION',
        label: 'Red and Laterite Soils and Hilly and Coastal region with Acidic reaction (Soil Application) - Zn:Fe:Mn:B::10:00:00:0.5',
    },
];

export const MadhyaPradeshStateGradesOptions: DropdownItem[] = [
    {
        value: 'INORGANIC_FOLIAR_SPRAY',
        label: 'Inorganic Foliar Spray - Zn:Mn:B::03:0.5:0.1 ',
    },
    {
        value: 'INORGANIC_SOIL_APPLICATION',
        label: 'Inorganic Soil Application - Zn:Mn:B:Cu::05:1:0.5:0.5 ',
    },
];

export const MaharashtraStateGradesOptions: DropdownItem[] = [
    {
        value: 'GRADE_I_INORGANIC_CHELATED_SOIL_APPLICATION',
        label: 'Grade-I (Inorganic/Chelated Soil Application) - Zn:Cu:Fe:Mn:B::05:0.5:02:01:01 ',
    },
    {
        value: 'GRADE_II_INORGANIC_CHELATED_FOLIAR_APPLICATION',
        label: 'Grade-II (Inorganic/Chelated Foliar Application) - Zn:Cu:Fe:Mn:B:Mo::03:01:2.5:01:0.5:0.1 ',
    },
    {
        value: 'GRADE_III_SOIL_APPLICATION_FOR_ACIDIC_SOIL',
        label: 'Grade-III (Soil Application for Acidic Soil) - Fe:Mn:Zn:Cu:B::03:02:05:0.5:0.5 ',
    },
    {
        value: 'GRADE_IV_SOIL_APPLICATION_FOR_ALKALINE_SOIL',
        label: 'Grade-IV (Soil Application for Alkaline Soil) - Fe:Mn:Zn:Cu:B::04:03:06:0.8:0.8 ',
    },
    {
        value: 'GRADE_V_FOLIAR_APPLICATION_FOR_ACID_SOIL',
        label: 'Grade-V (Foliar Application for Acid Soil) - Fe:Mn:Zn:Cu:Mo:B::02:01:03:0.5:0.10:0.8 ',
    },
    {
        value: 'GRADE_VI_FOLIAR_APPLICATION_FOR_ALKALINE_SOIL',
        label: 'Grade-VI (Foliar Application for Alkaline Soil) - Fe:Mn:Zn:Cu:Mo:B::04:03:06:0.8:0.10:1.2 ',
    },
    {
        value: 'GRADE_VII_SOIL_APPLICATION_FOR_ACIDIC_SOIL_ZINC_DEFICIENCY',
        label: 'Grade-VII (Soil Application for Acidic Soil for Zinc Deficiency) - Zn:B::10:0.5 ',
    },
    {
        value: 'GRADE_VIII_SOIL_APPLICATION_FOR_ALKALINE_SOIL_FOR_FERROUS_ZINC_DEFICIENCY',
        label: 'Grade-VIII (Soil Application for Alkaline Soil for Ferrous Zinc deficiency) - Fe:Zn::05:10 ',
    },
    {
        value: 'GRADE_IX_FOLIAR_APPLICATION_FOR_ACID_SOIL_FOR_ZINC_DEFICIENCY',
        label: 'Grade-IX (Foliar Application for Acid Soil (For Zinc deficiency)) - Zn:B::03:0.5 ',
    },
    {
        value: 'GRADE_X_FOLIAR_APPLICATION_FOR_ALKALINE_SOIL_FOR_PULSE_CROP',
        label: 'Grade-X (Foliar Application for Alkaline Soil (For Pulse Crop)) - Zn:Fe:B:Mo::05:2.5:0.5:0.1 ',
    },
    {
        value: 'GRADE_XI_FOLIAR_APPLICATION_FOR_ALKALINE_SOIL_FOR_COTTON_CROP',
        label: 'Grade-XI (Foliar Application for Alkaline Soil (For Cotton Crop)) - Zn:fe:B::05:2.5:0.5 ',
    },
];

export const OrissaStateGradesOptions: DropdownItem[] = [
    {
        value: 'MICRO_NUTRIENT_MIXTURE_FOLIAR_1',
        label: 'Micro Nutrient Mixture (Foliar) - Zn:Cu:Mn:B:Mo:Fe::03:01:02:0.2:0.005:0.2:00 ',
    },
    {
        value: 'MICRO_NUTRIENT_MIXTURE_FOLIAR_2',
        label: 'Micro Nutrient Mixture (Foliar) - Zn:Cu:Mn:B:Mo:Fe::12:00:00:0.4:0.005:00:00 ',
    },
    {
        value: 'MICRO_NUTRIENT_MIXTURE_FOLIAR_3',
        label: 'Micro Nutrient Mixture (Foliar) - Zn:Cu:Mn:B:Mo:Fe::07:01:02:0.6:0.005:00:0.5 ',
    },
    {
        value: 'MICRO_NUTRIENT_MIXTURE_FOLIAR_4',
        label: 'Micro Nutrient Mixture (Foliar) - Zn:Cu:Mn:B:Mo:Fe::03:0.05:01:01:0.005:00:0.5 ',
    },
    {
        value: 'MICRO_NUTRIENT_MIXTURE_SOIL_APPLICATION_1',
        label: 'Micro Nutrient Mixture (Soil Application) - Zn:Cu:Mn:B:Mo:Fe::05:00:0.2:01:0.05:01:00 ',
    },
    {
        value: 'MICRO_NUTRIENT_MIXTURE_SOIL_APPLICATION_2',
        label: 'Micro Nutrient Mixture (Soil Application) - Zn:Cu:Mn:B:Mo:Fe::06:0.5:0.5:00:00:0.5 ',
    },
];

export const PunjabStateGradesOptions: DropdownItem[] = [
    {
        value: 'GRADE_I',
        label: 'Grade-I - Zn:Mo:Fe:Mg::04:15:00:1.5 ',
    },
    { value: 'GRADE_II', label: 'Grade-II - Zn:Mo:Fe:Mg::05:00:7.5:0.5 ' },
    { value: 'GRADE_III', label: 'Grade-III - Zn:Mo:Fe:Mg::6.5:03:3.5:01 ' },
];

export const RajasthanStateGradesOptions: DropdownItem[] = [
    { value: 'GRADE_I', label: 'Grade-I - Fe:Mn:Zn:Cu:Mg:B::2:2:5:0.05:0.5 ' },
    { value: 'GRADE_II', label: 'Grade-II - Fe:Mn:Zn:Cu:Mg:B::2:2:5:0.05:0.5 ' },
    { value: 'GRADE_III', label: 'Grade-III - Fe:Mn:Zn:Cu:Mg:B::2:2:5:0.05:0.5 ' },
    { value: 'GRADE_IV', label: 'Grade-IV - Fe:Mn:Zn:Cu:Mg:B::2:2:5:0.05:0.5 ' },
];

export const TamilNaduStateGradesOptions: DropdownItem[] = [
    {
        value: 'MICRONUTRIENT_MIXTURE_I_FOR_GROUNDNUT',
        label: 'Micronutrient Mixture No. I for Groundnut - Fe:Mn:Zn:B:Cu:Mo:Mg::3.8:1.46:4.2:1.57:00:0.07:00 ',
    },
    {
        value: 'MICRONUTRIENT_MIXTURE_II_FOR_MILLETS',
        label: 'Micronutrient Mixture No. II for Millets - Fe:Mn:Zn:B:Cu:Mo:Mg::5.7:9.15:2.31:0.52:01:00:00 ',
    },
    {
        value: 'MICRONUTRIENT_MIXTURE_III_FOR_COTTON',
        label: 'Micronutrient Mixture No. III for Cotton - Fe:Mn:Zn:B:Cu:Mo:Mg::3.8:2.99:3.15:3.15:1.25:0.07:00 ',
    },
    {
        value: 'MICRONUTRIENT_MIXTURE_IV_FOR_COCONUT',
        label: 'Micronutrient Mixture No. IV for Coconut - Fe:Mn:Zn:B:Cu:Mo:Mg::3.8:4.8:05:1.6:0.5:00:00 ',
    },
    {
        value: 'MICRONUTRIENT_MIXTURE_V_FOR_CITRUS',
        label: 'Micronutrient Mixture No. V for Citrus - Fe:Mn:Zn:B:Cu:Mo:Mg::2.6:4.2:7.06:0.6:02:0.05:00 ',
    },
    {
        value: 'MICRONUTRIENT_MIXTURE_VI_FOR_VEGETABLES',
        label: 'Micronutrient Mixture No. VI for Vegetables - Fe:Mn:Zn:B:Cu:Mo:Mg::7.6:1.22:1.68:2.48:01:0.14:00 ',
    },
    {
        value: 'MICRONUTRIENT_MIXTURE_VII_FOR_PULSES',
        label: 'Micronutrient Mixture No. VII for Pulses - Fe:Mn:Zn:B:Cu:Mo:Mg::3.8:6.1:04:2.1:00:0.35:00 ',
    },
    {
        value: 'MICRONUTRIENT_MIXTURE_VIII_FOR_SUGARCANE_FOLIAR',
        label: 'Micronutrient Mixture No. VIII for Sugarcane (Foliar) - Fe:Mn:Zn:B:Cu:Mo:Mg::03:1.5:5.5:0.8:0.1:0.1:1.3 ',
    },
    {
        value: 'MICRONUTRIENT_MIXTURE_IX_FOR_COTTON_FOLIAR',
        label: 'Micronutrient Mixture No. IX for Cotton (Foliar) - Fe:Mn:Zn:B:Cu:Mo:Mg::02:01:2.5:0.1:0.1:0.01:04 ',
    },
    {
        value: 'MICRONUTRIENT_MIXTURE_X_FOR_PADDY_FOLIAR',
        label: 'Micronutrient Mixture No. X for Paddy (Foliar) - Fe:Mn:Zn:B:Cu:Mo:Mg::01:0.5:05:0.05:0.35:00:06 ',
    },
    {
        value: 'MICRONUTRIENT_MIXTURE_XI_FOR_PADDY_BASAL_APPLICATION',
        label: 'Micronutrient Mixture No. XI for Paddy (Basal Application) - Fe:Mn:Zn:B:Cu:Mo:Mg::1.6:0.3:03:0.2:0.4:00:04 ',
    },
    {
        value: 'MICRONUTRIENT_MIXTURE_XII_FOR_SUGARCANE_BASAL_APPLICATION',
        label: 'Micronutrient Mixture No. XII for Sugarcane (Basal Application) - Fe:Mn:Zn:B:Cu:Mo:Mg::4.75:0.35:06:0.2:0.2:00:1.25 ',
    },
    {
        value: 'MICRONUTRIENT_MIXTURE_XIII_FOR_BANANA_BASAL_APPLICATION',
        label: 'Micronutrient Mixture No. XIII for Banana (Basal Application) - Fe:Mn:Zn:B:Cu:Mo:Mg::3.04:3.66:4.2:2.1:01:00:00 ',
    },
    {
        value: 'MICRONUTRIENT_MIXTURE_XIV_FOR_CHILLIES_BASAL_APPLICATION',
        label: 'Micronutrient Mixture for XIV for Chillies (Basal Application) - Fe:Mn:Zn:B:Cu:Mo:Mg::3.81:4.58:7.35:2.1:2.5:00:00 ',
    },
];

export const TelanganaStateGradesOptions: DropdownItem[] = [
    {
        value: 'FORMULATION_NO_1_LIQUID',
        label: 'Telangana State Formulation No 1 (Liquid ) - Fe:Mn:Zn::06:01.5:05 ',
    },
    {
        value: 'FORMULATION_NO_1_POWDER',
        label: 'Telangana State Formulation No 1 (Powder ) - Fe:Mn:Zn::06:01.5:05 ',
    },
    {
        value: 'FORMULATION_NO_2_LIQUID',
        label: 'Telangana State Formulation No 2 (Liquid ) - Fe:Mn:Zn::02:02:06 ',
    },
    {
        value: 'FORMULATION_NO_2_POWDER',
        label: 'Telangana State Formulation No 2 (Powder ) - Fe:Mn:Zn::02:02:06 ',
    },
    {
        value: 'FORMULATION_NO_3_SOIL_APPLICATION',
        label: 'Telangana State Formulation No 3 (Soil Application) - Only Zinc Sulphate Soil Application ',
    },
    {
        value: 'FORMULATION_NO_4_LIQUID',
        label: 'Telangana State Formulation No 4 (Liquid) - Fe:Mn:Zn:Cu:Mo:B::04:03:06:01:0.05:02 ',
    },
    {
        value: 'FORMULATION_NO_4_POWDER',
        label: 'Telangana State Formulation No 4 (Powder) - Fe:Mn:Zn:Cu:Mo:B::04:03:06:01:0.05:02 ',
    },
    {
        value: 'FORMULATION_NO_5_POWDER',
        label: 'Telangana State Formulation No 5 (Powder) - Fe:Mn:Zn:B::01:01:05:0.5 ',
    },
    {
        value: 'FORMULATION_NO_5_LIQUID',
        label: 'Telangana State Formulation No 5 (Liquid) - Fe:Mn:Zn:B::01:01:05:0.5 ',
    },
    {
        value: 'FORMULATION_NO_6_LIQUID',
        label: 'Telangana State Formulation No 6 (Liquid ) - Fe:Mn:Zn:B::02:02:05:0.5 ',
    },
    {
        value: 'FORMULATION_NO_6_POWDER',
        label: 'Telangana State Formulation No 6 (Powder ) - Fe:Mn:Zn:B::02:02:05:0.5 ',
    },
    {
        value: 'FORMULATION_NO_7_SOIL_APPLICATION',
        label: 'Telangana State Formulation No 7 (Soil Application) - Fe:Mn:Zn::0.5:0.5:06 ',
    },
];

export const UttarPradeshStateGradesOptions: DropdownItem[] = [
    {
        value: 'GRADE_I_FOLIAR',
        label: 'Grade-I (Foliar) - Zn:Fe:Mn:Cu:B::04:02:0.5:0.5:00 ',
    },
    {
        value: 'GRADE_II_FOLIAR',
        label: 'Grade-II (Foliar) - Zn:Fe:Mn:Cu:B::03:1.5:00:0.5:0.5 ',
    },
    {
        value: 'GRADE_III_SOIL_APPLICATION',
        label: 'Grade-III (Soil Application) - Zn:Fe:Mn:Cu:B::06:03:1.5:0.5:00 ',
    },
    {
        value: 'GRADE_IV_SOIL_APPLICATION',
        label: 'Grade-IV (Soil Application) - Zn:Fe:Mn:Cu:B::06:03:02:01:01 ',
    },
    {
        value: 'GRADE_V_FOLIAR',
        label: 'Grade-V (Foliar) - Zn:Fe:Mn:Cu:B::10:05:02:01:01 ',
    },
];

export const WestBengalStateGradesOptions: DropdownItem[] = [
    {
        value: 'MICRO_NUTRIENT_MIXTURE_GRADE_I_FOLIAR',
        label: 'Micro Nutrient Mixture Grade-I (Foliar) - B:Zn:Mo:Cu:Mn::01:7.5:0.5:00:00 ',
    },
    {
        value: 'MICRO_NUTRIENT_MIXTURE_GRADE_II_FOLIAR',
        label: 'Micro Nutrient Mixture Grade-II (Foliar) - B:Zn:Mo:Cu:Mn::0.5:05:0.25:00:00 ',
    },
    {
        value: 'MICRO_NUTRIENT_MIXTURE_GRADE_III_FOLIAR',
        label: 'Micro Nutrient Mixture Grade-III (Foliar) - B:Zn:Mo:Cu:Mn::0.5:08:00:00:00 ',
    },
    {
        value: 'MICRO_NUTRIENT_MIXTURE_GRADE_IV_FOLIAR',
        label: 'Micro Nutrient Mixture Grade-IV(Foliar) - B:Zn:Mo:Cu:Mn::0.5:05:00:00:00 ',
    },
    {
        value: 'MICRO_NUTRIENT_MIXTURE_GRADE_V_FOLIAR',
        label: 'Micro Nutrient Mixture Grade-V (Foliar) - B:Zn:Mo:Cu:Mn::01:5.3:0.1:2.4:05',
    },
    {
        value: 'MICRO_NUTRIENT_MIXTURE_GRADE_I_SOIL_APPLICATION_1',
        label: 'Micro Nutrient Mixture Grade-I (Soil Application) - Fe:Mn:Zn:B:Cu::6.6:4.3:3.6:0.7:0.8 ',
    },
    {
        value: 'MICRO_NUTRIENT_MIXTURE_GRADE_I_SOIL_APPLICATION_2',
        label: 'Micro Nutrient Mixture Grade-I (Soil Application) - Fe:Mn:Zn:B:Cu::00:00:3.6:0.7:0.8 ',
    },
];

export const WholeSaleLicenseTypeOptions: DropdownItem[] = [
    { value: 'STATE_LEVEL', label: 'State level (issued by Addl.DA)' },
    { value: 'DISTRICT_LEVEL', label: 'District level (issued by DAO)' },
    { value: 'DIVISION_LEVEL', label: 'Divisional level (issued by ADA(R))' },
];
