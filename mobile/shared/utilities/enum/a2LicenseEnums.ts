import { gradeAndCompositionType } from "../../interfaces/fertilizers/manufacturing/fertilizerManufacturingFLicenseFormData"

export enum ManufacturingA2LicenseLabel {
    ALL = 'All',
    STRAIGHT_MICRO_NUTRIENTS = 'Straight Micronutrients',
    BIO_FERTILIZERS = 'Bio-fertilizers',
    ORGANIC_FERTILIZERS = 'Organic Fertilizers',
    NON_EDIBLE_DE_OILED_CAKES = 'Non-edible De-oiled Cakes',
    '100%_WATER_SOLUBLE_COMPLEX_FERTILIZERS' = 'Water-soluble Complex Fertilizers',
    '100%_WATER_SOLUBLE_MIXTURE_FERTILIZERS' = 'Water-soluble Mixture Fertilizers',
    STRAIGHT_NITROGENOUS_FERTILIZERS = 'Straight Nitrogenous Fertilizers',
    STRAIGHT_PHOSPHOROUS_FERTILIZERS = 'Straight Phosphorous Fertilizers',
    STRAIGHT_POTASSIUM_FERTILIZERS = 'Straight Potassium Fertilizers',
    STRAIGHT_SULPHUR_FERTILIZERS = 'Straight Sulphur Fertilizers',
    FORTIFIED_FERTILIZERS = 'Fortified Fertilizers',
    BENEFICIAL_ELEMENT_FERTILIZERS = 'Beneficial Element Fertilizers',
    LIQUID_FERTILIZERS = 'Liquid Fertilizers',
    CUSTOMIZED_FERTILIZERS = 'Customized Fertilizers',
    PROVISIONAL_FERTILIZERS = 'Provisional Fertilizers',
    BIO_STIMULANTS = 'Bio-stimulants',
    NANO_FERTILIZERS = 'Nano Fertilizers',
}

export enum StraightMicroNutrientsType {
    ZINC_SULPHATE_HEPTAHYDRATE = 'Zinc Sulphate Heptahydrate | 21%',
    ZINC_SULPHATE_MONOHYDRATE = 'Zinc Sulphate Monohydrate | 33%',
    COPPER_SULPHATE = 'Copper Sulphate | 24%',
    FERROUS_SULPHATE = 'Ferrous Sulphate | 19%',
    CHELATED_ZINC_AS_ZN_EDTA = 'Chelated zinc as Zn EDTA | 12%',
    MAGNESIUM_SULPHATE = 'Magnesium Sulphate | Mg::9.5%',
    DI_SODIUM_OCTA_BORATE_TETRA_HYDRATE = 'Di-Sodium Octa Borate Tetra Hydrate | 20%',
    CHELATED_IRON_AS_FE_EDTA = 'Chelated Iron as Fe EDTA | 12%',
    MANGANESE_SULPHATE = 'Manganese Sulphate | Mn:30.5%',
    BORIC_ACID = 'Boric Acid | B:17%',
    DI_SODIUM_TETRA_BORATE_PENTA_HYDRATE = 'Di Sodium Tetra Borate Penta Hydrate (Granular) | B:14.5%',
    BORAX_SODIUM_TETRABORATE = 'Borax (Sodium Tetraborate) for Soil application | B:10.5%',
    AMMONIUM_MOLYBDATE = 'Ammonium Molybdate | Mo:52%',
    ZINC_SULPHATE_MONOHYDRATE_GRANULAR = 'Zinc Sulphate Monohydrate (Granular) | Zn:33%',
    ZINC_OXIDE_SUSPENSION_CONCENTRATE = 'Zinc Oxide Suspension Concentrate | Zn 39.5%',
    ANHYDROUS_BORAX = 'Anhydrous Borax | B:20.5%',
    DI_SODIUM_TETRA_BORATE_PENTA_CRYSTALLINE = 'Di-Sodium Tetra Borate Penta Hydrate (Free Flowing Crystalline) | 14.50%',
    CONCENTRATED_LIQUID_CALCIUM = 'Concentrated Liquid Calcium | 11%',
    ZINC_POLYPHOSPHATE = 'Zinc Polyphosphate | 16%',
    CHELATED_ZINC_AS_ZN_HEDP = 'Chelated Zinc as Zn-HEDP | 17%',
    CHELATED_IRON_AS_FE_HEDP = 'Chelated Iron as Fe-HEDP | 17%',
    COLEMANITE = 'Colemanite | B-11%',
    BORON_ETHANOLAMINE = 'Boron Ethanolamine | B-10%',
    MAGNESIUM_HYDROXIDE_AND_ZINC_PHOSPHATE = 'Magnesium Hydroxide and Zinc Phosphate | Mg-24%, Zn-10%',
    CHELATED_CALCIUM_AS_CA_EDTA = 'Chelated Calcium as Ca-EDTA | Ca:9%',
    CHELATED_MAGNESIUM_AS_MG_EDTA = 'Chelated Magnesium as Mg-EDTA | Mg:5%',
    CHELATED_MANGANESE_AS_MN_EDTA = 'Chelated Manganese as Mn-EDTA | Mn:10%',
    CHELATED_COPPER_AS_CU_EDTA = 'Chelated Copper as Cu-EDTA | Cu:12%'
}

