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

// Define the schema for step 6
const minimumInfraOptionsSchema = z.object({
  existing: booleanValidation('Existing or not'),
  count: z.string().regex(/^\d*$/, 'Count must be a number').optional(),
  remarks: nameValidation('Remarks'),
});

const baculovirusesMinimumInfraSchema = z.object({
  manpowerRequirement: z.object({
    qcControlBiologist: minimumInfraOptionsSchema,
    sufficientPersonnel: minimumInfraOptionsSchema,
  }),
  generalRequirement: z.object({
    postCulture: minimumInfraOptionsSchema,
    mothOviPosition: minimumInfraOptionsSchema,
    productionRoom: minimumInfraOptionsSchema,
    diet: minimumInfraOptionsSchema,
    virusProcessingLab: minimumInfraOptionsSchema,
    qcLab: minimumInfraOptionsSchema,
    formulationUnit: minimumInfraOptionsSchema,
    coldStorage: minimumInfraOptionsSchema,
    washSterilizationFacility: minimumInfraOptionsSchema,
    storeRoom: minimumInfraOptionsSchema,
    protectiveClothing: minimumInfraOptionsSchema,
    respiratoryDevices: minimumInfraOptionsSchema,
    firstAid: minimumInfraOptionsSchema,
    wasteDisposal: minimumInfraOptionsSchema,
    extractionRoom: minimumInfraOptionsSchema,
  }),
  equipmentRequirement: z.object({
    dietPreparation: minimumInfraOptionsSchema,
    dietDispenser: minimumInfraOptionsSchema,
    multiChannelPipette: minimumInfraOptionsSchema,
    vacuumPump: minimumInfraOptionsSchema,
    blenders: minimumInfraOptionsSchema,
    multipurposeCentrifuge: minimumInfraOptionsSchema,
    bodIncubator: minimumInfraOptionsSchema,
    scaleBalance: minimumInfraOptionsSchema,
    digitalBalance: minimumInfraOptionsSchema,
    haemocytometer: minimumInfraOptionsSchema,
    hotAirOven: minimumInfraOptionsSchema,
    compoundResearchMicroscope: minimumInfraOptionsSchema,
    zoomMicroscope: minimumInfraOptionsSchema,
    vortexMixers: minimumInfraOptionsSchema,
    tallyCounters: minimumInfraOptionsSchema,
    electricStove: minimumInfraOptionsSchema,
    autoclave: minimumInfraOptionsSchema,
    shaker: minimumInfraOptionsSchema,
    waterDistillationUnit: minimumInfraOptionsSchema,
    airConditioners: minimumInfraOptionsSchema,
    humidifiers: minimumInfraOptionsSchema,
    ovipositionIronCage: minimumInfraOptionsSchema,
    washingMachine: minimumInfraOptionsSchema,
    racksAndCabinet: minimumInfraOptionsSchema,
    refrigerators: minimumInfraOptionsSchema,
  }),
});

const bioPesticidesInspectionReportSchema6 = z.object({
  saleInspectionDetails: z.object({
    baculovirusesMinimumInfra: baculovirusesMinimumInfraSchema,
  }),
});

