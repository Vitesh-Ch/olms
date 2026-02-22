import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  Platform,
  TouchableOpacity,
} from 'react-native';
import { useForm, Path, FieldErrors } from 'react-hook-form';
import { ApplicationStatus } from '../../../../../shared/interfaces/applicationStatus/applicationStatus.interface';
import {
  PcoInspectionReportData,
  PesticidePcoInspectionReport,
} from '../../../../../shared/interfaces/pesticides/reports/PesticideInspectionReport.interface';
import OLMSButton from '../../../../shared/components/OLMSButton';
import OLMSInputField from '../../../../shared/components/OLMSInputField';
import OLMSMultiSelectField from '../../../../shared/components/OLMSMultiSelectField';
import { theme } from '../../../../theme/core';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import {
  aluminimumEquipmentSchema,
  methylBromideEquipmentSchema,
} from '../../../../../shared/validation/insepection-reports-schema';

interface EquipmentItem {
  key: string;
  label: string;
}

interface PcoFumigationStepTwoProps {
  onNext: (data: Partial<PesticidePcoInspectionReport>) => void;
  onPrev: () => void;
  applicationData: ApplicationStatus;
}

// Equipment lists - matching web version exactly
const aluminiumPhosphideEquipments = [
  { key: 'fumigationCovers', label: 'Fumigation covers (Tarpaulin)' },
  { key: 'sandSnakes', label: 'Sand snakes' },
  { key: 'hygrometer', label: 'Hygrometer' },
  { key: 'toolBox', label: 'Tool box' },
  { key: 'adhesiveTape', label: 'Adhesive tape(Plastic)' },
  { key: 'metalProbeALPTablets', label: 'Metal Probe for introducing ALP tablets' },
  { key: 'gasMask', label: 'Gas mask(Full vision face mask)' },
  { key: 'canisterALP', label: 'Canister for use with ALP or Universal' },
  { key: 'dustMasks', label: 'Dust masks' },
  { key: 'portableOxgyenCylinder', label: 'Portable Oxgyen cylinder with nose and mouth cap' },
  { key: 'firstAidBox', label: 'First aid box' },
  { key: 'goggles', label: 'Goggles' },
  { key: 'gloves', label: 'Gloves' },
  { key: 'resusciator', label: 'Resuscitator' },
  { key: 'gumBoats', label: 'Gum boats' },
  { key: 'phosphineGas', label: 'Phosphine gas detection strips' },
  { key: 'dragerType', label: 'Drager type multi - gas detector tubes' },
  { key: 'phosphineAlertnal', label: 'Phosphine: Alertnal monitor' },
  { key: 'fireExtinguishers', label: 'Fire extinguishers' },
  { key: 'magnifier', label: 'Magnifier (Pocket type)' },
  { key: 'specimenTubes', label: 'Specimen tubes' },
  { key: 'plasticSamplingBags', label: 'Plastic sampling bags' },
  { key: 'gasMonitor', label: 'Gas monitor equipment' },
  { key: 'computerAndInternet', label: 'Computer with mass store device and internet' },
  { key: 'digitalCameraPhotography', label: 'Digital camera having facility of video photography' },
];

