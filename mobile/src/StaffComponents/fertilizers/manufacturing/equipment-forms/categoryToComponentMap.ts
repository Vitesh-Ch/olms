import { EquipmentReportKeys } from './config';

/**
 * Direct mapping from API response categories to equipment components
 * This eliminates the need for enum conversions and reverse mappings
 */
export const categoryToComponentMap: Record<string, EquipmentReportKeys> = {
  // F License categories - direct from API
  'NPK Granulated Mixture': 'equipNPKGranulatedReport',
  // Backward alias (if API sends this older label)
  'AP mixtures of micronutrients': 'equipMicroNutrientReport',
  
  // A2 License categories - direct from API
  'Organic Fertilizers': 'equipOrganicFertlizersReport',
  // Bio fertilizers label parity (web/mobile may differ by hyphen)
  'Bio-fertilizers': 'equipBioFertlizersReport',
  'Bio Fertilizers': 'equipBioFertlizersReport',
  'Straight Phosphorous Fertilizers': 'equipSSPReport',
  'Fortified Fertilizers': 'equipFortifiedReport',
  'Liquid Fertilizers': 'equipLiquidReport',
  'Non-edible De-oiled Cakes': 'equipNonEdibleReport',
  // Alias used elsewhere in mobile components
  'Non Edible De-oiled Cake Fertilizer': 'equipNonEdibleReport',
  'Straight Micro-Nutrients': 'equipMicroNutrientsStraightReport',
  'Straight Micro Nutrients': 'equipMicroNutrientsStraightReport',
  'Straight Nitrogenous Fertilizers': 'equipNitrogenousReport',
  'Straight Potassium Fertilizers': 'equipPotassiuReport',
  'Straight Sulphur Fertilizers': 'equipSulphurReport',
  'Beneficial Element Fertilizers': 'equipBeneficialReport',
  '100% Water-soluble Complex Fertilizers': 'equipWaterSoubleRerport',
  '100% Water-soluble Mixture Fertilizers': 'equipWaterMixtureRerport',
  
  // Biostimulant categories - direct from API
  'Humic Acid 5% (Powder)': 'equipHumicAcid5PercentPowderReport',
  'Potassium Humate 49% (Powder)': 'equipPotassiumHumate49PercentPowderReport',
  'Humates and Fulvates-22% (Liquid)': 'equipHumatesAndFulvates22PercentLiquidReport',
  'Humates (12.5%) Liquid': 'equipHumates12Point5PercentLiquidReport',
  'Humic Acid 51% (Granular)': 'equipHumicAcid51PercentGranularReport',
  'Humic Acid 6% (Liquid)': 'equipHumicAcid6PercentLiquidReport',
  'Humic Acid 1.5% (Granules)': 'equipHumicAcid15PercentGranularReport',
  'Humic acid and Fulvic acid 25.05% (Liquid)': 'equipHumicAcidAndFulvicAcid2505PercentLiquidReport',
  'Humic acid and Fulvic acid 76% (Powder)': 'equipHumicAcidAndFulvicAcid76PercentPowderReport',
  'Ascophyllum nodosum 15% (Liquid)': 'equipAscophyllumNodosum15PercentLiquidReport',
  'Sargassum tenerrimum 2% (Granular)': 'equipSargassumTenerrimum2PercentGranularReport',
  'Kappaphycus alvarezii 24% (Liquid)': 'equipKappaphycusAlvarezii24PercentLiquidReport',
  'Sargassum tenerrimum 10% (Liquid)': 'equipSargassumTenerrimum10PercentLiquidReport',
  'Ascophyllum nodosum 7% (Liquid)': 'equipAscophyllumNodosum7PercentLiquidReport',
  'Kappaphycus alvarezii 7.2% (Liquid)': 'equipKappaphycusAlvarezii7Point2PercentLiquidReport',
  'Kappaphycus alvarezii 9.5% (Liquid)': 'equipKappaphycusAlvarezii9Point5PercentLiquidReport',
  'Kappaphycus alvarezii and Sargassum swartzii in ratio of 1:1 (Liquid)': 'equipKappaphycusAlvareziiAndSargassumSwartziiLiquidReport',
  'Adhatoda vassica (Powder)': 'equipAdhatodaVassicaPowderReport',
  'Spirulina 10% (Liquid)': 'equipSpirulina10PercentLiquidReport',
  'Adhatoda vasica extract 2% (Liquid)': 'equipAdhatodaVasicaExtract2PercentLiquidReport',
  'Mixture of Humic Acid, Amino Acid, Vitamins and Bio-Chemicals (Powder)': 'equipMixtureHumicAminoVitaminsBioChemicalsPowderReport',
  'Mixture of seaweed extract and algal extract (Liquid)': 'equipMixtureSeaweedAndAlgalExtractLiquidReport',
  'Mixture of Seaweed extract; Humic and Fulvic acid, Amino acids and Vitamins (Liquid)': 'equipMixtureSeaweedHumicFulvicAminoVitaminsLiquidReport',
  'Mixture of Antioxidant and Vitamins (Powder)': 'equipMixtureAntioxidantAndVitaminsPowderReport',
  'Mixture of Humic acid and Seaweed extract (Liquid)': 'equipMixtureHumicAcidSeaweedExtractLiquidReport',
  'Mixture of Humic acid and Seaweed extract (Powder)': 'equipMixtureHumicAcidSeaweedExtractPowderReport',
  'Mixture of Humic acid and Seaweed extract (Granules)': 'equipMixtureHumicAcidSeaweedExtractGranulesReport',
  'Mixture of Botanical extract and Seaweed extract (Liquid)': 'equipMixtureBotanicalSeaweedExtractLiquidReport',
  'Protein hydrolysate 62.1% (Animal Source) (Liquid)': 'equipProteinHydrolysate62AnimalLiquidReport',
  'Protein Hydrolysates 36.04% (Animal Source) (Liquid)': 'equipProteinHydrolysate36AnimalLiquidReport',
  'Protein Hydrolysates 25% (Plant Source) (Liquid)': 'equipProteinHydrolysates25PlantLiquidReport',
  'Vinasse residue (Glutamic acid 18%) (Liquid)': 'equipVinasseResidueGlutamicAcid18LiquidReport',
  'Protein hydrolysate 16.9% (Plant Source) (Liquid)': 'equipProteinHydrolysate169PlantLiquidReport',
  'Bacterial biomass hydrolysate (Amino acids 2%) (Liquid)': 'equipBacterialBiomassHydrolysateAminoAcids2LiquidReport',
  'Protein hydrolysate 1.5 % (Plant Source) (Granules)': 'equipProteinHydrolysate15PlantGranulesReport',
  'Protein hydrolysate 62.5 % (Animal Source) (Liquid)': 'equipProteinHydrolysate625AnimalLiquidReport',
  'Protein hydrolysate (Amino acids 10 %) (Plant Source) (Liquid)': 'equipProteinHydrolysate10PlantLiquidReport',
  'Protein hydrolysate (Amino acids 5 %) (Plant Source) (Powder)': 'equipProteinHydrolysate5PlantPowderReport',
  'Protein hydrolysate (Amino acids 20 %) (Plant Source) (Liquid)': 'equipProteinHydrolysate20PlantLiquidReport',
  'Protein hydrolysate 27% (Plant Source) (Powder)': 'equipProteinHydrolysate27PlantPowderReport',
  'Lipo-chitooligosaccharides from Escherichia coli (Liquid)': 'equipLipoChitooligosaccharidesEColiLiquidReport',
  'Lipase from Saccharomyces cerevisiae (Powder)': 'equipLipaseSaccharomycesCerevisiaePowderReport',
  'Microbial cell (Methylococcus capsulatus): 1 x 109 cfu/g (Powder)': 'equipMicrobialCellMethylococcusCapsulatusPowderReport',
  'Microbial Consortium 1 x 107 cfu/g': 'equipMicrobialConsortium107PowderReport',
  '2- Bromo- (l H)- Indole- 3 Carboxaldehyde 1ppm (Liquid)': 'equip2BromoIndole3Carboxaldehyde1ppmLiquidReport',
  
  // Generic categories that use default equipment forms
  'Amino Acid Liquid': 'equipAminoAcidLiquidReport',
  'Amino Acid Powder': 'equipAminoAcidPowderReport',
  'Amino Acid Granules': 'equipAminoAcidGranulesReport',
  'Vitamin Liquid': 'equipVitaminLiquidReport',
  'Vitamin Powder': 'equipVitaminPowderReport',
  'Vitamin Granules': 'equipVitaminGranulesReport',
  'Enzyme Liquid': 'equipEnzymeLiquidReport',
  'Enzyme Powder': 'equipEnzymePowderReport',
  'Enzyme Granules': 'equipEnzymeGranulesReport',
  'Bio Chemical Liquid': 'equipBioChemicalLiquidReport',
  'Bio Chemical Powder': 'equipBioChemicalPowderReport',
  'Bio Chemical Granules': 'equipBioChemicalGranulesReport',
  'Antioxidant Liquid': 'equipAntioxidantLiquidReport',
  'Antioxidant Powder': 'equipAntioxidantPowderReport',
  'Antioxidant Granules': 'equipAntioxidantGranulesReport',
  'Microbial Liquid': 'equipMicrobialLiquidReport',
  'Microbial Powder': 'equipMicrobialPowderReport',
  'Microbial Granules': 'equipMicrobialGranulesReport',
};

/**
 * Get equipment component for a given category
 * @param category - The category string from API response
 * @returns EquipmentReportKeys or null if not found
 */
export const getEquipmentComponent = (category: string): EquipmentReportKeys | null => {
  return categoryToComponentMap[category] || null;
};

/**
 * Check if a category has a specific equipment component
 * @param category - The category string from API response
 * @returns boolean
 */
export const hasEquipmentComponent = (category: string): boolean => {
  return category in categoryToComponentMap;
};
