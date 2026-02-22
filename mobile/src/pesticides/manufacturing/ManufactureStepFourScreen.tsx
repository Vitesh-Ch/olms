import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Platform, TouchableOpacity } from 'react-native';
import OLMSButton from '../../shared/components/OLMSButton';
import { Messages } from '../../../shared/utilities/messages';
import { theme } from '../../theme/core';
import { zodResolver } from '@hookform/resolvers/zod';
import {  useForm } from 'react-hook-form';
import Icon from 'react-native-vector-icons/AntDesign';
import EquipCard from '../../shared/components/OLMSEQuipCard';
import Card from '../../shared/components/OLMSCard';
import OLMSInputField from '../../shared/components/OLMSInputField';
import PreviewCheck from '../../shared/components/OLMSPreviewCheck';
import SelectionCard from '../../shared/components/OLMSPesticidesCard';
import { PesticidesBothApplication } from '../../../shared/interfaces/pesticides/manufacturing/pesticdesBothApplication.interface';
import { PesticidesBothFormData } from '../../../shared/interfaces/pesticides/manufacturing/pesticidesBothFormData.interface';
import { manufactureStepValidation } from '../../../shared/validation/pesticides-schemas';
import { usePreview } from '../../composable/Pdf';
import {
  ManPowerDetails,
  Qcdetails,
} from '../../../shared/interfaces/pesticides/manufacturing/manPowerDetails.interface';
import { MachineryEquip } from '../../../shared/interfaces/pesticides/options.interface';
import { AppcbDetails } from '../../../shared/interfaces/pesticides/manufacturing/appcbDeatils.interface';
import { PesticidesFormulationsFormData } from '../../../shared/interfaces/pesticides/manufacturing/pesticidesFormulationsFormData.interface';
import { PesticidesFormulationsApplication } from '../../../shared/interfaces/pesticides/manufacturing/pesticidesFormulationsApplication.interface';
import OLMSDatePicker from '../../shared/components/OLMSDatePicker';

interface Step {
  nextStep: (data: Partial<PesticidesBothFormData | PesticidesFormulationsFormData>) => void;
  prevStep: () => void;
  pesticidesData: PesticidesBothApplication | PesticidesFormulationsApplication;
}

