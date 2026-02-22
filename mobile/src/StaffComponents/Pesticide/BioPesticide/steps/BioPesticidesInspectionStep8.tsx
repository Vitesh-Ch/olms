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

// Define the schema for step 8
const minimumInfraOptionsSchema = z.object({
  existing: booleanValidation('Existing or not'),
  count: z.string().regex(/^\d*$/, 'Count must be a number').optional(),
  remarks: nameValidation('Remarks'),
});

const microbialBiopesticidesInfraSchema = z.object({
  manPowerRequirement: z.object({
    qcControlBiologist: minimumInfraOptionsSchema,
    sufficientPersonnel: minimumInfraOptionsSchema,
  }),
  generalRequirement: z.object({
    virusProcessingLab: minimumInfraOptionsSchema,
    qcLab: minimumInfraOptionsSchema,
    washSterilizationFacility: minimumInfraOptionsSchema,
    storeRoom: minimumInfraOptionsSchema,
    protectiveClothing: minimumInfraOptionsSchema,
    respiratoryDevices: minimumInfraOptionsSchema,
    firstAid: minimumInfraOptionsSchema,
    wasteDisposal: minimumInfraOptionsSchema,
  }),
  plantEquipmentRequirement: z.object({
    plantFermentor: minimumInfraOptionsSchema,
    steamBioler: minimumInfraOptionsSchema,
    chillingPoint: minimumInfraOptionsSchema,
    airCompressor: minimumInfraOptionsSchema,
    roSoftener: minimumInfraOptionsSchema,
    distillationUnit: minimumInfraOptionsSchema,
    microCentrifuge: minimumInfraOptionsSchema,
    magneticStirrer: minimumInfraOptionsSchema,
    sieves: minimumInfraOptionsSchema,
    electronicWeighingBalance: minimumInfraOptionsSchema,
    blenderHomogenizer: minimumInfraOptionsSchema,
    vortex: minimumInfraOptionsSchema,
    vibroScreen: minimumInfraOptionsSchema,
    autoclavableBag: minimumInfraOptionsSchema,
    largeAirtightContainer: minimumInfraOptionsSchema,
    sealingMachine: minimumInfraOptionsSchema,
    strappingMachine: minimumInfraOptionsSchema,
    racksCabinet: minimumInfraOptionsSchema,
  }),
  labEquipmentRequirement: z.object({
    phMeter: minimumInfraOptionsSchema,
    spectrophotometer: minimumInfraOptionsSchema,
    refrigerator: minimumInfraOptionsSchema,
    thermometer: minimumInfraOptionsSchema,
    microscope: minimumInfraOptionsSchema,
    autoclave: minimumInfraOptionsSchema,
    uvLamp: minimumInfraOptionsSchema,
    incubator: minimumInfraOptionsSchema,
    glassware: minimumInfraOptionsSchema,
    pipetteFillers: minimumInfraOptionsSchema,
    pipette: minimumInfraOptionsSchema,
    tlcApparatusAccessories: minimumInfraOptionsSchema,
    waterBath: minimumInfraOptionsSchema,
    bodIncubator: minimumInfraOptionsSchema,
    hotAirOven: minimumInfraOptionsSchema,
    laminarFlow: minimumInfraOptionsSchema,
    balance: minimumInfraOptionsSchema,
    vacuumPump: minimumInfraOptionsSchema,
    hotPlate: minimumInfraOptionsSchema,
    deepFreezer: minimumInfraOptionsSchema,
    spirit: minimumInfraOptionsSchema,
    petriDish: minimumInfraOptionsSchema,
    titanium: minimumInfraOptionsSchema,
    haemocytometer: minimumInfraOptionsSchema,
    colonyCounter: minimumInfraOptionsSchema,
  }),
});

const bioPesticidesInspectionReportSchema8 = z.object({
  saleInspectionDetails: z.object({
    microbialBiopesticides: microbialBiopesticidesInfraSchema,
  }),
});