const formatRequirementName = (key: string): string => {
  const nameMap: Record<string, string> = {
    qcControlBiologist: 'Quality Control Biologist',
    sufficientPersonnel: 'Sufficient personnel to supervise production, maintenance, stores etc.',
    postCulture: 'Post culture production room with temperature and humidity control',
    mothOviPosition: 'Moth ovi-position room with temperature and humidity control',
    productionRoom: 'Production room with temperature and humidity control',
    diet: 'Diet preparation room',
    virusProcessingLab: 'Virus processing lab',
    qcLab: 'Quality control lab',
    formulationUnit: 'Formulation Unit',
    coldStorage: 'Cold Storage',
    washSterilizationFacility: 'Washing and sterilization facility',
    storeRoom: 'Stores Room',
    protectiveClothing: 'Protective Clothing',
    respiratoryDevices: 'Respiratory Devices',
    firstAid: 'First aid measures',
    wasteDisposal: 'Waste disposal arrangement in compliance with Pollution Control norms',
    extractionRoom: 'Extraction Room',
    dietPreparation: 'Diet preparation machine (mixer)',
    dietDispenser: 'Diet Dispenser',
    multiChannelPipette: 'Multi channel pipette',
    vacuumPump: 'Vacuum pump with an aspirator',
    blenders: 'Blenders',
    multipurposeCentrifuge: 'Multipurpose centrifuges',
    bodIncubator: 'B.O.D. incubator or an incubator room or an environmental chamber',
    scaleBalance: 'Scale Balance',
    digitalBalance: 'Digital Balance',
    haemocytometer: 'Haemocytometer shallow depth Counting chamber',
    hotAirOven: 'Hot Air Oven',
    compoundResearchMicroscope: 'Compound research microscope',
    zoomMicroscope: 'Zoom Microscope',
    vortexMixers: 'Vortex Mixers',
    tallyCounters: 'Tally Counters',
    electricStove: 'Electric Stove',
    autoclave: 'Autoclave',
    shaker: 'Shaker',
    waterDistillationUnit: 'Water Distillation Unit',
    airConditioners: 'Air Conditioners',
    humidifiers: 'Humidifiers',
    ovipositionIronCage: 'Oviposition Iron Cage',
    washingMachine: 'Washing Machine',
    racksAndCabinet: 'Racks and Cabinet',
    refrigerators: 'Refrigerators',
  };
  return nameMap[key] || key;
};