const methylBromideEquipments = [
  { key: 'fumigationCovers', label: 'Fumigation covers (Covers)' },
  { key: 'gasLeakChecker', label: 'Gas leak checker' },
  { key: 'halideLeakDetector', label: 'Halide leak detector' },
  { key: 'vaporizerLPG', label: 'Vaporizer fitted with LPG or Electric Heater' },
  { key: 'gasMonitor', label: 'Gas monitor equipment' },
  { key: 'stopWatch', label: 'Stop watch' },
  { key: 'thermometer', label: 'Thermometer' },
  { key: 'axialFans', label: 'Axial fans' },
  { key: 'gasMask', label: 'Gas mask' },
  { key: 'selfContainedApparatus', label: 'Self contained breathing apparatus(SCBA)' },
  { key: 'MBCanApplicator', label: 'MB can applicator' },
  { key: 'sandSnakes', label: 'Sand snakes' },
  { key: 'calculator', label: 'Calculator' },
  { key: 'measuringTape', label: 'Measuring tape' },
  { key: 'gasDistributionPipes', label: 'Gas distribution pipes' },
  { key: 'gasSamplingTube', label: 'Gas sampling tube/pipes' },
  { key: 'yTConnection', label: 'Y/T- connection' },
  { key: 'adhesiveTape', label: 'Adhesive/Sealing tape' },
  { key: 'gasDetector', label: 'Gas detector tubes' },
  { key: 'pumpGasDetectors', label: 'Pump for gas detectors tubes' },
  { key: 'gloves', label: 'Gloves' },
  { key: 'Resuscitator', label: 'Resuscitator' },
  { key: 'toolBox', label: 'Tool box' },
  { key: 'firstAidBox', label: 'First aid box' },
  { key: 'plasticRopes', label: 'Plastic ropes(to hold sheets in place)' },
  { key: 'fireExtinguishers', label: 'Fire extinguishers' },
  { key: 'ProtectiveApron', label: 'Protective apron or boiler suit' },
];

// Fumigation cover options for multi-select dropdown
const fumigationCoverOptions = [
  { label: 'Low Density Polythene Films', value: 'lowDensityPolytheneFilms' },
  { label: 'Rubberized Polythene Sheets', value: 'rubberizedPolytheneSheets' },
];

