import { Document } from '../../document/document.interface';

export interface FandA2EquipmentInspectionReport {
  equipMicroNutrientReport?: EquipMicroNutrientReport;
  equipNPKGranulatedReport?: EquipNPKGranulatedReport;
  equipBioFertlizersReport?: EquipBioFertlizersReport;
  equipOrganicFertlizersReport?: EquipOrganicFertlizersReport;
  equipSSPReport?: EquipSSPReport;
  equipMicroNutrientsStraightReport?: EquipMicroNutrientStraightReport;
  equipPotassiuReport?: EquipPotassiumReport;
  equipNonEdibleReport?: EquipOrganicFertlizersReport;
  equipWaterSoubleRerport?: EquipPotassiumReport;
  equipWaterMixtureRerport?: EquipPotassiumReport;
  equipBeneficialReport?: EquipBeneficialReport;
  equipNitrogenousReport?: EquipPotassiumReport;
  equipSulphurReport?: EquipSulphurReport;
  equipFortifiedReport?: EquipFortifiedReport;
  equipLiquidReport?: EquipFortifiedReport;
  equipHumicAcid5PercentPowderReport?: EquipHumicAcid5PercentPowderReport; // Added new field
  equipPotassiumHumate49PercentPowderReport?: EquipPotassiumHumate49PercentPowderReport;
  equipHumatesAndFulvates22PercentLiquidReport?: EquipHumatesAndFulvates22PercentLiquidReport;
  equipHumates12Point5PercentLiquidReport?: EquipHumates12Point5PercentLiquidReport;
  equipHumicAcid51PercentGranularReport?: EquipHumicAcid51PercentGranularReport;
  equipHumicAcid6PercentLiquidReport?: EquipHumicAcid6PercentLiquidReport;
  equipHumicAcid15PercentGranularReport?: EquipHumicAcid15PercentGranularReport; // Added new field
  equipHumicAcidAndFulvicAcid2505PercentLiquidReport?: EquipHumicAcidAndFulvicAcid2505PercentLiquidReport; // Added new field
  equipHumicAcidAndFulvicAcid76PercentPowderReport?: EquipHumicAcidAndFulvicAcid76PercentPowderReport; // Added new field
  equipAscophyllumNodosum15PercentLiquidReport?: EquipAscophyllumNodosum15PercentLiquidReport; // Added new field
  equipSargassumTenerrimum2PercentGranularReport?:EquipSargassumTenerrimum2PercentGranularReport;
  equipKappaphycusAlvarezii24PercentLiquidReport?: EquipKappaphycusAlvarezii24PercentLiquidReport; // Added new field
  equipSargassumTenerrimum10PercentLiquidReport?: EquipSargassumTenerrimum10PercentLiquidReport;
  equipAscophyllumNodosum7PercentLiquidReport?: EquipAscophyllumNodosum7PercentLiquidReport;
  equipKappaphycusAlvarezii7Point2PercentLiquidReport?: EquipKappaphycusAlvarezii7Point2PercentLiquidReport;
  equipKappaphycusAlvarezii9Point5PercentLiquidReport?: EquipKappaphycusAlvarezii9Point5PercentLiquidReport;
  equipKappaphycusAlvareziiAndSargassumSwartziiLiquidReport?: EquipKappaphycusAlvareziiAndSargassumSwartziiLiquidReport;
  equipAdhatodaVassicaPowderReport?: EquipAdhatodaVassicaPowderReport;
  equipSpirulina10PercentLiquidReport?: EquipSpirulina10PercentLiquidReport;
  equipAdhatodaVasicaExtract2PercentLiquidReport?: EquipAdhatodaVasicaExtract2PercentLiquidReport;
  equipMixtureHumicAminoVitaminsBioChemicalsPowderReport?: EquipMixtureHumicAminoVitaminsBioChemicalsPowderReport;
  equipMixtureSeaweedAndAlgalExtractLiquidReport?: EquipMixtureSeaweedAndAlgalExtractLiquidReport;
  equipMixtureSeaweedHumicFulvicAminoVitaminsLiquidReport?: EquipMixtureSeaweedHumicFulvicAminoVitaminsLiquidReport;
  equipMixtureAntioxidantAndVitaminsPowderReport?: EquipMixtureAntioxidantAndVitaminsPowderReport;
  equipMixtureHumicAcidSeaweedExtractLiquidReport?: EquipMixtureHumicAcidSeaweedExtractLiquidReport;
  equipMixtureHumicAcidSeaweedExtractPowderReport?: EquipMixtureHumicAcidSeaweedExtractPowderReport;
  equipMixtureHumicAcidSeaweedExtractGranulesReport?: EquipMixtureHumicAcidSeaweedExtractGranulesReport;
  equipMixtureBotanicalSeaweedExtractLiquidReport?: EquipMixtureBotanicalSeaweedExtractLiquidReport;
  equipProteinHydrolysate62AnimalLiquidReport?: EquipProteinHydrolysate62AnimalLiquidReport;
  equipProteinHydrolysate36AnimalLiquidReport?: EquipProteinHydrolysate36AnimalLiquidReport;
  equipProteinHydrolysates25PlantLiquidReport?: EquipProteinHydrolysates25PlantLiquidReport;
  equipVinasseResidueGlutamicAcid18LiquidReport?: EquipVinasseResidueGlutamicAcid18LiquidReport;
  equipProteinHydrolysate169PlantLiquidReport?: EquipProteinHydrolysate169PlantLiquidReport;
  equipBacterialBiomassHydrolysateAminoAcids2LiquidReport?: EquipBacterialBiomassHydrolysateAminoAcids2LiquidReport;
  equipProteinHydrolysate15PlantGranulesReport?: EquipProteinHydrolysate15PlantGranulesReport;
  equipProteinHydrolysate625AnimalLiquidReport?: EquipProteinHydrolysate625AnimalLiquidReport;
  equipProteinHydrolysate10PlantLiquidReport?: EquipProteinHydrolysate10PlantLiquidReport;
  equipProteinHydrolysate5PlantPowderReport?: EquipProteinHydrolysate5PlantPowderReport;
  equipProteinHydrolysate20PlantLiquidReport?: EquipProteinHydrolysate20PlantLiquidReport;
  equipProteinHydrolysate27PlantPowderReport?: EquipProteinHydrolysate27PlantPowderReport;
  equipLipoChitooligosaccharidesEColiLiquidReport?: EquipLipoChitooligosaccharidesEColiLiquidReport;
  equipLipaseSaccharomycesCerevisiaePowderReport?: EquipLipaseSaccharomycesCerevisiaePowderReport;
  equipMicrobialCellMethylococcusCapsulatusPowderReport?: EquipMicrobialCellMethylococcusCapsulatusPowderReport;
  equipMicrobialConsortium107PowderReport?: EquipMicrobialConsortium107PowderReport;
  equip2BromoIndole3Carboxaldehyde1ppmLiquidReport?: Equip2BromoIndole3Carboxaldehyde1ppmLiquidReport;
}