export enum BioFertilizersType {
    AZOTOBACTER = 'Azotobacter | Azotobacter',
    RHIZOBIUM = 'Rhizobium | Rhizobium',
    PHOSPHATE_SOLUBILISING_BACTERIA_PSB = 'Phosphate Solubilising Bacteria (PSB) | Phosphate Solubilising Bacteria (PSB)',
    MYCORRHIZAL_BIOFERTILIZERS = 'Mycorrhizal Biofertilizers | Mycorrhizal Biofertilizers',
    POTASSIUM_MOBILIZING_BIOFERTILIZERS_KMB = 'Potassium Mobilizing Biofertilizers (KMB) | Potassium Mobilizing Biofertilizers (KMB)',
    ZINC_SOLUBILIZING_BIOFERTILIZERS_ZSB = 'Zinc Solubilizing Biofertilizers (ZSB) | Zinc Solubilizing Biofertilizers (ZSB)',
    ACETOBACTER = 'Acetobacter | Acetobacter',
    CARRIER_BASED_CONSORTIA = 'Carrier Based Consortia | Rhizobium or Azotobacter or Azospirillum + PSB + KMB',
    LIQUID_CONSORTIA = 'Liquid Consortia | Rhizobium or Azotobacter or Azospirillum + PSB + KMB',
    PHOSPHATE_SOLUBILIZING_FUNGAL_BIOFERTILIZER = 'Phosphate Solubilizing Fungal Biofertilizer | Phosphate Solubilizing Fungal Biofertilizer',
    AZOSPIRILLUM = 'Azospirillum | Azospirillum',
}

export enum OrganicFertilizersType {
    CITY_COMPOST = 'City Compost | City Compost',
    VERMI_COMPOST = 'Vermi Compost | Vermi Compost',
    PHOSPHATE_RICH_ORGANIC_MANURE = 'Phoshate Rich Organic Manure (PROM) | Phoshate Rich Organic Manure (PROM)',
    ORGANIC_MANURE = 'Organic Manure | Organic Manure',
    BIO_ENRICHED_ORGANIC_MANURE = 'Bio-enriched Organic Manure | Bio-enriched Organic Manure',
    BONE_MEAL_RAW = 'Bone Meal (Raw) | Bone Meal (Raw)',
    BONE_MEAL_STEAMED = 'Bone Meal (Steamed) | Bone Meal (Steamed)',
    POTASH_DERIVED_FROM_RHODOPHYTES = 'Potash Derived from Rhodophytes | Potash Derived from Rhodophytes',
    FERMENTED_ORGANIC_MANURE = 'Fermented Organic Manure | Fermented Organic Manure',
    LIQUID_FERMENTED_ORGANIC_MANURE = 'Liquid Fermented Organic Manure | Liquid Fermented Organic Manure'
}