const PcoFumigationStepTwo: React.FC<PcoFumigationStepTwoProps> = ({
  onNext,
  onPrev,
  applicationData,
}) => {
  const [selectedValues, setSelectedValues] = useState<string[]>([]);
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());

  // Extract inspection data similar to web code
  const inspectionSaleData = applicationData?.verificationData
    ?.saleInspectionDetails as PcoInspectionReportData;

  // Schema for validation - using imported schemas like web code
  const validationSchema = z.object({
    saleInspectionDetails: z
      .object({
        aluminiumPhosphideEquipment: aluminimumEquipmentSchema(selectedValues),
        methylBromideEquipment: methylBromideEquipmentSchema,
      })
      .passthrough(),
  });

  const form = useForm<Partial<PesticidePcoInspectionReport>>({
    resolver: zodResolver(validationSchema),
    mode: 'onSubmit',
  });

  const { control, handleSubmit, reset, watch, formState } = form;

  // Watch the selected fumigation covers for conditional rendering
  const selectedFumigationCovers =
    watch('saleInspectionDetails.aluminiumPhosphideEquipment.fumigationCovers.dropDown') || [];

  useEffect(() => {
    if (!inspectionSaleData) return;

    reset({
      saleInspectionDetails: {
        aluminiumPhosphideEquipment: {
          fumigationCovers: inspectionSaleData?.aluminiumPhosphideEquipment?.fumigationCovers,
          sandSnakes: inspectionSaleData?.aluminiumPhosphideEquipment?.sandSnakes,
          hygrometer: inspectionSaleData?.aluminiumPhosphideEquipment?.hygrometer,
          toolBox: inspectionSaleData?.aluminiumPhosphideEquipment?.toolBox,
          adhesiveTape: inspectionSaleData?.aluminiumPhosphideEquipment?.adhesiveTape,
          metalProbeALPTablets:
            inspectionSaleData?.aluminiumPhosphideEquipment?.metalProbeALPTablets,
          gasMask: inspectionSaleData?.aluminiumPhosphideEquipment?.gasMask,
          canisterALP: inspectionSaleData?.aluminiumPhosphideEquipment?.canisterALP,
          dustMasks: inspectionSaleData?.aluminiumPhosphideEquipment?.dustMasks,
          portableOxgyenCylinder:
            inspectionSaleData?.aluminiumPhosphideEquipment?.portableOxgyenCylinder,
          firstAidBox: inspectionSaleData?.aluminiumPhosphideEquipment?.firstAidBox,
          goggles: inspectionSaleData?.aluminiumPhosphideEquipment?.goggles,
          gloves: inspectionSaleData?.aluminiumPhosphideEquipment?.gloves,
          resusciator: inspectionSaleData?.aluminiumPhosphideEquipment?.resusciator,
          gumBoats: inspectionSaleData?.aluminiumPhosphideEquipment?.gumBoats,
          phosphineGas: inspectionSaleData?.aluminiumPhosphideEquipment?.phosphineGas,
          dragerType: inspectionSaleData?.aluminiumPhosphideEquipment?.dragerType,
          phosphineAlertnal: inspectionSaleData?.aluminiumPhosphideEquipment?.phosphineAlertnal,
          fireExtinguishers: inspectionSaleData?.aluminiumPhosphideEquipment?.fireExtinguishers,
          magnifier: inspectionSaleData?.aluminiumPhosphideEquipment?.magnifier,
          specimenTubes: inspectionSaleData?.aluminiumPhosphideEquipment?.specimenTubes,
          plasticSamplingBags: inspectionSaleData?.aluminiumPhosphideEquipment?.plasticSamplingBags,
          gasMonitor: inspectionSaleData?.aluminiumPhosphideEquipment?.gasMonitor,
          computerAndInternet: inspectionSaleData?.aluminiumPhosphideEquipment?.computerAndInternet,
          digitalCameraPhotography:
            inspectionSaleData?.aluminiumPhosphideEquipment?.digitalCameraPhotography,
        },
        methylBromideEquipment: {
          fumigationCovers: inspectionSaleData?.methylBromideEquipment?.fumigationCovers,
          gasLeakChecker: inspectionSaleData?.methylBromideEquipment?.gasLeakChecker,
          halideLeakDetector: inspectionSaleData?.methylBromideEquipment?.halideLeakDetector,
          vaporizerLPG: inspectionSaleData?.methylBromideEquipment?.vaporizerLPG,
          gasMonitor: inspectionSaleData?.methylBromideEquipment?.gasMonitor,
          stopWatch: inspectionSaleData?.methylBromideEquipment?.stopWatch,
          thermometer: inspectionSaleData?.methylBromideEquipment?.thermometer,
          axialFans: inspectionSaleData?.methylBromideEquipment?.axialFans,
          gasMask: inspectionSaleData?.methylBromideEquipment?.gasMask,
          selfContainedApparatus:
            inspectionSaleData?.methylBromideEquipment?.selfContainedApparatus,
          MBCanApplicator: inspectionSaleData?.methylBromideEquipment?.MBCanApplicator,
          sandSnakes: inspectionSaleData?.methylBromideEquipment?.sandSnakes,
          calculator: inspectionSaleData?.methylBromideEquipment?.calculator,
          measuringTape: inspectionSaleData?.methylBromideEquipment?.measuringTape,
          gasDistributionPipes: inspectionSaleData?.methylBromideEquipment?.gasDistributionPipes,
          gasSamplingTube: inspectionSaleData?.methylBromideEquipment?.gasSamplingTube,
          yTConnection: inspectionSaleData?.methylBromideEquipment?.yTConnection,
          adhesiveTape: inspectionSaleData?.methylBromideEquipment?.adhesiveTape,
          gasDetector: inspectionSaleData?.methylBromideEquipment?.gasDetector,
          pumpGasDetectors: inspectionSaleData?.methylBromideEquipment?.pumpGasDetectors,
          gloves: inspectionSaleData?.methylBromideEquipment?.gloves,
          Resuscitator: inspectionSaleData?.methylBromideEquipment?.Resuscitator,
          toolBox: inspectionSaleData?.methylBromideEquipment?.toolBox,
          firstAidBox: inspectionSaleData?.methylBromideEquipment?.firstAidBox,
          plasticRopes: inspectionSaleData?.methylBromideEquipment?.plasticRopes,
          fireExtinguishers: inspectionSaleData?.methylBromideEquipment?.fireExtinguishers,
          ProtectiveApron: inspectionSaleData?.methylBromideEquipment?.ProtectiveApron,
        },
      },
    });
  }, [reset, inspectionSaleData]);

  const onSubmit = (data: Partial<PesticidePcoInspectionReport>) => {
    console.log('PcoFumigationStepTwo data:', data);
    onNext(data);
  };

  const onError = (error: unknown) => {
    console.log('PcoFumigationStepTwo error:', error);
    Alert.alert('Error', 'Please check all required fields');
  };

  // Toggle expanded state for equipment items
  const toggleExpanded = (itemKey: string) => {
    setExpandedItems((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(itemKey)) {
        newSet.delete(itemKey);
      } else {
        newSet.add(itemKey);
      }
      return newSet;
    });
  };

  // Helper function to safely get error messages
  const getErrorMessage = (path: string): string | undefined => {
    const pathParts = path.split('.');
    let error: FieldErrors<Partial<PesticidePcoInspectionReport>> | unknown = formState.errors;

    for (const part of pathParts) {
      if (error && typeof error === 'object' && part in error) {
        error = (error as Record<string, unknown>)[part];
      } else {
        return undefined;
      }
    }

    if (error && typeof error === 'object' && 'message' in error) {
      return error.message as string;
    }
    return undefined;
  };

  const renderEquipmentField = (
    equipment: EquipmentItem,
    namePrefix: string,
    isAluminium: boolean = false,
  ) => {
    const itemKey = `${namePrefix}.${equipment.key}`;
    const isExpanded = expandedItems.has(itemKey);

    if (equipment.key === 'fumigationCovers' && isAluminium) {
      return (
        <View key={equipment.key} style={styles.equipmentItem}>
          <TouchableOpacity style={styles.equipmentHeader} onPress={() => toggleExpanded(itemKey)}>
            <Text style={styles.equipmentTitle}>{equipment.label}</Text>
            <MaterialCommunityIcons
              name={isExpanded ? 'chevron-up' : 'chevron-down'}
              size={24}
              color={theme.colors.olms_primary_dark_cyan}
            />
          </TouchableOpacity>

          {isExpanded && (
            <View style={styles.equipmentContent}>
              <OLMSMultiSelectField
                control={control}
                name={
                  `${namePrefix}.fumigationCovers.dropDown` as Path<
                    Partial<PesticidePcoInspectionReport>
                  >
                }
                label="Select Fumigation Covers"
                data={fumigationCoverOptions}
                onSelect={(values) => setSelectedValues(values)}
                errorMessage={getErrorMessage(
                  'saleInspectionDetails.aluminiumPhosphideEquipment.fumigationCovers.dropDown',
                )}
              />

              {selectedFumigationCovers.includes('lowDensityPolytheneFilms') && (
                <View style={styles.subEquipmentContainer}>
                  <Text style={styles.subEquipmentTitle}>Low Density Polythene Films</Text>
                  <OLMSInputField
                    control={control}
                    name={
                      `${namePrefix}.fumigationCovers.lowDensityPolytheneFilms.minUnits` as Path<
                        Partial<PesticidePcoInspectionReport>
                      >
                    }
                    label="Min No of units"
                    errorMessage={getErrorMessage(
                      'saleInspectionDetails.aluminiumPhosphideEquipment.fumigationCovers.lowDensityPolytheneFilms.minUnits',
                    )}
                  />
                  <OLMSInputField
                    control={control}
                    name={
                      `${namePrefix}.fumigationCovers.lowDensityPolytheneFilms.availableUnits` as Path<
                        Partial<PesticidePcoInspectionReport>
                      >
                    }
                    label="Available units"
                    errorMessage={getErrorMessage(
                      'saleInspectionDetails.aluminiumPhosphideEquipment.fumigationCovers.lowDensityPolytheneFilms.availableUnits',
                    )}
                  />
                  <OLMSInputField
                    control={control}
                    name={
                      `${namePrefix}.fumigationCovers.lowDensityPolytheneFilms.purpose` as Path<
                        Partial<PesticidePcoInspectionReport>
                      >
                    }
                    label="Purpose"
                    multiline={true}
                    errorMessage={getErrorMessage(
                      'saleInspectionDetails.aluminiumPhosphideEquipment.fumigationCovers.lowDensityPolytheneFilms.purpose',
                    )}
                  />
                  <OLMSInputField
                    control={control}
                    name={
                      `${namePrefix}.fumigationCovers.lowDensityPolytheneFilms.specifications` as Path<
                        Partial<PesticidePcoInspectionReport>
                      >
                    }
                    label="Specifications"
                    multiline={true}
                    errorMessage={getErrorMessage(
                      'saleInspectionDetails.aluminiumPhosphideEquipment.fumigationCovers.lowDensityPolytheneFilms.specifications',
                    )}
                  />
                </View>
              )}

              {selectedFumigationCovers.includes('rubberizedPolytheneSheets') && (
                <View style={styles.subEquipmentContainer}>
                  <Text style={styles.subEquipmentTitle}>Rubberized Polythene Sheets</Text>
                  <OLMSInputField
                    control={control}
                    name={
                      `${namePrefix}.fumigationCovers.rubberizedPolytheneSheets.minUnits` as Path<
                        Partial<PesticidePcoInspectionReport>
                      >
                    }
                    label="Min No of units"
                    errorMessage={getErrorMessage(
                      'saleInspectionDetails.aluminiumPhosphideEquipment.fumigationCovers.rubberizedPolytheneSheets.minUnits',
                    )}
                  />
                  <OLMSInputField
                    control={control}
                    name={
                      `${namePrefix}.fumigationCovers.rubberizedPolytheneSheets.availableUnits` as Path<
                        Partial<PesticidePcoInspectionReport>
                      >
                    }
                    label="Available units"
                    errorMessage={getErrorMessage(
                      'saleInspectionDetails.aluminiumPhosphideEquipment.fumigationCovers.rubberizedPolytheneSheets.availableUnits',
                    )}
                  />
                  <OLMSInputField
                    control={control}
                    name={
                      `${namePrefix}.fumigationCovers.rubberizedPolytheneSheets.purpose` as Path<
                        Partial<PesticidePcoInspectionReport>
                      >
                    }
                    label="Purpose"
                    multiline={true}
                    errorMessage={getErrorMessage(
                      'saleInspectionDetails.aluminiumPhosphideEquipment.fumigationCovers.rubberizedPolytheneSheets.purpose',
                    )}
                  />
                  <OLMSInputField
                    control={control}
                    name={
                      `${namePrefix}.fumigationCovers.rubberizedPolytheneSheets.specifications` as Path<
                        Partial<PesticidePcoInspectionReport>
                      >
                    }
                    label="Specifications"
                    multiline={true}
                    errorMessage={getErrorMessage(
                      'saleInspectionDetails.aluminiumPhosphideEquipment.fumigationCovers.rubberizedPolytheneSheets.specifications',
                    )}
                  />
                </View>
              )}
            </View>
          )}
        </View>
      );
    }

    return (
      <View key={equipment.key} style={styles.equipmentItem}>
        <TouchableOpacity style={styles.equipmentHeader} onPress={() => toggleExpanded(itemKey)}>
          <Text style={styles.equipmentTitle}>{equipment.label}</Text>
          <MaterialCommunityIcons
            name={isExpanded ? 'chevron-up' : 'chevron-down'}
            size={24}
            color={theme.colors.olms_primary_dark_cyan}
          />
        </TouchableOpacity>

        {isExpanded && (
          <View style={styles.equipmentContent}>
            <OLMSInputField
              control={control}
              name={
                `${namePrefix}.${equipment.key}.minUnits` as Path<
                  Partial<PesticidePcoInspectionReport>
                >
              }
              label="Min No of units"
              errorMessage={getErrorMessage(
                `saleInspectionDetails.${isAluminium ? 'aluminiumPhosphideEquipment' : 'methylBromideEquipment'}.${equipment.key}.minUnits`,
              )}
            />
            <OLMSInputField
              control={control}
              name={
                `${namePrefix}.${equipment.key}.availableUnits` as Path<
                  Partial<PesticidePcoInspectionReport>
                >
              }
              label="Available units"
              errorMessage={getErrorMessage(
                `saleInspectionDetails.${isAluminium ? 'aluminiumPhosphideEquipment' : 'methylBromideEquipment'}.${equipment.key}.availableUnits`,
              )}
            />
            <OLMSInputField
              control={control}
              name={
                `${namePrefix}.${equipment.key}.purpose` as Path<
                  Partial<PesticidePcoInspectionReport>
                >
              }
              label="Purpose"
              multiline={true}
              errorMessage={getErrorMessage(
                `saleInspectionDetails.${isAluminium ? 'aluminiumPhosphideEquipment' : 'methylBromideEquipment'}.${equipment.key}.purpose`,
              )}
            />
            <OLMSInputField
              control={control}
              name={
                `${namePrefix}.${equipment.key}.specifications` as Path<
                  Partial<PesticidePcoInspectionReport>
                >
              }
              label="Specifications"
              multiline={true}
              errorMessage={getErrorMessage(
                `saleInspectionDetails.${isAluminium ? 'aluminiumPhosphideEquipment' : 'methylBromideEquipment'}.${equipment.key}.specifications`,
              )}
            />
          </View>
        )}
      </View>
    );
  };

  return (
    <ScrollView showsVerticalScrollIndicator={false}>
      <View>
        <Text style={styles.sectionTitle}>PCO Fumigation Inspection - Equipment Details</Text>
        <Text style={styles.description}>
          List of essential equipment for fumigation operations
        </Text>

        <View style={styles.formContainer}>
          <Text style={styles.subSectionTitle}>
            List of essential equipment for Aluminium Phosphide
          </Text>

          {aluminiumPhosphideEquipments.map((equipment) =>
            renderEquipmentField(
              equipment,
              'saleInspectionDetails.aluminiumPhosphideEquipment',
              true,
            ),
          )}

          <Text style={styles.subSectionTitle}>
            List of Essential Equipments and Accessories for undertaking MB fumigation
          </Text>

          {methylBromideEquipments.map((equipment) =>
            renderEquipmentField(equipment, 'saleInspectionDetails.methylBromideEquipment', false),
          )}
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
    marginBottom: 16,
  },
  description: {
    fontSize: theme.fontSizes.olms_medium,
    color: theme.colors.olms_primary_black,
    marginBottom: 20,
    lineHeight: 24,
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
  equipmentItem: {
    marginBottom: 12,
    borderWidth: 2,
    borderColor: theme.colors.olms_primary_dark,
    borderRadius: 8,
    backgroundColor: theme.colors.olms_primary_white,
    overflow: 'hidden',
  },
  equipmentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: theme.colors.olms_primary_white,
  },
  equipmentTitle: {
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: 'bold',
    color: theme.colors.olms_primary_dark_cyan,
    flex: 1,
    lineHeight: 20,
  },
  equipmentContent: {
    padding: 16,
    backgroundColor: theme.colors.olms_light_gray_3,
    gap: 16,
  },
  subEquipmentContainer: {
    backgroundColor: theme.colors.olms_primary_white,
    borderRadius: 6,
    padding: 12,
    marginTop: 8,
    marginBottom: 8,
  },
  subEquipmentTitle: {
    fontSize: theme.fontSizes.olms_small,
    fontWeight: 'bold',
    color: theme.colors.olms_primary_dark_cyan,
    marginBottom: 8,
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

export default PcoFumigationStepTwo;
