import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Platform, TouchableOpacity } from 'react-native';
import OLMSButton from '../../shared/components/OLMSButton';
import { Messages } from '../../../shared/utilities/messages';
import { theme } from '../../theme/core';
import { zodResolver } from '@hookform/resolvers/zod';
import { useFieldArray, useForm } from 'react-hook-form';
import Icon from 'react-native-vector-icons/AntDesign';
import EquipCard from '../../shared/components/OLMSEQuipCard';
import Card from '../../shared/components/OLMSCard';
import OLMSInputField from '../../shared/components/OLMSInputField';
import PreviewCheck from '../../shared/components/OLMSPreviewCheck';
import { LiquidSchema, manufactureStepFiveValidation, OptionsSchema, SolidSchema } from '../../../shared/validation/schemas';
import { PesticidesBothFormData } from '../../../shared/interfaces/pesticides/manufacturing/pesticidesBothFormData.interface';
import { PesticidesBothApplication } from '../../../shared/interfaces/pesticides/manufacturing/pesticdesBothApplication.interface';
import {
  ManPowerDetails,
  Qcdetails,
} from '../../../shared/interfaces/pesticides/manufacturing/manPowerDetails.interface';
import { AppcbDetails } from '../../../shared/interfaces/pesticides/manufacturing/appcbDeatils.interface';
import { Equipment } from '../../../shared/interfaces/pesticides/equipment.interface';
import { usePreview } from '../../composable/Pdf';
import { PesticidesTechnicalFormData } from '../../../shared/interfaces/pesticides/manufacturing/pesticidesTechnicalFormData.interface';
import { PesticidesTechnicalApplication } from '../../../shared/interfaces/pesticides/manufacturing/pesticidesTechnicalApplication.interface';
import { CibrcDetails } from '../../../shared/interfaces/pesticides/cibrcDeatils.interface';
import { AppcbConsentCapacity } from '../../../shared/interfaces/pesticides/manufacturing/appcbConsentCapacity.interface';
import AppcbDetailsSection from './technical/AppcbDetailsSection';
import OLMSDatePicker from '../../shared/components/OLMSDatePicker';
import z from 'zod';
import { AppcbDetailsSchema, manPowerSchema, OperationsSchema } from '../../../shared/validation/validation-schema';

interface Step {
  nextStep: (data: Partial<PesticidesBothFormData> | Partial<PesticidesTechnicalFormData>) => void;
  prevStep: () => void;
  pesticidesData: PesticidesBothApplication | PesticidesTechnicalApplication;
}