export enum NonEdibleDeOiledCakesType {
    CASTOR_DE_OILED_CAKE = 'CASTOR DE-OILED CAKE | CASTOR DE-OILED CAKE',
    NEEM_DE_OILED_CAKE = 'NEEM DE-OILED CAKE | NEEM DE-OILED CAKE',
    KARANJ_DE_OILED_CAKE = 'Karanj De-oiled Cake | Karanj De-oiled Cake',
    MAHUA_DE_OILED_CAKE = 'Mahua De-oiled Cake | Mahua De-oiled Cake',
    JATROPHA_DE_OILED_CAKE = 'Jatropha De-oiled Cake| Jatropha De-oiled Cake'
}

export enum WaterSolubleComplexFertilizersType {
    POTASSIUM_NITRATE = 'Potassium Nitrate | 13:00:45',
    MONO_POTASSIUM_PHOSPHATE = 'Mono Potassium Phosphate | 0:52:34',
    POTASSIUM_MAGNESIUM_SULPHATE = 'Potassium Magnesium Sulphate | 22:18:20',
    MONO_AMMONIUM_PHASPHATE = 'Mono Ammonium Phasphate:: 12:61:00 | Mono Ammonium Phasphate:: 12:61:00',
    CALCIUM_NITRATE = 'Calcium Nitrate | Calcium Nitrate',
    UREA_PHOSPHATE = 'Urea Phosphate | 17:44:00',
    POTASSIUM_NITRATE_PRI = 'Potassium Nitrate (Prilled) (13-0-45) (Soil Application) | 13:00:45',
    WSC_24_24_0 = '24-24-0 | 24-24-0',
    POTASSIUM_METAPHOSPHATE_DIMER = 'Potassium Metaphosphate Dimer | 0-40-40'
}

