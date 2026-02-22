import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, Platform } from 'react-native';
import { useForm, Control, FieldErrors, FieldValues, Path } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ApplicationStatus } from '../../../../../shared/interfaces/applicationStatus/applicationStatus.interface';
import {
  PesticidesBioPesticidesInspectionReport,
  PesticidesBioPesticidesReportData,
} from '../../../../../shared/interfaces/pesticides/reports/PesticideInspectionReport.interface';
import OLMSButton from '../../../../shared/components/OLMSButton';
import OLMSInputField from '../../../../shared/components/OLMSInputField';
import OLMSRadioGroup from '../../../../shared/components/OLMSRadioGroup';
import { theme } from '../../../../theme/core';
import { TouchableOpacity } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import {
  booleanValidation,
  nameValidation,
} from '../../../../../shared/validation/validation-schema';

// Define the schema for step 7
const minimumInfraOptionsSchema = z.object({
  existing: booleanValidation('Existing or not'),
  count: z.string().regex(/^\d*$/, 'Count must be a number').optional(),
  remarks: nameValidation('Remarks'),
});

const botanicalMinimumInfraSchema = z.object({
  manpowerRequirement: z.object({
    qcControlBiologist: minimumInfraOptionsSchema,
    sufficientPersonnel: minimumInfraOptionsSchema,
  }),
  generalRequirement: z.object({
    productionRoom: minimumInfraOptionsSchema,
    qcLab: minimumInfraOptionsSchema,
    formulationUnit: minimumInfraOptionsSchema,
    storeRoom: minimumInfraOptionsSchema,
    protectiveClothing: minimumInfraOptionsSchema,
    respiratoryDevices: minimumInfraOptionsSchema,
    firstAid: minimumInfraOptionsSchema,
    wasteDisposal: minimumInfraOptionsSchema,
    extractionRoom: minimumInfraOptionsSchema,
  }),
  botanicalPlantEqipment: z.object({
    phaseSeparationVessels: minimumInfraOptionsSchema,
    decanter: minimumInfraOptionsSchema,
    mixingVessels: minimumInfraOptionsSchema,
    centrifuge: minimumInfraOptionsSchema,
    soxhletApparatus: minimumInfraOptionsSchema,
    thermometer: minimumInfraOptionsSchema,
    chemicalCylinders: minimumInfraOptionsSchema,
    chemicalPumps: minimumInfraOptionsSchema,
    pressurePump: minimumInfraOptionsSchema,
    measuringCans: minimumInfraOptionsSchema,
    weighingMachine: minimumInfraOptionsSchema,
    counterScales: minimumInfraOptionsSchema,
    filtrationAssembly: minimumInfraOptionsSchema,
    distillationUnit: minimumInfraOptionsSchema,
    wristShaker: minimumInfraOptionsSchema,
    blender: minimumInfraOptionsSchema,
    vortex: minimumInfraOptionsSchema,
    largeContainers: minimumInfraOptionsSchema,
    fillingTrays: minimumInfraOptionsSchema,
    storageTank: minimumInfraOptionsSchema,
    fillingMachine: minimumInfraOptionsSchema,
    sealingMachine: minimumInfraOptionsSchema,
    packingAccessories: minimumInfraOptionsSchema,
  }),
  laboratoryEquipment: z.object({
    hplcSystem: minimumInfraOptionsSchema,
    phMeter: minimumInfraOptionsSchema,
    spectrophotometer: minimumInfraOptionsSchema,
    refrigerator: minimumInfraOptionsSchema,
    thermometer: minimumInfraOptionsSchema,
    microscope: minimumInfraOptionsSchema,
    autoclave: minimumInfraOptionsSchema,
    uvLamp: minimumInfraOptionsSchema,
    abelFlashPointApparatus: minimumInfraOptionsSchema,
    incubator: minimumInfraOptionsSchema,
    glassware: minimumInfraOptionsSchema,
    pipetteFillers: minimumInfraOptionsSchema,
    pipette: minimumInfraOptionsSchema,
    burette: minimumInfraOptionsSchema,
    tlcApparatusAccessories: minimumInfraOptionsSchema,
    microSyringes: minimumInfraOptionsSchema,
  }),
});

