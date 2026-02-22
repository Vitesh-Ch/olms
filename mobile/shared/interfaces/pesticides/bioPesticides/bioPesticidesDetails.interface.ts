import { AppcbConsentCapacity } from "../manufacturing/appcbConsentCapacity.interface"
import { Qcdetails } from "../manufacturing/manPowerDetails.interface"

export interface BioPesticidesDetails {
    manPowerRequirement: ManPowerRequirement
    generalRequirement: GeneralRequirement
    plantEquipmentRequirement: PlantEquipmentRequirement
    labEquipmentRequirement: LabEquipmentRequirement
    appcbConsentCapacity: AppcbConsentCapacity;
    otherInfo?: string;
}

export interface BaculovirusesDetails {
    manPowerRequirement: ManPowerRequirement
    baculovirusesGeneralRequirement: BaculovirusesGeneralRequirement
    equipmentRequirement: EquipmentRequirement
    appcbConsentCapacity: AppcbConsentCapacity;
    otherInfo?: string;
}

export interface ManPowerRequirement {
    qcBiologist: Qcdetails
    supervisor: Qcdetails
}

export interface GeneralRequirement {
    fungiFormulationUnit: Qcdetails
    bacteriaFormulationUnit: Qcdetails
    packagingStorage: Qcdetails
    qcLab: Qcdetails
    protectiveClothing: Qcdetails
    respiratoryDevices: Qcdetails
    firstAid: Qcdetails
    wasteDisposal: Qcdetails
}

export interface PlantEquipmentRequirement {
    plantFermentor: Qcdetails
    steamBioler: Qcdetails
    chillingPoint: Qcdetails
    airCompressor: Qcdetails
    roSoftener: Qcdetails
    distillationUnit: Qcdetails
    microCentrifuge: Qcdetails
    magneticStirrer: Qcdetails
    sieves: Qcdetails
    electronicWeighingBalance: Qcdetails
    blenderHomogenizer: Qcdetails
    vortex: Qcdetails
    vibroScreen: Qcdetails
    autoclavableBag: Qcdetails
    airtightContainer: Qcdetails
    pouchSealingMachine: Qcdetails
    boxStrappingMachine: Qcdetails
    racksCabinet: Qcdetails 
}
export interface LabEquipmentRequirement {
    autoclave: Qcdetails
    waterBath: Qcdetails
    shakingIncubator: Qcdetails
    refrigerator: Qcdetails
    thermoHygrometer: Qcdetails
    uvLight: Qcdetails
    bodIncubator: Qcdetails
    hotAirOven: Qcdetails
    laminarFlow: Qcdetails
    pHMeter: Qcdetails
    balance: Qcdetails
    vacuumPump: Qcdetails
    vibroScreen: Qcdetails
    hotPlate: Qcdetails
    deepFreezer: Qcdetails
    spirit: Qcdetails
    microscope: Qcdetails
    glassware: Qcdetails
    petriDishes: Qcdetails
    titanium: Qcdetails
    pipetteFillers: Qcdetails
    pipettes: Qcdetails
    haemocytometer: Qcdetails
    colonyCounter: Qcdetails
}

export interface BaculovirusesGeneralRequirement {
    postCultureRoom:  Qcdetails
    mothOvipositionRoom: Qcdetails
    productionRoom: Qcdetails
    dietRoom: Qcdetails
    virusProcessingLab: Qcdetails
    qcLab: Qcdetails
    formulationUnit: Qcdetails
    coldStorage: Qcdetails
    washSterilizationFacility: Qcdetails
    storeRoom: Qcdetails
    protectiveClothing: Qcdetails
    respiratoryDevices: Qcdetails
    firstAid: Qcdetails
    wasteDisposal: Qcdetails
}

export interface EquipmentRequirement {
    dietPrepMachine: Qcdetails
    dietDispenser: Qcdetails
    multiChannelPipette: Qcdetails
    vacuumPump: Qcdetails
    blenders: Qcdetails
    multiPurposeCentrifuges: Qcdetails
    bodIncubator: Qcdetails
    scaleBalance: Qcdetails
    digitalBalance: Qcdetails
    haemocytometer: Qcdetails
    hotAirOven: Qcdetails
    compoundResearchMicroscope: Qcdetails
    zoomMicroscope: Qcdetails
    vortexMixers: Qcdetails
    tallyCounters: Qcdetails
    electricStove: Qcdetails
    autoclave: Qcdetails
    shaker: Qcdetails
    waterDistillationUnit: Qcdetails
    airConditioners: Qcdetails
    humidifiers: Qcdetails
    ovipositionIronCage: Qcdetails
    washingMachine: Qcdetails
    racksAndCabinet: Qcdetails
    refrigerators: Qcdetails
}

export interface BotnicalGeneralRequirement {
    extractionRoom: Qcdetails
    productionRoom: Qcdetails
    formulationUnit: Qcdetails
    packingAndStoragRoom: Qcdetails
    qcLaboratory: Qcdetails
    protectiveClothing: Qcdetails
    respiratoryDevices: Qcdetails
    firstAidMeasures: Qcdetails
    wasteDisposal: Qcdetails
}

export interface BotnicalPlantEqipment {
    vessels: Qcdetails
    decanter: Qcdetails
    mixingVessels: Qcdetails
    centrifuge: Qcdetails
    soxhletApparatus: Qcdetails
    thermometer: Qcdetails
    chemicalCylinders: Qcdetails
    chemicalPumps: Qcdetails
    pressurePump: Qcdetails
    measuringCans: Qcdetails
    weighingMachine: Qcdetails
    counterScales: Qcdetails
    filtrationAssembly: Qcdetails
    distillationUnit: Qcdetails
    wristShaker: Qcdetails
    blender: Qcdetails
    vortex: Qcdetails
    largeContainers: Qcdetails
    fillingTrays: Qcdetails
    storageTank: Qcdetails
    fillingMachine: Qcdetails
    sealingMachine: Qcdetails
    packingAccessories: Qcdetails
}

export interface BotnicalLabEqipment {
    hpclSystem: Qcdetails
    phMeter: Qcdetails
    spectrophotometer: Qcdetails
    refrigerator: Qcdetails
    thermometer: Qcdetails
    microscope: Qcdetails
    autoclave: Qcdetails
    uvlamp: Qcdetails
    flashPointApparatus: Qcdetails
    incubator: Qcdetails
    glasswareEtc: Qcdetails
    pipetteFillers: Qcdetails
    pipette: Qcdetails
    burette: Qcdetails
    TLCApparatus: Qcdetails
    microSyringes: Qcdetails
}

export interface BotnicalBioPesticidesDetails {
    manPowerRequirement: ManPowerRequirement
    generalRequirement: BotnicalGeneralRequirement
    plantEquipmentRequirement: BotnicalPlantEqipment
    labEquipmentRequirement: BotnicalLabEqipment
    appcbConsentCapacity: AppcbConsentCapacity;
    otherInfo?: string;
}