const ManufactureStepFourScreen: React.FC<Step> = ({ nextStep, prevStep, pesticidesData }) => {
  const machineryEquip = pesticidesData?.formData?.pesticidesFormulations?.machineryEquip || {};
  const manPowerInfra = pesticidesData?.formData?.pesticidesFormulations?.manPowerInfra || {};
  const qcLabEquipment = pesticidesData?.formData?.pesticidesFormulations?.qcLabEquipment || {};
  const packing = pesticidesData?.formData?.pesticidesFormulations?.packing || {};
  const otherInfo = pesticidesData?.formData?.pesticidesFormulations?.otherInfo || '';
  const appcbConsentCapacity =
    pesticidesData?.formData?.pesticidesFormulations?.appcbConsentCapacity || {};

  const [isManPower, setIsManPower] = useState(true);
  const [isEquip, setIsEquip] = useState(true);
  const [isQuality, setIsQuality] = useState(true);
  const [isPlant, setIsPlant] = useState(true);
  const [data, setData] = useState<Uint8Array | null>(null);
  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
  } = useForm({
    resolver: zodResolver(manufactureStepValidation),
    mode: 'all',
    defaultValues: {
      pesticidesFormulations: {
        manPowerInfra: {
          productionManager: manPowerInfra.productionManager ?? ({} as ManPowerDetails),
          supervisor: manPowerInfra.supervisor ?? ({} as ManPowerDetails),
          manualControl: manPowerInfra.manualControl ?? ({} as ManPowerDetails),
          autoControl: manPowerInfra.autoControl ?? ({} as ManPowerDetails),
          maintenance: manPowerInfra.maintenance ?? ({} as ManPowerDetails),
          storKeeper: manPowerInfra.storKeeper ?? ({} as ManPowerDetails),
          qc: manPowerInfra.qc ?? ({} as ManPowerDetails),
          security: manPowerInfra.security ?? ({} as ManPowerDetails),
          plantAndUtilities: manPowerInfra.plantAndUtilities ?? ({} as ManPowerDetails),
        },
        machineryEquip: {
          fChannel: machineryEquip.fChannel ?? ({} as MachineryEquip),
          jCrusher: machineryEquip.jCrusher ?? ({} as MachineryEquip),
          rawMaterial: machineryEquip.rawMaterial ?? ({} as MachineryEquip),
          pulveriser: machineryEquip.pulveriser ?? ({} as MachineryEquip),
          blender: machineryEquip.blender ?? ({} as MachineryEquip),
          siever: machineryEquip.siever ?? ({} as MachineryEquip),
          bFilter: machineryEquip.bFilter ?? ({} as MachineryEquip),
          homogenizer: machineryEquip.homogenizer ?? ({} as MachineryEquip),
          bMill: machineryEquip.bMill ?? ({} as MachineryEquip),
          wMachine: machineryEquip.wMachine ?? ({} as MachineryEquip),
          vessel: machineryEquip.vessel ?? ({} as MachineryEquip),
          drier: machineryEquip.drier ?? ({} as MachineryEquip),
          cMachine: machineryEquip.cMachine ?? ({} as MachineryEquip),
          sprayer: machineryEquip.sprayer ?? ({} as MachineryEquip),
          waterTank: machineryEquip.waterTank ?? ({} as MachineryEquip),
          filter: machineryEquip.filter ?? ({} as MachineryEquip),
        },
        qcLabEquipment: {
          weighingBalance: qcLabEquipment.weighingBalance ?? ({} as Qcdetails),
          oven: qcLabEquipment.oven ?? ({} as Qcdetails),
          refrigerator: qcLabEquipment.refrigerator ?? ({} as Qcdetails),
          phMeter: qcLabEquipment.phMeter ?? ({} as Qcdetails),
          spcMeter: qcLabEquipment.spcMeter ?? ({} as Qcdetails),
          ghAnalyzer: qcLabEquipment.ghAnalyzer ?? ({} as Qcdetails),
          labSGCR: qcLabEquipment.labSGCR ?? ({} as Qcdetails),
          pestiRepo: qcLabEquipment.pestiRepo ?? ({} as Qcdetails),
          bismForm: qcLabEquipment.bismForm ?? ({} as Qcdetails),
          sieveshaker: qcLabEquipment.sieveshaker ?? ({} as Qcdetails),
          fumeHood: qcLabEquipment.fumeHood ?? ({} as Qcdetails),
          distilPure: qcLabEquipment.distilPure ?? ({} as Qcdetails),
          fpApparatus: qcLabEquipment.fpApparatus ?? ({} as Qcdetails),
          mpApparatus: qcLabEquipment.mpApparatus ?? ({} as Qcdetails),
        },
        packing: {
          pMachinery: packing.pMachinery ?? ({} as Qcdetails),
          fMachine: packing.fMachine ?? ({} as Qcdetails),
          wMachine: packing.wMachine ?? ({} as Qcdetails),
          bMachine: packing.bMachine ?? ({} as Qcdetails),
          sMachine: packing.sMachine ?? ({} as Qcdetails),
          lEquipment: packing.lEquipment ?? ({} as Qcdetails),
        },
        appcbConsentCapacity: {
          establishment: appcbConsentCapacity.establishment ?? ({} as AppcbDetails),
          operations: appcbConsentCapacity.operations ?? ({} as AppcbDetails),
        },
        otherInfo: otherInfo || '',
      },
    },
  });

  useEffect(() => {
    const defaultValues = {
      pesticidesFormulations: {
        machineryEquip: machineryEquip,
        manPowerInfra: manPowerInfra,
        qcLabEquipment: qcLabEquipment,
        packing: packing,
        appcbConsentCapacity: appcbConsentCapacity,
        otherInfo: otherInfo,
      },
    };
    if (JSON.stringify(defaultValues) !== JSON.stringify(control._defaultValues)) {
      reset(defaultValues);
    }
  }, [
    machineryEquip,
    manPowerInfra,
    qcLabEquipment,
    packing,
    appcbConsentCapacity,
    otherInfo,
    reset,
    control._defaultValues,
  ]);

  const handleFourthStep = (data: Partial<PesticidesBothFormData>) => {
    console.log('data', data);
    nextStep(data);
  };
  const { pesticidesManufactureFormulations } = usePreview();
  const handleStepTwoPrevious = () => {
    prevStep();
  };

  const handleValidation = (errors: unknown) => {
    console.log('Validation Errors:', JSON.stringify(errors));
  };

  const handlesPreview = async () => {
    const formulations = watch('pesticidesFormulations');
    console.log('formulations', formulations);
  
    const formData: PesticidesFormulationsFormData = {
      ...(pesticidesData.formData ?? {}),
      pesticidesFormulations: formulations,
    };
  
    try {
      const res = await pesticidesManufactureFormulations(formData);
      setData(res);
    } catch (error) {
      console.error('error during preview', error);
    }
  };
  
  

  return (
    <View style={styles.container}>
      <View style={styles.textView}>
        <Text style={styles.fieldsheader}>
          Details for Manufacturing Pesticide Formulations
          <Text style={styles.requiredIcon}>*</Text>
        </Text>
      </View>
      <View style={styles.topMargin}>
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
                name="pesticidesFormulations.manPowerInfra.productionManager"
                errors={errors?.pesticidesFormulations?.manPowerInfra?.productionManager}
              />
              <Card
                title="Supervisor"
                control={control}
                name="pesticidesFormulations.manPowerInfra.supervisor"
                errors={errors?.pesticidesFormulations?.manPowerInfra?.supervisor}
              />
              <Card
                title="Instrument and process control personnel (Manual Control)"
                control={control}
                name="pesticidesFormulations.manPowerInfra.manualControl"
                errors={errors?.pesticidesFormulations?.manPowerInfra?.manualControl}
              />
              <Card
                title="Instrument and process control personnel (Auto Control)"
                control={control}
                name="pesticidesFormulations.manPowerInfra.autoControl"
                errors={errors?.pesticidesFormulations?.manPowerInfra?.autoControl}
              />
              <Card
                title="Maintenance Personnel (Plant and utilities)"
                control={control}
                name="pesticidesFormulations.manPowerInfra.maintenance"
                errors={errors?.pesticidesFormulations?.manPowerInfra?.maintenance}
              />
              <Card
                title="Store Keeper (Raw material and finished products)"
                control={control}
                name="pesticidesFormulations.manPowerInfra.storKeeper"
                errors={errors?.pesticidesFormulations?.manPowerInfra?.storKeeper}
              />
              <Card
                title="Quality Control Chemist"
                control={control}
                name="pesticidesFormulations.manPowerInfra.qc"
                errors={errors?.pesticidesFormulations?.manPowerInfra?.qc}
              />
              <Card
                title="Security personnel"
                control={control}
                name="pesticidesFormulations.manPowerInfra.security"
                errors={errors?.pesticidesFormulations?.manPowerInfra?.security}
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
              <SelectionCard
                title="Feeding channel / Chute"
                control={control}
                name="pesticidesFormulations.machineryEquip.fChannel"
                error={
                  errors.pesticidesFormulations?.machineryEquip?.fChannel as {
                    solid?: Record<
                      string,
                      { isAvailabile?: { message?: string }; count?: { message?: string } }
                    >;
                    liquid?: Record<
                      string,
                      { isAvailabile?: { message?: string }; count?: { message?: string } }
                    >;
                    wg?: { isAvailabile?: { message?: string }; count?: { message?: string } };
                  }
                }
              />
              <SelectionCard
                title="Jaw Crusher"
                control={control}
                name="pesticidesFormulations.machineryEquip.jCrusher"
                error={
                  errors.pesticidesFormulations?.machineryEquip?.jCrusher as {
                    solid?: Record<
                      string,
                      { isAvailabile?: { message?: string }; count?: { message?: string } }
                    >;
                    liquid?: Record<
                      string,
                      { isAvailabile?: { message?: string }; count?: { message?: string } }
                    >;
                    wg?: { isAvailabile?: { message?: string }; count?: { message?: string } };
                  }
                }
              />
              <SelectionCard
                title="Raw material feed tank"
                control={control}
                name="pesticidesFormulations.machineryEquip.rawMaterial"
                error={
                  errors.pesticidesFormulations?.machineryEquip?.rawMaterial as {
                    solid?: Record<
                      string,
                      { isAvailabile?: { message?: string }; count?: { message?: string } }
                    >;
                    liquid?: Record<
                      string,
                      { isAvailabile?: { message?: string }; count?: { message?: string } }
                    >;
                    wg?: { isAvailabile?: { message?: string }; count?: { message?: string } };
                  }
                }
              />
              <SelectionCard
                title="pulveriser"
                control={control}
                name="pesticidesFormulations.machineryEquip.pulveriser"
                error={
                  errors.pesticidesFormulations?.machineryEquip?.pulveriser as {
                    solid?: Record<
                      string,
                      { isAvailabile?: { message?: string }; count?: { message?: string } }
                    >;
                    liquid?: Record<
                      string,
                      { isAvailabile?: { message?: string }; count?: { message?: string } }
                    >;
                    wg?: { isAvailabile?: { message?: string }; count?: { message?: string } };
                  }
                }
              />
              <SelectionCard
                title="Blender"
                control={control}
                name="pesticidesFormulations.machineryEquip.blender"
                error={
                  errors.pesticidesFormulations?.machineryEquip?.blender as {
                    solid?: Record<
                      string,
                      { isAvailabile?: { message?: string }; count?: { message?: string } }
                    >;
                    liquid?: Record<
                      string,
                      { isAvailabile?: { message?: string }; count?: { message?: string } }
                    >;
                    wg?: { isAvailabile?: { message?: string }; count?: { message?: string } };
                  }
                }
              />
              <SelectionCard
                title="Siever"
                control={control}
                name="pesticidesFormulations.machineryEquip.siever"
                error={
                  errors.pesticidesFormulations?.machineryEquip?.siever as {
                    solid?: Record<
                      string,
                      { isAvailabile?: { message?: string }; count?: { message?: string } }
                    >;
                    liquid?: Record<
                      string,
                      { isAvailabile?: { message?: string }; count?: { message?: string } }
                    >;
                    wg?: { isAvailabile?: { message?: string }; count?: { message?: string } };
                  }
                }
              />
              <SelectionCard
                title="Bag Filter"
                control={control}
                name="pesticidesFormulations.machineryEquip.bFilter"
                error={
                  errors.pesticidesFormulations?.machineryEquip?.bFilter as {
                    solid?: Record<
                      string,
                      { isAvailabile?: { message?: string }; count?: { message?: string } }
                    >;
                    liquid?: Record<
                      string,
                      { isAvailabile?: { message?: string }; count?: { message?: string } }
                    >;
                    wg?: { isAvailabile?: { message?: string }; count?: { message?: string } };
                  }
                }
              />
              <SelectionCard
                title="Homogenizer"
                control={control}
                name="pesticidesFormulations.machineryEquip.homogenizer"
                error={
                  errors.pesticidesFormulations?.machineryEquip?.homogenizer as {
                    solid?: Record<
                      string,
                      { isAvailabile?: { message?: string }; count?: { message?: string } }
                    >;
                    liquid?: Record<
                      string,
                      { isAvailabile?: { message?: string }; count?: { message?: string } }
                    >;
                    wg?: { isAvailabile?: { message?: string }; count?: { message?: string } };
                  }
                }
              />
              <SelectionCard
                title="Ball mill"
                control={control}
                name="pesticidesFormulations.machineryEquip.bMill"
                error={
                  errors.pesticidesFormulations?.machineryEquip?.bMill as {
                    solid?: Record<
                      string,
                      { isAvailabile?: { message?: string }; count?: { message?: string } }
                    >;
                    liquid?: Record<
                      string,
                      { isAvailabile?: { message?: string }; count?: { message?: string } }
                    >;
                    wg?: { isAvailabile?: { message?: string }; count?: { message?: string } };
                  }
                }
              />
              <SelectionCard
                title="Weighing machine / Platform balance"
                control={control}
                name="pesticidesFormulations.machineryEquip.wMachine"
                error={
                  errors.pesticidesFormulations?.machineryEquip?.wMachine as {
                    solid?: Record<
                      string,
                      { isAvailabile?: { message?: string }; count?: { message?: string } }
                    >;
                    liquid?: Record<
                      string,
                      { isAvailabile?: { message?: string }; count?: { message?: string } }
                    >;
                    wg?: { isAvailabile?: { message?: string }; count?: { message?: string } };
                  }
                }
              />
              <SelectionCard
                title="Vessel with strirrer"
                control={control}
                name="pesticidesFormulations.machineryEquip.vessel"
                error={
                  errors.pesticidesFormulations?.machineryEquip?.vessel as {
                    solid?: Record<
                      string,
                      { isAvailabile?: { message?: string }; count?: { message?: string } }
                    >;
                    liquid?: Record<
                      string,
                      { isAvailabile?: { message?: string }; count?: { message?: string } }
                    >;
                    wg?: { isAvailabile?: { message?: string }; count?: { message?: string } };
                  }
                }
              />
              <SelectionCard
                title="Drier"
                control={control}
                name="pesticidesFormulations.machineryEquip.drier"
                error={
                  errors.pesticidesFormulations?.machineryEquip?.drier as {
                    solid?: Record<
                      string,
                      { isAvailabile?: { message?: string }; count?: { message?: string } }
                    >;
                    liquid?: Record<
                      string,
                      { isAvailabile?: { message?: string }; count?: { message?: string } }
                    >;
                    wg?: { isAvailabile?: { message?: string }; count?: { message?: string } };
                  }
                }
              />
              <SelectionCard
                title="Cooling machine"
                control={control}
                name="pesticidesFormulations.machineryEquip.cMachine"
                error={
                  errors.pesticidesFormulations?.machineryEquip?.cMachine as {
                    solid?: Record<
                      string,
                      { isAvailabile?: { message?: string }; count?: { message?: string } }
                    >;
                    liquid?: Record<
                      string,
                      { isAvailabile?: { message?: string }; count?: { message?: string } }
                    >;
                    wg?: { isAvailabile?: { message?: string }; count?: { message?: string } };
                  }
                }
              />
              <SelectionCard
                title="Sprayer"
                control={control}
                name="pesticidesFormulations.machineryEquip.sprayer"
                error={
                  errors.pesticidesFormulations?.machineryEquip?.sprayer as {
                    solid?: Record<
                      string,
                      { isAvailabile?: { message?: string }; count?: { message?: string } }
                    >;
                    liquid?: Record<
                      string,
                      { isAvailabile?: { message?: string }; count?: { message?: string } }
                    >;
                    wg?: { isAvailabile?: { message?: string }; count?: { message?: string } };
                  }
                }
              />
              <SelectionCard
                title="Water tank for liquid"
                control={control}
                name="pesticidesFormulations.machineryEquip.waterTank"
                error={
                  errors.pesticidesFormulations?.machineryEquip?.waterTank as {
                    solid?: Record<
                      string,
                      { isAvailabile?: { message?: string }; count?: { message?: string } }
                    >;
                    liquid?: Record<
                      string,
                      { isAvailabile?: { message?: string }; count?: { message?: string } }
                    >;
                    wg?: { isAvailabile?: { message?: string }; count?: { message?: string } };
                  }
                }
              />
              <SelectionCard
                title="Filter"
                control={control}
                name="pesticidesFormulations.machineryEquip.filter"
                error={
                  errors.pesticidesFormulations?.machineryEquip?.filter as {
                    solid?: Record<
                      string,
                      { isAvailabile?: { message?: string }; count?: { message?: string } }
                    >;
                    liquid?: Record<
                      string,
                      { isAvailabile?: { message?: string }; count?: { message?: string } }
                    >;
                    wg?: { isAvailabile?: { message?: string }; count?: { message?: string } };
                  }
                }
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
                name="pesticidesFormulations.qcLabEquipment.weighingBalance"
                // isExpand
                errors={errors?.pesticidesFormulations?.qcLabEquipment?.weighingBalance}
              />
              <EquipCard
                title="Hot air oven"
                control={control}
                name="pesticidesFormulations.qcLabEquipment.oven"
                errors={errors?.pesticidesFormulations?.qcLabEquipment?.oven}
              />
              <EquipCard
                title="Refrigerator"
                control={control}
                name="pesticidesFormulations.qcLabEquipment.refrigerator"
                errors={errors?.pesticidesFormulations?.qcLabEquipment?.refrigerator}
              />
              <EquipCard
                title="pH meter"
                control={control}
                name="pesticidesFormulations.qcLabEquipment.phMeter"
                errors={errors?.pesticidesFormulations?.qcLabEquipment?.phMeter}
              />
              <EquipCard
                title="Spectro photometer  Colourimeter"
                control={control}
                name="pesticidesFormulations.qcLabEquipment.spcMeter"
                errors={errors?.pesticidesFormulations?.qcLabEquipment?.spcMeter}
              />
              <EquipCard
                title="GLC  HPLC depending on the products analytical process as in the specification"
                control={control}
                name="pesticidesFormulations.qcLabEquipment.ghAnalyzer"
                errors={errors?.pesticidesFormulations?.qcLabEquipment?.ghAnalyzer}
              />
              <EquipCard
                title="Standard glassware, chemical and general requirements for laboratory"
                control={control}
                name="pesticidesFormulations.qcLabEquipment.labSGCR"
                errors={errors?.pesticidesFormulations?.qcLabEquipment?.labSGCR}
              />
              <EquipCard
                title="Pesticide Repository"
                control={control}
                name="pesticidesFormulations.qcLabEquipment.pestiRepo"
                errors={errors?.pesticidesFormulations?.qcLabEquipment?.pestiRepo}
              />
              <EquipCard
                title="Specification  BIS standard of the product to be manufactured  formulated"
                control={control}
                name="pesticidesFormulations.qcLabEquipment.bismForm"
                errors={errors?.pesticidesFormulations?.qcLabEquipment?.bismForm}
              />
              <EquipCard
                title="Sieve shaker"
                control={control}
                name="pesticidesFormulations.qcLabEquipment.sieveshaker"
                errors={errors?.pesticidesFormulations?.qcLabEquipment?.sieveshaker}
              />
              <EquipCard
                title="Fume Hood"
                control={control}
                name="pesticidesFormulations.qcLabEquipment.fumeHood"
                errors={errors?.pesticidesFormulations?.qcLabEquipment?.fumeHood}
              />
              <EquipCard
                title="Distilled water still"
                control={control}
                name="pesticidesFormulations.qcLabEquipment.distilPure"
                errors={errors?.pesticidesFormulations?.qcLabEquipment?.distilPure}
              />
              <EquipCard
                title="Flash point apparatus"
                control={control}
                name="pesticidesFormulations.qcLabEquipment.fpApparatus"
                errors={errors?.pesticidesFormulations?.qcLabEquipment?.fpApparatus}
              />
              <EquipCard
                title="Melting Point Apparatus"
                control={control}
                name="pesticidesFormulations.qcLabEquipment.mpApparatus"
                errors={errors?.pesticidesFormulations?.qcLabEquipment?.mpApparatus}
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
                name="pesticidesFormulations.packing.pMachinery"
                // isExpand
                errors={errors?.pesticidesFormulations?.packing?.pMachinery}
              />
              <EquipCard
                title="Filling machine (Automatic  Semi Automatic)"
                control={control}
                name="pesticidesFormulations.packing.fMachine"
                errors={errors?.pesticidesFormulations?.packing?.fMachine}
              />
              <EquipCard
                title="Weighing machine"
                control={control}
                name="pesticidesFormulations.packing.wMachine"
                errors={errors?.pesticidesFormulations?.packing?.wMachine}
              />
              <EquipCard
                title="Bagging machine"
                control={control}
                name="pesticidesFormulations.packing.bMachine"
                errors={errors?.pesticidesFormulations?.packing?.bMachine}
              />
              <EquipCard
                title="Sealing machine"
                control={control}
                name="pesticidesFormulations.packing.sMachine"
                errors={errors?.pesticidesFormulations?.packing?.sMachine}
              />
              <EquipCard
                title="Labeling equipment"
                control={control}
                name="pesticidesFormulations.packing.lEquipment"
                errors={errors?.pesticidesFormulations?.packing?.lEquipment}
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
              name="pesticidesFormulations.appcbConsentCapacity.establishment.formulationType"
              errorMessage={
                errors?.pesticidesFormulations?.appcbConsentCapacity?.establishment?.formulationType
                  ?.message
              }
            />
            <OLMSInputField
              label="INstalled Capacity (KL/MTs)"
              control={control}
              name="pesticidesFormulations.appcbConsentCapacity.establishment.capacity"
              errorMessage={
                errors?.pesticidesFormulations?.appcbConsentCapacity?.establishment?.capacity
                  ?.message
              }
            />
            <OLMSInputField
              label="APPCB Constant Capacity (KL/MTs)"
              control={control}
              name="pesticidesFormulations.appcbConsentCapacity.establishment.appcbCapacity"
              errorMessage={
                errors?.pesticidesFormulations?.appcbConsentCapacity?.establishment?.appcbCapacity
                  ?.message
              }
            />
            <OLMSDatePicker
              label="Validity"
              control={control}
              name="pesticidesFormulations.appcbConsentCapacity.establishment.validity"
              errorMessage={
                errors?.pesticidesFormulations?.appcbConsentCapacity?.establishment?.validity
                  ?.message
              }
              allowPastDates={false}
            />
          </View>
          <Text style={styles.appcbTitle}>APPCB Operations</Text>
          <View style={styles.appcb}>
            <OLMSInputField
              label="Formulation Type"
              control={control}
              name="pesticidesFormulations.appcbConsentCapacity.operations.formulationType"
              errorMessage={
                errors?.pesticidesFormulations?.appcbConsentCapacity?.operations?.formulationType
                  ?.message
              }
            />
            <OLMSInputField
              label="INstalled Capacity (KL/MTs)"
              control={control}
              name="pesticidesFormulations.appcbConsentCapacity.operations.capacity"
              errorMessage={
                errors?.pesticidesFormulations?.appcbConsentCapacity?.operations?.capacity?.message
              }
            />
            <OLMSInputField
              label="APPCB Constant Capacity (KL/MTs)"
              control={control}
              name="pesticidesFormulations.appcbConsentCapacity.operations.appcbCapacity"
              errorMessage={
                errors?.pesticidesFormulations?.appcbConsentCapacity?.operations?.appcbCapacity
                  ?.message
              }
            />
            <OLMSDatePicker
              label="Validity"
              control={control}
              name="pesticidesFormulations.appcbConsentCapacity.operations.validity"
              errorMessage={
                errors?.pesticidesFormulations?.appcbConsentCapacity?.operations?.validity?.message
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
          text="Download the Manufacturing Pesticide Formulations statement"
          onPress={() => handlesPreview()}
          pdfBytes={data}
          fileName="FormulationsDocument"
        />
        <Text style={styles.fieldsheader}>Any other Relevant Information</Text>
        <OLMSInputField
          label="Description"
          multiline={true}
          control={control}
          name="pesticidesFormulations.otherInfo"
          errorMessage={errors.pesticidesFormulations?.otherInfo?.message}
        />
      </View>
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
            (data) => handleFourthStep(data as unknown as Partial<PesticidesBothFormData>),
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
    marginTop: 10,
  },
  manBox: {
    backgroundColor: theme.colors.olms_primary_white,
    padding: 10,
    marginTop: 20,
    borderWidth: 1,
    borderColor: theme.colors.olms_light_gray_2,
    borderRadius: 5,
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
  title: {
    marginTop: 10,
    fontSize: 16,
    fontWeight: 'bold',
  },
  appcbView: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 30,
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
  description: {
    fontSize: theme.fontSizes.olms_medium,
    color: theme.colors.olms_primary_black,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  cibrcDetailsContainer: {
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
  stepFourContainer: {
    backgroundColor: theme.colors.olms_primary_white,
    padding: 10,
    borderRadius: 10,
    marginBottom: 20,
    borderWidth: 2,
    borderColor: theme.colors.olms_light_gray_2,
  },
  removeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  closeIcon: {
    flexDirection: 'row-reverse',
  },
});

export default ManufactureStepFourScreen;
