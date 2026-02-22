import React from "react";
import { Platform, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { BioPesticidesFormData } from "../../../shared/interfaces/pesticides/bioPesticides/bioPesticidesFormData.interface";
import { BioPesticidesApplication } from "../../../shared/interfaces/pesticides/bioPesticides/bioPesticidesApplication.interface";
import { theme } from "../../theme/core";
import OLMSButton from "../../shared/components/OLMSButton";
import OLMSInputField from "../../shared/components/OLMSInputField";
import EquipCard from "../../shared/components/OLMSEQuipCard";
import Icon from 'react-native-vector-icons/AntDesign';
import { useState } from "react";
import { useForm } from "react-hook-form";
import OLMSDatePicker from "../../shared/components/OLMSDatePicker";
import { zodResolver } from "@hookform/resolvers/zod";
import { bioPesticidesStep5Schema } from "../../../shared/validation/schemas";
import { GeneralRequirement, LabEquipmentRequirement, ManPowerRequirement, PlantEquipmentRequirement, BioPesticidesDetails, BotnicalBioPesticidesDetails, BaculovirusesDetails } from "../../../shared/interfaces/pesticides/bioPesticides/bioPesticidesDetails.interface";
import { AppcbDetails } from "../../../shared/interfaces/pesticides/manufacturing/appcbDeatils.interface";
import { Messages } from "../../../shared/utilities/messages";
import PreviewCheck from "../../shared/components/OLMSPreviewCheck";
import { usePreview } from "../../composable/Pdf";
import { Applicant } from "../../../shared/interfaces/applicant/Applicant.interface";
import { Address } from "../../../shared/interfaces/address/address.interface";
import { PesticidesManufactureFirmDetails } from "../../../shared/interfaces/pesticides/manufacturing/pesticidesManfactureFirmDetails.interface";
import { Qualification } from "../../../shared/interfaces/pesticides/qualification.interface";
import { OtherStateLicense } from "../../../shared/interfaces/pesticides/manufacturing/otherStateLicense.interface";
import { DeclarationDetails } from "../../../shared/interfaces/pesticides/manufacturing/declarationDetails.interface";
import { ChallanDetails } from "../../../shared/interfaces/additionalInterfaces/challanDetails.interface";
import { BioPesticidesReqDocs } from "../../../shared/interfaces/pesticides/bioPesticides/bioPesticidesReqDocs.interface";
import { Document } from "../../../shared/interfaces/document/document.interface";
import { MarketerDetails } from "../../../shared/interfaces/pesticides/amendment/manufacturing/inclusionOfMarketerLicenseFormulation";
interface Step {
  nextStep: (data: Partial<BioPesticidesFormData>) => void;
  prevStep: () => void;
  pesticidesData: BioPesticidesApplication;
}
const BioPesticidesStepFiveScreen: React.FC<Step> = ({ nextStep, prevStep, pesticidesData }) => {
    const manPowerRequirement = pesticidesData?.formData?.botanicalBioPesticides?.manPowerRequirement || {};
    const generalRequirement = pesticidesData?.formData?.botanicalBioPesticides?.generalRequirement || {};
    const plantEquipmentRequirement = pesticidesData?.formData?.botanicalBioPesticides?.plantEquipmentRequirement || {};
    const labEquipmentRequirement = pesticidesData?.formData?.botanicalBioPesticides?.labEquipmentRequirement || {};
    const appcbConsentCapacity = pesticidesData?.formData?.botanicalBioPesticides?.appcbConsentCapacity || {};
    const otherInfo = pesticidesData?.formData?.botanicalBioPesticides?.otherInfo || '';
    
    const [isManPower, setManPower] = useState(true);
    const [isGeneral, setGeneral] = useState(true);
    const [isPlant, setPlant] = useState(true);
    const [isEquip, setEquip] = useState(true);
    const [data, setData] = useState<Uint8Array | null>(null);

    const { bioPesticidesBotanicalPreview ,bioPesticidesMicrobialPreview} = usePreview();

    const { handleSubmit, control , formState : { errors }, watch } = useForm<BioPesticidesFormData>({
        resolver:zodResolver(bioPesticidesStep5Schema),
        mode:'all',
        defaultValues: {
            botanicalBioPesticides: {
                manPowerRequirement: {
                    qcBiologist: manPowerRequirement.qcBiologist ?? ({} as ManPowerRequirement),
                    supervisor: manPowerRequirement.supervisor ?? ({} as ManPowerRequirement),
                },
                generalRequirement: {
                    extractionRoom: generalRequirement.extractionRoom ?? ({} as GeneralRequirement),
                    productionRoom: generalRequirement.productionRoom ?? ({} as GeneralRequirement),
                    formulationUnit: generalRequirement.formulationUnit ?? ({} as GeneralRequirement),
                    packingAndStoragRoom: generalRequirement.packingAndStoragRoom ?? ({} as GeneralRequirement),
                    qcLaboratory: generalRequirement.qcLaboratory ?? ({} as GeneralRequirement),
                    protectiveClothing: generalRequirement.protectiveClothing ?? ({} as GeneralRequirement),
                    respiratoryDevices: generalRequirement.respiratoryDevices ?? ({} as GeneralRequirement),
                    firstAidMeasures: generalRequirement.firstAidMeasures ?? ({} as GeneralRequirement),
                    wasteDisposal: generalRequirement.wasteDisposal ?? ({} as GeneralRequirement),
                },
                plantEquipmentRequirement: {   
                    vessels: plantEquipmentRequirement.vessels ?? ({} as PlantEquipmentRequirement),
                    decanter: plantEquipmentRequirement.decanter ?? ({} as PlantEquipmentRequirement),
                    mixingVessels: plantEquipmentRequirement.mixingVessels ?? ({} as PlantEquipmentRequirement),
                    centrifuge: plantEquipmentRequirement.centrifuge ?? ({} as PlantEquipmentRequirement),
                    soxhletApparatus: plantEquipmentRequirement.soxhletApparatus ?? ({} as PlantEquipmentRequirement),
                    thermometer: plantEquipmentRequirement.thermometer ?? ({} as PlantEquipmentRequirement),
                    chemicalCylinders: plantEquipmentRequirement.chemicalCylinders ?? ({} as PlantEquipmentRequirement),
                    chemicalPumps: plantEquipmentRequirement.chemicalPumps ?? ({} as PlantEquipmentRequirement),
                    pressurePump: plantEquipmentRequirement.pressurePump ?? ({} as PlantEquipmentRequirement),
                    measuringCans: plantEquipmentRequirement.measuringCans ?? ({} as PlantEquipmentRequirement),
                    weighingMachine: plantEquipmentRequirement.weighingMachine ?? ({} as PlantEquipmentRequirement),
                    counterScales: plantEquipmentRequirement.counterScales ?? ({} as PlantEquipmentRequirement),
                    filtrationAssembly: plantEquipmentRequirement.filtrationAssembly ?? ({} as PlantEquipmentRequirement),
                    distillationUnit: plantEquipmentRequirement.distillationUnit ?? ({} as PlantEquipmentRequirement),
                    wristShaker: plantEquipmentRequirement.wristShaker ?? ({} as PlantEquipmentRequirement),
                    blender: plantEquipmentRequirement.blender ?? ({} as PlantEquipmentRequirement),
                    vortex: plantEquipmentRequirement.vortex ?? ({} as PlantEquipmentRequirement),
                    largeContainers: plantEquipmentRequirement.largeContainers ?? ({} as PlantEquipmentRequirement),
                    fillingTrays: plantEquipmentRequirement.fillingTrays ?? ({} as PlantEquipmentRequirement),
                    storageTank: plantEquipmentRequirement.storageTank ?? ({} as PlantEquipmentRequirement),
                    fillingMachine: plantEquipmentRequirement.fillingMachine ?? ({} as PlantEquipmentRequirement),
                    sealingMachine: plantEquipmentRequirement.sealingMachine ?? ({} as PlantEquipmentRequirement),
                    packingAccessories: plantEquipmentRequirement.packingAccessories ?? ({} as PlantEquipmentRequirement),
                },
                labEquipmentRequirement: {
                    hpclSystem: labEquipmentRequirement.hpclSystem ?? ({} as LabEquipmentRequirement),
                    phMeter: labEquipmentRequirement.phMeter ?? ({} as LabEquipmentRequirement),
                    spectrophotometer: labEquipmentRequirement.spectrophotometer ?? ({} as LabEquipmentRequirement),
                    refrigerator: labEquipmentRequirement.refrigerator ?? ({} as LabEquipmentRequirement),
                    thermometer: labEquipmentRequirement.thermometer ?? ({} as LabEquipmentRequirement),
                    microscope: labEquipmentRequirement.microscope ?? ({} as LabEquipmentRequirement),
                    autoclave: labEquipmentRequirement.autoclave ?? ({} as LabEquipmentRequirement),
                    uvlamp: labEquipmentRequirement.uvlamp ?? ({} as LabEquipmentRequirement),
                    flashPointApparatus: labEquipmentRequirement.flashPointApparatus ?? ({} as LabEquipmentRequirement),
                    incubator: labEquipmentRequirement.incubator ?? ({} as LabEquipmentRequirement),
                    glasswareEtc: labEquipmentRequirement.glasswareEtc ?? ({} as LabEquipmentRequirement),
                    pipetteFillers: labEquipmentRequirement.pipetteFillers ?? ({} as LabEquipmentRequirement),
                    pipette: labEquipmentRequirement.pipette ?? ({} as LabEquipmentRequirement),
                    burette: labEquipmentRequirement.burette ?? ({} as LabEquipmentRequirement),
                    TLCApparatus: labEquipmentRequirement.TLCApparatus ?? ({} as LabEquipmentRequirement),
                    microSyringes: labEquipmentRequirement.microSyringes ?? ({} as LabEquipmentRequirement),
                },
                appcbConsentCapacity: {
                    establishment: appcbConsentCapacity.establishment ?? ({} as AppcbDetails),
                    operations: appcbConsentCapacity.operations ?? ({} as AppcbDetails),
                },
                otherInfo: otherInfo || '',
            },
        },
    });
    
    const handleStepFourPrevious = () => {
        prevStep();
    };

    const handleSixStep = (data: Partial<BioPesticidesFormData>) => {
       // console.log('step data', JSON.stringify(data));
        nextStep(data);
    };

    const handleValidation = (errors: unknown) => {
        console.log('Validation Errors:', JSON.stringify(errors));
    };

    const handlesPreview = async () => {
        const data = watch('botanicalBioPesticides');
        //console.log('data', data);
        
        // Ensure all required fields are properly initialized to prevent undefined errors
        const formData: BioPesticidesFormData = {
            applicantDetails: pesticidesData.formData?.applicantDetails ?? {} as Applicant,
            applicantAddress: pesticidesData.formData?.applicantAddress ?? {} as Address,
            firmDetails: pesticidesData.formData?.firmDetails ?? {} as PesticidesManufactureFirmDetails,
            manufacturingAddress: pesticidesData.formData?.manufacturingAddress ?? {} as Address,
            storageAddress: pesticidesData.formData?.storageAddress ?? {} as Address,
            additionalStockPointAddress: pesticidesData.formData?.additionalStockPointAddress ?? [],
            cibrcDetails: pesticidesData.formData?.cibrcDetails ?? [],
            applicantQualification: pesticidesData.formData?.applicantQualification ?? {} as Qualification,
            chemistQualification: pesticidesData.formData?.chemistQualification ?? [],
            responsiblePersonQualification: pesticidesData.formData?.responsiblePersonQualification ?? [],
            microbialBioPesticides: pesticidesData.formData?.microbialBioPesticides ?? {} as BioPesticidesDetails,
            botanicalBioPesticides: data ?? {} as BotnicalBioPesticidesDetails,
            baculovirusesDetails: pesticidesData.formData?.baculovirusesDetails ?? {} as BaculovirusesDetails,
            otherStateLicense: pesticidesData.formData?.otherStateLicense ?? {} as OtherStateLicense,
            declarationDetails: pesticidesData.formData?.declarationDetails ?? {} as DeclarationDetails,
            challanDetails: pesticidesData.formData?.challanDetails ?? {} as ChallanDetails,
            bioRequiredDocs: pesticidesData.formData?.bioRequiredDocs ?? {} as BioPesticidesReqDocs,
            snapShot: pesticidesData.formData?.snapShot ?? {} as Document,
            pdf: pesticidesData.formData?.pdf ?? {} as Document,
            marketerForLicenseDetails: pesticidesData.formData?.marketerForLicenseDetails ?? [],
            licenseDoc: pesticidesData.formData?.licenseDoc ?? {} as Document,
            eSigned: pesticidesData.formData?.eSigned ?? false,
            remarks: pesticidesData.formData?.remarks ?? '',
            legacyId: pesticidesData.formData?.legacyId ?? '',
        };
        
        try {
          // Validate that we have the required data before making the API call
          if (!data) {
            console.error('No botanical bio pesticides data available for preview');
            return;
          }
          
          const res = await bioPesticidesMicrobialPreview(formData);
          setData(res);
        } catch (error) {
          console.error('Error generating botanical bio pesticides preview:', error);
          // You might want to show a user-friendly error message here
          // For example, using a toast or alert
        }
      };
    
    return (
        <View style={styles.container}>
                <View style={styles.textView}>
                    <Text style={styles.fieldsheader}>Details of botanical biopesticides (Pyrethrum, Azadirachtin, Cymbopogon, etc.)<Text style={styles.requiredIcon}> *</Text></Text>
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
                                name="botanicalBioPesticides.manPowerRequirement.qcBiologist"
                                errors={errors?.botanicalBioPesticides?.manPowerRequirement?.qcBiologist}
                            />
                            <EquipCard
                                title="Sufficient personnel to supervise production maintenance stores etc"
                                control={control}
                                name="botanicalBioPesticides.manPowerRequirement.supervisor"
                                errors={errors?.botanicalBioPesticides?.manPowerRequirement?.supervisor}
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
                                title="Extraction room"
                                control={control}
                                name="botanicalBioPesticides.generalRequirement.extractionRoom"
                                errors={errors?.botanicalBioPesticides?.generalRequirement?.extractionRoom}
                            />
                            <EquipCard
                                title="Production room"
                                control={control}
                                name="botanicalBioPesticides.generalRequirement.productionRoom"
                                errors={errors?.botanicalBioPesticides?.generalRequirement?.productionRoom}
                            />
                            <EquipCard
                                title="Formulation unit"
                                control={control}
                                name="botanicalBioPesticides.generalRequirement.formulationUnit"
                                errors={errors?.botanicalBioPesticides?.generalRequirement?.formulationUnit}
                            />
                            <EquipCard
                                title="Packing and storage room"
                                control={control}
                                name="botanicalBioPesticides.generalRequirement.packingAndStoragRoom"
                                errors={errors?.botanicalBioPesticides?.generalRequirement?.packingAndStoragRoom}
                            />
                            <EquipCard
                                title="Quality control laboratory"
                                control={control}
                                name="botanicalBioPesticides.generalRequirement.qcLaboratory"
                                errors={errors?.botanicalBioPesticides?.generalRequirement?.qcLaboratory}
                            />
                            <EquipCard
                                title="Protective clothing"
                                control={control}
                                name="botanicalBioPesticides.generalRequirement.protectiveClothing"
                                errors={errors?.botanicalBioPesticides?.generalRequirement?.protectiveClothing}
                            />
                            <EquipCard
                                title="Respiratory devices"
                                control={control}
                                name="botanicalBioPesticides.generalRequirement.respiratoryDevices"
                                errors={errors?.botanicalBioPesticides?.generalRequirement?.respiratoryDevices}
                            />
                            <EquipCard
                                title="First aid measures"
                                control={control}
                                name="botanicalBioPesticides.generalRequirement.firstAidMeasures"
                                errors={errors?.botanicalBioPesticides?.generalRequirement?.firstAidMeasures}
                            />
                            <EquipCard
                                title="Waste disposal arrangement in compliance with Pollution Control norms"
                                control={control}
                                name="botanicalBioPesticides.generalRequirement.wasteDisposal"
                                errors={errors?.botanicalBioPesticides?.generalRequirement?.wasteDisposal}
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
                                title="Phase separation vessels"
                                control={control}
                                name="botanicalBioPesticides.plantEquipmentRequirement.vessels"
                                errors={errors?.botanicalBioPesticides?.plantEquipmentRequirement?.vessels}
                            />
                            <EquipCard
                                title="Decanter"
                                control={control}
                                name="botanicalBioPesticides.plantEquipmentRequirement.decanter"
                                errors={errors?.botanicalBioPesticides?.plantEquipmentRequirement?.decanter}
                            />
                            <EquipCard
                                title="Mixing vessels with stirrer"
                                control={control}
                                name="botanicalBioPesticides.plantEquipmentRequirement.mixingVessels"
                                errors={errors?.botanicalBioPesticides?.plantEquipmentRequirement?.mixingVessels}
                            />
                            <EquipCard
                                title="Centrifuge"
                                control={control}
                                name="botanicalBioPesticides.plantEquipmentRequirement.centrifuge"
                                errors={errors?.botanicalBioPesticides?.plantEquipmentRequirement?.centrifuge}
                            />
                            <EquipCard
                                title="Soxhlet apparatus"
                                control={control}
                                name="botanicalBioPesticides.plantEquipmentRequirement.soxhletApparatus"
                                errors={errors?.botanicalBioPesticides?.plantEquipmentRequirement?.soxhletApparatus}
                            />
                            <EquipCard
                                title="Electric oven with thermometer"
                                control={control}
                                name="botanicalBioPesticides.plantEquipmentRequirement.thermometer"
                                errors={errors?.botanicalBioPesticides?.plantEquipmentRequirement?.thermometer}
                            />
                            <EquipCard
                                title="Chemical measuring cylinders"
                                control={control}
                                name="botanicalBioPesticides.plantEquipmentRequirement.chemicalCylinders"
                                errors={errors?.botanicalBioPesticides?.plantEquipmentRequirement?.chemicalCylinders}
                            />
                            <EquipCard
                                title="chemical transfer pumps"
                                control={control}
                                name="botanicalBioPesticides.plantEquipmentRequirement.chemicalPumps"
                                errors={errors?.botanicalBioPesticides?.plantEquipmentRequirement?.chemicalPumps}
                            />
                            <EquipCard
                                title="Filter pressure pump"
                                control={control}
                                name="botanicalBioPesticides.plantEquipmentRequirement.pressurePump"
                                errors={errors?.botanicalBioPesticides?.plantEquipmentRequirement?.pressurePump}
                            />
                            <EquipCard
                                title="Measuring cans"
                                control={control}
                                name="botanicalBioPesticides.plantEquipmentRequirement.measuringCans"
                                errors={errors?.botanicalBioPesticides?.plantEquipmentRequirement?.measuringCans}
                            />
                            <EquipCard
                                title="Electric weighing machine"
                                control={control}
                                name="botanicalBioPesticides.plantEquipmentRequirement.weighingMachine"
                                errors={errors?.botanicalBioPesticides?.plantEquipmentRequirement?.weighingMachine}
                            />
                            <EquipCard
                                title="Counter scales"
                                control={control}
                                name="botanicalBioPesticides.plantEquipmentRequirement.counterScales"
                                errors={errors?.botanicalBioPesticides?.plantEquipmentRequirement?.counterScales}
                            />
                            <EquipCard
                                title="Filtration assembly"
                                control={control}
                                name="botanicalBioPesticides.plantEquipmentRequirement.filtrationAssembly"
                                errors={errors?.botanicalBioPesticides?.plantEquipmentRequirement?.filtrationAssembly}
                            />
                            <EquipCard
                                title="Water distillation unit"
                                control={control}
                                name="botanicalBioPesticides.plantEquipmentRequirement.distillationUnit"
                                errors={errors?.botanicalBioPesticides?.plantEquipmentRequirement?.distillationUnit}
                            />
                            <EquipCard
                                title="Wrist action shaker"
                                control={control}
                                name="botanicalBioPesticides.plantEquipmentRequirement.wristShaker"
                                errors={errors?.botanicalBioPesticides?.plantEquipmentRequirement?.wristShaker}
                            />
                            <EquipCard
                                title="Blender"
                                control={control}
                                name="botanicalBioPesticides.plantEquipmentRequirement.blender"
                                errors={errors?.botanicalBioPesticides?.plantEquipmentRequirement?.blender}
                            />
                            <EquipCard
                                title="Vortex"
                                control={control}
                                name="botanicalBioPesticides.plantEquipmentRequirement.vortex"
                                errors={errors?.botanicalBioPesticides?.plantEquipmentRequirement?.vortex}
                            />
                            <EquipCard
                                title="Large air tight containers"
                                control={control}
                                name="botanicalBioPesticides.plantEquipmentRequirement.largeContainers"
                                errors={errors?.botanicalBioPesticides?.plantEquipmentRequirement?.largeContainers}
                            />
                            <EquipCard
                                title="Material filling trays"
                                control={control}
                                name="botanicalBioPesticides.plantEquipmentRequirement.fillingTrays"
                                errors={errors?.botanicalBioPesticides?.plantEquipmentRequirement?.fillingTrays}
                            />
                            <EquipCard
                                title="Storage tank"
                                control={control}
                                name="botanicalBioPesticides.plantEquipmentRequirement.storageTank"
                                errors={errors?.botanicalBioPesticides?.plantEquipmentRequirement?.storageTank}
                            />
                            <EquipCard
                                title="Filling machine"
                                control={control}
                                name="botanicalBioPesticides.plantEquipmentRequirement.fillingMachine"
                                errors={errors?.botanicalBioPesticides?.plantEquipmentRequirement?.fillingMachine}
                            />
                            <EquipCard
                                title="Sealing machine"
                                control={control}
                                name="botanicalBioPesticides.plantEquipmentRequirement.sealingMachine"
                                errors={errors?.botanicalBioPesticides?.plantEquipmentRequirement?.sealingMachine}
                            />
                            <EquipCard
                                title="Packing accessories"
                                control={control}
                                name="botanicalBioPesticides.plantEquipmentRequirement.packingAccessories"
                                errors={errors?.botanicalBioPesticides?.plantEquipmentRequirement?.packingAccessories}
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
                                title="HPLC System"
                                control={control}
                                name="botanicalBioPesticides.labEquipmentRequirement.hpclSystem"
                                errors={errors?.botanicalBioPesticides?.labEquipmentRequirement?.hpclSystem}
                            />
                            <EquipCard
                                title="pH meter"
                                control={control}
                                name="botanicalBioPesticides.labEquipmentRequirement.phMeter"
                                errors={errors?.botanicalBioPesticides?.labEquipmentRequirement?.phMeter}
                            />
                            <EquipCard
                                title="Spectrophotometer"
                                control={control}
                                name="botanicalBioPesticides.labEquipmentRequirement.spectrophotometer"
                                errors={errors?.botanicalBioPesticides?.labEquipmentRequirement?.spectrophotometer}
                            />
                            <EquipCard
                                title="Refrigerator"
                                control={control}
                                name="botanicalBioPesticides.labEquipmentRequirement.refrigerator"
                                errors={errors?.botanicalBioPesticides?.labEquipmentRequirement?.refrigerator}
                            />
                            <EquipCard
                                title="Thermometer"
                                control={control}
                                name="botanicalBioPesticides.labEquipmentRequirement.thermometer"
                                errors={errors?.botanicalBioPesticides?.labEquipmentRequirement?.thermometer}
                            />
                            <EquipCard
                                title="Microscope"
                                control={control}
                                name="botanicalBioPesticides.labEquipmentRequirement.microscope"
                                errors={errors?.botanicalBioPesticides?.labEquipmentRequirement?.microscope}
                            />
                            <EquipCard
                                title="Autoclave"
                                control={control}
                                name="botanicalBioPesticides.labEquipmentRequirement.autoclave"
                                errors={errors?.botanicalBioPesticides?.labEquipmentRequirement?.autoclave}
                            />
                            <EquipCard
                                title="U V Lamp"
                                control={control}
                                name="botanicalBioPesticides.labEquipmentRequirement.uvlamp"
                                errors={errors?.botanicalBioPesticides?.labEquipmentRequirement?.uvlamp}
                            />
                            <EquipCard
                                title="Abel flash point Apparatus"
                                control={control}
                                name="botanicalBioPesticides.labEquipmentRequirement.flashPointApparatus"
                                errors={errors?.botanicalBioPesticides?.labEquipmentRequirement?.flashPointApparatus}
                            />
                            <EquipCard
                                title="Incubator"
                                control={control}
                                name="botanicalBioPesticides.labEquipmentRequirement.incubator"
                                errors={errors?.botanicalBioPesticides?.labEquipmentRequirement?.incubator}
                            />
                            <EquipCard
                                title="Glassware viz Conical Flasks Test tubes Beaker Separating funnel Funnels Glass tubes etc"
                                control={control}
                                name="botanicalBioPesticides.labEquipmentRequirement.glasswareEtc"
                                errors={errors?.botanicalBioPesticides?.labEquipmentRequirement?.glasswareEtc}
                            />
                            <EquipCard
                                title="Pipette fillers"
                                control={control}
                                name="botanicalBioPesticides.labEquipmentRequirement.pipetteFillers"
                                errors={errors?.botanicalBioPesticides?.labEquipmentRequirement?.pipetteFillers}
                            />
                            <EquipCard
                                title="Pipette"
                                control={control}
                                name="botanicalBioPesticides.labEquipmentRequirement.pipette"
                                errors={errors?.botanicalBioPesticides?.labEquipmentRequirement?.pipette}
                            />
                            <EquipCard
                                title="Burette"
                                control={control}
                                name="botanicalBioPesticides.labEquipmentRequirement.burette"
                                errors={errors?.botanicalBioPesticides?.labEquipmentRequirement?.burette}
                            />
                            <EquipCard
                                title="TLC apparatus amd accessories"
                                control={control}
                                name="botanicalBioPesticides.labEquipmentRequirement.TLCApparatus"
                                errors={errors?.botanicalBioPesticides?.labEquipmentRequirement?.TLCApparatus}
                            />
                            <EquipCard
                                title="Micro syringes"
                                control={control}
                                name="botanicalBioPesticides.labEquipmentRequirement.microSyringes"
                                errors={errors?.botanicalBioPesticides?.labEquipmentRequirement?.microSyringes}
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
                            name="botanicalBioPesticides.appcbConsentCapacity.establishment.formulationType"
                            errorMessage={
                                errors?.botanicalBioPesticides?.appcbConsentCapacity?.establishment?.formulationType
                                ?.message
                            }
                            />
                            <OLMSInputField
                            label="Installed Capacity (KL/MTs)"
                            control={control}
                            name="botanicalBioPesticides.appcbConsentCapacity.establishment.capacity"
                            errorMessage={
                                errors?.botanicalBioPesticides?.appcbConsentCapacity?.establishment?.capacity
                                ?.message
                            }
                            />
                            <OLMSInputField
                            label="APPCB Constant Capacity (KL/MTs)"
                            control={control}
                            name="botanicalBioPesticides.appcbConsentCapacity.establishment.appcbCapacity"
                            errorMessage={
                                errors?.botanicalBioPesticides?.appcbConsentCapacity?.establishment?.appcbCapacity
                                ?.message
                            }
                            />
                            <OLMSDatePicker
                            label="Validity"
                            control={control}
                            name="botanicalBioPesticides.appcbConsentCapacity.establishment.validity"
                            errorMessage={
                                errors?.botanicalBioPesticides?.appcbConsentCapacity?.establishment?.validity?.message
                            }
                            allowPastDates={false}
                            />
                        </View>
                        <Text style={styles.appcbTitle}>APPCB Operations</Text>
                        <View style={styles.appcb}>
                            <OLMSInputField
                            label="Formulation Type"
                            control={control}
                            name="botanicalBioPesticides.appcbConsentCapacity.operations.formulationType"
                            errorMessage={
                                errors?.botanicalBioPesticides?.appcbConsentCapacity?.operations?.formulationType
                                ?.message
                            }
                            />
                            <OLMSInputField
                            label="Installed Capacity (KL/MTs)"
                            control={control}
                            name="botanicalBioPesticides.appcbConsentCapacity.operations.capacity"
                            errorMessage={
                                errors?.botanicalBioPesticides?.appcbConsentCapacity?.operations?.capacity
                                ?.message
                            }
                            />
                            <OLMSInputField
                            label="APPCB Constant Capacity (KL/MTs)"
                            control={control}
                            name="botanicalBioPesticides.appcbConsentCapacity.operations.appcbCapacity"
                            errorMessage={
                                errors?.botanicalBioPesticides?.appcbConsentCapacity?.operations?.appcbCapacity
                                ?.message
                            }
                            />
                            <OLMSDatePicker
                            label="Validity"
                            control={control}
                            name="botanicalBioPesticides.appcbConsentCapacity.operations.validity"
                            errorMessage={
                                errors?.botanicalBioPesticides?.appcbConsentCapacity?.operations?.validity?.message
                            }
                            allowPastDates={false}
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
                        text="Download the botanical biopesticides statement"
                        onPress={() => handlesPreview()}
                        pdfBytes={data}
                        fileName="FormulationsDocument"
                    />
                    <Text style={styles.fieldsheader}>Any other Relevant Information</Text>
                    <OLMSInputField
                        label="Description"
                        multiline={true}
                        control={control}
                        name="botanicalBioPesticides.otherInfo"
                        errorMessage={errors.botanicalBioPesticides?.otherInfo?.message}
                    />
                </View>
                <View style={styles.buttonContainer}>
                    <OLMSButton
                    title={Messages.DisplayMessages.prev}
                    onPress={handleStepFourPrevious}
                    isPrev={true}
                    leftIcon="chevron-back"
                    buttonSizeStyle={styles.nextButtonSize}
                    buttonStyle={styles.buttonText}
                    linearColors={['#fff', '#fff']}
                    />
                    <OLMSButton
                    title={Messages.DisplayMessages.next}
                    onPress={handleSubmit(
                        (data) => handleSixStep(data as unknown as Partial<BioPesticidesFormData>),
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
export default BioPesticidesStepFiveScreen;