export enum WaterSolubleMixtureFertilizersType {
    NPK_19_19_19 = 'N:P:K 19-19-19',
    NPK_13_40_13 = 'N:P:K 13-40-13',
    NPK_13_05_26 = 'N:P:K 13-05-26',
    NPK_16_08_24 = 'N:P:K 16-08-24',
    NPK_20_20_20 = 'N:P:K 20-20-20',
    NPK_12_00_42 = 'N:P:K 12-00-42',
    NPK_11_00_37 = 'N:P:K 11-00-37',
    NPK_S_10_08_34_02 = 'N:P:K:S 10-08-34-02',
    NPK_13_12_26 = 'N:P:K 13-12-26',
    NPK_10_05_36 = 'N:P:K 10-05-36',
    NPK_S_21_12_16_02 = 'N:P:K:S 21-12-16-02',
    NPK_S_14_05_32_02 = 'N:P:K:S 14-05-32-02',
    NPK_S_08_14_31_04 = 'N:P:K:S 08-14-31-04',
    NPK_12_26_20 = 'N:P:K 12-26-20',
    NPK_S_08_14_27_04 = 'N:P:K:S 08-14-27-04',
    NPK_10_07_35 = 'N:P:K 10-07-35',
    NPK_MGO_S_10_28_16_03_02 = 'N:P:K:MgO:S 10-28-16-03-02',
    NPK_S_12_00_38_02 = 'N:P:K:S 12-00-38-02',
    NPK_06_12_36 = 'N:P:K 06-12-36',
    NPK_12_30_15 = 'N:P:K 12-30-15',
    NPK_12_32_14 = 'N:P:K 12-32-14',
    NPK_18_18_18 = 'N:P:K 18-18-18',
    NPK_ZN_B_12_00_35_01_03 = 'N:P:K:Zn:B 12-00-35-01-03',
    NPK_16_16_12 = 'N:P:K 16-16-12',
    NPK_B_20_20_20_0_02 = 'N:P:K:B 20-20-20-0.02',
    NPK_B_13_40_13_0_02 = 'N:P:K:B 13-40-13-0.02',
    NPKMgB_15_05_30_2_002 = 'N:P:K:Mg:B 15-05-30-2-0.02',
    NPKB_0_37_37_002 = 'N:P:K:B 0-37-37-0.02',
    NPKB_30_10_10_002 = 'N:P:K:B 30-10-10-0.02',
    NPKB_10_54_10_002 = 'N:P:K:B 10-54-10-0.02',
    NPKB_05_15_45_002 = 'N:P:K:B 05-15-45-0.02',
    NPKZn_06_12_36_1 = 'N:P:K:Zn 06-12-36-1',
    NPKMgS_8_44_8_3_48 = 'N:P:K:Mg:S 8-44-8-3-4.8',
    NPK_00_09_46 = 'N:P:K 00-09-46',
    NPK_06_27_00 = 'N:P:K 06-27-00',
    NPK_06_10_32 = 'N:P:K 06-10-32',
    NPK_06_10_42 = 'N:P:K 06-10-42',
    NPK_15_05_30 = 'N:P:K 15-05-30',
    NPK_07_12_40 = 'N:P:K 07-12-40',
    NPK_12_42_5_0 = 'N:P:K 12-42.5-0',
    NPK_00_34_3_25_4 = 'N:P:K 00-34.3-25.4',
    NPK_00_47_31 = 'N:P:K 00-47-31',
    NPK_00_40_40 = 'N:P:K 00-40-40',
    NPK_25_16_12 = 'N:P:K 25-16-12',
    NPK_28_28_00 = 'N:P:K 28-28-00',
    NPK_24_24_00 = 'N:P:K 24-24-00',
    NPK_20_20_00 = 'N:P:K 20-20-00',
    NPK_15_25_10 = 'N:P:K 15-25-10',
    NPK_09_27_18 = 'N:P:K 09-27-18',
    NPK_00_44_29 = 'N:P:K 00-44-29',
    NPK_16_16_16 = 'N:P:K 16-16-16',
    NPK_09_40_09 = 'N:P:K 09-40-09',
    NPK_08_05_29 = 'N:P:K 08-05-29',
    NPK_00_28_28 = 'N:P:K 00-28-28',
    NPK_00_60_20 = 'N:P:K 00-60-20',
    NPK_11_36_24 = 'N:P:K 11-36-24',
    NPK_08_16_39 = 'N:P:K 08-16-39',
    NPK_00_49_32 = 'N:P:K 00-49-32',
    NPKS_15_00_10_19 = 'N:P:K:S 15-00-10-19',
    NPK_00_16_16 = 'N:P:K 00-16-16',
    NPKMnZnS_00_15_15_15_2_5_12 = 'N:P:K:Mn:Zn:S 00-15-15-15-2.5-12',
    NPKZnMgBS_00_20_13_10_02_0_5_08 = 'N:P:K:Zn:Mg:B:S 00-20-13-10-02-0.5-08',
    NPKBMO_09_00_32_0_9_0_6 = 'N:P:K:B:MO 09-00-32-0.9-0.6',
    NPK_00_47_47 = 'N:P:K 00-47-47',
    NPK_10_09_46 = 'N:P:K 10-09-46',
    NPK_05_03_15 = 'N:P:K 05-03-15',
    NPK_18_32_00 = 'N:P:K 18-32-00',
    NPK_06_54_17 = 'N:P:K 06-54-17',
    NPKS_15_08_35_4_5 = 'N:P:K:S 15-08-35-4.5',
    NPKMgO_21_11_21_02 = 'N:P:K:Mgo 21-11-21-02',
    NPK_15_30_15 = 'N:P:K 15-30-15',
    NPKCaMgB_14_00_16_06_2_5_0_7 = 'N:P:K:Ca:Mg:B 14-00-16-06-2.5-0.7',
    NPKS_12_19_17_06 = 'N:P:K:S 12-19-17-06',
    NPKS_05_39_19_05 = 'N:P:K:S 05-39-19-05',
    NPKS_14_14_19_07 = 'N:P:K:S 14-14-19-07',
    NPKS_16_24_07_08 = 'N:P:K:S 16-24-07-08',
    NPKS_05_09_32_05 = 'N:P:K:S 05-09-32-05',
    NPKS_05_11_35_05 = 'N:P:K:S 05-11-35-05',
    NPKS_00_05_26_13 = 'N:P:K:S 00-05-26-13',
}

