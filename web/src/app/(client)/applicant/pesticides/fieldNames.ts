export const manPowerFields = [
  { key: "productionManager", title: "Production Manager" },
  { key: "supervisor", title: "Supervisor" },
  {
    key: "manualControl",
    title: "Instrument and process control personnel (Manual Control)",
  },
  {
    key: "autoControl",
    title: "Instrument and process control personnel (Auto Control)",
  },
  { key: "maintenance", title: "Maintenance Personnel (Plant and utilities)" },
  {
    key: "storKeeper",
    title: "Store Keeper (Raw material and finished products)",
  },
  { key: "qc", title: "Quality Control Chemist" },
  { key: "security", title: "Security personnel" },
] as const;

export const machineryEquipmentFields = [
  { key: "fChannel", title: "Feeding Channel / Chute" },
  { key: "jCrusher", title: "Jaw Crusher" },
  { key: "rawMaterial", title: "Raw material feed tank" },
  { key: "pulveriser", title: "Pulveriser" },
  { key: "blender", title: "Blender" },
  { key: "siever", title: "Siever" },
  { key: "bFilter", title: "Bag Filter" },
  { key: "homogenizer", title: "Homogenizer" },
  { key: "bMill", title: "Ball Mill" },
  { key: "wMachine", title: "Weighing machine" },
  {key:  "platformBalance", title: "Platform Balance" },
  { key: "vessel", title: "Vessel with stirrer" },
  { key: "drier", title: "Drier" },
  { key: "cMachine", title: "Cooling Machine" },
  { key: "sprayer", title: "Sprayer" },
  { key: "waterTank", title: "Water Tank for liquid" },
  { key: "filter", title: "Filter" },
] as const;

export const QALabsEquipmentFields = [
  { key: "weighingBalance", title: "Analytical weighing balance", requiresCount: true },
  { key: "oven", title: "Hot air oven", requiresCount: true },
  { key: "refrigerator", title: "Refrigerator", requiresCount: true },
  { key: "phMeter", title: "pH meter", requiresCount: true },
  { key: "spcMeter", title: "Spectro photometer / Colourimeter", requiresCount: true },
  {
    key: "ghAnalyzer",
    title: "GLC depending on the products analytical process as in the specification",
    requiresCount: true,
  },
  {
    key: "hplcAnalyzer",
    title: "HPLC depending on the products analytical process as in the specification",
    requiresCount: true,
  },
  {
    key: "labSGCR",
    title: "Standard glassware, chemical and general requirements for laboratory",
    requiresCount: false, // No count needed
  },
  {
    key: "pestiRepo",
    title: "Pesticide Repository",
    requiresCount: false, // No count needed
  },
  {
    key: "bismForm",
    title: "Specification / BIS standard of the product to be manufactured / formulated",
    requiresCount: false, // No count needed
  },
  { key: "sieveshaker", title: "Sieve shaker", requiresCount: true },
  { key: "fumeHood", title: "Fume Hood", requiresCount: true },
  { key: "distilPure", title: "Distilled water still", requiresCount: true },
  { key: "fpApparatus", title: "Flash point apparatus", requiresCount: true },
  { key: "mpApparatus", title: "Melting Point Apparatus", requiresCount: true },
];

export const packingPlantEquipmentFields = [
  { key: "pMachinery", title: "Packaging machinery", requiresCount: true },
  { key: "fMachine", title: "Filling machine (Automatic / Semi Automatic)", requiresCount: true },
  { key: "wMachine", title: "Weighing machine", requiresCount: true },
  { key: "bMachine", title: "Bagging machine", requiresCount: true },
  { key: "sMachine", title: "Sealing machine" , requiresCount: true},
  { key: "lEquipment", title: "Labeling equipment" , requiresCount: true},
];

export const manPowerRequirement = [
  { key: "qcBiologist", title: "Quality Control Biologist" },
  {
    key: "supervisor",
    title:
      "Sufficient personnel to supervise production, maintenance, stores etc",
  },
] as const;

export const generalRequirement = [
  {
    key: "fungiFormulationUnit",
    title:
      "Production, Mixing & Drying Room and Formulation Unit for Antagonistic fungi/ Entomopathogenic fungi",
  },
  {
    key: "bacteriaFormulationUnit",
    title:
      "Inoculation, Fermentor, & Sterilization Room and Formulation unit for Antagonistic bacteria/ Entomotoxic bacteria",
  },
  { key: "packagingStorage", title: "Packaging and storage room" },
  { key: "qcLab", title: "Quality Control laboratory" },
  { key: "protectiveClothing", title: "Protective clothing" },
  { key: "respiratoryDevices", title: "Respiratory devices" },
  { key: "firstAid", title: "First Aid Measure" },
  {
    key: "wasteDisposal",
    title:
      "Waste disposal arrangement in compliance with Pollution Control norms",
  },
] as const;

