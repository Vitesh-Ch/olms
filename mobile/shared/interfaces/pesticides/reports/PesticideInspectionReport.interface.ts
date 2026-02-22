import { ApplicationStageStatus } from '../../../utilities/enum/applicationStageStatus';
import { IndianStates } from '../../../utilities/enum/states';
import { Address } from '../../address/address.interface';
import { Document } from '../../document/document.interface';

export interface PesticidesInsecticideInspectionReport {
  saleAddress?: Address;
  godownAddress?: Address[];
  saleInspectionDetails?: InsecticideInspectionReportData;
  inspectionReportDoc?: Document;
  inspectionReportDate?: Date;
  licenseNumber?: string;
  validity?: Date;
  dateOfInspection?: Date; // added for staff
  nameOfThePerson?: string;
  inspectionStatus?: ApplicationStageStatus;
  seasonalInpsectionDoc?: Document;
}

export interface PesticidesNonFumigationInspectionReport {
  saleInspectionDetails?: NonFumigationInspectionReportData;
  inspectionReportDoc?: Document;
  seasonalInpsectionDoc?: Document;
  inspectionReportDate?: Date;
  licenseNumber?: string;
  validity?: Date;
  dateOfInspection?: Date; // added for staff
  inspectionStatus?: ApplicationStageStatus;
}

export interface NonFumigationInspectionReportData {
  inspectionType?: string;
  applicationType?: string;
  nameOfThePerson?: string;
  premisesAddress?: Address;
  storageUnitAddress?: Address;
  isAgencyMaintainingStockRecords?: boolean;
  insecticideStockPositionOnInspectionDate?: Document[];
  technicalPerson?: boolean;
  saftyApplication?: boolean;
  isFirmSubmittingMonthlyActivityReports?: boolean;
  gatherThePremises?: Document[];
  inspectionDetails?: InspectionDetails[];
}

export interface OperatorTrainingDetails {
  operatorFullName?: string;
  operatorQualification?: string;
  //added for new changes
  operatorAddress?: Address;
  operatorMobileNumber?: string;
  fumigationOperator?: boolean;
  fumigationAgency?: boolean;
}

export interface PesticidePcoInspectionReport {
  officerName?: string;
  officerDesignation?: string;
  placeOfInspection?: string;
  firmName?: string;
  applicantName?: string;
  applicantAddress?: Address;
  applicantMobileNumber?: string;
  operatorTrainingDetails?: OperatorTrainingDetails[];
  saleInspectionDetails?: PcoInspectionReportData;
  storagInspectionDetails?: PcoInspectionReportData[];
  inspectionReportDoc?: Document;
  seasonalInpsectionDoc?: Document;
  inspectionReportDate?: Date;
  licenseNumber?: string;
  validity?: Date;
  dateOfInspection?: Date; // added for staff
  inspectionStatus?: ApplicationStageStatus;
}
export interface InsecticideInspectionReportData {
  siteAddress: Address;
  isEligibleForEducationalExemption: boolean;
  hasResponsiblePersonQualification: boolean;
  hasApplicantPaidChallanFee: boolean;
  // hasApplicantSubmittedNOCForStorage: boolean;
  isGodownSuitableForPesticideStorage: boolean;
  isFoodStoredInPremises: boolean;
  isGodownWellVentilated: boolean;
  hasGodownSufficientStorageSpace: boolean;
  approximateStorageSpaceAreaSqFt: boolean;
  storageSpaceAreaSqFt?: string;
  inspectionDetails: InspectionDetails[];
  premisesPhoto: Document[];
}

export interface InspectionDetails {
  inspectorName: string;
  inspectorDesignation: string;
  recommended?: boolean;
  reason?: string;
}

export interface PcoInspectionReportData {
  siteAddress: Address;
  ALPAndMBStockOnInspection?: boolean;
  isFumigationEquipmentWorking?: boolean;
  hasSeparateFumigantStorage?: boolean;
  arePrincipalCertificatesAttached?: boolean;
  registersMaintained?: boolean;
  fumigationAndSafetyEquipment?: boolean;
  premisesPhoto: Document[];
  additionalInfo?: string;
  inspectionDetails: InspectionDetails[];
  aluminiumPhosphideEquipment?: AluminiumPhosphideEquipment;
  methylBromideEquipment?: MethylBromideEquipment;
  listofRegisters: Document[];
  fumigationAndSafetyEquipmentDoc: Document[];
}