export enum StraightNitrogenousFertilizersType {
    AMMONIUM_SULPHATE = 'Ammonium Sulphate | N:20.5%',
    UREA = 'Urea | N:46%',
    AMMONIUM_CHLORIDE = 'Ammonium Chloride | N:25%',
    CALCIUM_AMMONIUM_NITRATE = 'Calcium Ammonium Nitrate | N:25%',
    UREA_SUPER_GRANULATED = 'Urea super granulated | N:46%',
    UREA_GRANULAR = 'Urea Granular | N:46%',
    UREA_AMMONIUM_NITRATE_LIQUID = 'Urea Ammonium Nitrate (Liquid) | N:32%',
    NEEM_COATED_UREA = 'Neem Coated Urea | N:46%',
    UREA_BRIQUETTES = 'Urea Briquettes | N:46%',
    SULPHUR_COATED_UREA = 'Sulphur Coated Urea | N:37%',
    NEEM_COATED_UREA_GRANULAR = 'Neem Coated Urea (Granular) | N:46%',
    CALCIUM_CYANAMIDE = 'Calcium Cynamide | N:19.5%',
}

export enum StraightPhosphorousFertilizersType {
    SINGLE_SUPER_PHOSPHATE_POWDERED = 'Single Super Phosphate (16% P2O5 Powdered) | AP::16%',
    SINGLE_SUPER_PHOSPHATE_GRANULATED = 'Single Super Phosphate (16% P2O5 Granulated) | AP::16%',
    TRIPLE_SUPER_PHOSPHATE = 'Triple Super Phosphate | P2O5:46%',
    ROCK_PHOSPHATE = 'Rock Phosphate | P2O5:18%',
    SUPER_PHOSPHORIC_ACID = 'Super Phosphoric Acid (70% P2O5 Liquid) | P2O5:70%',
}

export enum StraightPotassiumFertilizersType {
    POTASSIUM_CHLORIDE_MURIATE_OF_POTASH = 'Potassium Chloride (Muriate of Potash) | K2O:60%',
    POTASSIUM_SULPHATE = 'Potassium Sulphate | K2O:50%',
    POTASSIUM_SCHEONITE = 'Potassium Scheonite | K2O:23%',
    POTASSIUM_CHLORIDE_GRANULAR = 'Potassium Chloride (Muriate of Potash) (Granular) | K2O:60%',
    POTASSIUM_FROM_MOLASSES = 'Potassium derived from Molasses | K2O:14.50%',
    DIHYDRATE_POLY_HALITE = 'Dihydrate poly halite | K2O- 13.5%',
    POTASSIUM_MAGNESIUM_SULPHATE_GRANULAR = 'Potassium Magnesium Sulphate (Granular) | K2O:30%',
}

export enum StraightSulphurFertilizersType {
    SULPHUR_GRANULAR = 'Sulphur (Granular) | S:90%',
    SULPHUR_POWDER = 'Sulphur (Powder) | S:90%',
    SULPHUR_DISPERSABLE_GRANULAR = 'Sulphur (Dispersable Granule) | S:90%'
}