const bioPesticidesInspectionReportSchema7 = z.object({
  saleInspectionDetails: z.object({
    botanicalBiopesticides: botanicalMinimumInfraSchema,
  }),
});

const formatRequirementName = (key: string): string => {
  const nameMap: Record<string, string> = {
    qcControlBiologist: 'Quality Control Biologist',
    sufficientPersonnel: 'Sufficient personnel to supervise production, maintenance, stores etc.',
    extractionRoom: 'Extraction Room',
    productionRoom: 'Production Room',
    formulationUnit: 'Formulation Unit',
    storeRoom: 'Packing and storage room',
    qcLab: 'Quality control laboratory',
    protectiveClothing: 'Protective clothing',
    respiratoryDevices: 'Respiratory Devices',
    firstAid: 'First aid measures',
    wasteDisposal: 'Waste Disposal',
    phaseSeparationVessels: 'Phase Separation Vessels',
    decanter: 'Decanter',
    mixingVessels: 'Mixing vessels with stirrer',
    centrifuge: 'Centrifuge',
    soxhletApparatus: 'Soxhlet apparatus',
    thermometer: 'Electric oven with thermometer',
    chemicalCylinders: 'Chemical measuring cylinders',
    chemicalPumps: 'Chemical transfer pumps',
    pressurePump: 'Filter pressure pump',
    measuringCans: 'Measuring cans',
    weighingMachine: 'Electric weighing machine',
    counterScales: 'Counter Scales',
    filtrationAssembly: 'Filtration Assembly',
    distillationUnit: 'Water distillation unit',
    wristShaker: 'Wrist action shaker',
    blender: 'Blender',
    vortex: 'Vortex',
    largeContainers: 'Large air tight containers',
    fillingTrays: 'Material filling trays',
    storageTank: 'Storage tank',
    fillingMachine: 'Filling machine',
    sealingMachine: 'Sealing Machine',
    packingAccessories: 'Packing Accessories',
    hplcSystem: 'HPLC System',
    phMeter: 'pH Meter',
    spectrophotometer: 'Spectrophotometer',
    refrigerator: 'Refrigerator',
    microscope: 'Microscope',
    autoclave: 'Autoclave',
    uvLamp: 'UV Lamp',
    abelFlashPointApparatus: 'Abel Flash Point Apparatus',
    incubator: 'Incubator',
    glassware:
      'Glassware viz. Conical Flasks, Test tubes, Beaker, Separating funnel, Funnels, Glass tubes, etc.',
    pipetteFillers: 'Pipette Fillers',
    pipette: 'Pipette',
    burette: 'Burette',
    tlcApparatusAccessories: 'TLC Apparatus Accessories',
    microSyringes: 'Micro Syringes',
  };
  return nameMap[key] || key;
};

interface BioPesticidesInspectionStep7Props {
  onNext: (data: Partial<PesticidesBioPesticidesInspectionReport>) => void;
  onPrev: () => void;
  applicationData: ApplicationStatus;
}

interface RequirementItemProps<T extends FieldValues = FieldValues> {
  control: Control<T>;
  name: Path<T>;
  title: string;
  errors: FieldErrors<T>;
}