export interface EquipmentDetails {
  specifications: string;
  purpose?: string;
  minUnits?: string;
  availableUnits?: string;
}

export interface FumigationCovers {
  dropDown?: string[];
  lowDensityPolytheneFilms: EquipmentDetails;
  rubberizedPolytheneSheets: EquipmentDetails;
}

export interface AluminiumPhosphideEquipment {
  fumigationCovers: FumigationCovers;
  sandSnakes: EquipmentDetails;
  hygrometer: EquipmentDetails;
  toolBox: EquipmentDetails;
  adhesiveTape: EquipmentDetails;
  metalProbeALPTablets: EquipmentDetails;
  gasMask: EquipmentDetails;
  canisterALP: EquipmentDetails;
  dustMasks: EquipmentDetails;
  portableOxgyenCylinder: EquipmentDetails;
  firstAidBox: EquipmentDetails;
  goggles: EquipmentDetails;
  gloves: EquipmentDetails;
  resusciator: EquipmentDetails;
  gumBoats: EquipmentDetails;
  phosphineGas: EquipmentDetails;
  dragerType: EquipmentDetails;
  phosphineAlertnal: EquipmentDetails;
  fireExtinguishers: EquipmentDetails;
  magnifier: EquipmentDetails;
  specimenTubes: EquipmentDetails;
  plasticSamplingBags: EquipmentDetails;
  gasMonitor: EquipmentDetails;
  computerAndInternet: EquipmentDetails;
  digitalCameraPhotography: EquipmentDetails;
}

export interface MethylBromideEquipment {
  fumigationCovers: EquipmentDetails;
  gasLeakChecker: EquipmentDetails;
  halideLeakDetector: EquipmentDetails;
  vaporizerLPG: EquipmentDetails;
  gasMonitor: EquipmentDetails;
  stopWatch: EquipmentDetails;
  thermometer: EquipmentDetails;
  axialFans: EquipmentDetails;
  gasMask: EquipmentDetails;
  selfContainedApparatus: EquipmentDetails;
  MBCanApplicator: EquipmentDetails;
  sandSnakes: EquipmentDetails;
  calculator: EquipmentDetails;
  measuringTape: EquipmentDetails;
  gasDistributionPipes: EquipmentDetails;
  gasSamplingTube: EquipmentDetails;
  yTConnection: EquipmentDetails;
  adhesiveTape: EquipmentDetails;
  gasDetector: EquipmentDetails;
  pumpGasDetectors: EquipmentDetails;
  gloves: EquipmentDetails;
  Resuscitator: EquipmentDetails;
  toolBox: EquipmentDetails;
  firstAidBox: EquipmentDetails;
  plasticRopes: EquipmentDetails;
  fireExtinguishers: EquipmentDetails;
  ProtectiveApron: EquipmentDetails;
}

export interface PesticidesManufacturingInspectionReport {
  saleInspectionDetails?: PesticidesManufacturingReportData;
  inspectionReportDoc?: Document;
  seasonalInpsectionDoc?: Document;
  inspectionReportDate?: Date;
  licenseNumber?: string;
  validity?: Date;
  dateOfInspection?: Date; // added for staff
  inspectionStatus?: ApplicationStageStatus;
}

export interface PesticidesManufacturingReportData {
  nameOfManufacturingUnit: string;
  siteAddress: Address;
  purposeOfInspection: string;
  otherPurposeOfInspection?: string;
  unitRegister: UnitRegister;
  isUnitCertifiedByAuthority?: boolean;
  whetherSufficientProvisions?: boolean;
  hasUnitSeparate?: boolean;
  isMachineryWorking?: boolean;
  detailsOfMachinery?: DetailsOfMachinery;
  pesticidesFormulationDetails: pesticidesFormulationDetails;
  pesticidesTechnicalDetails: pesticidesFormulationDetails;
  internalAnalysis?: boolean;
  internalAnalysisList?: InternalAnalysis[];
  whetherBathRoomFacility?: boolean;
  unitMade: UnitMade;
  arrangements?: Arrangements;