export enum FortifiedFertilizersType {
    BORONATED_NPK_COMPLEX_24_24_00 = 'Boronated NPK Complex 24:24:0 | NPK::24:24:00',
    ZINCATED_PHOSPHATE_SUSPENSION = 'Zincated Phosphate (Suspension) for seed treatment | TP2O5:14% & Zn:17.5%',
    BORONATED_SINGLE_SUPER_PHOSPHATE_GRANULAR = 'Boronated Single Super Phosphate (Granular) | P2O5:16%, B:0.2-0.3',
    BORONATED_NPK_COMPLEX_10_26_26 = 'Boronated NPK Complex 10:26:26 | 10:26:26',
    ZINCATED_NPK_COMPLEX_12_32_16 = 'Zincated NPK Complex 12:32:16 | 12:32:16',
    BORONATED_DIAMMONIUM_PHOSPHATE_18_46_00 = 'Boronated Diammonium Phosphate | 18:46:00',
    ZINCATED_NPK_COMPLEX_10_26_26 = "Zincated NPK Complex 10:26:26 | 10:26:26",
    BORONATED_NPK_COMPLEX_12_32_16 = "Boronated NPK Complex 12:32:16 | 12:32:16",
    BORONATED_CALCIUM_NITRATE_14_5_B = "Boronated Calcium Nitrate | B::14.5%",
    BORONATED_SSP_P2_O5_16 = "Boronated Single Super Phosphate (Powdered) |P2O5:16%, B:0.2-0.3",
    BORONATED_NITRO_PHOSPHATE_WITH_POTASH_15_15_15 = "Boronated Nitro Phosphate with Potash | 15:15:15",
    ZINCATED_DAP_18_46_00 = "Zincated DAP | 18:46:00",
    ZINCATED_SSP_16 = "Zincated SSP | AP::16%",
    ZINCATED_BENTONITE_SULPHUR_S65_ZN18 = "Zincated Bentonite Sulphur | S: 65%, Zn: 18%",
    ZINCATED_UREA_N43 = "Zincated Urea | N::43",
    ZINCATED_UREA_AMMONIUM_PHOSPHATE_28_28_00 = "Zincated Urea Ammonium Phosphate | 28:28:00",
    ZINCATED_NPK_14_35_14 = "Zincated NPK 14:35:14 | NPK:: 14:35:14",
    ZINCATED_AMMONIUM_PHOSPHATE_SULPHATE_20_20_00_13 = "Zincated Ammonium Phosphate Sulphate | 20:20:00:13",
    NP24_24_00_WITH_SULPHUR = "NP 24:24:00 fortified with Sulphur | NP::24:24:00",
    BORONATED_AMMONIUM_PHOSPHATE_SULPHATE_20_20_00 = "Boronated Ammonium Phosphate Sulphate | 20:20:00",
    NPK_14_35_14_WITH_ZN_B = "NPK 14:35:14 fortified with Zinc and Boron | NPKZnB:: 14:35:14:0.5:0.3",
    SSP_WITH_ZN_B_GRANULAR = "SSP Fortified with Zinc and Boron (Granular) | PZnB:: 16:0.5:0.2",
    BORONATED_SULPHUR_GRANULAR_80_1_2 = "Boronated Sulphur (Granular) | S: 80%, B:1.2%",
    UREA_AMMONIUM_PHOSPHATE_20_20_00_WITH13_S = "Urea Ammonium Phosphate 20:20:00 fortified with 13% Sulphur | NPKS:: 20:20:00:13%",
    ZINCATED_SSP_GRANULAR_P_ZN_16_0_5 = "Zincated SSP (Granular) | PZn:: 16:0.5",
    ELEMENTAL_SULPHUR_WITH_ZN_O_MICROGRANULE = "Elemental Sulphur fortified with Zinc Oxide in microgranule form | SZn:: 67:14",
    DIAMMONIUM_PHOSPHATE = "Diammonium Phosphate fortified with 4% Sulphur | NPS: 18:46:4",
    NPK_9_24_24 = "NPK 9:24:24 fortified with Mg, S,Zn and B | N:P:K:Mg:S:Zn:B:: 9:24:24:0.3:2.1:0.6:0.2-0.3",
    BORONATED_NP = "Boronated NP 28:28:0 | NPB 28:28:0.2",
    NPK_11_30_14 = "NPK 11:30:14 fortified with Mg, S,Zn and B | N:P:K:Mg:S:Zn:B:: 11:30:14:0.4:1.2:1.0:0.2-0.3",
    SSP_FORTIFIED = "SSP Fortified with Magnesium, Zinc and Boron (Granular) | P:Mg:Zn:B:: 16:0.5:0.5:0.2",
    AMMONIUM_PHOSPHATE_SULPHATE = "Ammonium Phosphate Sulphate (16:20:0) fortified with Magnesium | N:P:K:S:Mg:: 16:20:0:13:0.6",
    POTASH_FORTIFIED = "Potash Fortified with Silicon | K2O:Si(OH)4::18:12",
    SSP_FORTIFIED_W_ZN = "Single Super Phosphate fortified with Zinc, Iron and Boron | P:Fe:Zn:B::16:0.25:0.5:0.2",
    NPK_SI_CA_MG_1_4 = "N:P:K:Si:Ca:Mg::1.4:4:5:5:2:1.5 | N:P:K:Si:Ca:Mg::1.4:4:5:5:2:1.5",
    NPK_SI_CA_B_2_5 = "N:P:K:Si:Ca:B::2.5:1:10:5:1.5:2 | N:P:K:Si:Ca:B::2.5:1:10:5:1.5:2",
    SULPHUR_W_ZINC = "Sulphur with Zinc (Granule) | S:Zn::70:8"

}

