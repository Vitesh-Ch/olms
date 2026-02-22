import React from "react";
import { Platform, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { BioPesticidesFormData } from "../../../shared/interfaces/pesticides/bioPesticides/bioPesticidesFormData.interface";
import { BioPesticidesApplication } from "../../../shared/interfaces/pesticides/bioPesticides/bioPesticidesApplication.interface";
import OLMSButton from "../../shared/components/OLMSButton";
import { Messages } from "../../../shared/utilities/messages";
import { theme } from "../../theme/core";
import { useForm } from "react-hook-form";
import EquipCard from "../../shared/components/OLMSEQuipCard";
import Icon from 'react-native-vector-icons/AntDesign';
import { useState } from "react";
import OLMSInputField from "../../shared/components/OLMSInputField";
import OLMSDatePicker from "../../shared/components/OLMSDatePicker";
import { usePreview } from "../../composable/Pdf";
import { zodResolver } from "@hookform/resolvers/zod";
import { bioPesticidesStep4Schema } from "../../../shared/validation/schemas";
import { GeneralRequirement, LabEquipmentRequirement, ManPowerRequirement, PlantEquipmentRequirement } from "../../../shared/interfaces/pesticides/bioPesticides/bioPesticidesDetails.interface";
import { AppcbDetails } from "../../../shared/interfaces/pesticides/manufacturing/appcbDeatils.interface";
import PreviewCheck from "../../shared/components/OLMSPreviewCheck";
interface Step {
  nextStep: (data: Partial<BioPesticidesFormData>) => void;
  prevStep: () => void;
  pesticidesData: BioPesticidesApplication;
}
const BioPesticidesStepFourScreen: React.FC<Step> = ({ nextStep, prevStep, pesticidesData }) => {
    const manPowerRequirement  = pesticidesData?.formData?.microbialBioPesticides?.manPowerRequirement || {};
    const generalRequirement = pesticidesData?.formData?.microbialBioPesticides?.generalRequirement || {};
    const plantEquipmentRequirement = pesticidesData?.formData?.microbialBioPesticides?.plantEquipmentRequirement || {};
    const labEquipmentRequirement = pesticidesData?.formData?.microbialBioPesticides?.labEquipmentRequirement || {};
    const appcbConsentCapacity = pesticidesData?.formData?.microbialBioPesticides?.appcbConsentCapacity || {};
    const otherInfo = pesticidesData?.formData?.microbialBioPesticides?.otherInfo || '';
    
    const [isManPower, setManPower] = useState(true);
    const [isGeneral, setGeneral] = useState(true);
    const [isPlant, setPlant] = useState(true);
    const [isEquip, setEquip] = useState(true);
    const [data, setData] = useState<Uint8Array | null>(null);


    const { bioPesticidesMicrobialPreview } = usePreview();
    
    const handleStepThreePrevious = () => {
        prevStep();
    };

    const { handleSubmit, control , formState : { errors }, watch } = useForm<BioPesticidesFormData>({
        resolver:zodResolver(bioPesticidesStep4Schema),
        mode:'all',
        defaultValues: {
            microbialBioPesticides: {
                manPowerRequirement: {
                    qcBiologist: manPowerRequirement.qcBiologist ?? ({} as ManPowerRequirement),
                    supervisor: manPowerRequirement.supervisor ?? ({} as ManPowerRequirement),
                },
                generalRequirement: {
                    fungiFormulationUnit: generalRequirement.fungiFormulationUnit ?? ({} as GeneralRequirement),
                    bacteriaFormulationUnit: generalRequirement.bacteriaFormulationUnit ?? ({} as GeneralRequirement),
                    packagingStorage: generalRequirement.packagingStorage ?? ({} as GeneralRequirement),
                    qcLab: generalRequirement.qcLab ?? ({} as GeneralRequirement),
                    protectiveClothing: generalRequirement.protectiveClothing ?? ({} as GeneralRequirement),
                    respiratoryDevices: generalRequirement.respiratoryDevices ?? ({} as GeneralRequirement),
                    firstAid: generalRequirement.firstAid ?? ({} as GeneralRequirement),
                    wasteDisposal: generalRequirement.wasteDisposal ?? ({} as GeneralRequirement),
                },
                plantEquipmentRequirement: {
                    plantFermentor: plantEquipmentRequirement.plantFermentor ?? ({} as PlantEquipmentRequirement),
                    steamBioler: plantEquipmentRequirement.steamBioler ?? ({} as PlantEquipmentRequirement),
                    chillingPoint: plantEquipmentRequirement.chillingPoint ?? ({} as PlantEquipmentRequirement),
                    airCompressor: plantEquipmentRequirement.airCompressor ?? ({} as PlantEquipmentRequirement),
                    roSoftener: plantEquipmentRequirement.roSoftener ?? ({} as PlantEquipmentRequirement),
                    distillationUnit: plantEquipmentRequirement.distillationUnit ?? ({} as PlantEquipmentRequirement),
                    microCentrifuge: plantEquipmentRequirement.microCentrifuge ?? ({} as PlantEquipmentRequirement),
                    magneticStirrer: plantEquipmentRequirement.magneticStirrer ?? ({} as PlantEquipmentRequirement),
                    sieves: plantEquipmentRequirement.sieves ?? ({} as PlantEquipmentRequirement),
                    electronicWeighingBalance: plantEquipmentRequirement.electronicWeighingBalance ?? ({} as PlantEquipmentRequirement),
                    blenderHomogenizer: plantEquipmentRequirement.blenderHomogenizer ?? ({} as PlantEquipmentRequirement),
                    vortex: plantEquipmentRequirement.vortex ?? ({} as PlantEquipmentRequirement),
                    vibroScreen: plantEquipmentRequirement.vibroScreen ?? ({} as PlantEquipmentRequirement),
                    autoclavableBag: plantEquipmentRequirement.autoclavableBag ?? ({} as PlantEquipmentRequirement),
                    airtightContainer: plantEquipmentRequirement.airtightContainer ?? ({} as PlantEquipmentRequirement),
                    pouchSealingMachine: plantEquipmentRequirement.pouchSealingMachine ?? ({} as PlantEquipmentRequirement),
                    boxStrappingMachine: plantEquipmentRequirement.boxStrappingMachine ?? ({} as PlantEquipmentRequirement),
                    racksCabinet: plantEquipmentRequirement.racksCabinet ?? ({} as LabEquipmentRequirement)
                },
                labEquipmentRequirement: {
                    autoclave: labEquipmentRequirement.autoclave ?? ({} as LabEquipmentRequirement),
                    waterBath: labEquipmentRequirement.waterBath ?? ({} as LabEquipmentRequirement),
                    shakingIncubator: labEquipmentRequirement.shakingIncubator ?? ({} as LabEquipmentRequirement),
                    refrigerator: labEquipmentRequirement.refrigerator ?? ({} as LabEquipmentRequirement),
                    thermoHygrometer: labEquipmentRequirement.thermoHygrometer ?? ({} as LabEquipmentRequirement),
                    uvLight: labEquipmentRequirement.uvLight ?? ({} as LabEquipmentRequirement),
                    bodIncubator: labEquipmentRequirement.bodIncubator ?? ({} as LabEquipmentRequirement),
                    hotAirOven: labEquipmentRequirement.hotAirOven ?? ({} as LabEquipmentRequirement),
                    laminarFlow: labEquipmentRequirement.laminarFlow ?? ({} as LabEquipmentRequirement),
                    pHMeter: labEquipmentRequirement.pHMeter ?? ({} as LabEquipmentRequirement),
                    balance: labEquipmentRequirement.balance ?? ({} as LabEquipmentRequirement),
                    vacuumPump: labEquipmentRequirement.vacuumPump ?? ({} as LabEquipmentRequirement),
                    vibroScreen: labEquipmentRequirement.vibroScreen ?? ({} as LabEquipmentRequirement),
                    hotPlate: labEquipmentRequirement.hotPlate ?? ({} as LabEquipmentRequirement),
                    deepFreezer: labEquipmentRequirement.deepFreezer ?? ({} as LabEquipmentRequirement),
                    spirit: labEquipmentRequirement.spirit ?? ({} as LabEquipmentRequirement),
                    microscope: labEquipmentRequirement.microscope ?? ({} as LabEquipmentRequirement),
                    glassware: labEquipmentRequirement.glassware ?? ({} as LabEquipmentRequirement),
                    petriDishes: labEquipmentRequirement.petriDishes ?? ({} as LabEquipmentRequirement),
                    titanium: labEquipmentRequirement.titanium ?? ({} as LabEquipmentRequirement),
                    pipetteFillers: labEquipmentRequirement.pipetteFillers ?? ({} as LabEquipmentRequirement),
                    pipettes: labEquipmentRequirement.pipettes ?? ({} as LabEquipmentRequirement),
                    haemocytometer: labEquipmentRequirement.haemocytometer ?? ({} as LabEquipmentRequirement),
                    colonyCounter: labEquipmentRequirement.colonyCounter ?? ({} as LabEquipmentRequirement),
                },
                appcbConsentCapacity: {
                    establishment: appcbConsentCapacity.establishment ?? ({} as AppcbDetails),
                    operations: appcbConsentCapacity.operations ?? ({} as AppcbDetails),
                },
                otherInfo: otherInfo || '',
            },
        },
    });

    const handleFiveStep = (data: Partial<BioPesticidesFormData>) => {
        console.log('step data', JSON.stringify(data));
        nextStep(data);
    };

    const handleValidation = (errors: unknown) => {
        console.log('Validation Errors:', JSON.stringify(errors));
    };

    const handlesPreview = async () => {
        const data = watch('microbialBioPesticides');
        const formData: BioPesticidesFormData = {
              ...(pesticidesData.formData ?? {}),
              microbialBioPesticides: data,
            };
        try {
          const res = await bioPesticidesMicrobialPreview(formData);
          setData(res);
        } catch (error) {
          console.error('error', error);
        }
      };

    return (
            <View style={styles.container}>
                <View style={styles.textView}>
                    <Text style={styles.fieldsheader}>Details of microbial bioPesticides (Antagonistic fungi,Entomopathogenic fungi,Antagonistic bacteria, Entomotoxic bacteria)<Text style={styles.requiredIcon}> *</Text></Text>
                </View>
                <View style={styles.topMargin}>
                    <View style={styles.manBox}>
                        <TouchableOpacity style={styles.header} onPress={() => setManPower(!isManPower)}>
                            <View style={styles.textContainer}>
                            <Text style={styles.title}>Manpower Requirement</Text>
                            </View>
                            <Icon name={isManPower ? 'up' : 'down'} size={16} color="black" />
                        </TouchableOpacity>

                        {isManPower && (
                            <>
                            <EquipCard
                                title="Quality Control Biologist"
                                control={control}
                                name="microbialBioPesticides.manPowerRequirement.qcBiologist"
                                errors={errors?.microbialBioPesticides?.manPowerRequirement?.qcBiologist}
                            />
                            <EquipCard
                                title="Sufficient personnel to supervise production or maintenance or stores etc"
                                control={control}
                                name="microbialBioPesticides.manPowerRequirement.supervisor"
                                errors={errors?.microbialBioPesticides?.manPowerRequirement?.supervisor}
                            />
                            </>
                        )}
                    </View>
                    <View style={styles.manBox}>
                        <TouchableOpacity style={styles.header} onPress={() => setGeneral(!isGeneral)}>
                            <View style={styles.textContainer}>
                            <Text style={styles.title}>General Requirement</Text>
                            </View>
                            <Icon name={isGeneral ? 'up' : 'down'} size={16} color="black" />
                        </TouchableOpacity>

                        {isGeneral && (
                            <>
                            <EquipCard
                                title="Production Mixing and Drying Room and Formulation Unit for Antagonistic fungi or Entomopathogenic fungi"
                                control={control}
                                name="microbialBioPesticides.generalRequirement.fungiFormulationUnit"
                                errors={errors?.microbialBioPesticides?.generalRequirement?.fungiFormulationUnit}
                            />
                            <EquipCard
                                title="Inoculation Fermentor and Sterilization Room and Formulation unit for Antagonistic fungi or Entomopathogenic fungi"
                                control={control}
                                name="microbialBioPesticides.generalRequirement.bacteriaFormulationUnit"
                                errors={errors?.microbialBioPesticides?.generalRequirement?.bacteriaFormulationUnit}
                            />
                            <EquipCard
                                title="Packaging and storge room"
                                control={control}
                                name="microbialBioPesticides.generalRequirement.packagingStorage"
                                errors={errors?.microbialBioPesticides?.generalRequirement?.packagingStorage}
                            />
                            <EquipCard
                                title="Quality Control laboratory"
                                control={control}
                                name="microbialBioPesticides.generalRequirement.qcLab"
                                errors={errors?.microbialBioPesticides?.generalRequirement?.qcLab}
                            />
                            <EquipCard
                                title="Protective clothing"
                                control={control}
                                name="microbialBioPesticides.generalRequirement.protectiveClothing"
                                errors={errors?.microbialBioPesticides?.generalRequirement?.protectiveClothing}
                            />
                            <EquipCard
                                title="Respiratory devices"
                                control={control}
                                name="microbialBioPesticides.generalRequirement.respiratoryDevices"
                                errors={errors?.microbialBioPesticides?.generalRequirement?.respiratoryDevices}
                            />
                            <EquipCard
                                title="First Aid Measures"
                                control={control}
                                name="microbialBioPesticides.generalRequirement.firstAid"
                                errors={errors?.microbialBioPesticides?.generalRequirement?.firstAid}
                            />
                            <EquipCard
                                title="Waste disposal arrangement in compliance with Pollution Control norms"
                                control={control}
                                name="microbialBioPesticides.generalRequirement.wasteDisposal"
                                errors={errors?.microbialBioPesticides?.generalRequirement?.wasteDisposal}
                            />
                            </>
                        )}
                    </View>
                    <View style={styles.manBox}>
                        <TouchableOpacity style={styles.header} onPress={() => setPlant(!isPlant)}>
                            <View style={styles.textContainer}>
                            <Text style={styles.title}>Plant Equipment Requirement</Text>
                            </View>
                            <Icon name={isPlant ? 'up' : 'down'} size={16} color="black" />
                        </TouchableOpacity>

                        {isPlant && (
                            <>
                            <EquipCard
                                title="Plant Fermentor with all accessories or Bioreactor or Shaker"
                                control={control}
                                name="microbialBioPesticides.plantEquipmentRequirement.plantFermentor"
                                errors={errors?.microbialBioPesticides?.plantEquipmentRequirement?.plantFermentor}
                            />
                            <EquipCard
                                title="Steam Boiler"
                                control={control}
                                name="microbialBioPesticides.plantEquipmentRequirement.steamBioler"
                                errors={errors?.microbialBioPesticides?.plantEquipmentRequirement?.steamBioler}
                            />
                            <EquipCard
                                title="Chilling plant"
                                control={control}
                                name="microbialBioPesticides.plantEquipmentRequirement.chillingPoint"
                                errors={errors?.microbialBioPesticides?.plantEquipmentRequirement?.chillingPoint}
                            />
                            <EquipCard
                                title="Air compressor"
                                control={control}
                                name="microbialBioPesticides.plantEquipmentRequirement.airCompressor"
                                errors={errors?.microbialBioPesticides?.plantEquipmentRequirement?.airCompressor}
                            />
                            <EquipCard
                                title="RO or Softener water treatment plant"
                                control={control}
                                name="microbialBioPesticides.plantEquipmentRequirement.roSoftener"
                                errors={errors?.microbialBioPesticides?.plantEquipmentRequirement?.roSoftener}
                            />
                            <EquipCard
                                title="Distillation Unit"
                                control={control}
                                name="microbialBioPesticides.plantEquipmentRequirement.distillationUnit"
                                errors={errors?.microbialBioPesticides?.plantEquipmentRequirement?.distillationUnit}
                            />
                            <EquipCard
                                title="Micro centrifuge"
                                control={control}
                                name="microbialBioPesticides.plantEquipmentRequirement.microCentrifuge"
                                errors={errors?.microbialBioPesticides?.plantEquipmentRequirement?.microCentrifuge}
                            />
                            <EquipCard
                                title="Magnetic stirrer"
                                control={control}
                                name="microbialBioPesticides.plantEquipmentRequirement.magneticStirrer"
                                errors={errors?.microbialBioPesticides?.plantEquipmentRequirement?.magneticStirrer}
                            />
                            <EquipCard
                                // title="300µ and 160 Sieveµ"
                                title="300 and 160 Sieve"
                                control={control}
                                name="microbialBioPesticides.plantEquipmentRequirement.sieves"
                                errors={errors?.microbialBioPesticides?.plantEquipmentRequirement?.sieves}
                            />
                            <EquipCard
                                title="Electronic Weighing Balance"
                                control={control}
                                name="microbialBioPesticides.plantEquipmentRequirement.electronicWeighingBalance"
                                errors={errors?.microbialBioPesticides?.plantEquipmentRequirement?.electronicWeighingBalance}
                            />
                            <EquipCard
                                title="Blender or Homogenizer"
                                control={control}
                                name="microbialBioPesticides.plantEquipmentRequirement.blenderHomogenizer"
                                errors={errors?.microbialBioPesticides?.plantEquipmentRequirement?.blenderHomogenizer}
                            />
                            <EquipCard
                                title="Vortex"
                                control={control}
                                name="microbialBioPesticides.plantEquipmentRequirement.vortex"
                                errors={errors?.microbialBioPesticides?.plantEquipmentRequirement?.vortex}
                            />
                            <EquipCard
                                title="Vibro screen"
                                control={control}
                                name="microbialBioPesticides.plantEquipmentRequirement.vibroScreen"
                                errors={errors?.microbialBioPesticides?.plantEquipmentRequirement?.vibroScreen}
                            />
                            <EquipCard
                                title="Autoclavable bag"
                                control={control}
                                name="microbialBioPesticides.plantEquipmentRequirement.autoclavableBag"
                                errors={errors?.microbialBioPesticides?.plantEquipmentRequirement?.autoclavableBag}
                            />
                            <EquipCard
                                title="Large air tight container"
                                control={control}
                                name="microbialBioPesticides.plantEquipmentRequirement.airtightContainer"
                                errors={errors?.microbialBioPesticides?.plantEquipmentRequirement?.airtightContainer}
                            />
                            <EquipCard
                                title="Pounch sealing machine"
                                control={control}
                                name="microbialBioPesticides.plantEquipmentRequirement.pouchSealingMachine"
                                errors={errors?.microbialBioPesticides?.plantEquipmentRequirement?.pouchSealingMachine}
                            />
                            <EquipCard
                                title="Box strapping machine"
                                control={control}
                                name="microbialBioPesticides.plantEquipmentRequirement.boxStrappingMachine"
                                errors={errors?.microbialBioPesticides?.plantEquipmentRequirement?.boxStrappingMachine}
                            />
                            <EquipCard
                                title="Racks and cabinet"
                                control={control}
                                name="microbialBioPesticides.plantEquipmentRequirement.racksCabinet"
                                errors={errors?.microbialBioPesticides?.plantEquipmentRequirement?.racksCabinet}
                            />
                            </>
                        )}
                    </View>
                    <View style={styles.manBox}>
                        <TouchableOpacity style={styles.header} onPress={() => setEquip(!isEquip)}>
                            <View style={styles.textContainer}>
                            <Text style={styles.title}>Laboratory Equipment/ Instrument requirement</Text>
                            </View>
                            <Icon name={isEquip ? 'up' : 'down'} size={16} color="black" />
                        </TouchableOpacity>

                        {isEquip && (
                            <>
                            <EquipCard
                                title="Autoclave"
                                control={control}
                                name="microbialBioPesticides.labEquipmentRequirement.autoclave"
                                errors={errors?.microbialBioPesticides?.labEquipmentRequirement?.autoclave}
                            />
                            <EquipCard
                                title="Water bath"
                                control={control}
                                name="microbialBioPesticides.labEquipmentRequirement.waterBath"
                                errors={errors?.microbialBioPesticides?.labEquipmentRequirement?.waterBath}
                            />
                            <EquipCard
                                title="Shaking incubator"
                                control={control}
                                name="microbialBioPesticides.labEquipmentRequirement.shakingIncubator"
                                errors={errors?.microbialBioPesticides?.labEquipmentRequirement?.shakingIncubator}
                            />
                            <EquipCard
                                title="Refrigerator"
                                control={control}
                                name="microbialBioPesticides.labEquipmentRequirement.refrigerator"
                                errors={errors?.microbialBioPesticides?.labEquipmentRequirement?.refrigerator}
                            />
                            <EquipCard
                                title="Thermo hygrometer"
                                control={control}
                                name="microbialBioPesticides.labEquipmentRequirement.thermoHygrometer"
                                errors={errors?.microbialBioPesticides?.labEquipmentRequirement?.thermoHygrometer}
                            />
                            <EquipCard
                                title="U V light"
                                control={control}
                                name="microbialBioPesticides.labEquipmentRequirement.uvLight"
                                errors={errors?.microbialBioPesticides?.labEquipmentRequirement?.uvLight}
                            />
                            <EquipCard
                                title="BOD Incubator"
                                control={control}
                                name="microbialBioPesticides.labEquipmentRequirement.bodIncubator"
                                errors={errors?.microbialBioPesticides?.labEquipmentRequirement?.bodIncubator}
                            />
                            <EquipCard
                                title="Hot Air oven"
                                control={control}
                                name="microbialBioPesticides.labEquipmentRequirement.hotAirOven"
                                errors={errors?.microbialBioPesticides?.labEquipmentRequirement?.hotAirOven}
                            />
                            <EquipCard
                                title="Laminar Flow"
                                control={control}
                                name="microbialBioPesticides.labEquipmentRequirement.laminarFlow"
                                errors={errors?.microbialBioPesticides?.labEquipmentRequirement?.laminarFlow}
                            />
                            <EquipCard
                                title="pH meter"
                                control={control}
                                name="microbialBioPesticides.labEquipmentRequirement.pHMeter"
                                errors={errors?.microbialBioPesticides?.labEquipmentRequirement?.pHMeter}
                            />
                            <EquipCard
                                title="Balance 2 to 3 decimal places"
                                control={control}
                                name="microbialBioPesticides.labEquipmentRequirement.balance"
                                errors={errors?.microbialBioPesticides?.labEquipmentRequirement?.balance}
                            />
                            <EquipCard
                                title="Vacuum pump"
                                control={control}
                                name="microbialBioPesticides.labEquipmentRequirement.vacuumPump"
                                errors={errors?.microbialBioPesticides?.labEquipmentRequirement?.vacuumPump}
                            />
                            <EquipCard
                                title="Vibro screen"
                                control={control}
                                name="microbialBioPesticides.labEquipmentRequirement.vibroScreen"
                                errors={errors?.microbialBioPesticides?.labEquipmentRequirement?.vibroScreen}
                            />
                            <EquipCard
                                title="Hot plate"
                                control={control}
                                name="microbialBioPesticides.labEquipmentRequirement.hotPlate"
                                errors={errors?.microbialBioPesticides?.labEquipmentRequirement?.hotPlate}
                            />
                            <EquipCard
                                title="Deep freezer"
                                control={control}
                                name="microbialBioPesticides.labEquipmentRequirement.deepFreezer"
                                errors={errors?.microbialBioPesticides?.labEquipmentRequirement?.deepFreezer}
                            />
                            <EquipCard
                                title="Spirit"
                                control={control}
                                name="microbialBioPesticides.labEquipmentRequirement.spirit"
                                errors={errors?.microbialBioPesticides?.labEquipmentRequirement?.spirit}
                            />
                            <EquipCard
                                title="Microscope and all accessories"
                                control={control}
                                name="microbialBioPesticides.labEquipmentRequirement.microscope"
                                errors={errors?.microbialBioPesticides?.labEquipmentRequirement?.microscope}
                            />
                            <EquipCard
                                title="Glassware viz Conical Flasks Test tubes Beaker etc"
                                control={control}
                                name="microbialBioPesticides.labEquipmentRequirement.glassware"
                                errors={errors?.microbialBioPesticides?.labEquipmentRequirement?.glassware}
                            />
                            <EquipCard
                                title="Petri dishes"
                                control={control}
                                name="microbialBioPesticides.labEquipmentRequirement.petriDishes"
                                errors={errors?.microbialBioPesticides?.labEquipmentRequirement?.petriDishes}
                            />
                            <EquipCard
                                title="Titanium inoculating needles"
                                control={control}
                                name="microbialBioPesticides.labEquipmentRequirement.titanium"
                                errors={errors?.microbialBioPesticides?.labEquipmentRequirement?.titanium}
                            />
                            <EquipCard
                                title="Pipette filters"
                                control={control}
                                name="microbialBioPesticides.labEquipmentRequirement.pipetteFillers"
                                errors={errors?.microbialBioPesticides?.labEquipmentRequirement?.pipetteFillers}
                            />
                            <EquipCard
                                title="Pipttes"
                                control={control}
                                name="microbialBioPesticides.labEquipmentRequirement.pipettes"
                                errors={errors?.microbialBioPesticides?.labEquipmentRequirement?.pipettes}
                            />
                            <EquipCard
                                title="Haemocytometer"
                                control={control}
                                name="microbialBioPesticides.labEquipmentRequirement.haemocytometer"
                                errors={errors?.microbialBioPesticides?.labEquipmentRequirement?.haemocytometer}
                            />
                            <EquipCard
                                title="Colony counter"
                                control={control}
                                name="microbialBioPesticides.labEquipmentRequirement.colonyCounter"
                                errors={errors?.microbialBioPesticides?.labEquipmentRequirement?.colonyCounter}
                            />
                            </>
                        )}
                        
                    </View>
                    <View style={styles.appcbView}>
                        <Text style={styles.description}>
                            Details of the Installed Capacity and APPCB Consent Capacity (KL/MTs) in the
                            Manufacturing Unit
                            <Text style={styles.requiredIcon}>*</Text>
                        </Text>
                    </View>
                    <View style={styles.appcbContainer}>
                        <Text style={styles.appcbTitle}>APPCB estabilishment</Text>
                        <View style={styles.appcb}>
                            <OLMSInputField
                            label="Formulation Type"
                            control={control}
                            name="microbialBioPesticides.appcbConsentCapacity.establishment.formulationType"
                            errorMessage={
                                errors?.microbialBioPesticides?.appcbConsentCapacity?.establishment?.formulationType
                                ?.message
                            }
                            />
                            <OLMSInputField
                            label="Installed Capacity (KL/MTs)"
                            control={control}
                            name="microbialBioPesticides.appcbConsentCapacity.establishment.capacity"
                            errorMessage={
                                errors?.microbialBioPesticides?.appcbConsentCapacity?.establishment?.capacity
                                ?.message
                            }
                            />
                            <OLMSInputField
                            label="APPCB Constant Capacity (KL/MTs)"
                            control={control}
                            name="microbialBioPesticides.appcbConsentCapacity.establishment.appcbCapacity"
                            errorMessage={
                                errors?.microbialBioPesticides?.appcbConsentCapacity?.establishment?.appcbCapacity
                                ?.message
                            }
                            />
                            <OLMSDatePicker
                            label="Validity"
                            control={control}
                            name="microbialBioPesticides.appcbConsentCapacity.establishment.validity"
                            errorMessage={
                                errors?.microbialBioPesticides?.appcbConsentCapacity?.establishment?.validity
                                ?.message
                            }
                            />
                        </View>
                        <Text style={styles.appcbTitle}>APPCB Operations</Text>
                        <View style={styles.appcb}>
                            <OLMSInputField
                            label="Formulation Type"
                            control={control}
                            name="microbialBioPesticides.appcbConsentCapacity.operations.formulationType"
                            errorMessage={
                                errors?.microbialBioPesticides?.appcbConsentCapacity?.operations?.formulationType
                                ?.message
                            }
                            />
                            <OLMSInputField
                            label="Installed Capacity (KL/MTs)"
                            control={control}
                            name="microbialBioPesticides.appcbConsentCapacity.operations.capacity"
                            errorMessage={
                                errors?.microbialBioPesticides?.appcbConsentCapacity?.operations?.capacity
                                ?.message
                            }
                            />
                            <OLMSInputField
                            label="APPCB Constant Capacity (KL/MTs)"
                            control={control}
                            name="microbialBioPesticides.appcbConsentCapacity.operations.appcbCapacity"
                            errorMessage={
                                errors?.microbialBioPesticides?.appcbConsentCapacity?.operations?.appcbCapacity
                                ?.message
                            }
                            />
                            <OLMSDatePicker
                            label="Validity"
                            control={control}
                            name="microbialBioPesticides.appcbConsentCapacity.operations.validity"
                            errorMessage={
                                errors?.microbialBioPesticides?.appcbConsentCapacity?.operations?.validity?.message
                            }
                            />
                        </View>
                    </View>
                    <Text style={styles.description}>
                        Download and scan the Statement Signed by the Authorized Signatory on the List of
                        Machinery, Lab Equipment and infrastructural facilities available in the unit towards the
                        products proposed for manufacturing as per Insecticides Act, 1968 & Chapter VIII of
                        Insecticide Rules, 1971 and upload it in the checklist
                        <Text style={styles.requiredIcon}>*</Text>
                    </Text>
                    <Text style={styles.fieldsheader}>
                        Must download declaration document
                        <Text style={styles.requiredIcon}>*</Text>
                    </Text>
                    <PreviewCheck
                        text="Download the microbial biopesticides statement"
                        onPress={() => handlesPreview()}
                        pdfBytes={data}
                        fileName="FormulationsDocument"
                    />
                    <Text style={styles.fieldsheader}>Any other Relevant Information</Text>
                    <OLMSInputField
                        label="Description"
                        multiline={true}
                        control={control}
                        name="microbialBioPesticides.otherInfo"
                        errorMessage={errors.microbialBioPesticides?.otherInfo?.message}
                    />
                </View>
                <View style={styles.buttonContainer}>
                    <OLMSButton
                    title={Messages.DisplayMessages.prev}
                    onPress={handleStepThreePrevious}
                    isPrev={true}
                    leftIcon="chevron-back"
                    buttonSizeStyle={styles.nextButtonSize}
                    buttonStyle={styles.buttonText}
                    linearColors={['#fff', '#fff']}
                    />
                    <OLMSButton
                    title={Messages.DisplayMessages.next}
                    onPress={handleSubmit(
                        (data) => handleFiveStep(data as Partial<BioPesticidesFormData>),
                        handleValidation,
                    )}
                    rightIcon="chevron-forward"
                    buttonSizeStyle={styles.nextButtonSize}
                    buttonStyle={styles.previewButton}
                    />
                </View>
                
            </View>
    );
} 
const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingHorizontal: 30,
    },
    textContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    textView: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    fieldsheader: {
        fontSize: theme.fontSizes.olms_large,
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: 'bold',
        color: theme.colors.olms_dark_teal,
        marginTop: 10,
    },
    requiredIcon: {
        color: theme.colors.olms_error_red,
        marginLeft: 15,
        fontSize: theme.fontSizes.olms_normal,
    },
    manBox: {
        backgroundColor: theme.colors.olms_primary_white,
        padding: 10,
        marginTop: 20,
        borderWidth: 1,
        borderColor: theme.colors.olms_light_gray_2,
        borderRadius: 5,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 12,
        gap: 10,
    },
    title: {
        marginTop: 10,
        fontSize: 16,
        fontWeight: 'bold',
    },
    topMargin: {
        marginTop: 10,
    },

    buttonContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 20,
    },
    previewButton: {
        paddingLeft: Platform.OS === 'android' ? 10 : 30,
        paddingRight: Platform.OS === 'android' ? 10 : 20,
        marginBottom: Platform.OS === 'android' ? 0 : 20,
        marginLeft: Platform.OS === 'android' ? 0 : -20,
        color: theme.colors.olms_primary_white,
        fontWeight: Platform.OS === 'android' ? '500' : '600',
    },
    nextButtonSize: {
        width: Platform.OS === 'android' ? 110 : 130,
        color: theme.colors.olms_primary_white,
        fontSize: theme.fontSizes.olms_normal,
    },
    buttonText: {
        marginBottom: Platform.OS === 'android' ? 0 : 20,
        color: theme.colors.olms_primary_white,
        fontWeight: 'bold',
        marginRight: Platform.OS === 'android' ? 0 : 20,
    },
    appcbView: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 30,
    },
    description: {
        fontSize: theme.fontSizes.olms_medium,
        color: theme.colors.olms_primary_black,
        fontWeight: 'bold',
        marginBottom: 10,
    },
    appcbContainer: {
        // backgroundColor: theme.colors.olms_light_gray_3,
        padding: 15,
        marginTop: 10,
    },
    appcb: {
        marginBottom: 20,
    },
    appcbTitle: {
        color: theme.colors.olms_primary_black,
        fontSize: theme.fontSizes.olms_medium,
        fontWeight: '600',
        marginBottom: 10,
    },
}); 

export default BioPesticidesStepFourScreen;