  //step-2
  expertStaffConnected: StaffDetails[];
  responsiblePersonNominated: StaffDetails[];
  anyContractFormulation?: boolean;
  contractDescription: string;
  areProductsManufactured?: boolean;
  nameOfAgency: string;
  addressOfAgency: string;
  sourceProcurementOfTGM: SourceProcurementOfTGM;
  bioPesticideFormulatedList: Document[];
  periodFrom: Date;
  periodTo: Date;

  //step-3
  hasUnitAdequate: HasUnitAdequate;
  howAreContainersStored?: boolean;
  isDrinkingWater?: boolean;
  areWorkersTrained?: boolean;
  hasUnitProvidedClothing?: boolean;
  protectiveClothingDetails: string;
  hasUnitMadeArrangements?: boolean;
  hasFirmValidated?: boolean;
  airDateOfValidity: Date;
  waterDateOfValidity: Date;
  hazardousWasteDateOfValidity: Date;
  hasUnitApplied: HasUnitApplied;
  securingALicense: SecuringLicense;
  basicDetails: BasicDetails;

  insecticidesAndSampleDrawnParticulars: InsectidesAndSampleDrawnParticulars[];
  gatherPremises: Document[];
  detailsOfInspectingOfficer: InspectionDetails[];
  detailsOfInstalled: DetailsOfInstalled[];
  // additionalInformation: string;
  minimumInfrastructure: pesticidesFormulationMachineryDetails;
  minimumInfrastructureMachinery: MinimumInfrastructureMachinery;
  equipmentForQualityControl: TechnicalAndFormulationPlantChecklist;
  technicalAndFormulationPlant: PackagingAndProcessingEquipment;
}

export interface UnitMade {
  hasUnitMade?: boolean;
  unitDescription?: string;
}

export interface Arrangements {
  detailsOfArrangements?: boolean;
  arrangementDetails?: string;
}

interface UnitRegister {
  isUnitRegistered: boolean;
  registrationNumber: string;
  yearOfRegistration: string;
}

export interface DetailMachinery {
   isRequiredMachinery: boolean;
   machineryDetails: Document[];
}

export interface DetailsOfMachinery {
  ecFormulation: DetailMachinery;
  dpFormulation: DetailMachinery;
  wpFormulation: DetailMachinery;
  weedicides: DetailMachinery;
  other: DetailMachinery;
}

export interface InternalAnalysis {
  nameOfBioPesticides: string;
  year: string;
  frequencyOfAnalysis: string;
  analysisResults: string;
}

interface DetailsOfInstalled {
  formulationType: string;
  installedCapacity: string;
  appcbConsentCapacity?: string; //making as optional for bio pesticides.
  existingProduction: string;
  balance: string;
  proposedQuantity: string;
  remarks: string;
}
export interface PackagingAndProcessingEquipment {
  packagingMachinery?: boolean;
  fillingMachineAutomaticOrSemiAutomatic?: boolean;
  weighingMachine?: boolean;
  baggingMachine?: boolean;
  sealingMachine?: boolean;
  labellingEquipment?: boolean;
}

export interface TechnicalAndFormulationPlantChecklist {
  analyticalWeighingBalance?: boolean;
  hotAirOven?: boolean;
  refrigerator?: boolean;
  pHmeter?: boolean;
  spectroPhotometerOrColourimeter?: boolean;
  glc?: boolean;
  hplc?: boolean;
  standardGlasswareChemicalRequirements?: boolean;
  pesticideRepository?: boolean;
  specificationOrBISStandard?: boolean;
  sieveShaker?: boolean;
  fumeHood?: boolean;
  distilledWaterStill?: boolean;
  flashPointApparatus?: boolean;
  meltingPointApparatus?: boolean;
}

export interface MinimumInfrastructureMachinery {
  technicalPlant: TechnicalPlantChecklist;
  formulationPlant: FormulationPlantsChecklist;
}