export const plantEquipmentRequirement = [
  {
    key: "plantFermentor",
    title: "Plant Fermentor with all accessories / Bioreactor / Shaker",
  },
  { key: "steamBioler", title: "Steam Boiler" },
  { key: "chillingPoint", title: "Chilling plant" },
  { key: "airCompressor", title: "Air compressor" },
  { key: "roSoftener", title: "RO/ Softener (water treatment plant)" },
  { key: "distillationUnit", title: "Distillation Unit" },
  { key: "microCentrifuge", title: "Micro centrifuge" },
  { key: "magneticStirrer", title: "Magnetic stirrer" },
  { key: "sieves", title: "300u and 160u Sieves" },
  { key: "electronicWeighingBalance", title: "Electronic Weighing Balance" },
  { key: "blenderHomogenizer", title: "Blender/Homogenizer" },
  { key: "vortex", title: "Vortex" },
  { key: "vibroScreen", title: "Vibro-screen" },
  { key: "autoclavableBag", title: "Autoclavable bag" },
  { key: "airtightContainer", title: "Large air tight container" },
  { key: "pouchSealingMachine", title: "Pouch sealing machine" },
  { key: "boxStrappingMachine", title: "Box strapping machine" },
  { key: "racksCabinet", title: "Racks and cabinet" },
] as const;

