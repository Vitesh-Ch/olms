import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, Platform } from 'react-native';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ApplicationStatus } from '../../../../../shared/interfaces/applicationStatus/applicationStatus.interface';
import {
  PesticidesManufacturingInspectionReport,
  PesticidesManufacturingReportData,
} from '../../../../../shared/interfaces/pesticides/reports/PesticideInspectionReport.interface';
import OLMSButton from '../../../../shared/components/OLMSButton';
import { theme } from '../../../../theme/core';
import { PesticideManufacturingInspectionStepFiveSchema } from '../../../../../shared/validation/insepection-reports-schema';
import { SubCategory } from '../../../../../shared/utilities/enum/type';
import TechnicalEquipPlantComponent from './TechnicalEquipPlantComponent';
import FormulationEquipPlantComponent from './FormulationEquipPlantComponent';
import ManPowerComponent from './ManPowerComponent';
import QualityControlAndPackageComponent from './QualityControlAndPackageComponent';

interface ManufacturingInspectionStepFiveProps {
  onNext: (data: Partial<PesticidesManufacturingInspectionReport>) => void;
  onPrev: () => void;
  applicationData: ApplicationStatus;
}

const ManufacturingInspectionStepFive: React.FC<ManufacturingInspectionStepFiveProps> = ({
  onNext,
  onPrev,
  applicationData,
}) => {
  const saleData = applicationData?.verificationData
    ?.saleInspectionDetails as PesticidesManufacturingReportData;

  const createInfrastructureDefaults = (data?: Record<string, unknown>) => {
    const dataObj = data as Record<string, unknown> | undefined;
    return {
      productionManager: {
        technicalPlant: (dataObj?.productionManager as Record<string, unknown>)?.technicalPlant as
          | boolean
          | undefined,
        formulationPlant: (dataObj?.productionManager as Record<string, unknown>)
          ?.formulationPlant as boolean | undefined,
      },
      supervisor: {
        technicalPlant: (dataObj?.supervisor as Record<string, unknown>)?.technicalPlant as
          | boolean
          | undefined,
        formulationPlant: (dataObj?.supervisor as Record<string, unknown>)?.formulationPlant as
          | boolean
          | undefined,
      },
      instrumentAndProcessControl: {
        technicalPlant: (dataObj?.instrumentAndProcessControl as Record<string, unknown>)
          ?.technicalPlant as boolean | undefined,
        formulationPlant: (dataObj?.instrumentAndProcessControl as Record<string, unknown>)
          ?.formulationPlant as boolean | undefined,
      },
      maintenance: {
        technicalPlant: (dataObj?.maintenance as Record<string, unknown>)?.technicalPlant as
          | boolean
          | undefined,
        formulationPlant: (dataObj?.maintenance as Record<string, unknown>)?.formulationPlant as
          | boolean
          | undefined,
      },
      storeKeeper: {
        technicalPlant: (dataObj?.storeKeeper as Record<string, unknown>)?.technicalPlant as
          | boolean
          | undefined,
        formulationPlant: (dataObj?.storeKeeper as Record<string, unknown>)?.formulationPlant as
          | boolean
          | undefined,
      },
      qualityControlChemist: {
        technicalPlant: (dataObj?.qualityControlChemist as Record<string, unknown>)
          ?.technicalPlant as boolean | undefined,
        formulationPlant: (dataObj?.qualityControlChemist as Record<string, unknown>)
          ?.formulationPlant as boolean | undefined,
      },
      securityPersonnel: {
        technicalPlant: (dataObj?.securityPersonnel as Record<string, unknown>)?.technicalPlant as
          | boolean
          | undefined,
        formulationPlant: (dataObj?.securityPersonnel as Record<string, unknown>)
          ?.formulationPlant as boolean | undefined,
      },
    };
  };

  const createMinimumInfrastructureTechnical = (data?: Record<string, unknown>) => ({
    controlConsole: data?.controlConsole as boolean | undefined,
    feedTankForRawMaterial: data?.feedTankForRawMaterial as boolean | undefined,
    reactors: data?.reactors as boolean | undefined,
    distillationTowers: data?.distillationTowers as boolean | undefined,
    evaporators: data?.evaporators as boolean | undefined,
    condenserBoilerPlantSystem: data?.condenserBoilerPlantSystem as boolean | undefined,
    crystallizer: data?.crystallizer as boolean | undefined,
    centrifuge: data?.centrifuge as boolean | undefined,
    drier: data?.drier as boolean | undefined,
    phaseSeparator: data?.phaseSeparator as boolean | undefined,
    extractor: data?.extractor as boolean | undefined,
    storageTank: data?.storageTank as boolean | undefined,
    processWaterTank: data?.processWaterTank as boolean | undefined,
    pipelinesWithColourCode: data?.pipelinesWithColourCode as boolean | undefined,
    gasPlant: data?.gasPlant as boolean | undefined,
  });

  const subFormulationsPlant = (data?: Record<string, unknown>) => ({
    solid: data?.solid as boolean | undefined,
    wgOrG: data?.wgOrG as boolean | undefined,
    liquid: data?.liquid as boolean | undefined,
  });

  const createMinimumInfrastructureFormulation = (data?: Record<string, unknown>) => ({
    feedingChannelChute: subFormulationsPlant(
      data?.feedingChannelChute as Record<string, unknown> | undefined,
    ),
    jawCrusher: subFormulationsPlant(data?.jawCrusher as Record<string, unknown> | undefined),
    rawMaterialFeedTank: subFormulationsPlant(
      data?.rawMaterialFeedTank as Record<string, unknown> | undefined,
    ),
    pulveriser: subFormulationsPlant(data?.pulveriser as Record<string, unknown> | undefined),
    blender: subFormulationsPlant(data?.blender as Record<string, unknown> | undefined),
    siever: subFormulationsPlant(data?.siever as Record<string, unknown> | undefined),
    bagFilter: subFormulationsPlant(data?.bagFilter as Record<string, unknown> | undefined),
    homogenizer: subFormulationsPlant(data?.homogenizer as Record<string, unknown> | undefined),
    ballMill: subFormulationsPlant(data?.ballMill as Record<string, unknown> | undefined),
    weighingMachine: subFormulationsPlant(
      (data?.weighingMachine ?? data?.weighingMachinePlatformBalance) as
        | Record<string, unknown>
        | undefined,
    ),
    platformBalance: subFormulationsPlant(
      (data?.platformBalance ?? data?.weighingMachinePlatformBalance) as
        | Record<string, unknown>
        | undefined,
    ),
    vesselWithStirrer: subFormulationsPlant(
      data?.vesselWithStirrer as Record<string, unknown> | undefined,
    ),
    drier: subFormulationsPlant(data?.drier as Record<string, unknown> | undefined),
    coolingMachine: subFormulationsPlant(
      data?.coolingMachine as Record<string, unknown> | undefined,
    ),
    sprayer: subFormulationsPlant(data?.sprayer as Record<string, unknown> | undefined),
    waterTankForLiquid: subFormulationsPlant(
      data?.waterTankForLiquid as Record<string, unknown> | undefined,
    ),
    filter: subFormulationsPlant(data?.filter as Record<string, unknown> | undefined),
  });

  const createEquipmentForQualityControlDefaults = (data?: Record<string, unknown>) => ({
    analyticalWeighingBalance: data?.analyticalWeighingBalance as boolean | undefined,
    hotAirOven: data?.hotAirOven as boolean | undefined,
    refrigerator: data?.refrigerator as boolean | undefined,
    pHmeter: data?.pHmeter as boolean | undefined,
    spectroPhotometerOrColourimeter: data?.spectroPhotometerOrColourimeter as boolean | undefined,
    glcOrHplc: data?.glcOrHplc as boolean | undefined,
    standardGlasswareChemicalRequirements: data?.standardGlasswareChemicalRequirements as
      | boolean
      | undefined,
    pesticideRepository: data?.pesticideRepository as boolean | undefined,
    specificationOrBISStandard: data?.specificationOrBISStandard as boolean | undefined,
    sieveShaker: data?.sieveShaker as boolean | undefined,
    fumeHood: data?.fumeHood as boolean | undefined,
    distilledWaterStill: data?.distilledWaterStill as boolean | undefined,
    flashPointApparatus: data?.flashPointApparatus as boolean | undefined,
    meltingPointApparatus: data?.meltingPointApparatus as boolean | undefined,
  });

  const createTechnicalAndFormulationPlantDefaults = (data?: Record<string, unknown>) => ({
    packagingMachinery: data?.packagingMachinery as boolean | undefined,
    fillingMachineAutomaticOrSemiAutomatic: data?.fillingMachineAutomaticOrSemiAutomatic as
      | boolean
      | undefined,
    weighingMachine: data?.weighingMachine as boolean | undefined,
    baggingMachine: data?.baggingMachine as boolean | undefined,
    sealingMachine: data?.sealingMachine as boolean | undefined,
    labellingEquipment: data?.labellingEquipment as boolean | undefined,
  });

  const _defaultValues: Partial<PesticidesManufacturingReportData> = {
    minimumInfrastructure: createInfrastructureDefaults(
      saleData?.minimumInfrastructure as unknown as Record<string, unknown> | undefined,
    ),
    minimumInfrastructureMachinery: {
      technicalPlant: createMinimumInfrastructureTechnical(
        saleData?.minimumInfrastructureMachinery?.technicalPlant as unknown as
          | Record<string, unknown>
          | undefined,
      ),
      formulationPlant: createMinimumInfrastructureFormulation(
        saleData?.minimumInfrastructureMachinery?.formulationPlant as unknown as
          | Record<string, unknown>
          | undefined,
      ),
    },
    equipmentForQualityControl: createEquipmentForQualityControlDefaults(
      saleData?.equipmentForQualityControl as unknown as Record<string, unknown> | undefined,
    ),
    technicalAndFormulationPlant: createTechnicalAndFormulationPlantDefaults(
      saleData?.technicalAndFormulationPlant as unknown as Record<string, unknown> | undefined,
    ),
  };

  const form = useForm<PesticidesManufacturingInspectionReport>({
    resolver: zodResolver(
      PesticideManufacturingInspectionStepFiveSchema(
        applicationData.application?.applicationForm?.subCategory,
      ),
    ),
    mode: 'all',
    defaultValues: {
      saleInspectionDetails: _defaultValues,
    },
  });

  const { control, reset, handleSubmit } = form;

  useEffect(() => {
    console.log('manufacturing inspection form', applicationData);
    reset({
      saleInspectionDetails: _defaultValues,
    });
  }, [applicationData, reset]);

  const onSubmit = (data: Partial<PesticidesManufacturingInspectionReport>) => {
    console.log('ManufacturingInspectionStepFive data:', data);
    onNext(data);
  };

  const onError = (error: unknown) => {
    console.log('ManufacturingInspectionStepFive error:', error);
    Alert.alert('Error', 'Please check all required fields');
  };

  return (
    <ScrollView showsVerticalScrollIndicator={false}>
      <View style={styles.container}>
        <View style={styles.content}>
          <Text style={styles.sectionTitle}>
            The minimum infrastructure to be created by the manufacturers of pesticides and their
            formulations
          </Text>

          <ManPowerComponent control={control} name="saleInspectionDetails.minimumInfrastructure" />

          <Text style={styles.sectionTitle}>
            Minimum infrastructure with respect to machinery & equipment
          </Text>

          {applicationData.application?.applicationForm?.subCategory !==
            SubCategory.MANUFACTURING_PESTICIDE_FORMULATIONS && (
            <TechnicalEquipPlantComponent
              control={control}
              name="saleInspectionDetails.minimumInfrastructureMachinery"
            />
          )}

          {applicationData.application?.applicationForm?.subCategory !==
            SubCategory.MANUFACTURING_PESTICIDE_TECHNICALS && (
            <FormulationEquipPlantComponent
              control={control}
              name="saleInspectionDetails.minimumInfrastructureMachinery"
            />
          )}

          <QualityControlAndPackageComponent
            control={control}
            qualityControlName="saleInspectionDetails.equipmentForQualityControl"
            packageName="saleInspectionDetails.technicalAndFormulationPlant"
          />
        </View>
      </View>

      <View style={styles.buttonContainer}>
        <OLMSButton
          title="Previous"
          onPress={onPrev}
          buttonSizeStyle={styles.nextButtonSize}
          buttonStyle={styles.primaryButtonStyle}
          linearColors={['#FFFFFF', '#FFFFFF']}
          isPrev
        />
        <OLMSButton
          title="Submit"
          onPress={handleSubmit(onSubmit, onError)}
          buttonSizeStyle={styles.nextButtonSize}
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
    marginTop: 24,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 20,
    gap: 16,
  },
  nextButtonSize: {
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
});

export default ManufacturingInspectionStepFive;