export interface FormulationPlantsChecklist {
  feedingChannelChute: MaterialTypeRequirement;
  jawCrusher: MaterialTypeRequirement;
  rawMaterialFeedTank: MaterialTypeRequirement;
  pulveriser: MaterialTypeRequirement;
  blender: MaterialTypeRequirement;
  siever: MaterialTypeRequirement;
  bagFilter: MaterialTypeRequirement;
  homogenizer: MaterialTypeRequirement;
  ballMill: MaterialTypeRequirement;
  weighingMachine: MaterialTypeRequirement;
  platformBalance: MaterialTypeRequirement;
  vesselWithStirrer: MaterialTypeRequirement;
  drier: MaterialTypeRequirement;
  coolingMachine: MaterialTypeRequirement;
  sprayer: MaterialTypeRequirement;
  waterTankForLiquid: MaterialTypeRequirement;
  filter: MaterialTypeRequirement;
}

export interface MaterialTypeRequirement {
  solid?: boolean;
  wgOrG?: boolean;
  liquid?: boolean;
}
export interface TechnicalPlantChecklist {
  controlConsole?: boolean;
  feedTankForRawMaterial?: boolean;
  reactors?: boolean;
  distillationTowers?: boolean;
  evaporators?: boolean;
  condenserBoilerPlantSystem?: boolean;
  crystallizer?: boolean;
  centrifuge?: boolean;
  drier?: boolean;
  phaseSeparator?: boolean;
  extractor?: boolean;
  storageTank?: boolean;
  processWaterTank?: boolean;
  pipelinesWithColourCode?: boolean;
  gasPlant?: boolean;
}

export interface pesticidesFormulationMachineryDetails {
  productionManager: InfrastructurePlant;
  supervisor: InfrastructurePlant;
  instrumentAndProcessControl: InfrastructurePlant;
  maintenance: InfrastructurePlant;
  storeKeeper: InfrastructurePlant;
  qualityControlChemist: InfrastructurePlant;
  securityPersonnel: InfrastructurePlant;
}

export interface InfrastructurePlant {
  technicalPlant?: boolean;
  formulationPlant?: boolean;
}
export interface Options {
  roption: boolean;
  nROption: boolean;
}
export interface InsectidesAndSampleDrawnParticulars {
  year: string;
  numberOfInspectionsConductedByDAO: string;
  // made the following feilds as optional for bio pesticides
  numberOfBatchesManufacturedTechnical?: string;
  numberOfBatchesManufacturedFormulation?: string;
  numberOfSamplesDrawnTechnical?: string;
  numberOfSamplesDrawnFormulation?: string;
  numberOfSamplesMisbrandedTechnical?: string;
  numberOfSamplesMisbrandedFormulation?: string;
  // added for Bio pesticides
  numberOfBatchesManufactured?: string;
  numberOfSamplesDrawn?: string;
  numberOfSamplesMisbranded?: string;
}
export interface BasicDetails {
  areMedicalFacilities: boolean;
  hasUnitStandard: boolean;
  areWorkersExamined: boolean;
  atWhatIntervals: string;
  isUnitMaintaining?: boolean;
  numberOfPersonsAffected?: string;
  isMedicalExpert?: boolean;
  detailsOfMedicalOfficer?: StaffDetails;
  howClinicSituated?: string;
  arrangements?: string;
  areAntidotesReadily?: boolean;
}
export interface HasUnitApplied {
  registrationOfNewProducts: boolean;
  applicationNumber: string;
  dateOfValidity: Date;
}

export interface SecuringLicense {
  securingLicense: boolean;
  manufacturingState: IndianStates[];
  sellingState: IndianStates[];
}
export interface HasUnitAdequate {
  isSufficientArea: boolean;
  isSeparatedSections: boolean;
  isVesselsFitted: boolean;
  packingLines: boolean;
  sealingLines: boolean;
  sufficientTechnicalManPower: boolean;
  wpFormulation?: boolean;
  fillingFormulation?: boolean;
  howContainersDisposed?: string;
  isDrinkingWaterAvailable?: boolean;
  areWorkersTrained?: boolean;
  isUnitProvided?: boolean;
  protectiveClothingDetails?: string;
  isUnitArrangement?: boolean;
  basicDetails?: BasicDetails;
}
export interface SourceProcurementOfTGM {
  testingFacilityOfTGM?: string;
  noOfTestsCarriedOut?: string;
  frequencyTests?: string;
  isSourceProcurementOfTGM?: boolean;
  qualityAssurance?: Document[];
}