const ManufactureStepFiveScreen: React.FC<Step> = ({ nextStep, prevStep, pesticidesData }) => {
  const machineryEquipTech =
    pesticidesData?.formData?.pesticidesTechnical?.machineryEquipTech || {};
  const manPowerInfra = pesticidesData?.formData?.pesticidesTechnical?.manPowerInfra || {};
  const qcLabEquipment = pesticidesData?.formData?.pesticidesTechnical?.qcLabEquipment || {};
  const packing = pesticidesData?.formData?.pesticidesTechnical?.packing || {};
  const appcbCapacity = pesticidesData?.formData?.pesticidesTechnical?.appcbEstablishment || {};
  const otherInfo = pesticidesData?.formData?.pesticidesTechnical?.otherInfo || '';
  const cibrcDetails = pesticidesData?.formData?.cibrcDetails ?? [];
  const [isManPower, setIsManPower] = useState(true);
  const [isEquip, setIsEquip] = useState(true);
  const [isQuality, setIsQuality] = useState(true);
  const [isPlant, setIsPlant] = useState(true);
  const [data, setData] = useState<Uint8Array | null>(null);
  const [isAPPCB, setIsAPPCB] = useState(true);
  const fieldNames = Messages.APPCB.APPCBDetails;

  const { pesticidesManufactureTechnical } = usePreview();
 
  const getAppcbConsentCapacityDetails = (): AppcbConsentCapacity => {
    return {
      establishment: getAppcbDetails(),
      operations: getAppcbDetails(),
    };
  };

  const getAppcbDetails = (): AppcbDetails => {
    return {
      formulationType: '',
      capacity: '',
      appcbCapacity: '',
      validity: undefined,
    };
  };

  const getCibrcDetailsDetails = (): CibrcDetails[] => [
    {
      name: 'CIB & RC pesticide',
      registrationNo: '',
      validity: undefined,
      appcbOperations: getAppcbDetails(),
      dateOfLicenseIssue: undefined,
    },
  ];

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
  } = useForm({
    resolver: zodResolver(manufactureStepFiveValidation),
    mode: 'all',
    defaultValues: {
      pesticidesTechnical: {
        manPowerInfra: {
          productionManager: manPowerInfra.productionManager ?? ({} as ManPowerDetails),
          supervisor: manPowerInfra.supervisor ?? ({} as ManPowerDetails),
          manualControl: manPowerInfra.manualControl ?? ({} as ManPowerDetails),
          autoControl: manPowerInfra.autoControl ?? ({} as ManPowerDetails),
          maintenance: manPowerInfra.maintenance ?? ({} as ManPowerDetails),
          plantAndUtilities: manPowerInfra.plantAndUtilities ?? ({} as ManPowerDetails),
          storKeeper: manPowerInfra.storKeeper ?? ({} as ManPowerDetails),
          qc: manPowerInfra.qc ?? ({} as ManPowerDetails),
          security: manPowerInfra.security ?? ({} as ManPowerDetails),
        },
        machineryEquipTech: {
          controlConsole: {
            title: machineryEquipTech.controlConsole?.title ?? 'Control Console',
            count: machineryEquipTech.controlConsole?.count ?? '',
            isAvailable: machineryEquipTech.controlConsole?.isAvailable,
          },
          feedTank: {
            title: machineryEquipTech.feedTank?.title ?? 'Feed tank for raw material',
            count: machineryEquipTech.feedTank?.count ?? '',
            isAvailable: machineryEquipTech.feedTank?.isAvailable,
          },
          reactors: {
            title: machineryEquipTech.reactors?.title ?? 'Reactors',
            count: machineryEquipTech.reactors?.count ?? '',
            isAvailable: machineryEquipTech.reactors?.isAvailable,
          },
          distillationTowers: {
            title: machineryEquipTech.distillationTowers?.title ?? 'Distillation towers',
            count: machineryEquipTech.distillationTowers?.count ?? '',
            isAvailable: machineryEquipTech.distillationTowers?.isAvailable,
          },
          evaporators: {
            title: machineryEquipTech.evaporators?.title ?? 'Evaporators',
            count: machineryEquipTech.evaporators?.count ?? '',
            isAvailable: machineryEquipTech.evaporators?.isAvailable,
          },
          thermalEquipment: {
            title: machineryEquipTech.thermalEquipment?.title ?? 'thermalEquipment',
            count: machineryEquipTech.thermalEquipment?.count ?? '',
            isAvailable: machineryEquipTech.thermalEquipment?.isAvailable,
          },
          crystallizer: {
            title: machineryEquipTech.crystallizer?.title ?? 'Crystallizer',
            count: machineryEquipTech.crystallizer?.count ?? '',
            isAvailable: machineryEquipTech.crystallizer?.isAvailable,
          },
          centrifuge: {
            title: machineryEquipTech.centrifuge?.title ?? 'Centrifuge',
            count: machineryEquipTech.centrifuge?.count ?? '',
            isAvailable: machineryEquipTech.centrifuge?.isAvailable,
          },
          drier: {
            title: machineryEquipTech.drier?.title ?? 'Drier',
            count: machineryEquipTech.drier?.count ?? '',
            isAvailable: machineryEquipTech.drier?.isAvailable,
          },
          phaseSeparator: {
            title: machineryEquipTech.phaseSeparator?.title ?? 'Phase Separator',
            count: machineryEquipTech.phaseSeparator?.count ?? '',
            isAvailable: machineryEquipTech.phaseSeparator?.isAvailable,
          },
          extractor: {
            title: machineryEquipTech.extractor?.title ?? 'Extractor',
            count: machineryEquipTech.extractor?.count ?? '',
            isAvailable: machineryEquipTech.extractor?.isAvailable,
          },
          storageTank: {
            title: machineryEquipTech.storageTank?.title ?? 'Storage Tank',
            count: machineryEquipTech.storageTank?.count ?? '',
            isAvailable: machineryEquipTech.storageTank?.isAvailable,
          },
          processWaterTank: {
            title: machineryEquipTech.processWaterTank?.title ?? 'Process Water Tank',
            count: machineryEquipTech.processWaterTank?.count ?? '',
            isAvailable: machineryEquipTech.processWaterTank?.isAvailable,
          },
          pipeLines: {
            title: machineryEquipTech.pipeLines?.title ?? 'Pipe Lines',
            count: machineryEquipTech.pipeLines?.count ?? '',
            isAvailable: machineryEquipTech.pipeLines?.isAvailable,
          },
          gasPlant: {
            title: machineryEquipTech.gasPlant?.title ?? 'Gas Plant',
            count: machineryEquipTech.gasPlant?.count ?? '',
            isAvailable: machineryEquipTech.gasPlant?.isAvailable,
          },
        },
        qcLabEquipment: {
          weighingBalance: {
            title: qcLabEquipment.weighingBalance?.title || 'Weighing Balance',
            count: qcLabEquipment.weighingBalance?.count ?? '',
            isAvailable: qcLabEquipment.weighingBalance?.isAvailable,
          },
          oven: {
            title: qcLabEquipment.oven?.title ?? 'Oven',
            count: qcLabEquipment.oven?.count ?? '',
            isAvailable: qcLabEquipment.oven?.isAvailable,
          },
          refrigerator: {
            title: qcLabEquipment.refrigerator?.title ?? 'Refrigerator',
            count: qcLabEquipment.refrigerator?.count ?? '',
            isAvailable: qcLabEquipment.refrigerator?.isAvailable,
          },
          phMeter: {
            title: qcLabEquipment.phMeter?.title ?? 'pH Meter',
            count: qcLabEquipment.phMeter?.count ?? '',
            isAvailable: qcLabEquipment.phMeter?.isAvailable,
          },
          spcMeter: {
            title: qcLabEquipment.spcMeter?.title ?? 'SPC Meter',
            count: qcLabEquipment.spcMeter?.count ?? '',
            isAvailable: qcLabEquipment.spcMeter?.isAvailable,
          },
          ghAnalyzer: {
            title: qcLabEquipment.ghAnalyzer?.title ?? 'GH Analyzer',
            count: qcLabEquipment.ghAnalyzer?.count ?? '',
            isAvailable: qcLabEquipment.ghAnalyzer?.isAvailable,
          },
          labSGCR: {
            title: qcLabEquipment.labSGCR?.title ?? 'Lab SGCR',
            count: qcLabEquipment.labSGCR?.count ?? '',
            isAvailable: qcLabEquipment.labSGCR?.isAvailable,
          },
          pestiRepo: {
            title: qcLabEquipment.pestiRepo?.title ?? 'Pesticide Repository',
            count: qcLabEquipment.pestiRepo?.count ?? '',
            isAvailable: qcLabEquipment.pestiRepo?.isAvailable,
          },
          bismForm: {
            title: qcLabEquipment.bismForm?.title ?? 'BISM Form',
            count: qcLabEquipment.bismForm?.count ?? '',
            isAvailable: qcLabEquipment.bismForm?.isAvailable,
          },
          sieveshaker: {
            title: qcLabEquipment.sieveshaker?.title ?? 'Sieve Shaker',
            count: qcLabEquipment.sieveshaker?.count ?? '',
            isAvailable: qcLabEquipment.sieveshaker?.isAvailable,
          },
          fumeHood: {
            title: qcLabEquipment.fumeHood?.title ?? 'Fume Hood',
            count: qcLabEquipment.fumeHood?.count ?? '',
            isAvailable: qcLabEquipment.fumeHood?.isAvailable,
          },
          distilPure: {
            title: qcLabEquipment.distilPure?.title ?? 'Distilled Pure',
            count: qcLabEquipment.distilPure?.count ?? '',
            isAvailable: qcLabEquipment.distilPure?.isAvailable,
          },
          fpApparatus: {
            title: qcLabEquipment.fpApparatus?.title ?? 'FP Apparatus',
            count: qcLabEquipment.fpApparatus?.count ?? '',
            isAvailable: qcLabEquipment.fpApparatus?.isAvailable,
          },
          mpApparatus: {
            title: qcLabEquipment.mpApparatus?.title ?? 'MP Apparatus',
            count: qcLabEquipment.mpApparatus?.count ?? '',
            isAvailable: qcLabEquipment.mpApparatus?.isAvailable,
          },
        },        
        // packing: {
        //   pMachinery: packing.fMachine ?? ({} as Qcdetails),
        //   fMachine: packing.fMachine ?? ({} as Qcdetails),
        //   wMachine: packing.wMachine ?? ({} as Qcdetails),
        //   bMachine: packing.bMachine ?? ({} as Qcdetails),
        //   sMachine: packing.sMachine ?? ({} as Qcdetails),
        //   lEquipment: packing.lEquipment ?? ({} as Qcdetails),
        // },
        packing: {
          pMachinery: {
            title: packing.pMachinery?.title ?? 'Packaging Machinery',
            count: packing.pMachinery?.count ?? '',
            isAvailable: packing.pMachinery?.isAvailable,
          },
          fMachine: {
            title: packing.fMachine?.title ?? 'Filling Machine',
            count: packing.fMachine?.count ?? '',
            isAvailable: packing.fMachine?.isAvailable,
          },
          wMachine: {
            title: packing.wMachine?.title ?? 'Weighing Machine',
            count: packing.wMachine?.count ?? '',
            isAvailable: packing.wMachine?.isAvailable,
          },
          bMachine: {
            title: packing.bMachine?.title ?? 'Bagging Machine',
            count: packing.bMachine?.count ?? '',
            isAvailable: packing.bMachine?.isAvailable,
          },
          sMachine: {
            title: packing.sMachine?.title ?? 'Sealing Machine',
            count: packing.sMachine?.count ?? '',
            isAvailable: packing.sMachine?.isAvailable,
          },
          lEquipment: {
            title: packing.lEquipment?.title ?? 'Labeling Equipment',
            count: packing.lEquipment?.count ?? '',
            isAvailable: packing.lEquipment?.isAvailable,
          },
        },
        appcbEstablishment: {
          formulationType: appcbCapacity.formulationType ?? '',
          capacity: appcbCapacity.capacity ?? '',
          appcbCapacity: appcbCapacity.appcbCapacity ?? '',
          validity: appcbCapacity.validity,
        },

        otherInfo: otherInfo || '',
      },
      cibrcDetails: cibrcDetails as CibrcDetails[],
    },
  });

  useEffect(() => {
    const defaultCibrcDetails = cibrcDetails.length > 0 ? cibrcDetails : getCibrcDetailsDetails();
    const defaultValues = {
      pesticidesTechnical: {
        machineryEquip: machineryEquipTech,
        manPowerInfra: manPowerInfra,
        qcLabEquipment: qcLabEquipment,
        packing: packing,
        otherInfo: otherInfo,
      },
      cibrcDetails: defaultCibrcDetails,
    };
    if (JSON.stringify(defaultValues) !== JSON.stringify(control._defaultValues)) {
      reset(defaultValues);
    }
  }, [
    machineryEquipTech,
    manPowerInfra,
    qcLabEquipment,
    packing,
    cibrcDetails,
    otherInfo,
    reset,
    control._defaultValues,
  ]);

 

  const { fields } = useFieldArray({
    control,
    name: 'cibrcDetails'
  });
  const handleStepTwoPrevious = () => {
    prevStep();
  };
  const handleValidation = (errors: unknown) => {
    console.log('Validation Errors:', JSON.stringify(errors));
  };
 const handleFiveStep = (data: Partial<PesticidesBothFormData>) => {
    nextStep(data);
  };


  //pesticidesTechnical: PesticidesTechnical

  const handlesPreview = async () => {
    const formulations = watch('pesticidesTechnical');
    const formData: PesticidesTechnicalFormData = {
      ...(pesticidesData.formData ?? {}),
      pesticidesTechnical: formulations,
    };
   
    try {
      const res = await pesticidesManufactureTechnical(formData);
      setData(res);
    } catch (error) {
      console.error('error', error);
    }
  };

  const [expandedIndices, setExpandedIndices] = useState<{ [key: number]: boolean }>({});

  const toggleExpand = (index: number) => {
    setExpandedIndices((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  };
  
  const renderAPPCBDetails = () => {
    return fields.map((item, index) => (
      <View key={index} style={styles.card}>
        <TouchableOpacity style={styles.header} onPress={() => toggleExpand(index)}>
          <Text style={styles.title}>{item.name}</Text>
          <Icon name={expandedIndices[index] ? 'up' : 'down'} size={16} color="black" />
        </TouchableOpacity>
        {expandedIndices[index] && (
          <View style={styles.cardInside}>
            <AppcbDetailsSection
              control={control}
              namePrefix={`cibrcDetails.${index}.appcbOperations`}
              errors={errors?.cibrcDetails?.[index]?.appcbOperations}
            />
          </View>
        )}
      </View>
    ));
  };

  return (
    <View style={styles.container}>
      <View style={styles.textView}>
        <Text style={styles.fieldsheader}>
          Details for Manufacturing Pesticide Technicals <Text style={styles.requiredIcon}>*</Text>
        </Text>
      </View>

      <View style={styles.manBox}>
        <TouchableOpacity style={styles.header} onPress={() => setIsManPower(!isManPower)}>
          <View style={styles.textContainer}>
            <Text style={styles.title}>The minimum infrastructure with respect to manpower</Text>
          </View>
          <Icon name={isManPower ? 'up' : 'down'} size={16} color="black" />
        </TouchableOpacity>

        {isManPower && (
          <>
            <Card
              title="Production Manager"
              control={control}
              name="pesticidesTechnical.manPowerInfra.productionManager"
              errors={errors.pesticidesTechnical?.manPowerInfra?.productionManager}

            />
            <Card
              title="Supervisor"
              control={control}
              name="pesticidesTechnical.manPowerInfra.supervisor"
              errors={errors.pesticidesTechnical?.manPowerInfra?.supervisor}
            />
            <Card
              title="Instrument and process control personnel (Manual Control)"
              control={control}
              name="pesticidesTechnical.manPowerInfra.manualControl"
              errors={errors.pesticidesTechnical?.manPowerInfra?.manualControl}

            />
            <Card
              title="Instrument and process control personnel (Auto Control)"
              control={control}
              name="pesticidesTechnical.manPowerInfra.autoControl"
              errors={errors.pesticidesTechnical?.manPowerInfra?.autoControl}

            />
            <Card
              title="Maintenance Personnel (Plant and utilities)"
              control={control}
              name="pesticidesTechnical.manPowerInfra.maintenance"
              errors={errors.pesticidesTechnical?.manPowerInfra?.maintenance}

            />
            <Card
              title="Store Keeper (Raw material and finished products)"
              control={control}
              name="pesticidesTechnical.manPowerInfra.storKeeper"
              errors={errors.pesticidesTechnical?.manPowerInfra?.storKeeper}

            />
            <Card
              title="Quality Control Chemist"
              control={control}
              name="pesticidesTechnical.manPowerInfra.qc"
              errors={errors.pesticidesTechnical?.manPowerInfra?.qc}
            />
            <Card
              title="Security personnel"
              control={control}
              name="pesticidesTechnical.manPowerInfra.security"
              errors={errors.pesticidesTechnical?.manPowerInfra?.security}
            />
          </>
        )}
      </View>
      <View style={styles.manBox}>
        <TouchableOpacity style={styles.header} onPress={() => setIsEquip(!isEquip)}>
          <View style={styles.textContainer}>
            <Text style={styles.title}>
              Minimum infrastructure with respect to machinery & equipment
            </Text>
          </View>
          <Icon name={isEquip ? 'up' : 'down'} size={16} color="black" />
        </TouchableOpacity>

        {isEquip && (
          <>
            <EquipCard
              title="Control Console"
              control={control}
              name="pesticidesTechnical.machineryEquipTech.controlConsole"
              errors={errors.pesticidesTechnical?.machineryEquipTech?.controlConsole}
            />
            <EquipCard
              title="Feed tank for raw material"
              control={control}
              name="pesticidesTechnical.machineryEquipTech.feedTank"
              errors={errors.pesticidesTechnical?.machineryEquipTech?.feedTank}
            />
            <EquipCard
              title="Reactors"
              control={control}
              name="pesticidesTechnical.machineryEquipTech.reactors"
              errors={errors.pesticidesTechnical?.machineryEquipTech?.reactors}
            />
            <EquipCard
              title="Distillation towers"
              control={control}
              name="pesticidesTechnical.machineryEquipTech.distillationTowers"
              errors={errors.pesticidesTechnical?.machineryEquipTech?.distillationTowers}
            />
            <EquipCard
              title="Evaporators"
              control={control}
              name="pesticidesTechnical.machineryEquipTech.evaporators"
              errors={errors.pesticidesTechnical?.machineryEquipTech?.evaporators}
            />
            <EquipCard
              title="Condenser or heat exchanger or boiler or extinguisher plant or chilling system or steam plant"
              control={control}
              name="pesticidesTechnical.machineryEquipTech.thermalEquipment"
              errors={errors.pesticidesTechnical?.machineryEquipTech?.thermalEquipment}
            />
            <EquipCard
              title="Crystallizer"
              control={control}
              name="pesticidesTechnical.machineryEquipTech.crystallizer"
              errors={errors.pesticidesTechnical?.machineryEquipTech?.crystallizer}
            />
            <EquipCard
              title="Centrifuge"
              control={control}
              name="pesticidesTechnical.machineryEquipTech.centrifuge"
              errors={errors.pesticidesTechnical?.machineryEquipTech?.centrifuge}
            />
            <EquipCard
              title="Drier"
              control={control}
              name="pesticidesTechnical.machineryEquipTech.drier"
              errors={errors.pesticidesTechnical?.machineryEquipTech?.drier}
            />
            <EquipCard
              title="Phase separator"
              control={control}
              name="pesticidesTechnical.machineryEquipTech.phaseSeparator"
              errors={errors.pesticidesTechnical?.machineryEquipTech?.phaseSeparator}
            />
            <EquipCard
              title="Extractor"
              control={control}
              name="pesticidesTechnical.machineryEquipTech.extractor"
              errors={errors.pesticidesTechnical?.machineryEquipTech?.extractor}
            />
            <EquipCard
              title="Storage tank"
              control={control}
              name="pesticidesTechnical.machineryEquipTech.storageTank"
              errors={errors.pesticidesTechnical?.machineryEquipTech?.storageTank}
            />
            <EquipCard
              title="Process water tank"
              control={control}
              name="pesticidesTechnical.machineryEquipTech.processWaterTank"
              errors={errors.pesticidesTechnical?.machineryEquipTech?.processWaterTank}
            />
            <EquipCard
              title="Pipelines with conventional colour code"
              control={control}
              name="pesticidesTechnical.machineryEquipTech.pipeLines"
              errors={errors.pesticidesTechnical?.machineryEquipTech?.pipeLines}
            />
            <EquipCard
              title="Gas plant"
              control={control}
              name="pesticidesTechnical.machineryEquipTech.gasPlant"
              errors={errors.pesticidesTechnical?.machineryEquipTech?.gasPlant}
            />
          </>
        )}
      </View>
      <View style={styles.manBox}>
        <TouchableOpacity style={styles.header} onPress={() => setIsQuality(!isQuality)}>
          <View style={styles.textContainer}>
            <Text style={styles.title}>Equipment for quality control laboratory</Text>
          </View>
          <Icon name={isQuality ? 'up' : 'down'} size={16} color="black" />
        </TouchableOpacity>

        {isQuality && (
          <>
            <EquipCard
              title="Analytical weighing balance"
              control={control}
              name="pesticidesTechnical.qcLabEquipment.weighingBalance"
              errors={errors.pesticidesTechnical?.qcLabEquipment?.weighingBalance}

            />
            <EquipCard
              title="Hot air oven"
              control={control}
              name="pesticidesTechnical.qcLabEquipment.oven"
              errors={errors.pesticidesTechnical?.qcLabEquipment?.oven}
            />
            <EquipCard
              title="Refrigerator"
              control={control}
              name="pesticidesTechnical.qcLabEquipment.refrigerator"
              errors={errors.pesticidesTechnical?.qcLabEquipment?.refrigerator}
            />
            <EquipCard
              title="pH meter"
              control={control}
              name="pesticidesTechnical.qcLabEquipment.phMeter"
              errors={errors.pesticidesTechnical?.qcLabEquipment?.phMeter}
            />
            <EquipCard
              title="Spectro photometer Colourimeter"
              control={control}
              name="pesticidesTechnical.qcLabEquipment.spcMeter"
              errors={errors.pesticidesTechnical?.qcLabEquipment?.spcMeter}
            />
            <EquipCard
              title="GLC or HPLC depending on the products analytical process as in the specification"
              control={control}
              name="pesticidesTechnical.qcLabEquipment.ghAnalyzer"
              errors={errors.pesticidesTechnical?.qcLabEquipment?.ghAnalyzer}
            />
            <EquipCard
              title="Standard glassware chemical and general requirements for laboratory"
              control={control}
              name="pesticidesTechnical.qcLabEquipment.labSGCR"
              errors={errors.pesticidesTechnical?.qcLabEquipment?.labSGCR}
            />
            <EquipCard
              title="Pesticide Repository"
              control={control}
              name="pesticidesTechnical.qcLabEquipment.pestiRepo"
              errors={errors.pesticidesTechnical?.qcLabEquipment?.pestiRepo}
            />
            <EquipCard
              title="Specification or BIS standard of the product to be manufactured or formulated"
              control={control}
              name="pesticidesTechnical.qcLabEquipment.bismForm"
              errors={errors.pesticidesTechnical?.qcLabEquipment?.bismForm}
            />
            <EquipCard
              title="Sieve shaker"
              control={control}
              name="pesticidesTechnical.qcLabEquipment.sieveshaker"
              errors={errors.pesticidesTechnical?.qcLabEquipment?.sieveshaker}
            />
            <EquipCard
              title="Fume Hood"
              control={control}
              name="pesticidesTechnical.qcLabEquipment.fumeHood"
              errors={errors.pesticidesTechnical?.qcLabEquipment?.fumeHood}
            />
            <EquipCard
              title="Distilled water still"
              control={control}
              name="pesticidesTechnical.qcLabEquipment.distilPure"
              errors={errors.pesticidesTechnical?.qcLabEquipment?.distilPure}
            />
            <EquipCard
              title="Flash point apparatus"
              control={control}
              name="pesticidesTechnical.qcLabEquipment.fpApparatus"
              errors={errors.pesticidesTechnical?.qcLabEquipment?.fpApparatus}
            />
            <EquipCard
              title="Melting Point Apparatus"
              control={control}
              name="pesticidesTechnical.qcLabEquipment.mpApparatus"
              errors={errors.pesticidesTechnical?.qcLabEquipment?.mpApparatus}
            />
          </>
        )}
      </View>
      <View style={styles.manBox}>
        <TouchableOpacity style={styles.header} onPress={() => setIsPlant(!isPlant)}>
          <View style={styles.textContainer}>
            <Text style={styles.title}>Packaging plant and equipment</Text>
          </View>
          <Icon name={isPlant ? 'up' : 'down'} size={16} color="black" />
        </TouchableOpacity>

        {isPlant && (
          <>
            <EquipCard
              title="Packaging machinery"
              control={control}
              name="pesticidesTechnical.packing.pMachinery"
              errors={errors.pesticidesTechnical?.packing?.pMachinery}

            />
            <EquipCard
              title="Filling machine (Automatic or Semi Automatic)"
              control={control}
              name="pesticidesTechnical.packing.fMachine"
              errors={errors.pesticidesTechnical?.packing?.fMachine}
            />
            <EquipCard
              title="Weighing machine"
              control={control}
              name="pesticidesTechnical.packing.wMachine"
              errors={errors.pesticidesTechnical?.packing?.wMachine}
            />
            <EquipCard
              title="Bagging machine"
              control={control}
              name="pesticidesTechnical.packing.bMachine"
              errors={errors.pesticidesTechnical?.packing?.bMachine}
            />
            <EquipCard
              title="Sealing machine"
              control={control}
              name="pesticidesTechnical.packing.sMachine"
              errors={errors.pesticidesTechnical?.packing?.sMachine}
            />
            <EquipCard
              title="Labeling equipment"
              control={control}
              name="pesticidesTechnical.packing.lEquipment"
              errors={errors.pesticidesTechnical?.packing?.lEquipment}
            />
          </>
        )}
      </View>

      <View style={styles.appcbView}>
        <Text style={styles.description}>
          Details of the Installed Capacity and APPCB Consent Capacity (KL/MTs) in the Manufacturing
          Unit
          <Text style={styles.requiredIcon}> *</Text>
        </Text>
      </View>
      <View>
        <View style={styles.textView}>
          <Text style={styles.fieldsheader}>APPCB estabilishment</Text>
        </View>

        <OLMSInputField
          control={control}
          label={fieldNames.formulationType}
          name={'pesticidesTechnical.appcbEstablishment.formulationType'}
          errorMessage={
            errors?.pesticidesTechnical?.appcbEstablishment?.formulationType?.message
          } />

        <OLMSInputField
          control={control}
          label={fieldNames.capacity}
          name={'pesticidesTechnical.appcbEstablishment.capacity'}
          errorMessage={
            errors?.pesticidesTechnical?.appcbEstablishment?.capacity?.message
          }
        />

        <OLMSInputField
          control={control}
          label={fieldNames.appcbCapacity}
          name={'pesticidesTechnical.appcbEstablishment.appcbCapacity'}
          errorMessage={
            errors?.pesticidesTechnical?.appcbEstablishment?.appcbCapacity?.message
          }
        />
        <OLMSDatePicker
          control={control}
          label={fieldNames.validity}
          name={'pesticidesTechnical.appcbEstablishment.validity'}
          errorMessage={
            errors?.pesticidesTechnical?.appcbEstablishment?.validity?.message
          }
          allowPastDates={false}
        />
      </View>
      <View style={styles.manBox}>
        <TouchableOpacity style={styles.header} onPress={() => setIsAPPCB(!isAPPCB)}>
          <View style={styles.textContainer}>
            <Text style={styles.cibSubTitle}>APPCB details</Text>
          </View>
          <Icon name={isAPPCB ? 'up' : 'down'} size={16} color="black" />
        </TouchableOpacity>

        {isAPPCB && (
          <>
            <View>{renderAPPCBDetails()}</View>
          </>
        )}
      </View>

      <Text style={styles.downloadDescription}>
        Download and scan the Statement Signed by the Authorized Signatory on the List of Machinery,
        Lab Equipment and infrastructural facilities available in the unit towards the products
        proposed for manufacturing as per Insecticides Act, 1968 & Chapter VIII of Insecticide
        Rules, 1971 and upload it in the checklist
        <Text style={styles.requiredIcon}>*</Text>
      </Text>
      <Text style={styles.fieldsheader}>
        Must download declaration document
        <Text style={styles.requiredIcon}>*</Text>
      </Text>
      <PreviewCheck
        text="Download the Manufacturing Pesticide Technical statement"
        onPress={() => handlesPreview()}
        fileName="TechnicalDocument"
        pdfBytes={data}
      />
      <Text style={styles.fieldsheader}>Any other Relevant Information</Text>
      <OLMSInputField
        label="Description"
        multiline={true}
        control={control}
        name="pesticidesTechnical.otherInfo"
        errorMessage={errors.pesticidesTechnical?.otherInfo?.message}
      />

      <View style={styles.buttonContainer}>
        <OLMSButton
          title={Messages.DisplayMessages.prev}
          onPress={handleStepTwoPrevious}
          isPrev={true}
          leftIcon="chevron-back"
          buttonSizeStyle={styles.nextButtonSize}
          buttonStyle={styles.buttonText}
          linearColors={['#fff', '#fff']}
        />
        <OLMSButton
          title={Messages.DisplayMessages.next}
          onPress={handleSubmit(
            (data) => handleFiveStep(data as unknown as Partial<PesticidesBothFormData>),
            handleValidation,
          )}
          rightIcon="chevron-forward"
          buttonSizeStyle={styles.nextButtonSize}
          buttonStyle={styles.previewButton}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 30,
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
    marginTop: 5,
    marginLeft: 5,
    fontSize: theme.fontSizes.olms_normal,
  },
  topMargin: {
    marginTop: 0,
  },
  manBox: {
    backgroundColor: 'white',
    padding: 10,
    marginTop: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: theme.colors.olms_light_gray,
    borderRadius: 10,
  },
  buttonSize: {
    width: Platform.OS === 'android' ? 100 : 120,
    height: Platform.OS === 'android' ? 40 : 60,
    color: theme.colors.olms_primary_white,
    fontSize: theme.fontSizes.olms_normal,
  },
  buttonText: {
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    color: theme.colors.olms_primary_white,
    fontWeight: 'bold',
    marginRight: Platform.OS === 'android' ? 0 : 20,
  },
  nextButtonSize: {
    width: Platform.OS === 'android' ? 110 : 130,
    color: theme.colors.olms_primary_white,
    fontSize: theme.fontSizes.olms_normal,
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 12,
    gap: 10,
  },
  textContainer: {
    flex: 1,
  },
  cibSubTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: 'black',
  },
  title: {
    fontSize: 16,
    fontWeight: '500',
    color: theme.colors.olms_dark_teal,
  },
  appcbView: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 15,
  },
  appcbContainer: {
    backgroundColor: 'white',
    padding: 15,
    marginTop: 10,
    borderWidth: 1,
    borderColor: theme.colors.olms_light_gray,
    borderRadius: 10,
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
  description: {
    fontSize: 15,
    color: theme.colors.olms_primary_black,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  cibrcContainer: {
    backgroundColor: theme.colors.olms_light_gray_3,
    padding: 15,
    marginTop: 10,
    marginBottom: 20,
  },
  cibTitle: {
    fontSize: theme.fontSizes.olms_large,
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 'bold',
    color: theme.colors.olms_dark_teal,
    marginTop: 40,
  },
  chemistCard: {
    backgroundColor: theme.colors.olms_primary_white,
    borderRadius: 8,
    marginVertical: 10,
    padding: 15,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  removeButton: {
    position: 'absolute',
    right: 15,
    top: 15,
    zIndex: 1,
  },
  cardContent: {
    marginTop: 15,
  },
  addButtonContainer: {
    justifyContent: 'flex-end',
    alignSelf: 'flex-end',
  },
  addButton: {
    width: 170,
  },
  cardHeader: {
    textAlign: 'left',
    fontSize: theme.fontSizes.olms_medium,
    letterSpacing: 0,
    color: theme.colors.olms_primary_black,
    opacity: 1,
    marginTop: 5,
  },
  addressOutline: {
    borderWidth: 1,
    borderColor: theme.colors.olms_light_gray,
    borderRadius: 10,
    backgroundColor: theme.colors.olms_primary_white,
    marginTop: 10,
  },
  addressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 10,
    marginLeft: 5,
  },
  insideAddress: {
    paddingLeft: 10,
    paddingRight: 10,
    paddingBottom: 10,
    marginRight: 10,
    marginLeft: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: theme.colors.olms_light_gray,
    borderRadius: 10,
    backgroundColor: theme.colors.olms_light_white,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 8,
    shadowColor: '#000',
    borderWidth: 1,
    borderColor: '#2F4859',
    margin: 8,
    padding: 8,
  },
  cardInside: {
    backgroundColor: '#fff',
    padding: 10,
  },
  downloadDescription: {
    fontSize: 15,
    color: theme.colors.olms_primary_black,
    fontWeight: 'bold',
    marginBottom: 10,
    marginTop: 15,
  },
});

export default ManufactureStepFiveScreen;
