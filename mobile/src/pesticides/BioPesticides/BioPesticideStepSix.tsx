import React from "react";
import { Platform, StyleSheet, TouchableOpacity, View } from "react-native";
import { BioPesticidesApplication } from "../../../shared/interfaces/pesticides/bioPesticides/bioPesticidesApplication.interface";
import { BioPesticidesFormData } from "../../../shared/interfaces/pesticides/bioPesticides/bioPesticidesFormData.interface";
import { Text } from "react-native";
import { theme } from "../../theme/core";
import OLMSButton from "../../shared/components/OLMSButton";
import { Messages } from "../../../shared/utilities/messages";
import OLMSInputField from "../../shared/components/OLMSInputField";
import Icon from 'react-native-vector-icons/AntDesign';
import { useState } from "react";
import EquipCard from "../../shared/components/OLMSEQuipCard";
import { useForm } from "react-hook-form";
import OLMSDatePicker from "../../shared/components/OLMSDatePicker";
import { zodResolver } from "@hookform/resolvers/zod";
import { BaculovirusesGeneralRequirement, EquipmentRequirement, ManPowerRequirement } from "../../../shared/interfaces/pesticides/bioPesticides/bioPesticidesDetails.interface";
import { AppcbDetails } from "../../../shared/interfaces/pesticides/manufacturing/appcbDeatils.interface";
import { bioPesticidesStep6Schema } from "../../../shared/validation/schemas";
import PreviewCheck from "../../shared/components/OLMSPreviewCheck";
import { usePreview } from "../../composable/Pdf";