export interface StaffDetails {
  name: string;
  fatherName?: string;
  qualification?: string;
  experience?: string;
  residentialAddress?: string;
  otherStaff?: string;
  qualificationCertificate?: Document[];
}

export interface pesticidesFormulationDetails {
  minimumInfrastructure: MachineryEquipmentChecklist;
  epquipmentForQualityControl: EquipmentForQualityControl;
  packagingPlantAndEquipment: PackagingPlantAndEquipment;
}

export interface MachineryEquipmentChecklist {
  feedingChannelChute?: boolean;
  jawCrusher?: boolean;
  rawMaterialFeedTank?: boolean;
  pulveriser?: boolean;
  blender?: boolean;
  siever?: boolean;
  bagFilter?: boolean;
  homogenizer?: boolean;
  ballMill?: boolean;
  weighingMachine?: boolean;
  platformBalance?: boolean;
  vesselWithStirrer?: boolean;
  drier?: boolean;
  coolingMachine?: boolean;
  sprayer?: boolean;
  waterTankForLiquid?: boolean;
  filter?: boolean;
}

export interface EquipmentForQualityControl {
  weighingBalance?: boolean;
  oven?: boolean;
  refrigerator?: boolean;
  phMeter?: boolean;
  spcMeter?: boolean;
  ghAnalyzer?: boolean;
  hlpcAnalyzer?: boolean;
  labSGCR?: boolean;
  pestiRepo?: boolean;
  bismForm?: boolean;
  sieveshaker?: boolean;
  fumeHood?: boolean;
  distilPure?: boolean;
  fpApparatus?: boolean;
  mpApparatus?: boolean;
}

export interface PackagingPlantAndEquipment {
  pMachinery?: boolean;
  fMachine?: boolean;
  wMachine?: boolean;
  bMachine?: boolean;
  sMachine?: boolean;
  lEquipment?: boolean;
}

export interface PesticidesBioPesticidesInspectionReport {
  nameOfManufacturingUnit?: string;
  purposeOfInspection?: string;
  address: Address;
  saleInspectionDetails?: PesticidesBioPesticidesReportData;
  inspectionReportDate?: Date;
  licenseNumber?: string;
  validity?: Date;
  dateOfInspection?: Date; // added for staff
  inspectionReportDoc?: Document;
  seasonalInpsectionDoc?: Document;
  inspectionStatus?: ApplicationStageStatus;
}

export interface MachineryDetails {
  forBotanicalBiopesticides: Document[];
  forMicrobialBiopesticides: Document[];
  forBacculoViruses: Document[];
  forAnyOther: Document[];
}

export interface Registration {
  departmentOfIndustries: boolean;
  registrationNumber?: string;
  yearOfRegistration?: string;
}

export interface PesticidesBioPesticidesReportData {
  siteAddress: Address;
  registration: Registration;
  isUnitCertified: boolean;
  isWhetherSufficientProvision: boolean;
  hasUnitSeparate: boolean;
  isMachineryWorking: boolean;
  detailsOfMachinery: MachineryDetails;
  laboratoryEquipment?: LaboratoryEquipment[];
  internalAnalysis?: InternalAnalysis[];
  isBathroomFacility: boolean;
  hasUnitMade: UnitMade;
  detailsOfArrangements?: Arrangements;
  expertStaffConnected: StaffDetails[];
  responsiblePersonNominated: StaffDetails[];
  isContractFormulation: boolean;
  contractFormulationText?: string;
  isUnitMarketed: boolean;
  nameOfAgency?: string;
  addressOfAgency?: string;
  sourceProcurementOfTGM: SourceProcurementOfTGM;
  quantityOfBioPesticides: QuantityOfBioPesticides;
  //step-3
  hasUnitAdequateFacilities: HasUnitAdequate;
  //step-4
  inspectionsAndSampleDrawnParticulars: InsectidesAndSampleDrawnParticulars[];
  getherPremises: Document[];
  inspectingOfficer: InspectionDetails[];
  //step-5
  detailsOfInstalled: DetailsOfInstalled[];
  //step-6
  baculovirusesMinimumInfra: BaculovirusesMinimumInfra;
  //step-7
  botanicalBiopesticides: BotanicalMinimumInfra;
  //step-8
  microbialBiopesticides: MicrobialBiopesticidesInfra;
}
export interface MinimumInfraOptions {
  existing?: boolean;
  count?: string;
  remarks?: string;
}
export interface LaboratoryEquipment {
  name: string;
  existing: boolean;
}