export interface EquipMicroNutrientReport {
  id?: string;
  atomicAbsorption: EquipmentCardData;
  spectrophotometer: EquipmentCardData;
  phMeter: EquipmentCardData;
  analyticalBalance: EquipmentCardData;
  deionizer: EquipmentCardData;
  waterPlant: EquipmentCardData;
  routineEquipment: EquipmentCardData;
  image1?: Document;
  image2?: Document;
  isSigned?: boolean;
}

export interface EquipNPKGranulatedReport {
  id?: string;
  analyticalBalance: EquipmentCardData;
  chemicalBalance: EquipmentCardData;
  oven: EquipmentCardData;
  muffleFurnace: EquipmentCardData;
  hotPlates: EquipmentCardData;
  vacuumPump: EquipmentCardData;
  heatingMantle: EquipmentCardData;
  sampleGrinder: EquipmentCardData;
  distillationUnit: EquipmentCardData;
  cumShaker: EquipmentCardData;
  deionizer: EquipmentCardData;
  distillationPlant: EquipmentCardData;
  refrigerator: EquipmentCardData;
  routineEquipment: EquipmentCardData;
  image1?: Document;
  image2?: Document;
  isSigned?: boolean;
}

export interface EquipBioFertlizersReport {
  id?: string;
  hotAirOven: EquipmentCardData;
  autoClave: EquipmentCardData;
  bodIncubator: EquipmentCardData;
  phMeter: EquipmentCardData;
  laminarAirflow: EquipmentCardData;
  incubatorShaker: EquipmentCardData;
  countingDevice: EquipmentCardData;
  waterBath: EquipmentCardData;
  electronicBlance: EquipmentCardData;
  distillationUnit: EquipmentCardData;
  digestionUnit: EquipmentCardData;
  distillationAssembly: EquipmentCardData;
  standardIsSieve: EquipmentCardData;
  spectrophotometer: EquipmentCardData;
  microScope: EquipmentCardData;
  falmePhotometer: EquipmentCardData;
  rotaryShaker: EquipmentCardData;
  vacuumDevice: EquipmentCardData;
  vacuumPump: EquipmentCardData;
  earthenPost: EquipmentCardData;
  cabinetForSamples: EquipmentCardData;
  vacuumDryer: EquipmentCardData;
  isSigned?: boolean;
}

export interface EquipOrganicFertlizersReport {
  id?: string;
  hotAirOven: EquipmentCardData;
  rotaryShaker: EquipmentCardData;
  vacuumFiltration: EquipmentCardData;
  vacuumPump: EquipmentCardData;
  phMeter: EquipmentCardData;
  weighingBalance: EquipmentCardData;
  conductivityMeter: EquipmentCardData;
  flamePhotometer: EquipmentCardData;
  spectrophotometer: EquipmentCardData;
  muffleFurnace: EquipmentCardData;
  cumStirrer: EquipmentCardData;
  atomicAbsorption: EquipmentCardData;
  assemblyForAAS: EquipmentCardData;
  digestionUnit: EquipmentCardData;
  distillationAssembly: EquipmentCardData;
  exhaustFacility: EquipmentCardData;
  refluxing: EquipmentCardData;
  isSigned?: boolean;
}

export interface EquipSSPReport {
  id?: string;
  analyticalBalance: EquipmentCardData;
  phMeter: EquipmentCardData;
  sieveShaker: EquipmentCardData;
  oven: EquipmentCardData;
  muffleFurnace: EquipmentCardData;
  vacuumPump: EquipmentCardData;
  hotPlates: EquipmentCardData;
  deionizer: EquipmentCardData;
  sampleGrinder: EquipmentCardData;
  magneticStirrer: EquipmentCardData;
  routineEquip: EquipmentCardData;
  isSigned?: boolean;
}

export interface EquipMicroNutrientStraightReport {
  id?: string;
  // hotAirOven: EquipmentCardData;
  spectrophotometer: EquipmentCardData;
  phMeter: EquipmentCardData;
  analyticalBalance: EquipmentCardData;
  deionizer: EquipmentCardData;
  distillationPlant: EquipmentCardData;
  routineEquipment: EquipmentCardData;
  isSigned?: boolean;
}

export interface EquipPotassiumReport {
  id?: string;
  analyticalBalance: EquipmentCardData;
  chemicalBalance: EquipmentCardData;
  oven: EquipmentCardData;
  muffleFurncace: EquipmentCardData;
  hotPlates: EquipmentCardData;
  vacuumPump: EquipmentCardData;
  heatingMentle: EquipmentCardData;
  sampleGrinder: EquipmentCardData;
  distillationUnit: EquipmentCardData;
  cumDistillation: EquipmentCardData;
  deionizer: EquipmentCardData;
  distillationPlant: EquipmentCardData;
  refrigerator: EquipmentCardData;
  routineEquipments: EquipmentCardData;
  isSigned?: boolean;
}

export interface EquipBeneficialReport {
  id?: string;
  spectrophotometer: EquipmentCardData;
  phMeter: EquipmentCardData;
  analyticalBalance: EquipmentCardData;
  deionizer: EquipmentCardData;
  distillationPlant: EquipmentCardData;
  otherRoutine: EquipmentCardData;
  isSigned?: boolean;
}