const formatRequirementName = (key: string): string => {
  const nameMap: Record<string, string> = {
    qcControlBiologist: 'Quality Control Biologist',
    sufficientPersonnel: 'Sufficient personnel to supervise production, maintenance, stores etc.',
    washSterilizationFacility:
      'Inoculation, Fermentor, & Sterilization Room and Formulation unit for Antagonistic bacteria/ Entomotoxic bacteria.',
    virusProcessingLab:
      'Production, Mixing & Drying Room and Formulation Unit for Antagonistic fungi/ Entomopathogenic fungi',
    storeRoom: 'Packaging and storage room',
    qcLab: 'Quality control laboratory',
    protectiveClothing: 'Protective Clothing',
    respiratoryDevices: 'Respiratory Devices',
    firstAid: 'First aid measures',
    wasteDisposal: 'Waste disposal arrangement in compliance with Pollution Control norms',
    plantFermentor: 'Plant Fermentor with all accessories / Bioreactor / Shaker',
    steamBioler: 'Steam Boiler',
    chillingPoint: 'Chilling Point',
    airCompressor: 'Air Compressor',
    roSoftener: 'RO/ Softener (water treatment plant)',
    distillationUnit: 'Distillation Unit',
    microCentrifuge: 'Micro Centrifuge',
    magneticStirrer: 'Magnetic Stirrer',
    sieves: '300 m and 160 m Sieves',
    electronicWeighingBalance: 'Electronic Weighing Balance',
    blenderHomogenizer: 'Blender/Homogenizer',
    vortex: 'Vortex',
    vibroScreen: 'Vibro Screen',
    autoclavableBag: 'Autoclavable Bag',
    largeAirtightContainer: 'Large air tight container',
    sealingMachine: 'Pouch sealing machine',
    strappingMachine: 'Box strapping machine',
    racksCabinet: 'Racks and cabinet',
    autoclave: 'Autoclave',
    waterBath: 'Water Bath',
    incubator: 'Shaking incubator',
    spectrophotometer: 'Spectrophotometer',
    refrigerator: 'Refrigerator',
    thermometer: 'Thermo hygrometer',
    microscope: 'Microscope',
    uvLamp: 'U. V. light',
    bodIncubator: 'BOD Incubator',
    hotAirOven: 'Hot Air Oven',
    laminarFlow: 'Laminar Flow',
    phMeter: 'pH Meter',
    balance: 'Balance (2-3 decimal places)',
    vacuumPump: 'Vacuum Pump',
    hotPlate: 'Hot Plate',
    deepFreezer: 'Deep Freezer',
    spirit: 'Spirit',
    tlcApparatusAccessories: 'Microscope and all accessories',
    glassware: 'Glassware viz. Conical Flasks, Test tubes, Beaker etc.',
    petriDish: 'Petri Dish',
    titanium: 'Titanium inoculating needles',
    pipetteFillers: 'Pipette fillers',
    pipette: 'Pipettes (0.1 ml to 20 ml)',
    haemocytometer: 'Haemocytometer',
    colonyCounter: 'Colony Counter',
  };
  return nameMap[key] || key;
};