export interface UnitAdequateDetails {
  year?: string;
  numberOfInspectionsConducted: string;
  numberOfBatches: string;
  nameOfSampleInsecticides: string;
  numberOfSampleDrawn?: string;
  numberOfSamplesMisbranded: string;
}

export interface QuantityOfBioPesticides {
  bioPesticidesFormulatedList: Document[];
  periodFrom: Date;
  periodTo: Date;
  isQuantity: boolean;
}

export interface LaboratoryEquipmentRequirement {
  hplcSystem?: MinimumInfraOptions;
  phMeter?: MinimumInfraOptions;
  spectrophotometer?: MinimumInfraOptions;
  refrigerator?: MinimumInfraOptions;
  thermometer?: MinimumInfraOptions;
  microscope?: MinimumInfraOptions;
  autoclave?: MinimumInfraOptions;
  uvLamp?: MinimumInfraOptions;
  abelFlashPointApparatus?: MinimumInfraOptions;
  incubator?: MinimumInfraOptions;
  glassware?: MinimumInfraOptions;
  pipetteFillers?: MinimumInfraOptions;
  pipette?: MinimumInfraOptions;
  burette?: MinimumInfraOptions;
  tlcApparatusAccessories?: MinimumInfraOptions;
  microSyringes?: MinimumInfraOptions;
  waterBath?: MinimumInfraOptions;
  bodIncubator?: MinimumInfraOptions;
  hotAirOven?: MinimumInfraOptions;
  laminarFlow?: MinimumInfraOptions;
  balance?: MinimumInfraOptions;
  vacuumPump?: MinimumInfraOptions;
  hotPlate?: MinimumInfraOptions;
  deepFreezer?: MinimumInfraOptions;
  spirit?: MinimumInfraOptions;
  petriDish?: MinimumInfraOptions;
  titanium?: MinimumInfraOptions;
  haemocytometer?: MinimumInfraOptions;
  colonyCounter?: MinimumInfraOptions;
}

export interface ManpowerRequirement {
  qcControlBiologist?: MinimumInfraOptions;
  sufficientPersonnel?: MinimumInfraOptions;
}
export interface GeneralRequirement {
  postCulture?: MinimumInfraOptions;
  mothOviPosition?: MinimumInfraOptions;
  productionRoom?: MinimumInfraOptions;
  diet?: MinimumInfraOptions;
  virusProcessingLab?: MinimumInfraOptions;
  qcLab?: MinimumInfraOptions;
  formulationUnit?: MinimumInfraOptions;
  coldStorage?: MinimumInfraOptions;
  washSterilizationFacility?: MinimumInfraOptions;
  storeRoom?: MinimumInfraOptions;
  protectiveClothing?: MinimumInfraOptions;
  respiratoryDevices?: MinimumInfraOptions;
  firstAid?: MinimumInfraOptions;
  wasteDisposal?: MinimumInfraOptions;
  extractionRoom?: MinimumInfraOptions;
}