interface BioPesticidesInspectionStep6Props {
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

const BioPesticidesInspectionStep6: React.FC<BioPesticidesInspectionStep6Props> = ({
  onNext,
  onPrev,
  applicationData,
}) => {
  const saleData = applicationData?.verificationData
    ?.saleInspectionDetails as PesticidesBioPesticidesReportData;

  type FormData = z.infer<typeof bioPesticidesInspectionReportSchema6>;
  const form = useForm<FormData>({
    resolver: zodResolver(bioPesticidesInspectionReportSchema6),
    mode: 'all',
    defaultValues: {
      saleInspectionDetails: {
        baculovirusesMinimumInfra: saleData?.baculovirusesMinimumInfra || {
          manpowerRequirement: {
            qcControlBiologist: { existing: undefined, count: '', remarks: '' },
            sufficientPersonnel: { existing: undefined, count: '', remarks: '' },
          },
          generalRequirement: {
            postCulture: { existing: undefined, count: '', remarks: '' },
            mothOviPosition: { existing: undefined, count: '', remarks: '' },
            productionRoom: { existing: undefined, count: '', remarks: '' },
            diet: { existing: undefined, count: '', remarks: '' },
            virusProcessingLab: { existing: undefined, count: '', remarks: '' },
            qcLab: { existing: undefined, count: '', remarks: '' },
            formulationUnit: { existing: undefined, count: '', remarks: '' },
            coldStorage: { existing: undefined, count: '', remarks: '' },
            washSterilizationFacility: { existing: undefined, count: '', remarks: '' },
            storeRoom: { existing: undefined, count: '', remarks: '' },
            protectiveClothing: { existing: undefined, count: '', remarks: '' },
            respiratoryDevices: { existing: undefined, count: '', remarks: '' },
            firstAid: { existing: undefined, count: '', remarks: '' },
            wasteDisposal: { existing: undefined, count: '', remarks: '' },
            extractionRoom: { existing: undefined, count: '', remarks: '' },
          },
          equipmentRequirement: {
            dietPreparation: { existing: undefined, count: '', remarks: '' },
            dietDispenser: { existing: undefined, count: '', remarks: '' },
            multiChannelPipette: { existing: undefined, count: '', remarks: '' },
            vacuumPump: { existing: undefined, count: '', remarks: '' },
            blenders: { existing: undefined, count: '', remarks: '' },
            multipurposeCentrifuge: { existing: undefined, count: '', remarks: '' },
            bodIncubator: { existing: undefined, count: '', remarks: '' },
            scaleBalance: { existing: undefined, count: '', remarks: '' },
            digitalBalance: { existing: undefined, count: '', remarks: '' },
            haemocytometer: { existing: undefined, count: '', remarks: '' },
            hotAirOven: { existing: undefined, count: '', remarks: '' },
            compoundResearchMicroscope: { existing: undefined, count: '', remarks: '' },
            zoomMicroscope: { existing: undefined, count: '', remarks: '' },
            vortexMixers: { existing: undefined, count: '', remarks: '' },
            tallyCounters: { existing: undefined, count: '', remarks: '' },
            electricStove: { existing: undefined, count: '', remarks: '' },
            autoclave: { existing: undefined, count: '', remarks: '' },
            shaker: { existing: undefined, count: '', remarks: '' },
            waterDistillationUnit: { existing: undefined, count: '', remarks: '' },
            airConditioners: { existing: undefined, count: '', remarks: '' },
            humidifiers: { existing: undefined, count: '', remarks: '' },
            ovipositionIronCage: { existing: undefined, count: '', remarks: '' },
            washingMachine: { existing: undefined, count: '', remarks: '' },
            racksAndCabinet: { existing: undefined, count: '', remarks: '' },
            refrigerators: { existing: undefined, count: '', remarks: '' },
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
    console.log('BioPesticidesInspectionStep6 data:', data);
    onNext(data as Partial<PesticidesBioPesticidesInspectionReport>);
  };

  const onError = (error: unknown) => {
    console.log('BioPesticidesInspectionStep6 error:', error);
    Alert.alert('Error', 'Please check all required fields');
  };

  const manpowerKeys = ['qcControlBiologist', 'sufficientPersonnel'];
  const generalKeys = [
    'postCulture',
    'mothOviPosition',
    'productionRoom',
    'diet',
    'virusProcessingLab',
    'qcLab',
    'formulationUnit',
    'coldStorage',
    'washSterilizationFacility',
    'storeRoom',
    'protectiveClothing',
    'respiratoryDevices',
    'firstAid',
    'wasteDisposal',
    'extractionRoom',
  ];
  const equipmentKeys = [
    'dietPreparation',
    'dietDispenser',
    'multiChannelPipette',
    'vacuumPump',
    'blenders',
    'multipurposeCentrifuge',
    'bodIncubator',
    'scaleBalance',
    'digitalBalance',
    'haemocytometer',
    'hotAirOven',
    'compoundResearchMicroscope',
    'zoomMicroscope',
    'vortexMixers',
    'tallyCounters',
    'electricStove',
    'autoclave',
    'shaker',
    'waterDistillationUnit',
    'airConditioners',
    'humidifiers',
    'ovipositionIronCage',
    'washingMachine',
    'racksAndCabinet',
    'refrigerators',
  ];

  return (
    <ScrollView showsVerticalScrollIndicator={false}>
      <View>
        <Text style={styles.sectionTitle}>
          Minimum infrastructure facilities to be created by the manufacturers of Baculoviruses
          (NPV, GV)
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
                `saleInspectionDetails.baculovirusesMinimumInfra.manpowerRequirement.${key}` as Path<FormData>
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
                `saleInspectionDetails.baculovirusesMinimumInfra.generalRequirement.${key}` as Path<FormData>
              }
              title={formatRequirementName(key)}
              errors={errors}
            />
          ))}

          {/* Equipment Requirement */}
          <Text style={styles.subSectionTitle}>Equipment/Instrument Requirement</Text>
          {equipmentKeys.map((key) => (
            <RequirementItem<FormData>
              key={`equipment-${key}`}
              control={control}
              name={
                `saleInspectionDetails.baculovirusesMinimumInfra.equipmentRequirement.${key}` as Path<FormData>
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

export default BioPesticidesInspectionStep6;