export interface EquipSulphurReport {
  id?: string;
  analyticalBalance: EquipmentCardData;
  phMeter: EquipmentCardData;
  sieveShaker: EquipmentCardData;
  oven: EquipmentCardData;
  muffleFurnace: EquipmentCardData;
  vacuumPump: EquipmentCardData;
  hotPlates: EquipmentCardData;
  deionizer: EquipmentCardData;
  sampleGrinder: EquipmentCardData;
  waterDistillationPlate: EquipmentCardData;
  magneticStirrer: EquipmentCardData;
  routineEquip: EquipmentCardData;
  isSigned?: boolean;
}

export interface EquipFortifiedReport {
  id?: string;
  atomicAbsorption: EquipmentCardData;
  spectrophotometer: EquipmentCardData;
  phMeter: EquipmentCardData;
  analyticalBalance: EquipmentCardData;
  deionizer: EquipmentCardData;
  distillationPlant: EquipmentCardData;
  sieveShaker: EquipmentCardData;
  routineEquipment: EquipmentCardData;
  isSigned?: boolean;
}
export interface EquipHumicAcid5PercentPowderReport {
  id?: string;
  rotaryShaker: EquipmentCardData;
  pHMeter: EquipmentCardData;
  pycnometer: EquipmentCardData;
  analyticalBalance: EquipmentCardData;
  dryingOven: EquipmentCardData;
  highSpeedCentrifuge: EquipmentCardData;
  rotaryEvaporator: EquipmentCardData;
  spectrophotometer: EquipmentCardData;
  peristalticPump: EquipmentCardData;
  muffleFurnace: EquipmentCardData;
  rotatingShakingMixer: EquipmentCardData;
  dessicator: EquipmentCardData;
  isSigned?: boolean;
}

export interface EquipPotassiumHumate49PercentPowderReport {
  id?: string;
  rotaryShaker: EquipmentCardData;
  pHMeter: EquipmentCardData;
  analyticalBalance: EquipmentCardData;
  dryingOven: EquipmentCardData;
  highSpeedCentrifuge: EquipmentCardData;
  rotaryEvaporator: EquipmentCardData;
  spectrophotometer: EquipmentCardData;
  peristalticPump: EquipmentCardData;
  muffleFurnace: EquipmentCardData;
  rotatingShakingMixer: EquipmentCardData;
  dessicator: EquipmentCardData;
  isSigned?: boolean;
}

export interface EquipHumatesAndFulvates22PercentLiquidReport {
  id?: string;
  rotaryShaker: EquipmentCardData;
  pHMeter: EquipmentCardData;
  pycnometer: EquipmentCardData;
  analyticalBalance: EquipmentCardData;
  dryingOven: EquipmentCardData;
  highSpeedCentrifuge: EquipmentCardData;
  rotaryEvaporator: EquipmentCardData;
  spectrophotometer: EquipmentCardData;
  peristalticPump: EquipmentCardData;
  muffleFurnace: EquipmentCardData;
  rotatingShakingMixer: EquipmentCardData;
  dessicator: EquipmentCardData;
  isSigned?: boolean;
}
export interface EquipHumates12Point5PercentLiquidReport {
  id?: string;
  rotaryShaker: EquipmentCardData;
  pHMeter: EquipmentCardData;
  pycnometer: EquipmentCardData;
  analyticalBalance: EquipmentCardData;
  dryingOven: EquipmentCardData;
  highSpeedCentrifuge: EquipmentCardData;
  rotaryEvaporator: EquipmentCardData;
  spectrophotometer: EquipmentCardData;
  peristalticPump: EquipmentCardData;
  muffleFurnace: EquipmentCardData;
  rotatingShakingMixer: EquipmentCardData;
  dessicator: EquipmentCardData;
  isSigned?: boolean;
}
export interface EquipHumicAcid51PercentGranularReport {
  id?: string;
  rotaryShaker: EquipmentCardData;
  pHMeter: EquipmentCardData;
  weighingBalance: EquipmentCardData;
  hotAirOven: EquipmentCardData;
  highSpeedCentrifuge: EquipmentCardData;
  rotaryEvaporator: EquipmentCardData;
  spectrophotometer: EquipmentCardData;
  peristalticPump: EquipmentCardData;
  muffleFurnace: EquipmentCardData;
  rotatingShakingMixer: EquipmentCardData;
  dessicator: EquipmentCardData;
  isSigned?: boolean;
}
export interface EquipHumicAcid6PercentLiquidReport {
  id?: string;
  rotaryShaker: EquipmentCardData;
  pHMeter: EquipmentCardData;
  pycnometer: EquipmentCardData;
  analyticalBalance: EquipmentCardData;
  rotaryEvaporator: EquipmentCardData;
  magneticStirrer: EquipmentCardData;
  waterBath: EquipmentCardData;
  whatmanGrade934AHRTUGlassMicrofiberFilters: EquipmentCardData;
  dryingOven: EquipmentCardData;
  highSpeedCentrifuge: EquipmentCardData;
  spectrophotometer: EquipmentCardData;
  peristalticPump: EquipmentCardData;
  muffleFurnace: EquipmentCardData;
  rotatingShakingMixer: EquipmentCardData;
  dessicator: EquipmentCardData;
  isSigned?: boolean;
}
export interface EquipHumicAcid15PercentGranularReport {
  id?: string;
  rotaryShaker: EquipmentCardData;
  pHMeter: EquipmentCardData;
  hotAirOven: EquipmentCardData;
  analyticalBalance: EquipmentCardData;
  rotaryEvaporatorOrHotAirOvenOrHotPlate: EquipmentCardData;
  magneticStirrerWithTemperatureControl: EquipmentCardData;
  whatmanGrade934AHRTUGlassMicrofiberFilters: EquipmentCardData;
  muffleFurnace: EquipmentCardData;
  dryingOven: EquipmentCardData;
  highSpeedCentrifuge: EquipmentCardData;
  spectrophotometer: EquipmentCardData;
  peristalticPump: EquipmentCardData;
  rotatingShakingMixer: EquipmentCardData;
  dessicator: EquipmentCardData;
  isSigned?: boolean;
}