const RequirementItem = <T extends FieldValues = FieldValues>({
  control,
  name,
  title,
  errors,
}: RequirementItemProps<T>) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const getFieldError = (fieldName: string) => {
    const fieldPath = fieldName.split('.');
    let error: FieldErrors<T> | unknown = errors;
    for (const path of fieldPath) {
      if (error && typeof error === 'object' && path in error) {
        error = (error as Record<string, unknown>)[path];
      } else {
        return undefined;
      }
    }
    return (error as { message?: string })?.message;
  };

  return (
    <View style={styles.requirementItem}>
      <TouchableOpacity style={styles.requirementHeader} onPress={() => setIsExpanded(!isExpanded)}>
        <Text style={styles.requirementTitle}>{title}</Text>
        <MaterialCommunityIcons
          name={isExpanded ? 'chevron-up' : 'chevron-down'}
          size={24}
          color={theme.colors.olms_primary_dark_cyan}
        />
      </TouchableOpacity>

      {isExpanded && (
        <View style={styles.requirementContent}>
          <OLMSRadioGroup
            control={control}
            name={`${name}.existing` as Path<T>}
            label="Status"
            trueLabelText="Existing"
            falseLabelText="Not Existing"
            errorMessage={getFieldError(`${name}.existing`)}
          />

          <OLMSInputField
            control={control}
            name={`${name}.count` as Path<T>}
            label="Count"
            keyboardType="numeric"
            errorMessage={getFieldError(`${name}.count`)}
          />

          <OLMSInputField
            control={control}
            name={`${name}.remarks` as Path<T>}
            label="Remarks"
            multiline={true}
            errorMessage={getFieldError(`${name}.remarks`)}
          />
        </View>
      )}
    </View>
  );
};