export const labEquipmentRequirement = [
    { key: "autoclave", title: "Autoclave" },
    { key: "waterBath", title: "Water bath" },
    { key: "shakingIncubator", title: "Shaking incubator" },
    { key: "refrigerator", title: "Refrigerator" },
    { key: "thermoHygrometer", title: "Thermo hygrometer" },
    { key: "uvLight", title: "U. V. light" },
    { key: "bodIncubator", title: "BOD Incubator" },
    { key: "hotAirOven", title: "Hot Air oven" },
    { key: "laminarFlow", title: "Laminar Flow" },
    { key: "pHMeter", title: "pH meter" },
    { key: "balance", title: "Balance (2-3 decimal places)" },
    { key: "vacuumPump", title: "Vacuum pump" },
    { key: "hotPlate", title: "Hot plate" },
    { key: "deepFreezer", title: "Deep freezer" },
    { key: "vibroScreen", title: "Vibro-screen" },
    { key: "spirit", title: "Spirit" },
    { key: "microscope", title: "Microscope and all accessories" },
    { key: "glassware", title: "Glassware viz. Conical Flasks, Test tubes, Beaker etc" },
    { key: "petriDishes", title: "Petri dishes" },
    { key: "titanium", title: "Titanium inoculating needles" },
    { key: "pipetteFillers", title: "Pipette fillers" },
    { key: "pipettes", title: "Pipettes (0.1 ml to 20 ml)" },
    { key: "haemocytometer", title: "Haemocytometer" },
    { key: "colonyCounter", title: "Colony counter" },
  ] as const;

  export const botonicalGeneralRequirement = [
    {
      key: "extractionRoom",
      title: "Extraction room",
    },
    {
      key: "productionRoom",
      title: "Production room",
    },
    {
      key: "formulationUnit",
      title: "Formulation unit",
    },
    {
      key: "packingAndStoragRoom",
      title: "Packing and storage room",
    },
    {
      key: "qcLaboratory",
      title: "Quality control laboratory",
    },
    {
      key: "protectiveClothing",
      title: "Protective clothing",
    },
    {
      key: "respiratoryDevices",
      title: "Respiratory devices",
    },
    {
      key: "firstAidMeasures",
      title: "First aid measures",
    },
    {
      key: "wasteDisposal",
      title:
        "Waste disposal arrangement in compliance with Pollution Control norms",
    },
  ] as const;


  export const botinicalPlantEquipmentRequirement = [
    { key: "vessels", title: "Phase separation vessels" },
    { key: "decanter", title: "Decanter" },
    { key: "mixingVessels", title: "Mixing vessels with stirrer" },
    { key: "centrifuge", title: "Centrifuge" },
    { key: "soxhletApparatus", title: "Soxhlet apparatus" },
    { key: "thermometer", title: "Electric oven with thermometer" },
    { key: "chemicalCylinders", title: "Chemical measuring cylinders" },
    { key: "chemicalPumps", title: "Chemical transfer pumps" },
    { key: "pressurePump", title: "Filter pressure pump" },
    { key: "measuringCans", title: "Measuring cans" },
    { key: "weighingMachine", title: "Electric weighing machine" },
    { key: "counterScales", title: "Counter scales" },
    { key: "filtrationAssembly", title: "Filtration assembly" },
    { key: "distillationUnit", title: "Water distillation unit" },
    { key: "wristShaker", title: "Wrist action shaker" },
    { key: "blender", title: "Blender" },
    { key: "vortex", title: "Vortex" },
    { key: "largeContainers", title: "Large air tight containers" },
    { key: "fillingTrays", title: "Material filling trays" },
    { key: "storageTank", title: "Storage tank" },
    { key: "fillingMachine", title: "Filling machine" },
    { key: "sealingMachine", title: "Sealing machine" },
    { key: "packingAccessories", title: "Packing accessories" },
  ] as const;

  export const botnicalLabEquipmentRequirement = [
    { key: "hpclSystem", title: "HPLC System" },
    { key: "phMeter", title: "pH meter" },
    { key: "spectrophotometer", title: "Spectrophotometer" },
    { key: "refrigerator", title: "Refrigerator" },
    { key: "thermometer", title: "Thermometer" },
    { key: "microscope", title: "Microscope" },
    { key: "autoclave", title: "Autoclave" },
    { key: "uvlamp", title: "U. V Lamp" },
    { key: "flashPointApparatus", title: "Abel flash point Apparatus" },
    { key: "incubator", title: "Incubator" },
    {
      key: "glasswareEtc",
      title:
        "Glassware viz. Conical Flasks, Test tubes, Beaker, Separating funnel, Funnels, Glass tubes, etc",
    },
    { key: "pipetteFillers", title: "Pipette fillers" },
    { key: "pipette", title: "Pipette" },
    { key: "burette", title: "Burette" },
    { key: "TLCApparatus", title: "TLC apparatus & accessories" },
    { key: "microSyringes", title: "Micro-syringes" },
  ] as const;

  export const baculovirusesGeneralRequirementList = [
    {
      key: "postCultureRoom",
      title: "Post culture production room with temperature and humidity control",
    },
    {
      key: "mothOvipositionRoom",
      title: "Moth ovi-position room with temperature and humidity control",
    },
    {
      key: "productionRoom",
      title: "Production room with temperature and humidity control",
    },
    {
      key: "dietRoom",
      title: "Diet preparation room",
    },
    {
      key: "virusProcessingLab",
      title: "Virus processing lab",
    },
    {
      key: "qcLab",
      title: "Quality control lab",
    },
    {
      key: "formulationUnit",
      title: "Formulation unit",
    },
    {
      key: "coldStorage",
      title: "Cold storage",
    },
    {
      key: "washSterilizationFacility",
      title: "Washing and sterilization facility",
    },
    {
      key: "storeRoom",
      title: "Stores room",
    },
    {
      key: "protectiveClothing",
      title: "Protective clothing",
    },
    {
      key: "respiratoryDevices",
      title: "Respiratory devices",
    },
    {
      key: "firstAid",
      title: "First aid measures",
    },
    {
      key: "wasteDisposal",
      title:
        "Waste disposal arrangement in compliance with Pollution Control norms",
    },
  ] as const;


  export const equipmentRequirementList = [
    { key: "dietPrepMachine", title: "Diet preparation machine (mixer)" },
    { key: "dietDispenser", title: "Diet dispenser" },
    { key: "multiChannelPipette", title: "Multi channel pipette" },
    { key: "vacuumPump", title: "Vacuum pump with an aspirator" },
    { key: "blenders", title: "Blenders" },
    { key: "multiPurposeCentrifuges", title: "Multipurpose centrifuges" },
    {
      key: "bodIncubator",
      title:
        "B.O.D incubator or an incubator room or an environmental chamber",
    },
    { key: "scaleBalance", title: "Scale balance" },
    { key: "digitalBalance", title: "Digital balance" },
    {
      key: "haemocytometer",
      title: "Haemocytometer shallow depth Counting chamber",
    },
    { key: "hotAirOven", title: "Hot air oven" },
    { key: "compoundResearchMicroscope", title: "Compound research microscope" },
    { key: "zoomMicroscope", title: "Zoom microscope" },
    { key: "vortexMixers", title: "Vortex mixers" },
    { key: "tallyCounters", title: "Tally counters" },
    { key: "electricStove", title: "Electric stove" },
    { key: "autoclave", title: "Autoclave" },
    { key: "shaker", title: "Shaker" },
    { key: "waterDistillationUnit", title: "Water distillation unit" },
    { key: "airConditioners", title: "Air conditioners" },
    { key: "humidifiers", title: "Humidifiers" },
    { key: "ovipositionIronCage", title: "Oviposition iron cage" },
    { key: "washingMachine", title: "Washing machine" },
    { key: "racksAndCabinet", title: "Racks and cabinet" },
    { key: "refrigerators", title: "Refrigerators" },
  ] as const;

  export const machineryAndEquipmentFields = [
    { key: "controlConsole", label: "Control console" },
    { key: "feedTank", label: "Feed tank for raw material" },
    { key: "reactors", label: "Reactors" },
    { key: "distillationTowers", label: "Distillation towers" },
    { key: "evaporators", label: "Evaporators" },
    {
      key: "thermalEquipment",
      label:
        "Condenser / heat exchanger / boiler/ extinguisher plant / chilling system / steam plant",
    },
    { key: "crystallizer", label: "Crystallizer" },
    { key: "centrifuge", label: "Centrifuge" },
    { key: "drier", label: "Drier" },
    { key: "phaseSeparator", label: "Phase separator" },
    { key: "extractor", label: "Extractor" },
    { key: "storageTank", label: "Storage tank" },
    { key: "processWaterTank", label: "Process water tank" },
    { key: "pipeLines", label: "Pipelines with conventional colour code" },
    { key: "gasPlant", label: "Gas plant" },
  ];
  
  
  
  
  
  