export interface EquipHumicAcidAndFulvicAcid2505PercentLiquidReport {
  id?: string;
  rotaryShaker: EquipmentCardData;
  pHMeter: EquipmentCardData;
  hotAirOven: EquipmentCardData;
  analyticalBalance: EquipmentCardData;
  rotaryEvaporator: EquipmentCardData;
  magneticStirrer: EquipmentCardData;
  waterBath: EquipmentCardData;
  whatmanGrade934AHRTUGlassMicrofiberFilters: EquipmentCardData;
  muffleFurnace: EquipmentCardData;
  highSpeedCentrifuge: EquipmentCardData;
  spectrophotometer: EquipmentCardData;
  peristalticPump: EquipmentCardData;
  rotatingShakingMixer: EquipmentCardData;
  dessicator: EquipmentCardData;
  isSigned?: boolean;
}
export interface EquipHumicAcidAndFulvicAcid76PercentPowderReport {
  id?: string;
  rotaryShaker: EquipmentCardData;
  pHMeter: EquipmentCardData;
  hotAirOven: EquipmentCardData;
  analyticalBalance: EquipmentCardData;
  rotaryEvaporator: EquipmentCardData;
  magneticStirrer: EquipmentCardData;
  waterBath: EquipmentCardData;
  whatmanGrade934AHRTUGlassMicrofiberFilters: EquipmentCardData;
  highSpeedCentrifuge: EquipmentCardData;
  spectrophotometer: EquipmentCardData;
  peristalticPump: EquipmentCardData;
  muffleFurnace: EquipmentCardData;
  dessicator: EquipmentCardData;
  isSigned?: boolean;
}
export interface EquipAscophyllumNodosum15PercentLiquidReport {
  id?: string;
  rotaryShaker: EquipmentCardData;
  pHMeter: EquipmentCardData;
  pycnometer: EquipmentCardData;
  muffleFurnace: EquipmentCardData;
  hplcridSystem: EquipmentCardData;
  analyticalBalance: EquipmentCardData;
  highSpeedCentrifuge: EquipmentCardData;
  syringeFilter045: EquipmentCardData;
  refractiveIndexMeter: EquipmentCardData;
  onlineVaccuumDegasser: EquipmentCardData;
  quarternaryPump: EquipmentCardData;
  vortexMixer: EquipmentCardData;
  sonicator: EquipmentCardData;
  isSigned?: boolean;
}
export interface EquipSargassumTenerrimum2PercentGranularReport {
  id?: string;
  rotaryShaker: EquipmentCardData;
  pHMeter: EquipmentCardData;
  hotAirOven: EquipmentCardData;
  hplcridSystem: EquipmentCardData;
  analyticalBalance: EquipmentCardData;
  highSpeedCentrifuge: EquipmentCardData;
  syringeFilter045: EquipmentCardData;
  isSigned?: boolean;
}
export interface EquipKappaphycusAlvarezii24PercentLiquidReport {
  id?: string;
  rotaryShaker: EquipmentCardData;
  pHMeter: EquipmentCardData;
  spectrophotometer: EquipmentCardData;
  fumeHood: EquipmentCardData;
  analyticalBalance: EquipmentCardData;
  isSigned?: boolean;
}
export interface EquipSargassumTenerrimum10PercentLiquidReport {
  id?: string;
  rotaryShaker: EquipmentCardData;
  pHMeter: EquipmentCardData;
  muffleFurnace: EquipmentCardData;
  hplcRIDSystem: EquipmentCardData;
  analyticalBalance: EquipmentCardData;
  highSpeedCentrifuge: EquipmentCardData;
  syringeFilter045: EquipmentCardData;
  isSigned?: boolean;
}
export interface EquipAscophyllumNodosum7PercentLiquidReport {
  id?: string;
  rotaryShaker: EquipmentCardData;
  pHMeter: EquipmentCardData;
  muffleFurnace: EquipmentCardData;
  rotaryEvaporatorOrHotAirOvenOrHotPlate: EquipmentCardData;
  analyticalBalance: EquipmentCardData;
  vortexMixer: EquipmentCardData;
  hplcRIDSystem: EquipmentCardData;
  highSpeedCentrifuge: EquipmentCardData;
  syringeFilter045: EquipmentCardData;
  isSigned?: boolean;
}
export interface EquipKappaphycusAlvarezii7Point2PercentLiquidReport {
  id?: string;
  rotaryShaker: EquipmentCardData;
  pHMeter: EquipmentCardData;
  pycnometer: EquipmentCardData;
  analyticalBalance: EquipmentCardData;
  rotaryEvaporatorOrHotAirOvenOrHotPlate: EquipmentCardData;
  magneticStirrerWithTempControl: EquipmentCardData;
  constantTempWaterBath: EquipmentCardData;
  whatman934AHFilter: EquipmentCardData;
  muffleFurnace: EquipmentCardData;
  vortexMixer: EquipmentCardData;
  spectrophotometer: EquipmentCardData;
  isSigned?: boolean;
}
export interface EquipKappaphycusAlvarezii9Point5PercentLiquidReport {
  id?: string;
  rotaryShaker: EquipmentCardData;
  pHMeter: EquipmentCardData;
  pycnometer: EquipmentCardData;
  analyticalBalance: EquipmentCardData;
  rotaryEvaporatorOrHotAirOvenOrHotPlate: EquipmentCardData;
  magneticStirrerWithTempControl: EquipmentCardData;
  constantTempWaterBath: EquipmentCardData;
  whatman934AHFilter: EquipmentCardData;
  muffleFurnace: EquipmentCardData;
  vortexMixer: EquipmentCardData;
  spectrophotometer: EquipmentCardData;
  isSigned?: boolean;
}
export interface EquipKappaphycusAlvareziiAndSargassumSwartziiLiquidReport {
  id?: string;
  rotaryShaker: EquipmentCardData;
  pHMeter: EquipmentCardData;
  pycnometer: EquipmentCardData;
  analyticalBalance: EquipmentCardData;
  rotaryEvaporatorOrHotAirOvenOrHotPlate: EquipmentCardData;
  magneticStirrerWithTempControl: EquipmentCardData;
  constantTempWaterBath: EquipmentCardData;
  whatman934AHFilter: EquipmentCardData;
  muffleFurnace: EquipmentCardData;
  vortexMixer: EquipmentCardData;
  hplcRIDSystem: EquipmentCardData;
  highSpeedCentrifuge: EquipmentCardData;
  syringeFilter045: EquipmentCardData;
  isSigned?: boolean;
}
export interface EquipAdhatodaVassicaPowderReport {
  id?: string;
  rotaryShaker: EquipmentCardData;
  pHMeter: EquipmentCardData;
  hplc: EquipmentCardData;
  uvDetector: EquipmentCardData;
  microBalance: EquipmentCardData;
  analyticalBalance: EquipmentCardData;
  sonicator: EquipmentCardData;
  isSigned?: boolean;
}
export interface EquipSpirulina10PercentLiquidReport {
  id?: string;
  rotaryShaker: EquipmentCardData;
  pHMeter: EquipmentCardData;
  pycnometer: EquipmentCardData;
  analyticalBalance: EquipmentCardData;
  rotaryEvaporatorOrHotAirOvenOrHotPlate: EquipmentCardData;
  magneticStirrerWithTempControl: EquipmentCardData;
  constantTempWaterBath: EquipmentCardData;
  whatman934AHFilter: EquipmentCardData;
  waterBath: EquipmentCardData;
  spectrophotometer: EquipmentCardData;
  automaticPipetters: EquipmentCardData;
  timer: EquipmentCardData;
  isSigned?: boolean;
}
export interface EquipAdhatodaVasicaExtract2PercentLiquidReport {
  id?: string;
  rotaryShaker: EquipmentCardData;
  pHMeter: EquipmentCardData;
  pycnometer: EquipmentCardData;
  analyticalBalance: EquipmentCardData;
  rotaryEvaporatorOrHotAirOvenOrHotPlate: EquipmentCardData;
  magneticStirrerWithTempControl: EquipmentCardData;
  constantTempWaterBath: EquipmentCardData;
  whatman934AHFilter: EquipmentCardData;
  hplc: EquipmentCardData;
  uvDetector: EquipmentCardData;
  microBalance: EquipmentCardData;
  sonicator: EquipmentCardData;
  isSigned?: boolean;
}
export interface EquipMixtureHumicAminoVitaminsBioChemicalsPowderReport {
  id?: string;
  rotaryShaker: EquipmentCardData;
  pHMeter: EquipmentCardData;
  muffleFurnace: EquipmentCardData;
  analyticalBalance: EquipmentCardData;
  dryingOven: EquipmentCardData;
  highSpeedCentrifuge: EquipmentCardData;
  rotaryEvaporator: EquipmentCardData;
  spectrophotometer: EquipmentCardData;
  peristalticPump: EquipmentCardData;
  rotatingShakingMixer: EquipmentCardData;
  dessicator: EquipmentCardData;
  uhplcSystemWithFLD: EquipmentCardData;
  adjustableMicropipettes: EquipmentCardData;
  vortexMixer: EquipmentCardData;
  heatingBlock: EquipmentCardData;
  laboratoryOven: EquipmentCardData;
  hplcWithAminoColumn: EquipmentCardData;
  elsdDetector: EquipmentCardData;
  syringeFilter022: EquipmentCardData;
  uvDetector: EquipmentCardData;
  isSigned?: boolean;
}
export interface EquipMixtureSeaweedAndAlgalExtractLiquidReport {
  id?: string;
  rotaryShaker: EquipmentCardData;
  pHMeter: EquipmentCardData;
  pycnometer: EquipmentCardData;
  analyticalBalance: EquipmentCardData;
  rotaryEvaporatorOrHotAirOvenOrHotPlate: EquipmentCardData;
  magneticStirrerWithTempControl: EquipmentCardData;
  constantTempWaterBath: EquipmentCardData;
  whatman934AHFilter: EquipmentCardData;
  muffleFurnace: EquipmentCardData;
  vortexMixer: EquipmentCardData;
  hplcRIDSystem: EquipmentCardData;
  highSpeedCentrifuge: EquipmentCardData;
  syringeFilter045: EquipmentCardData;
  waterBathOrDryBlockThermostat: EquipmentCardData;
  spectrophotometer: EquipmentCardData;
  centrifuge: EquipmentCardData;
  isSigned?: boolean;
}
export interface EquipMixtureSeaweedHumicFulvicAminoVitaminsLiquidReport {
  id?: string;
  rotaryShaker: EquipmentCardData;
  pHMeter: EquipmentCardData;
  pycnometer: EquipmentCardData;
  analyticalBalance: EquipmentCardData;
  rotaryEvaporatorOrHotAirOvenOrHotPlate: EquipmentCardData;
  magneticStirrerWithTempControl: EquipmentCardData;
  constantTempWaterBath: EquipmentCardData;
  whatman934AHFilter: EquipmentCardData;
  rotaryEvaporatorOrHotAirOvenOrHotPlate2: EquipmentCardData;
  vortexMixer: EquipmentCardData;
  hplcRIDSystem: EquipmentCardData;
  highSpeedCentrifuge: EquipmentCardData;
  syringeFilter045: EquipmentCardData;
  dryingOven: EquipmentCardData;
  spectrophotometer: EquipmentCardData;
  peristalticPump: EquipmentCardData;
  muffleFurnace: EquipmentCardData;
  rotatingShakingMixer: EquipmentCardData;
  dessicator: EquipmentCardData;
  uhplcSystemWithFLD: EquipmentCardData;
  chromatographyColumnC18_3_9x150_4u: EquipmentCardData;
  adjustableMicropipettes: EquipmentCardData;
  heatingBlock: EquipmentCardData;
  chromatographyColumnC18_250x4_6mm_5u: EquipmentCardData;
  uvDetector: EquipmentCardData;
  syringeFilter022: EquipmentCardData;
  isSigned?: boolean;
}
export interface EquipMixtureAntioxidantAndVitaminsPowderReport {
  id?: string;
  rotaryShaker: EquipmentCardData;
  pHMeter: EquipmentCardData;
  hotAirOven: EquipmentCardData;
  analyticalBalance: EquipmentCardData;
  rotaryEvaporatorOrHotAirOvenOrHotPlate: EquipmentCardData;
  magneticStirrerWithTempControl: EquipmentCardData;
  constantTempWaterBath: EquipmentCardData;
  whatman934AHFilter: EquipmentCardData;
  muffleFurnace: EquipmentCardData;
  chromatographyColumnC18_250x4_6mm_5u: EquipmentCardData;
  uvDetector: EquipmentCardData;
  syringeFilter022: EquipmentCardData;
  reversePhaseLC18Column: EquipmentCardData;
  sonicator: EquipmentCardData;
  vacuumFiltrationAssembly: EquipmentCardData;
  micropipettes: EquipmentCardData;
  isSigned?: boolean;
}
export interface EquipMixtureHumicAcidSeaweedExtractLiquidReport {
  id?: string;
  rotaryShaker: EquipmentCardData;
  pHMeter: EquipmentCardData;
  pycnometer: EquipmentCardData;
  analyticalBalance: EquipmentCardData;
  rotaryEvaporatorOrHotAirOvenOrHotPlate: EquipmentCardData;
  magneticStirrerWithTempControl: EquipmentCardData;
  constantTempWaterBath: EquipmentCardData;
  whatman934AHFilter: EquipmentCardData;
  muffleFurnace: EquipmentCardData;
  vortexMixer: EquipmentCardData;
  hplcRIDSystem: EquipmentCardData;
  highSpeedCentrifuge: EquipmentCardData;
  syringeFilter045: EquipmentCardData;
  dryingOven: EquipmentCardData;
  spectrophotometer: EquipmentCardData;
  peristalticPump: EquipmentCardData;
  rotatingShakingMixer: EquipmentCardData;
  dessicator: EquipmentCardData;
  spectrophotometer2: EquipmentCardData; // duplicate Spectrophotometer
  isSigned?: boolean;
}
export interface EquipMixtureHumicAcidSeaweedExtractPowderReport {
  id?: string;
  rotaryShaker: EquipmentCardData;
  pHMeter: EquipmentCardData;
  hotAirOven: EquipmentCardData;
  analyticalBalance: EquipmentCardData;
  rotaryEvaporatorOrHotAirOvenOrHotPlate: EquipmentCardData;
  magneticStirrerWithTempControl: EquipmentCardData;
  constantTempWaterBath: EquipmentCardData;
  whatman934AHFilter: EquipmentCardData;
  muffleFurnace: EquipmentCardData;
  hplcRIDSystem: EquipmentCardData;
  analyticalBalance2: EquipmentCardData; // duplicate Analytical Balance
  highSpeedCentrifuge: EquipmentCardData;
  syringeFilter045: EquipmentCardData;
  spectrophotometer: EquipmentCardData;
  peristalticPump: EquipmentCardData;
  rotatingShakingMixer: EquipmentCardData;
  dessicator: EquipmentCardData;
  isSigned?: boolean;
}
export interface EquipMixtureHumicAcidSeaweedExtractGranulesReport {
  id?: string;
  rotaryShaker: EquipmentCardData;
  pHMeter: EquipmentCardData;
  analyticalBalance: EquipmentCardData;
  hotAirOven: EquipmentCardData;
  muffleFurnace: EquipmentCardData;
  hplcRIDSystem: EquipmentCardData;
  highSpeedCentrifuge: EquipmentCardData;
  syringeFilter045: EquipmentCardData;
  highSpeedCentrifuge2: EquipmentCardData; // duplicate entry
  rotaryEvaporator: EquipmentCardData;
  spectrophotometer: EquipmentCardData;
  peristalticPump: EquipmentCardData;
  rotatingShakingMixer: EquipmentCardData;
  dessicator: EquipmentCardData;
  waterBathOrDryBlockThermostat: EquipmentCardData;
  centrifuge: EquipmentCardData;
  isSigned?: boolean;
}
export interface EquipMixtureBotanicalSeaweedExtractLiquidReport {
  id?: string;
  rotaryShaker: EquipmentCardData;
  pHMeter: EquipmentCardData;
  pycnometer: EquipmentCardData;
  muffleFurnace: EquipmentCardData;
  analyticalBalance: EquipmentCardData;
  rotaryEvaporatorOrHotAirOvenOrHotPlate: EquipmentCardData;
  magneticStirrerWithTempControl: EquipmentCardData;
  constantTempWaterBath: EquipmentCardData;
  whatman934AHFilter: EquipmentCardData;
  vortexMixer: EquipmentCardData;
  hplcRIDSystem: EquipmentCardData;
  highSpeedCentrifuge: EquipmentCardData;
  syringeFilter045: EquipmentCardData;
  spectrophotometer: EquipmentCardData;
  isSigned?: boolean;
}
export interface EquipProteinHydrolysate62AnimalLiquidReport {
  id?: string;
  rotaryShaker: EquipmentCardData;
  pHMeter: EquipmentCardData;
  pycnometer: EquipmentCardData;
  muffleFurnace: EquipmentCardData;
  analyticalBalance: EquipmentCardData;
  rotaryEvaporatorOrHotAirOvenOrHotPlate: EquipmentCardData;
  magneticStirrerWithTempControl: EquipmentCardData;
  constantTempWaterBath: EquipmentCardData;
  whatman934AHFilter: EquipmentCardData;
  vortexMixer: EquipmentCardData;
  hplcRIDSystem: EquipmentCardData;
  isSigned?: boolean;
}
export interface EquipProteinHydrolysate36AnimalLiquidReport {
  id?: string;
  rotaryShaker: EquipmentCardData;
  pHMeter: EquipmentCardData;
  pycnometer: EquipmentCardData;
  analyticalBalance: EquipmentCardData;
  rotaryEvaporatorOrHotAirOvenOrHotPlate: EquipmentCardData;
  magneticStirrerWithTempControl: EquipmentCardData;
  constantTempWaterBath: EquipmentCardData;
  whatman934AHFilter: EquipmentCardData;
  muffleFurnace: EquipmentCardData;
  spectrophotometer: EquipmentCardData;
  centrifuge: EquipmentCardData;
  isSigned?: boolean;
}
export interface EquipProteinHydrolysates25PlantLiquidReport {
  id?: string;
  rotaryShaker: EquipmentCardData;
  pHMeter: EquipmentCardData;
  pycnometer: EquipmentCardData;
  analyticalBalance: EquipmentCardData;
  rotaryEvaporatorOrHotAirOvenOrHotPlate: EquipmentCardData;
  magneticStirrerWithTempControl: EquipmentCardData;
  whatman934AHFilter: EquipmentCardData;
  muffleFurnace: EquipmentCardData;
  waterBathOrDryBlockThermostat: EquipmentCardData;
  spectrophotometer: EquipmentCardData;
  centrifuge: EquipmentCardData;
  isSigned?: boolean;
}
export interface EquipVinasseResidueGlutamicAcid18LiquidReport {
  id?: string;
  rotaryShaker: EquipmentCardData;
  pHMeter: EquipmentCardData;
  pycnometer: EquipmentCardData;
  analyticalBalance: EquipmentCardData;
  rotaryEvaporatorOrHotAirOvenOrHotPlate: EquipmentCardData;
  magneticStirrerWithTempControl: EquipmentCardData;
  constantTempWaterBath: EquipmentCardData;
  whatman934AHFilter: EquipmentCardData;
  uhplcSystemWithFLD: EquipmentCardData;
  chromatographyColumnC18_4um: EquipmentCardData;
  adjustableMicropipettes: EquipmentCardData;
  vortexMixer: EquipmentCardData;
  heatingBlock: EquipmentCardData;
  laboratoryOven: EquipmentCardData;
  isSigned?: boolean;
}
export interface EquipProteinHydrolysate169PlantLiquidReport {
  id?: string;
  rotaryShaker: EquipmentCardData;
  pHMeter: EquipmentCardData;
  pycnometer: EquipmentCardData;
  analyticalBalance: EquipmentCardData;
  rotaryEvaporatorOrHotAirOvenOrHotPlate: EquipmentCardData;
  magneticStirrerWithTempControl: EquipmentCardData;
  constantTempWaterBath: EquipmentCardData;
  whatman934AHFilter: EquipmentCardData;
  spectrophotometer: EquipmentCardData;
  centrifuge: EquipmentCardData;
  isSigned?: boolean;
}
export interface EquipBacterialBiomassHydrolysateAminoAcids2LiquidReport {
  id?: string;
  rotaryShaker: EquipmentCardData;
  pHMeter: EquipmentCardData;
  pycnometer: EquipmentCardData;
  analyticalBalance: EquipmentCardData;
  rotaryEvaporatorOrHotAirOvenOrHotPlate: EquipmentCardData;
  magneticStirrerWithTempControl: EquipmentCardData;
  constantTempWaterBath: EquipmentCardData;
  whatman934AHFilter: EquipmentCardData;
  muffleFurnace: EquipmentCardData;
  spectrophotometer: EquipmentCardData;
  centrifuge: EquipmentCardData;
  isSigned?: boolean;
}
export interface EquipProteinHydrolysate15PlantGranulesReport {
  id?: string;
  rotaryShaker: EquipmentCardData;
  pHMeter: EquipmentCardData;
  weighingBalance: EquipmentCardData;
  hotAirOven: EquipmentCardData;
  analyticalBalance: EquipmentCardData;
  rotaryEvaporatorOrHotAirOvenOrHotPlate: EquipmentCardData;
  magneticStirrerWithTempControl: EquipmentCardData;
  constantTempWaterBath: EquipmentCardData;
  whatman934AHFilter: EquipmentCardData;
  spectrophotometer: EquipmentCardData;
  centrifuge: EquipmentCardData;
  kjeldahlDigestionAndDistillationApparatus: EquipmentCardData;
  isSigned?: boolean;
}
export interface EquipProteinHydrolysate625AnimalLiquidReport {
  id?: string;
  rotaryShaker: EquipmentCardData;
  pHMeter: EquipmentCardData;
  hotAirOven: EquipmentCardData;
  analyticalBalance: EquipmentCardData;
  rotaryEvaporatorOrHotAirOvenOrHotPlate: EquipmentCardData;
  magneticStirrerWithTempControl: EquipmentCardData;
  constantTempWaterBath: EquipmentCardData;
  whatman934AHFilter: EquipmentCardData;
  spectrophotometer: EquipmentCardData;
  centrifuge: EquipmentCardData;
  kjeldahlDigestionAndDistillationApparatus: EquipmentCardData;
  isSigned?: boolean;
}
export interface EquipProteinHydrolysate10PlantLiquidReport {
  id?: string;
  rotaryShaker: EquipmentCardData;
  pHMeter: EquipmentCardData;
  pycnometer: EquipmentCardData;
  waterBathOrDryBlockThermostat: EquipmentCardData;
  spectrophotometer: EquipmentCardData;
  centrifuge: EquipmentCardData;
  analyticalBalance: EquipmentCardData;
  isSigned?: boolean;
}
export interface EquipProteinHydrolysate5PlantPowderReport {
  id?: string;
  rotaryShaker: EquipmentCardData;
  pHMeter: EquipmentCardData;
  pycnometer: EquipmentCardData;
  analyticalBalance: EquipmentCardData;
  rotaryEvaporatorOrHotAirOvenOrHotPlate: EquipmentCardData;
  magneticStirrerWithTempControl: EquipmentCardData;
  constantTempWaterBath: EquipmentCardData;
  whatman934AHFilter: EquipmentCardData;
  spectrophotometer: EquipmentCardData;
  centrifuge: EquipmentCardData;
  isSigned?: boolean;
}
export interface EquipProteinHydrolysate20PlantLiquidReport {
  id?: string;
  rotaryShaker: EquipmentCardData;
  pHMeter: EquipmentCardData;
  weighingBalance: EquipmentCardData;
  hotAirOven: EquipmentCardData;
  analyticalBalance: EquipmentCardData;
  rotaryEvaporatorOrHotAirOvenOrHotPlate: EquipmentCardData;
  magneticStirrerWithTempControl: EquipmentCardData;
  constantTempWaterBath: EquipmentCardData;
  whatman934AHFilter: EquipmentCardData;
  muffleFurnace: EquipmentCardData;
  spectrophotometer: EquipmentCardData;
  centrifuge: EquipmentCardData;
  kjeldahlDigestionAndDistillationApparatus: EquipmentCardData;
  calibratedPipettes: EquipmentCardData;
  autoSamplerVialWithScrewCaps: EquipmentCardData;
  centrifugeTubes: EquipmentCardData;
  vortexMixer: EquipmentCardData;
  sonicator: EquipmentCardData;
  isSigned?: boolean;
}
export interface EquipProteinHydrolysate27PlantPowderReport {
  id?: string;
  rotaryShaker: EquipmentCardData;
  pHMeter: EquipmentCardData;
  hotAirOven: EquipmentCardData;
  waterBathOrDryBlockThermostat: EquipmentCardData;
  spectrophotometer: EquipmentCardData;
  centrifuge: EquipmentCardData;
  analyticalBalance: EquipmentCardData;
  kjeldahlDigestionAndDistillationApparatus: EquipmentCardData;
  isSigned?: boolean;
}
export interface EquipLipoChitooligosaccharidesEColiLiquidReport {
  id?: string;
  rotaryShaker: EquipmentCardData;
  pHMeter: EquipmentCardData;
  pycnometer: EquipmentCardData;
  analyticalBalance: EquipmentCardData;
  rotaryEvaporatorOrHotAirOvenOrHotPlate: EquipmentCardData;
  magneticStirrerWithTemperatureControl: EquipmentCardData;
  constantTemperatureWaterBath: EquipmentCardData;
  whatmanGrade934AHGlassMicrofiberFilters: EquipmentCardData;
  calibratedPipettes: EquipmentCardData;
  autoSamplerVialWithScrewCaps: EquipmentCardData;
  centrifugeTubes: EquipmentCardData;
  vortexMixer: EquipmentCardData;
  sonicator: EquipmentCardData;
  isSigned?: boolean;
}
export interface EquipLipaseSaccharomycesCerevisiaePowderReport {
  id?: string;
  rotaryShaker: EquipmentCardData;
  pHMeter: EquipmentCardData;
  hotAirOven: EquipmentCardData;
  spectrophotometer: EquipmentCardData;
  fumeHood: EquipmentCardData;
  analyticalBalance: EquipmentCardData;
  waterBath: EquipmentCardData;
  automaticPipettes: EquipmentCardData;
  timer: EquipmentCardData;
  magneticStirrer: EquipmentCardData;
  pHStatTitrationSystem: EquipmentCardData;
  pHElectrode: EquipmentCardData;
  isSigned?: boolean;
}
export interface EquipMicrobialCellMethylococcusCapsulatusPowderReport {
  id?: string;
  rotaryShaker: EquipmentCardData;
  pHMeter: EquipmentCardData;
  hotAirOven: EquipmentCardData;
  analyticalBalance: EquipmentCardData;
  rotaryEvaporatorOrHotAirOvenOrHotPlate: EquipmentCardData;
  magneticStirrerWithTemperatureControl: EquipmentCardData;
  constantTemperatureWaterBath: EquipmentCardData;
  whatmanGrade934AHGlassMicrofiberFilters: EquipmentCardData;
  autoclave: EquipmentCardData;
  bioSafetyCabinetOrLaminarAirflowChamber: EquipmentCardData;
  incubator: EquipmentCardData;
  colonyCounters: EquipmentCardData;
  refrigeratedMicroCentrifuge: EquipmentCardData;
  vortexMixer: EquipmentCardData;
  uvVisSpectrophotometer: EquipmentCardData;
  thermalCycler: EquipmentCardData;
  gelDocumentationSystem: EquipmentCardData;
  dnaSequencer: EquipmentCardData;
  isSigned?: boolean;
}
export interface EquipMicrobialConsortium107PowderReport {
  id?: string;
  rotaryShaker: EquipmentCardData;
  pHMeter: EquipmentCardData;
  weighingBalance: EquipmentCardData;
  waterBath: EquipmentCardData;
  autoclave: EquipmentCardData;
  hotAirOven: EquipmentCardData;
  bioSafetyCabinetOrLaminarAirflowChamber: EquipmentCardData;
  incubator: EquipmentCardData;
  colonyCounters: EquipmentCardData;
  refrigeratedMicroCentrifuge: EquipmentCardData;
  vortexMixer: EquipmentCardData;
  uvVisSpectrophotometer: EquipmentCardData;
  thermalCycler: EquipmentCardData;
  gelDocumentationSystem: EquipmentCardData;
  dnaSequencer: EquipmentCardData;
  isSigned?: boolean;
}
export interface Equip2BromoIndole3Carboxaldehyde1ppmLiquidReport {
  id?: string;
  rotaryShaker: EquipmentCardData;
  pHMeter: EquipmentCardData;
  pycnometer: EquipmentCardData;
  analyticalBalance: EquipmentCardData;
  rotaryEvaporatorOrHotAirOvenOrHotPlate: EquipmentCardData;
  magneticStirrerWithTemperatureControl: EquipmentCardData;
  constantTemperatureWaterBath: EquipmentCardData;
  whatmanGrade934AHGlassMicrofiberFilters: EquipmentCardData;
  muffleFurnace: EquipmentCardData;
  hplcUVSystem: EquipmentCardData;
  syringeFilter045um: EquipmentCardData;
  isSigned?: boolean;
}

export interface EquipmentCardData {
  title?: string;
  specification?: string;
  numberOfEquip?: number;
  workingCondition?: boolean;
}