const BioPesticidesInspectionStep7: React.FC<BioPesticidesInspectionStep7Props> = ({
  onNext,
  onPrev,
  applicationData,
}) => {
  const saleData = applicationData?.verificationData
    ?.saleInspectionDetails as PesticidesBioPesticidesReportData;

  type FormData = z.infer<typeof bioPesticidesInspectionReportSchema7>;
  const form = useForm<FormData>({
    resolver: zodResolver(bioPesticidesInspectionReportSchema7),
    mode: 'all',
    defaultValues: {
      saleInspectionDetails: {
        botanicalBiopesticides: saleData?.botanicalBiopesticides || {
          manpowerRequirement: {
            qcControlBiologist: { existing: undefined, count: '', remarks: '' },
            sufficientPersonnel: { existing: undefined, count: '', remarks: '' },
          },
          generalRequirement: {
            productionRoom: { existing: undefined, count: '', remarks: '' },
            qcLab: { existing: undefined, count: '', remarks: '' },
            formulationUnit: { existing: undefined, count: '', remarks: '' },
            storeRoom: { existing: undefined, count: '', remarks: '' },
            protectiveClothing: { existing: undefined, count: '', remarks: '' },
            respiratoryDevices: { existing: undefined, count: '', remarks: '' },
            firstAid: { existing: undefined, count: '', remarks: '' },
            wasteDisposal: { existing: undefined, count: '', remarks: '' },
            extractionRoom: { existing: undefined, count: '', remarks: '' },
          },
          botanicalPlantEqipment: {
            phaseSeparationVessels: { existing: undefined, count: '', remarks: '' },
            decanter: { existing: undefined, count: '', remarks: '' },
            mixingVessels: { existing: undefined, count: '', remarks: '' },
            centrifuge: { existing: undefined, count: '', remarks: '' },
            soxhletApparatus: { existing: undefined, count: '', remarks: '' },
            thermometer: { existing: undefined, count: '', remarks: '' },
            chemicalCylinders: { existing: undefined, count: '', remarks: '' },
            chemicalPumps: { existing: undefined, count: '', remarks: '' },
            pressurePump: { existing: undefined, count: '', remarks: '' },
            measuringCans: { existing: undefined, count: '', remarks: '' },
            weighingMachine: { existing: undefined, count: '', remarks: '' },
            counterScales: { existing: undefined, count: '', remarks: '' },
            filtrationAssembly: { existing: undefined, count: '', remarks: '' },
            distillationUnit: { existing: undefined, count: '', remarks: '' },
            wristShaker: { existing: undefined, count: '', remarks: '' },
            blender: { existing: undefined, count: '', remarks: '' },
            vortex: { existing: undefined, count: '', remarks: '' },
            largeContainers: { existing: undefined, count: '', remarks: '' },
            fillingTrays: { existing: undefined, count: '', remarks: '' },
            storageTank: { existing: undefined, count: '', remarks: '' },
            fillingMachine: { existing: undefined, count: '', remarks: '' },
            sealingMachine: { existing: undefined, count: '', remarks: '' },
            packingAccessories: { existing: undefined, count: '', remarks: '' },
          },
          laboratoryEquipment: {
            hplcSystem: { existing: undefined, count: '', remarks: '' },
            phMeter: { existing: undefined, count: '', remarks: '' },
            spectrophotometer: { existing: undefined, count: '', remarks: '' },
            refrigerator: { existing: undefined, count: '', remarks: '' },
            thermometer: { existing: undefined, count: '', remarks: '' },
            microscope: { existing: undefined, count: '', remarks: '' },
            autoclave: { existing: undefined, count: '', remarks: '' },
            uvLamp: { existing: undefined, count: '', remarks: '' },
            abelFlashPointApparatus: { existing: undefined, count: '', remarks: '' },
            incubator: { existing: undefined, count: '', remarks: '' },
            glassware: { existing: undefined, count: '', remarks: '' },
            pipetteFillers: { existing: undefined, count: '', remarks: '' },
            pipette: { existing: undefined, count: '', remarks: '' },
            burette: { existing: undefined, count: '', remarks: '' },
            tlcApparatusAccessories: { existing: undefined, count: '', remarks: '' },
            microSyringes: { existing: undefined, count: '', remarks: '' },
          },
        },
      },
    },
  });

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = form;

  const onSubmit = (data: FormData) => {
    console.log('BioPesticidesInspectionStep7 data:', data);
    onNext(data as Partial<PesticidesBioPesticidesInspectionReport>);
  };

  const onError = (error: unknown) => {
    console.log('BioPesticidesInspectionStep7 error:', error);
    Alert.alert('Error', 'Please check all required fields');
  };

  const manpowerKeys = ['qcControlBiologist', 'sufficientPersonnel'];
  const generalKeys = [
    'productionRoom',
    'qcLab',
    'formulationUnit',
    'storeRoom',
    'protectiveClothing',
    'respiratoryDevices',
    'firstAid',
    'wasteDisposal',
    'extractionRoom',
  ];
  const botanicalPlantEquipmentKeys = [
    'phaseSeparationVessels',
    'decanter',
    'mixingVessels',
    'centrifuge',
    'soxhletApparatus',
    'thermometer',
    'chemicalCylinders',
    'chemicalPumps',
    'pressurePump',
    'measuringCans',
    'weighingMachine',
    'counterScales',
    'filtrationAssembly',
    'distillationUnit',
    'wristShaker',
    'blender',
    'vortex',
    'largeContainers',
    'fillingTrays',
    'storageTank',
    'fillingMachine',
    'sealingMachine',
    'packingAccessories',
  ];
  const laboratoryEquipmentKeys = [
    'hplcSystem',
    'phMeter',
    'spectrophotometer',
    'refrigerator',
    'thermometer',
    'microscope',
    'autoclave',
    'uvLamp',
    'abelFlashPointApparatus',
    'incubator',
    'glassware',
    'pipetteFillers',
    'pipette',
    'burette',
    'tlcApparatusAccessories',
    'microSyringes',
  ];

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.content}>
        <Text style={styles.sectionTitle}>
          Minimum infrastructure facilities to be created by the manufacturers of botanical
          biopesticides (Pyrethrum, Azadirachtin, Cymbopogon etc.)
          <Text style={styles.requiredText}>*</Text>
        </Text>

        <View style={styles.formContainer}>
          {/* Manpower Requirement */}
          <Text style={styles.subSectionTitle}>Manpower Requirement</Text>
          {manpowerKeys.map((key) => (
            <RequirementItem<FormData>
              key={`manpower-${key}`}
              control={control}
              name={
                `saleInspectionDetails.botanicalBiopesticides.manpowerRequirement.${key}` as Path<FormData>
              }
              title={formatRequirementName(key)}
              errors={errors}
            />
          ))}

          {/* General Requirement */}
          <Text style={styles.subSectionTitle}>General Requirement</Text>
          {generalKeys.map((key) => (
            <RequirementItem<FormData>
              key={`general-${key}`}
              control={control}
              name={
                `saleInspectionDetails.botanicalBiopesticides.generalRequirement.${key}` as Path<FormData>
              }
              title={formatRequirementName(key)}
              errors={errors}
            />
          ))}

          {/* Botanical Plant Equipment Requirement */}
          <Text style={styles.subSectionTitle}>Botanical Plant Equipment Requirement</Text>
          {botanicalPlantEquipmentKeys.map((key) => (
            <RequirementItem<FormData>
              key={`botanical-equipment-${key}`}
              control={control}
              name={
                `saleInspectionDetails.botanicalBiopesticides.botanicalPlantEqipment.${key}` as Path<FormData>
              }
              title={formatRequirementName(key)}
              errors={errors}
            />
          ))}

          {/* Laboratory Equipment Requirement */}
          <Text style={styles.subSectionTitle}>Laboratory Equipment Requirement</Text>
          {laboratoryEquipmentKeys.map((key) => (
            <RequirementItem<FormData>
              key={`lab-equipment-${key}`}
              control={control}
              name={
                `saleInspectionDetails.botanicalBiopesticides.laboratoryEquipment.${key}` as Path<FormData>
              }
              title={formatRequirementName(key)}
              errors={errors}
            />
          ))}
        </View>
      </View>

      <View style={styles.buttonContainer}>
        <OLMSButton
          title="Previous"
          onPress={onPrev}
          buttonSizeStyle={styles.buttonSize}
          buttonStyle={styles.secondaryButtonStyle}
          linearColors={['#FFFFFF', '#FFFFFF']}
          isPrev
        />
        <OLMSButton
          title="Next"
          onPress={handleSubmit(onSubmit, onError)}
          buttonSizeStyle={styles.buttonSize}
          buttonStyle={styles.primaryButtonStyle}
        />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.olms_primary_white,
  },
  content: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: theme.fontSizes.olms_large,
    fontWeight: 'bold',
    color: theme.colors.olms_primary_dark_cyan,
    marginBottom: 20,
    lineHeight: 28,
  },
  requiredText: {
    color: theme.colors.olms_error_red,
  },
  formContainer: {
    backgroundColor: theme.colors.olms_primary_white,
    borderRadius: 10,
    padding: 16,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  subSectionTitle: {
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: 'bold',
    color: theme.colors.olms_primary_black,
    marginTop: 20,
    marginBottom: 16,
  },
  requirementItem: {
    marginBottom: 12,
    borderWidth: 2,
    borderColor: theme.colors.olms_primary_dark,
    borderRadius: 8,
    backgroundColor: theme.colors.olms_primary_white,
    overflow: 'hidden',
  },
  requirementHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: theme.colors.olms_primary_white,
  },
  requirementTitle: {
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: 'bold',
    color: theme.colors.olms_primary_dark_cyan,
    flex: 1,
    lineHeight: 20,
  },
  requirementContent: {
    padding: 16,
    backgroundColor: theme.colors.olms_light_gray_3,
    gap: 16,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 20,
    gap: 16,
  },
  buttonSize: {
    width: Platform.OS === 'android' ? 110 : 130,
    color: theme.colors.olms_primary_white,
    fontSize: theme.fontSizes.olms_normal,
  },
  primaryButtonStyle: {
    paddingLeft: Platform.OS === 'android' ? 10 : 30,
    paddingRight: Platform.OS === 'android' ? 10 : 20,
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    marginLeft: Platform.OS === 'android' ? 0 : -20,
    color: theme.colors.olms_primary_white,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
  },
  secondaryButtonStyle: {
    paddingLeft: Platform.OS === 'android' ? 10 : 30,
    paddingRight: Platform.OS === 'android' ? 10 : 20,
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    marginLeft: Platform.OS === 'android' ? 0 : -20,
    color: theme.colors.olms_primary_dark_cyan,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
  },
});

export default BioPesticidesInspectionStep7;