export interface EquipmentRequirement {
  dietPreparation?: MinimumInfraOptions;
  dietDispenser?: MinimumInfraOptions;
  multiChannelPipette?: MinimumInfraOptions;
  vacuumPump?: MinimumInfraOptions;
  blenders?: MinimumInfraOptions;
  multipurposeCentrifuge?: MinimumInfraOptions;
  bodIncubator?: MinimumInfraOptions;
  scaleBalance?: MinimumInfraOptions;
  digitalBalance?: MinimumInfraOptions;
  haemocytometer?: MinimumInfraOptions;
  hotAirOven?: MinimumInfraOptions;
  compoundResearchMicroscope?: MinimumInfraOptions;
  zoomMicroscope?: MinimumInfraOptions;
  vortexMixers?: MinimumInfraOptions;
  tallyCounters?: MinimumInfraOptions;
  electricStove?: MinimumInfraOptions;
  autoclave?: MinimumInfraOptions;
  shaker?: MinimumInfraOptions;
  waterDistillationUnit?: MinimumInfraOptions;
  airConditioners?: MinimumInfraOptions;
  humidifiers?: MinimumInfraOptions;
  ovipositionIronCage?: MinimumInfraOptions;
  washingMachine?: MinimumInfraOptions;
  racksAndCabinet?: MinimumInfraOptions;
  refrigerators?: MinimumInfraOptions;
}

export interface BaculovirusesMinimumInfra {
  manpowerRequirement: ManpowerRequirement;
  generalRequirement: GeneralRequirement;
  equipmentRequirement: EquipmentRequirement;
}

export interface BotanicalPlantEqipment {
  phaseSeparationVessels?: MinimumInfraOptions;
  decanter?: MinimumInfraOptions;
  mixingVessels?: MinimumInfraOptions;
  centrifuge?: MinimumInfraOptions;
  soxhletApparatus?: MinimumInfraOptions;
  thermometer?: MinimumInfraOptions;
  chemicalCylinders?: MinimumInfraOptions;
  chemicalPumps?: MinimumInfraOptions;
  pressurePump?: MinimumInfraOptions;
  measuringCans?: MinimumInfraOptions;
  weighingMachine?: MinimumInfraOptions;
  counterScales?: MinimumInfraOptions;
  filtrationAssembly?: MinimumInfraOptions;
  distillationUnit?: MinimumInfraOptions;
  wristShaker?: MinimumInfraOptions;
  blender?: MinimumInfraOptions;
  vortex?: MinimumInfraOptions;
  largeContainers?: MinimumInfraOptions;
  fillingTrays?: MinimumInfraOptions;
  storageTank?: MinimumInfraOptions;
  fillingMachine?: MinimumInfraOptions;
  sealingMachine?: MinimumInfraOptions;
  packingAccessories?: MinimumInfraOptions;
}

export interface BotanicalMinimumInfra {
  manpowerRequirement: ManpowerRequirement;
  generalRequirement: GeneralRequirement;
  botanicalPlantEqipment: BotanicalPlantEqipment;
  laboratoryEquipment: LaboratoryEquipmentRequirement;
}

export interface MicrobialPlantEquipment {
  plantFermentor?: MinimumInfraOptions;
  steamBioler?: MinimumInfraOptions;
  chillingPoint?: MinimumInfraOptions;
  airCompressor?: MinimumInfraOptions;
  roSoftener?: MinimumInfraOptions;
  distillationUnit?: MinimumInfraOptions;
  microCentrifuge?: MinimumInfraOptions;
  magneticStirrer?: MinimumInfraOptions;
  sieves?: MinimumInfraOptions;
  electronicWeighingBalance?: MinimumInfraOptions;
  blenderHomogenizer?: MinimumInfraOptions;
  vortex?: MinimumInfraOptions;
  vibroScreen?: MinimumInfraOptions;
  autoclavableBag?: MinimumInfraOptions;
  largeAirtightContainer?: MinimumInfraOptions;
  sealingMachine?: MinimumInfraOptions;
  strappingMachine?: MinimumInfraOptions;
  racksCabinet?: MinimumInfraOptions;
}

export interface MicrobialBiopesticidesInfra {
  manPowerRequirement: ManpowerRequirement;
  generalRequirement: GeneralRequirement;
  plantEquipmentRequirement: MicrobialPlantEquipment;
  labEquipmentRequirement: LaboratoryEquipmentRequirement;
}