export enum BeneficialElementFertilizersType {
    ORTHO_SILICIC_ACID_OSA_2_0_WSL = 'ORTHO SILICIC ACID(OSA)2.0% WSL | Si(OH)4 - 2.0%',
    DIATOMITE_SILICON = 'Diatomite Silicon | Si(OH)4 - 0.08%',
    SODIUM_SILICATE_LIQUID = 'Sodium Silicate (Liquid) | SiO2-23.8%',
    ORTHO_SILICIC_ACID_18_LIQUID = 'Ortho Silicic Acid (18%) Liquid | Si(OH)4 - 18.0%',
    POTASSIUM_NITRATE_WITH_IODINE = 'Potassium Nitrate With Iodine | N:P:K::13:00:45:0.1'
}

export enum CustomizedFertilizersType {
    NPK_23_00_12 = 'NPK | 23:00:12 (For Paddy Top Dressing in East Godavari and West Godavari only)',
    NPK_27_00_10 = 'NPK | 27:00:10 (For Paddy Top Dressig in Krishna and Guntur only)',
    N_P2O5_K2O_S_ZN_B_08_16_21 = 'N:P2O5:K2O:S:Zn:B | 08:16:21:0:0.5 (For Sugarcane Basal Application in Vizianagaram and Vishakhapatnam only)',
    N_P2O5_K2O_S_ZN_12_24_0_0_0_5 = 'N:P2O5:K2O:S:Zn | 12:24:0:0:0.5 (For Cotton Basal Application in Guntur and Prakasam only)',
    N_P_K_24_00_16 = 'N:P:K | 24:00:16 (For Cotton Top Dressing in Krishna, Guntur and Prakasam only)',
}

export enum ProvisionalFertilizersType {
    PHOSPHOGYPSUM = 'Phosphogypsum | S:13%',
    UREA_PHOSPHATE_FORTIFIED_WITH_CALCIUM = 'Urea Phosphate Fortified with Calcium | N:P:Ca::10:50:10',
    BORIC_ACID_FORTIFIED_WITH_MO = 'Boric Acid Fortified with Mo | B:18%, Mo:0.004',
}