interface Step {
  nextStep: (data: Partial<BioPesticidesFormData>) => void;
  prevStep: () => void;
  pesticidesData: BioPesticidesApplication;
}
const BioPesticidesStepSixScreen: React.FC<Step> = ({ nextStep, prevStep, pesticidesData }) => {
    const manPowerRequirement = pesticidesData?.formData?.baculovirusesDetails?.manPowerRequirement || {};
    const generalRequirement = pesticidesData?.formData?.baculovirusesDetails?.baculovirusesGeneralRequirement || {};
    const equipmentRequirement = pesticidesData?.formData?.baculovirusesDetails?.equipmentRequirement || {};
    const appcbConsentCapacity = pesticidesData?.formData?.baculovirusesDetails?.appcbConsentCapacity || {};
    const otherInfo = pesticidesData?.formData?.baculovirusesDetails?.otherInfo || '';
    
    const [isManPower, setManPower] = useState(true);
    const [isGeneral, setGeneral] = useState(true);
    const [isEquip, setEquip] = useState(true);
    const [data, setData] = useState<Uint8Array | null>(null);
    
    const { bioPesticidesBaculovirusesPreview } = usePreview();
    
    const handleStepFivePrevious = () => {
        prevStep();
    };
    const handleSevenStep = (data: Partial<BioPesticidesFormData>) => {
        console.log('step data', JSON.stringify(data));
        nextStep(data);
    };

    const handleValidation = (errors: unknown) => {
        console.log('Validation Errors:', JSON.stringify(errors));
    };

    const handlesPreview = async () => {
        const data = watch('baculovirusesDetails');
        console.log('preview data', data);
        const formData: BioPesticidesFormData = {
            ...(pesticidesData.formData ?? {}),
            baculovirusesDetails: data,
          };
        try {
          const res = await bioPesticidesBaculovirusesPreview(formData);
          setData(res);
        } catch (error) {
          console.error('error', error);
        }
      };

    const { handleSubmit, control , formState : { errors }, watch } = useForm<BioPesticidesFormData>({
        resolver:zodResolver(bioPesticidesStep6Schema),
        mode: 'all',
        defaultValues: {
            baculovirusesDetails: {
                manPowerRequirement: {
                    qcBiologist: manPowerRequirement.qcBiologist ?? ({} as ManPowerRequirement),
                    supervisor: manPowerRequirement.supervisor ?? ({} as ManPowerRequirement),
                },
                baculovirusesGeneralRequirement: {
                    postCultureRoom: generalRequirement.postCultureRoom ?? ({} as BaculovirusesGeneralRequirement),
                    mothOvipositionRoom: generalRequirement.mothOvipositionRoom ?? ({} as BaculovirusesGeneralRequirement),
                    productionRoom: generalRequirement.productionRoom ?? ({} as BaculovirusesGeneralRequirement),
                    dietRoom: generalRequirement.dietRoom ?? ({} as BaculovirusesGeneralRequirement),
                    virusProcessingLab: generalRequirement.virusProcessingLab ?? ({} as BaculovirusesGeneralRequirement),
                    qcLab: generalRequirement.qcLab ?? ({} as BaculovirusesGeneralRequirement),
                    formulationUnit: generalRequirement.formulationUnit ?? ({} as BaculovirusesGeneralRequirement),
                    coldStorage: generalRequirement.coldStorage ?? ({} as BaculovirusesGeneralRequirement),
                    washSterilizationFacility: generalRequirement.washSterilizationFacility ?? ({} as BaculovirusesGeneralRequirement),
                    storeRoom: generalRequirement.storeRoom ?? ({} as BaculovirusesGeneralRequirement),
                    protectiveClothing: generalRequirement.protectiveClothing ?? ({} as BaculovirusesGeneralRequirement),
                    respiratoryDevices: generalRequirement.respiratoryDevices ?? ({} as BaculovirusesGeneralRequirement),
                    firstAid: generalRequirement.firstAid ?? ({} as BaculovirusesGeneralRequirement),
                    wasteDisposal: generalRequirement.wasteDisposal ?? ({} as BaculovirusesGeneralRequirement),
                },
                equipmentRequirement: {
                    dietPrepMachine: equipmentRequirement.dietPrepMachine ?? ({} as EquipmentRequirement),
                    dietDispenser: equipmentRequirement.dietDispenser ?? ({} as EquipmentRequirement),
                    multiChannelPipette: equipmentRequirement.multiChannelPipette ?? ({} as EquipmentRequirement),
                    vacuumPump: equipmentRequirement.vacuumPump ?? ({} as EquipmentRequirement),
                    blenders: equipmentRequirement.blenders ?? ({} as EquipmentRequirement),
                    multiPurposeCentrifuges: equipmentRequirement.multiPurposeCentrifuges ?? ({} as EquipmentRequirement),
                    bodIncubator: equipmentRequirement.bodIncubator ?? ({} as EquipmentRequirement),
                    scaleBalance: equipmentRequirement.scaleBalance ?? ({} as EquipmentRequirement),
                    digitalBalance: equipmentRequirement.digitalBalance ?? ({} as EquipmentRequirement),
                    haemocytometer: equipmentRequirement.haemocytometer ?? ({} as EquipmentRequirement),
                    hotAirOven: equipmentRequirement.hotAirOven ?? ({} as EquipmentRequirement),
                    compoundResearchMicroscope: equipmentRequirement.compoundResearchMicroscope ?? ({} as EquipmentRequirement),
                    zoomMicroscope: equipmentRequirement.zoomMicroscope ?? ({} as EquipmentRequirement),
                    vortexMixers: equipmentRequirement.vortexMixers ?? ({} as EquipmentRequirement),
                    tallyCounters: equipmentRequirement.tallyCounters ?? ({} as EquipmentRequirement),
                    electricStove: equipmentRequirement.electricStove ?? ({} as EquipmentRequirement),
                    autoclave: equipmentRequirement.autoclave ?? ({} as EquipmentRequirement),
                    shaker: equipmentRequirement.shaker ?? ({} as EquipmentRequirement),
                    waterDistillationUnit: equipmentRequirement.waterDistillationUnit ?? ({} as EquipmentRequirement),
                    airConditioners: equipmentRequirement.airConditioners ?? ({} as EquipmentRequirement),
                    humidifiers: equipmentRequirement.humidifiers ?? ({} as EquipmentRequirement),
                    ovipositionIronCage: equipmentRequirement.ovipositionIronCage ?? ({} as EquipmentRequirement),
                    washingMachine: equipmentRequirement.washingMachine ?? (
                        {} as EquipmentRequirement),
                    racksAndCabinet: equipmentRequirement.racksAndCabinet ?? ({} as EquipmentRequirement),
                    refrigerators: equipmentRequirement.refrigerators ?? ({} as EquipmentRequirement),
                },
                appcbConsentCapacity:{
                    establishment : appcbConsentCapacity.establishment ?? ({} as AppcbDetails),
                    operations : appcbConsentCapacity.operations ?? ({} as AppcbDetails),
                },
                otherInfo: otherInfo || '',
            },
        },
    });
    return (
        <View style={styles.container}>
            <View style={styles.textView}>
                <Text style={styles.fieldsheader}>Details of Baculoviruses (NPV, GV)<Text style={styles.requiredIcon}> *</Text></Text>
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
                            name="baculovirusesDetails.manPowerRequirement.qcBiologist"
                            errors={errors?.baculovirusesDetails?.manPowerRequirement?.qcBiologist}
                        />
                        <EquipCard
                            title="Sufficient personnel to supervise production maintenance stores etc"
                            control={control}
                            name="baculovirusesDetails.manPowerRequirement.supervisor"
                            errors={errors?.baculovirusesDetails?.manPowerRequirement?.supervisor}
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
                            title="Post culture production room with temperature and humidity control"
                            control={control}
                            name="baculovirusesDetails.baculovirusesGeneralRequirement.postCultureRoom"
                            errors={errors?.baculovirusesDetails?.baculovirusesGeneralRequirement?.postCultureRoom}
                        />
                        <EquipCard
                            title="Moth ovi position room with temperature and humidity control"
                            control={control}
                            name="baculovirusesDetails.baculovirusesGeneralRequirement.mothOvipositionRoom"
                            errors={errors?.baculovirusesDetails?.baculovirusesGeneralRequirement?.mothOvipositionRoom}
                        />
                        <EquipCard
                            title="Production room with temperature and humidity control"
                            control={control}
                            name="baculovirusesDetails.baculovirusesGeneralRequirement.productionRoom"
                            errors={errors?.baculovirusesDetails?.baculovirusesGeneralRequirement?.productionRoom}
                        />
                        <EquipCard
                            title="Diet preparation room"
                            control={control}
                            name="baculovirusesDetails.baculovirusesGeneralRequirement.dietRoom"
                            errors={errors?.baculovirusesDetails?.baculovirusesGeneralRequirement?.dietRoom}
                        />
                        <EquipCard
                            title="Virus processing lab"
                            control={control}
                            name="baculovirusesDetails.baculovirusesGeneralRequirement.virusProcessingLab"
                            errors={errors?.baculovirusesDetails?.baculovirusesGeneralRequirement?.virusProcessingLab}
                        />
                        <EquipCard
                            title="Quality control lab"
                            control={control}
                            name="baculovirusesDetails.baculovirusesGeneralRequirement.qcLab"
                            errors={errors?.baculovirusesDetails?.baculovirusesGeneralRequirement?.qcLab}
                        />
                        <EquipCard
                            title="Formulation unit"
                            control={control}
                            name="baculovirusesDetails.baculovirusesGeneralRequirement.formulationUnit"
                            errors={errors?.baculovirusesDetails?.baculovirusesGeneralRequirement?.formulationUnit}
                        />
                        <EquipCard
                            title="Cold storage"
                            control={control}
                            name="baculovirusesDetails.baculovirusesGeneralRequirement.coldStorage"
                            errors={errors?.baculovirusesDetails?.baculovirusesGeneralRequirement?.coldStorage}
                        />
                        <EquipCard
                            title="Washing and sterilization facility"
                            control={control}
                            name="baculovirusesDetails.baculovirusesGeneralRequirement.washSterilizationFacility"
                            errors={errors?.baculovirusesDetails?.baculovirusesGeneralRequirement?.washSterilizationFacility}
                        />
                        <EquipCard
                            title="Stores room"
                            control={control}
                            name="baculovirusesDetails.baculovirusesGeneralRequirement.storeRoom"
                            errors={errors?.baculovirusesDetails?.baculovirusesGeneralRequirement?.storeRoom}
                        />
                        <EquipCard
                            title="Protective clothing"
                            control={control}
                            name="baculovirusesDetails.baculovirusesGeneralRequirement.protectiveClothing"
                            errors={errors?.baculovirusesDetails?.baculovirusesGeneralRequirement?.protectiveClothing}
                        />
                        <EquipCard
                            title="Respiratory devices"
                            control={control}
                            name="baculovirusesDetails.baculovirusesGeneralRequirement.respiratoryDevices"
                            errors={errors?.baculovirusesDetails?.baculovirusesGeneralRequirement?.respiratoryDevices}
                        />
                        <EquipCard
                            title="First aid measures"
                            control={control}
                            name="baculovirusesDetails.baculovirusesGeneralRequirement.firstAid"
                            errors={errors?.baculovirusesDetails?.baculovirusesGeneralRequirement?.firstAid}
                        />
                        <EquipCard
                            title="Waste disposal arrangement in compiance with Pollution Control norms"
                            control={control}
                            name="baculovirusesDetails.baculovirusesGeneralRequirement.wasteDisposal"
                            errors={errors?.baculovirusesDetails?.baculovirusesGeneralRequirement?.wasteDisposal}
                        />
                        </>
                    )}
                </View>
                <View style={styles.manBox}>
                    <TouchableOpacity style={styles.header} onPress={() => setEquip(!isEquip)}>
                        <View style={styles.textContainer}>
                        <Text style={styles.title}>Equipment/ Instrument Requirement</Text>
                        </View>
                        <Icon name={isEquip ? 'up' : 'down'} size={16} color="black" />
                    </TouchableOpacity>

                    {isEquip && (
                        <>
                        <EquipCard
                            title="Diet preparation machine mixer "
                            control={control}
                            name="baculovirusesDetails.equipmentRequirement.dietPrepMachine"
                            errors={errors?.baculovirusesDetails?.equipmentRequirement?.dietPrepMachine}
                        />
                        <EquipCard
                            title="Diet dispenser"
                            control={control}
                            name="baculovirusesDetails.equipmentRequirement.dietDispenser"
                            errors={errors?.baculovirusesDetails?.equipmentRequirement?.dietDispenser}
                        />
                        <EquipCard
                            title="Multi channel pipette"
                            control={control}
                            name="baculovirusesDetails.equipmentRequirement.multiChannelPipette"
                            errors={errors?.baculovirusesDetails?.equipmentRequirement?.multiChannelPipette}
                        />
                        <EquipCard
                            title="Vacuum pump with an aspirator"
                            control={control}
                            name="baculovirusesDetails.equipmentRequirement.vacuumPump"
                            errors={errors?.baculovirusesDetails?.equipmentRequirement?.vacuumPump}
                        />
                        <EquipCard
                            title="Blenders"
                            control={control}
                            name="baculovirusesDetails.equipmentRequirement.blenders"
                            errors={errors?.baculovirusesDetails?.equipmentRequirement?.blenders}
                        />
                        <EquipCard
                            title="Multipurpose centrifuges"
                            control={control}
                            name="baculovirusesDetails.equipmentRequirement.multiPurposeCentrifuges"
                            errors={errors?.baculovirusesDetails?.equipmentRequirement?.multiPurposeCentrifuges}
                        />
                        <EquipCard
                            title="B O D incubator or an incubator room or an environment chamber"
                            control={control}
                            name="baculovirusesDetails.equipmentRequirement.bodIncubator"
                            errors={errors?.baculovirusesDetails?.equipmentRequirement?.bodIncubator}
                        />
                        <EquipCard
                            title="Scale balance"
                            control={control}
                            name="baculovirusesDetails.equipmentRequirement.scaleBalance"
                            errors={errors?.baculovirusesDetails?.equipmentRequirement?.scaleBalance}
                        />
                        <EquipCard
                            title="Digital balance"
                            control={control}
                            name="baculovirusesDetails.equipmentRequirement.digitalBalance"
                            errors={errors?.baculovirusesDetails?.equipmentRequirement?.digitalBalance}
                        />
                        <EquipCard
                            title="Haemocytometer shallow depth Counting chamber"
                            control={control}
                            name="baculovirusesDetails.equipmentRequirement.haemocytometer"
                            errors={errors?.baculovirusesDetails?.equipmentRequirement?.haemocytometer}
                        />
                        <EquipCard
                            title="Hot air oven"
                            control={control}
                            name="baculovirusesDetails.equipmentRequirement.hotAirOven"
                            errors={errors?.baculovirusesDetails?.equipmentRequirement?.hotAirOven}
                        />
                        <EquipCard
                            title="Compound research microscope"
                            control={control}
                            name="baculovirusesDetails.equipmentRequirement.compoundResearchMicroscope"
                            errors={errors?.baculovirusesDetails?.equipmentRequirement?.compoundResearchMicroscope}
                        />
                        <EquipCard
                            title="Zoom microscope"
                            control={control}
                            name="baculovirusesDetails.equipmentRequirement.zoomMicroscope"
                            errors={errors?.baculovirusesDetails?.equipmentRequirement?.zoomMicroscope}
                        />
                        <EquipCard
                            title="Vortex mixer"
                            control={control}
                            name="baculovirusesDetails.equipmentRequirement.vortexMixers"
                            errors={errors?.baculovirusesDetails?.equipmentRequirement?.vortexMixers}
                        />
                        <EquipCard
                            title="Tally counters"
                            control={control}
                            name="baculovirusesDetails.equipmentRequirement.tallyCounters"
                            errors={errors?.baculovirusesDetails?.equipmentRequirement?.tallyCounters}
                        />
                        <EquipCard
                            title="Electric stove"
                            control={control}
                            name="baculovirusesDetails.equipmentRequirement.electricStove"
                            errors={errors?.baculovirusesDetails?.equipmentRequirement?.electricStove}
                        />
                        <EquipCard
                            title="Autoclave"
                            control={control}
                            name="baculovirusesDetails.equipmentRequirement.autoclave"
                            errors={errors?.baculovirusesDetails?.equipmentRequirement?.autoclave}
                        />
                        <EquipCard
                            title="Shaker"
                            control={control}
                            name="baculovirusesDetails.equipmentRequirement.shaker"
                            errors={errors?.baculovirusesDetails?.equipmentRequirement?.shaker}
                        />
                        <EquipCard
                            title="Water distillation unit"
                            control={control}
                            name="baculovirusesDetails.equipmentRequirement.waterDistillationUnit"
                            errors={errors?.baculovirusesDetails?.equipmentRequirement?.waterDistillationUnit}
                        />
                        <EquipCard
                            title="Air conditioners"
                            control={control}
                            name="baculovirusesDetails.equipmentRequirement.airConditioners"
                            errors={errors?.baculovirusesDetails?.equipmentRequirement?.airConditioners}
                        />
                        <EquipCard
                            title="Humidifiers"
                            control={control}
                            name="baculovirusesDetails.equipmentRequirement.humidifiers"
                            errors={errors?.baculovirusesDetails?.equipmentRequirement?.humidifiers}
                        />
                        <EquipCard
                            title="Oviposition iron cage"
                            control={control}
                            name="baculovirusesDetails.equipmentRequirement.ovipositionIronCage"
                            errors={errors?.baculovirusesDetails?.equipmentRequirement?.ovipositionIronCage}
                        />
                        <EquipCard
                            title="Washing machine"
                            control={control}
                            name="baculovirusesDetails.equipmentRequirement.washingMachine"
                            errors={errors?.baculovirusesDetails?.equipmentRequirement?.washingMachine}
                        />
                        <EquipCard
                            title="Racks and cabinets"
                            control={control}
                            name="baculovirusesDetails.equipmentRequirement.racksAndCabinet"
                            errors={errors?.baculovirusesDetails?.equipmentRequirement?.racksAndCabinet}
                        />
                        <EquipCard
                            title="Refrigerators"
                            control={control}
                            name="baculovirusesDetails.equipmentRequirement.refrigerators"
                            errors={errors?.baculovirusesDetails?.equipmentRequirement?.refrigerators}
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
                        name="baculovirusesDetails.appcbConsentCapacity.establishment.formulationType"
                        errorMessage={
                            errors?.baculovirusesDetails?.appcbConsentCapacity?.establishment?.formulationType
                            ?.message
                        }
                        />
                        <OLMSInputField
                        label="Installed Capacity (KL/MTs)"
                        control={control}
                        name="baculovirusesDetails.appcbConsentCapacity.establishment.capacity"
                        errorMessage={
                            errors?.baculovirusesDetails?.appcbConsentCapacity?.establishment?.capacity
                            ?.message
                        }
                        />
                        <OLMSInputField
                        label="APPCB Constant Capacity (KL/MTs)"
                        control={control}
                        name="baculovirusesDetails.appcbConsentCapacity.establishment.appcbCapacity"
                        errorMessage={
                            errors?.baculovirusesDetails?.appcbConsentCapacity?.establishment?.appcbCapacity
                            ?.message
                        }
                        />
                        <OLMSDatePicker
                        label="Validity"
                        control={control}
                        name="baculovirusesDetails.appcbConsentCapacity.establishment.validity"
                        errorMessage={
                            errors?.baculovirusesDetails?.appcbConsentCapacity?.establishment?.validity
                            ?.message
                        }
                        />
                    </View>
                    <Text style={styles.appcbTitle}>APPCB Operations</Text>
                    <View style={styles.appcb}>
                        <OLMSInputField
                        label="Formulation Type"
                        control={control}
                        name="baculovirusesDetails.appcbConsentCapacity.operations.formulationType"
                        errorMessage={
                            errors?.baculovirusesDetails?.appcbConsentCapacity?.operations?.formulationType
                            ?.message
                        }
                        />
                        <OLMSInputField
                        label="Installed Capacity (KL/MTs)"
                        control={control}
                        name="baculovirusesDetails.appcbConsentCapacity.operations.capacity"
                        errorMessage={
                            errors?.baculovirusesDetails?.appcbConsentCapacity?.operations?.capacity
                            ?.message
                        }
                        />
                        <OLMSInputField
                        label="APPCB Constant Capacity (KL/MTs)"
                        control={control}
                        name="baculovirusesDetails.appcbConsentCapacity.operations.appcbCapacity"
                        errorMessage={
                            errors?.baculovirusesDetails?.appcbConsentCapacity?.operations?.appcbCapacity
                            ?.message
                        }
                        />
                        <OLMSDatePicker
                        label="Validity"
                        control={control}
                        name="baculovirusesDetails.appcbConsentCapacity.operations.validity"
                        errorMessage={
                            errors?.baculovirusesDetails?.appcbConsentCapacity?.operations?.validity?.message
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
                    text="Download the Baculoviruses (NPV,GV) statement"
                    onPress={() => handlesPreview()}
                    pdfBytes={data}
                    fileName="FormulationsDocument"
                />
                <Text style={styles.fieldsheader}>Any other Relevant Information</Text>
                <OLMSInputField
                    label="Description"
                    multiline={true}
                    control={control}
                    name="baculovirusesDetails.otherInfo"
                    errorMessage={errors.baculovirusesDetails?.otherInfo?.message}
                />
            </View>
            <View style={styles.buttonContainer}>
                <OLMSButton
                title={Messages.DisplayMessages.prev}
                onPress={handleStepFivePrevious}
                isPrev={true}
                leftIcon="chevron-back"
                buttonSizeStyle={styles.nextButtonSize}
                buttonStyle={styles.buttonText}
                linearColors={['#fff', '#fff']}
                />
                <OLMSButton
                title={Messages.DisplayMessages.next}
                onPress={handleSubmit(
                    (data) => handleSevenStep(data as unknown as Partial<BioPesticidesFormData>),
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
export default BioPesticidesStepSixScreen;