interface BioPesticidesInspectionStep8Props {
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

const BioPesticidesInspectionStep8: React.FC<BioPesticidesInspectionStep8Props> = ({
  onNext,
  onPrev,
  applicationData,
}) => {
  const saleData = applicationData?.verificationData
    ?.saleInspectionDetails as PesticidesBioPesticidesReportData;

  type FormData = z.infer<typeof bioPesticidesInspectionReportSchema8>;
  const form = useForm<FormData>({
    resolver: zodResolver(bioPesticidesInspectionReportSchema8),
    mode: 'all',
    defaultValues: {
      saleInspectionDetails: {
        microbialBiopesticides: saleData?.microbialBiopesticides || {
          manPowerRequirement: {
            qcControlBiologist: { existing: undefined, count: '', remarks: '' },
            sufficientPersonnel: { existing: undefined, count: '', remarks: '' },
          },
          generalRequirement: {
            virusProcessingLab: { existing: undefined, count: '', remarks: '' },
            qcLab: { existing: undefined, count: '', remarks: '' },
            washSterilizationFacility: { existing: undefined, count: '', remarks: '' },
            storeRoom: { existing: undefined, count: '', remarks: '' },
            protectiveClothing: { existing: undefined, count: '', remarks: '' },
            respiratoryDevices: { existing: undefined, count: '', remarks: '' },
            firstAid: { existing: undefined, count: '', remarks: '' },
            wasteDisposal: { existing: undefined, count: '', remarks: '' },
          },
          plantEquipmentRequirement: {
            plantFermentor: { existing: undefined, count: '', remarks: '' },
            steamBioler: { existing: undefined, count: '', remarks: '' },
            chillingPoint: { existing: undefined, count: '', remarks: '' },
            airCompressor: { existing: undefined, count: '', remarks: '' },
            roSoftener: { existing: undefined, count: '', remarks: '' },
            distillationUnit: { existing: undefined, count: '', remarks: '' },
            microCentrifuge: { existing: undefined, count: '', remarks: '' },
            magneticStirrer: { existing: undefined, count: '', remarks: '' },
            sieves: { existing: undefined, count: '', remarks: '' },
            electronicWeighingBalance: { existing: undefined, count: '', remarks: '' },
            blenderHomogenizer: { existing: undefined, count: '', remarks: '' },
            vortex: { existing: undefined, count: '', remarks: '' },
            vibroScreen: { existing: undefined, count: '', remarks: '' },
            autoclavableBag: { existing: undefined, count: '', remarks: '' },
            largeAirtightContainer: { existing: undefined, count: '', remarks: '' },
            sealingMachine: { existing: undefined, count: '', remarks: '' },
            strappingMachine: { existing: undefined, count: '', remarks: '' },
            racksCabinet: { existing: undefined, count: '', remarks: '' },
          },
          labEquipmentRequirement: {
            phMeter: { existing: undefined, count: '', remarks: '' },
            spectrophotometer: { existing: undefined, count: '', remarks: '' },
            refrigerator: { existing: undefined, count: '', remarks: '' },
            thermometer: { existing: undefined, count: '', remarks: '' },
            microscope: { existing: undefined, count: '', remarks: '' },
            autoclave: { existing: undefined, count: '', remarks: '' },
            uvLamp: { existing: undefined, count: '', remarks: '' },
            incubator: { existing: undefined, count: '', remarks: '' },
            glassware: { existing: undefined, count: '', remarks: '' },
            pipetteFillers: { existing: undefined, count: '', remarks: '' },
            pipette: { existing: undefined, count: '', remarks: '' },
            tlcApparatusAccessories: { existing: undefined, count: '', remarks: '' },
            waterBath: { existing: undefined, count: '', remarks: '' },
            bodIncubator: { existing: undefined, count: '', remarks: '' },
            hotAirOven: { existing: undefined, count: '', remarks: '' },
            laminarFlow: { existing: undefined, count: '', remarks: '' },
            balance: { existing: undefined, count: '', remarks: '' },
            vacuumPump: { existing: undefined, count: '', remarks: '' },
            hotPlate: { existing: undefined, count: '', remarks: '' },
            deepFreezer: { existing: undefined, count: '', remarks: '' },
            spirit: { existing: undefined, count: '', remarks: '' },
            petriDish: { existing: undefined, count: '', remarks: '' },
            titanium: { existing: undefined, count: '', remarks: '' },
            haemocytometer: { existing: undefined, count: '', remarks: '' },
            colonyCounter: { existing: undefined, count: '', remarks: '' },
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
    console.log('BioPesticidesInspectionStep8 data:', data);
    onNext(data as Partial<PesticidesBioPesticidesInspectionReport>);
  };

  const onError = (error: unknown) => {
    console.log('BioPesticidesInspectionStep8 error:', error);
    Alert.alert('Error', 'Please check all required fields');
  };

  const manpowerKeys = ['qcControlBiologist', 'sufficientPersonnel'];
  const generalKeys = [
    'virusProcessingLab',
    'qcLab',
    'washSterilizationFacility',
    'storeRoom',
    'protectiveClothing',
    'respiratoryDevices',
    'firstAid',
    'wasteDisposal',
  ];
  const plantEquipmentKeys = [
    'plantFermentor',
    'steamBioler',
    'chillingPoint',
    'airCompressor',
    'roSoftener',
    'distillationUnit',
    'microCentrifuge',
    'magneticStirrer',
    'sieves',
    'electronicWeighingBalance',
    'blenderHomogenizer',
    'vortex',
    'vibroScreen',
    'autoclavableBag',
    'largeAirtightContainer',
    'sealingMachine',
    'strappingMachine',
    'racksCabinet',
  ];
  const labEquipmentKeys = [
    'autoclave',
    'waterBath',
    'incubator',
    'refrigerator',
    'thermometer',
    'uvLamp',
    'bodIncubator',
    'phMeter',
    'spectrophotometer',
    'microscope',
    'glassware',
    'pipetteFillers',
    'pipette',
    'tlcApparatusAccessories',
    'hotAirOven',
    'laminarFlow',
    'balance',
    'vacuumPump',
    'hotPlate',
    'deepFreezer',
    'spirit',
    'petriDish',
    'titanium',
    'haemocytometer',
    'colonyCounter',
  ];

  return (
    <ScrollView showsVerticalScrollIndicator={false}>
      <View style={styles.container}>
        <View style={styles.content}>
          <Text style={styles.sectionTitle}>
            Minimum infrastructure facilities to be created by the manufacturers of microbial
            biopesticides (Antagonistic fungi, Entomopathogenic fungi, Antagonistic bacteria,
            Entomotoxic bacteria).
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
                  `saleInspectionDetails.microbialBiopesticides.manPowerRequirement.${key}` as Path<FormData>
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
                  `saleInspectionDetails.microbialBiopesticides.generalRequirement.${key}` as Path<FormData>
                }
                title={formatRequirementName(key)}
                errors={errors}
              />
            ))}

            {/* Plant Equipment Requirement */}
            <Text style={styles.subSectionTitle}>Plant Equipment Requirement</Text>
            {plantEquipmentKeys.map((key) => (
              <RequirementItem<FormData>
                key={`plant-equipment-${key}`}
                control={control}
                name={
                  `saleInspectionDetails.microbialBiopesticides.plantEquipmentRequirement.${key}` as Path<FormData>
                }
                title={formatRequirementName(key)}
                errors={errors}
              />
            ))}

            {/* Laboratory Equipment Requirement */}
            <Text style={styles.subSectionTitle}>Laboratory Equipment Requirement</Text>
            {labEquipmentKeys.map((key) => (
              <RequirementItem<FormData>
                key={`lab-equipment-${key}`}
                control={control}
                name={
                  `saleInspectionDetails.microbialBiopesticides.labEquipmentRequirement.${key}` as Path<FormData>
                }
                title={formatRequirementName(key)}
                errors={errors}
              />
            ))}
          </View>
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
          title="Submit"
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

export default BioPesticidesInspectionStep8;