export enum LiquidFertilizersType {
    NPK_8_8_8_LIQUID = 'N:P:K ::8:8:8(Liquid) (for Sugarcane Crop) |N:P:K:: 8:8:8 ',
    CALCIUM_DI_HYDROGEN_PHOSPHATE_LIQUID = 'Calcium Di hydrogen Phosphate (Liquid) | P2O5:: 22.0%',
    CHELATED_ZINC_GLYCINE = 'Chelated Zinc as Zinc-Glycine (liquid) | Zn::6.80% ',
    CHELATED_CALCIUM_GLYCINE = 'Chelated Calcium as Calcium-Glycine (liquid) | Ca::6.00%',
    CHELATED_BORON_GLYCINE = 'Chelated Boron as Boron-Glycine (liquid) | B::5.0%',
    NK_06_00_18_FORTIFIED = 'NK 06:00:18 Fortified with Calcium, Magnesium & Boron (Suspension) | N:K:Ca:Mg:B:: 06:18:05:2.0:0.5-0.8',
    NPK_11_11_08_ZN_B_FORTIFIED = 'NPK 11:11:08 Fortified with Zinc & Boron (Suspension) | N:P:K:Zn:B::11:11:08:0.7-0.5-0.7',
    CALCIUM_NITRATE_MAGNESIUM = 'Calcium Nitrate Fortified with Magnesium (Suspension) | N:Ca:Mg:: 10:15:2',
    POTASSIUM_THIOSULPHATE = 'Potassium Thiosulphate | K2O ::25%',
    CALCIUM_THIOSULPHATE = 'Calcium Thiosulphate | Ca::6.0%',
    FORTIFIED_NP_7_21_0 = 'Fortified NP(7:21:0) Liquid | N:P:K:Zn::7.0:21.0:0:0.2',
    FORTIFIED_CALCIUM_SUSPENSION = 'Fortified Calcium Suspension | Ca:B:Zn:: 21.0:0.1:1.5',
    ZINC_GLUCONATE = 'Zinc Gluconate | Zn::12%',
    UREA_AMMONIUM_SULPHATE_LIQUID = 'Urea Ammonum Sulphate (Liquid) | N:S::18.5:5.2',
}

export enum NanoFertilizersType {
    NANO_NITROGEN = 'Nano Nitrogen',
    NANO_NITROGEN_PHOSPHORUS = 'Nano Nitrogen and Phosphorus',
    NANO_PHOSPHORUS = 'Nano Phosphorus',
    NANO_ZINC = 'Nano Zinc',
    NANO_COPPER = 'Nano Copper',
}

export enum BioStimulantsType {
    HUMIC_ACID_5_POWDER = 'Humic Acid and Fulvic Acid and their derivatives | Humic Acid 5% (Powder)',
    POTASSIUM_HUMATE_49_POWDER = 'Humic Acid and Fulvic Acid and their derivatives | Potassium Humate 49% (Powder)',
    HUMATES_FULVATES_22_LIQUID = 'Humic Acid and Fulvic Acid and their derivatives | Humates and Fulvates-22% (Liquid)',
    HUMATES_12_5_LIQUID = 'Humic Acid and Fulvic Acid and their derivatives | Humates and Fulvates-22% (Liquid).',
    HUMIC_ACID_51_GRANULAR = 'Humic Acid and Fulvic Acid and their derivatives | Humic Acid 51% (Granular)',
    ASCOPHYLLUM_NODOSUM_15_LIQUID = 'Seed Weed Extract | Ascophyllum nodosum 15% (Liquid)',
    SARGASSUM_TENERRIMUM_2_GRANULAR = 'Seed Weed Extract | Sargassum tenerrimum 2% (Granular)',
    KAPPAPHYCUS_ALVAREZII_24_LIQUID = 'Seed Weed Extract | Kappaphycus alvarezii 24% (Liquid)',
    SARGASSUM_TENERRIMUM_10_LIQUID = 'Seed Weed Extract | Sargassum tenerrimum 10% (Liquid)',
    ADHATODA_VASSICA_POWDER = 'Botanical Extract | Adhatoda vassica (Powder)',
    MIXED_HUMIC_AMINO_VITAMIN = 'Mixed formulations of Biostimulants | Mixture of Humic Acid, Amino Acid, Vitamins and Bio-Chemicals (Powder)',
}

export type a2licenseGradeAndCompositionType = ManufacturingA2LicenseLabel | StraightMicroNutrientsType |
    BioFertilizersType | WaterSolubleComplexFertilizersType | NonEdibleDeOiledCakesType | OrganicFertilizersType |
    WaterSolubleMixtureFertilizersType | StraightNitrogenousFertilizersType | StraightPhosphorousFertilizersType |
    StraightPotassiumFertilizersType | StraightSulphurFertilizersType | FortifiedFertilizersType | BeneficialElementFertilizersType |
    CustomizedFertilizersType | ProvisionalFertilizersType | LiquidFertilizersType | NanoFertilizersType | BioStimulantsType


export type importGradeAndCompositionType = gradeAndCompositionType | a2licenseGradeAndCompositionType