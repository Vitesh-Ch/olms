import { FC, useEffect, useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { ChevronRight } from 'lucide-react';
import { Text } from '@/components/ui/typography';
import { ApplicationStatus } from '@/sharedinterfaces/applicationStatus/applicationStatus.interface';
import {
  FertilizerFandA2InspectionReport,
} from '@/sharedinterfaces/fertilizers/reports/fertilizerInspectionReport.interface';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { EquipmentCardData } from '../shared/EquipmentCardData';
import { A2AscophyllumNodosumFertilizersSchema } from '@/sharedvalidation/insepection-reports-schema';
import { ConfirmDialog } from '@/components/shared/models/ConfirmDialog';

interface InspectionBlockProps {
  applicationData: ApplicationStatus;
  onNext: (data: Partial<FertilizerFandA2InspectionReport>) => void;
  onPrevious: () => void;
}

const A2AscophyllumNodosumFertilizers: FC<InspectionBlockProps> = ({
  applicationData,
  onNext,
  onPrevious,
}) => {
  const equipData =
    (applicationData?.verificationData as FertilizerFandA2InspectionReport)
      ?.equipmentInspectionReport?.equipAscophyllumNodosum15PercentLiquidReport;

  const _defaultValues: Partial<FertilizerFandA2InspectionReport> = {
    equipmentInspectionReport: {
      equipAscophyllumNodosum15PercentLiquidReport: {
        rotaryShaker: {
          numberOfEquip: equipData?.rotaryShaker?.numberOfEquip ?? undefined,
          workingCondition: equipData?.rotaryShaker?.workingCondition ?? undefined,
        },
        pHMeter: {
          numberOfEquip: equipData?.pHMeter?.numberOfEquip ?? undefined,
          workingCondition: equipData?.pHMeter?.workingCondition ?? undefined,
        },
        pycnometer: {
          numberOfEquip: equipData?.pycnometer?.numberOfEquip ?? undefined,
          workingCondition: equipData?.pycnometer?.workingCondition ?? undefined,
        },
        muffleFurnace: {
          numberOfEquip: equipData?.muffleFurnace?.numberOfEquip ?? undefined,
          workingCondition: equipData?.muffleFurnace?.workingCondition ?? undefined,
        },
        hplcridSystem: {
          numberOfEquip: equipData?.hplcridSystem?.numberOfEquip ?? undefined,
          workingCondition: equipData?.hplcridSystem?.workingCondition ?? undefined,
        },
        analyticalBalance: {
          numberOfEquip: equipData?.analyticalBalance?.numberOfEquip ?? undefined,
          workingCondition: equipData?.analyticalBalance?.workingCondition ?? undefined,
        },
        highSpeedCentrifuge: {
          numberOfEquip: equipData?.highSpeedCentrifuge?.numberOfEquip ?? undefined,
          workingCondition: equipData?.highSpeedCentrifuge?.workingCondition ?? undefined,
        },
        syringeFilter045: {
          numberOfEquip: equipData?.syringeFilter045?.numberOfEquip ?? undefined,
          workingCondition: equipData?.syringeFilter045?.workingCondition ?? undefined,
        },
        refractiveIndexMeter: {
          numberOfEquip: equipData?.refractiveIndexMeter?.numberOfEquip ?? undefined,
          workingCondition: equipData?.refractiveIndexMeter?.workingCondition ?? undefined,
        },
        onlineVaccuumDegasser: {
          numberOfEquip: equipData?.onlineVaccuumDegasser?.numberOfEquip ?? undefined,
          workingCondition: equipData?.onlineVaccuumDegasser?.workingCondition ?? undefined,
        },
        quarternaryPump: {
          numberOfEquip: equipData?.quarternaryPump?.numberOfEquip ?? undefined,
          workingCondition: equipData?.quarternaryPump?.workingCondition ?? undefined,
        },
        vortexMixer: {
          numberOfEquip: equipData?.vortexMixer?.numberOfEquip ?? undefined,
          workingCondition: equipData?.vortexMixer?.workingCondition ?? undefined,
        },
        sonicator: {
          numberOfEquip: equipData?.sonicator?.numberOfEquip ?? undefined,
          workingCondition: equipData?.sonicator?.workingCondition ?? undefined,
        },
      },
    },
  };

  const form = useForm<FertilizerFandA2InspectionReport>({
    resolver: zodResolver(A2AscophyllumNodosumFertilizersSchema as any),
    mode: 'all',
    defaultValues: _defaultValues,
  });

  const {
    control,
    reset,
    formState: { isValid },
  } = form;

  useEffect(() => {
    reset(_defaultValues);
  }, [applicationData, reset]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitData, setSubmitData] = useState<Partial<FertilizerFandA2InspectionReport> | undefined>(undefined)

  const onSubmit = (data: Partial<FertilizerFandA2InspectionReport>) => {
    const report =
      data.equipmentInspectionReport?.equipAscophyllumNodosum15PercentLiquidReport;

    if (report) {
      report.rotaryShaker.title = 'Rotary Shaker';
      report.pHMeter.title = 'pH Meter';
      report.pycnometer.title = 'Pycnometer';
      report.muffleFurnace.title = 'Muffle Furnace';
      report.hplcridSystem.title = 'HPLC-RID System';
      report.analyticalBalance.title = 'Analytical Balance';
      report.highSpeedCentrifuge.title = 'High Speed Centrifuge';
      report.syringeFilter045.title = '0.45 µ syringe filter';
      report.refractiveIndexMeter.title = 'Detector: Refractive index detector';
      report.onlineVaccuumDegasser.title = 'Online vacuum degasser';
      report.quarternaryPump.title = 'Quaternary pump';
      report.vortexMixer.title = 'Vortex Mixer';
      report.sonicator.title = 'Sonicator';
    }

    setSubmitData(data);
    setIsModalOpen(true);
  };

  const onError = (error: unknown) => {
    console.log('error', error);
  };

  const cancelRenewalDialoge = () => {
    setIsModalOpen(false);
  };

  const confirmOk = () => {
    setIsModalOpen(false);
    if (submitData) {
      onNext(submitData);
    }
  };

  return (
    <FormProvider {...form}>
      <ConfirmDialog
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        onConfirm={confirmOk}
        onCancel={cancelRenewalDialoge}
        message={`Once submitted, you cannot make any changes to the report`}
        confirmText="Confirm"
        cancelText="Cancel"
      />
      <form onSubmit={form.handleSubmit(onSubmit, onError)}>
        <div className="mb-16 gap-x-12 gap-y-7">
          <div>
            <Text className="text-2xl font-semibold text-olms-primary-dark-blue mt-5 mb-3">
              Equipment Inspection Report for Ascophyllum Nodosum 15% Liquid Fertilizer
            </Text>
          </div>

          <div>
            <Text className="mt-4 text-2xl font-semibold text-olms-primary-dark-blue mt-5 mb-3">
              List Of The Equipment Required
              <span className="text-olms-secondary-red"> *</span>
            </Text>
          </div>

          <div className="w-full rounded-lg border border-[#2F4859] bg-white pl-3 pr-3 opacity-100">
            <Accordion type="single" collapsible defaultValue="item-1">
              <AccordionItem value="item-1">
                <AccordionTrigger>
                  <Text className="text-md font-semibold text-[#0B5F72]">
                    Equipments
                  </Text>
                </AccordionTrigger>
                <AccordionContent>
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipAscophyllumNodosum15PercentLiquidReport.rotaryShaker" title="Rotary Shaker" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipAscophyllumNodosum15PercentLiquidReport.pHMeter" title="pH Meter" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipAscophyllumNodosum15PercentLiquidReport.pycnometer" title="Pycnometer" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipAscophyllumNodosum15PercentLiquidReport.muffleFurnace" title="Muffle Furnace" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipAscophyllumNodosum15PercentLiquidReport.hplcridSystem" title="HPLC-RID System" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipAscophyllumNodosum15PercentLiquidReport.analyticalBalance" title="Analytical Balance" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipAscophyllumNodosum15PercentLiquidReport.highSpeedCentrifuge" title="High Speed Centrifuge" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipAscophyllumNodosum15PercentLiquidReport.syringeFilter045" title="0.45 µ syringe filter" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipAscophyllumNodosum15PercentLiquidReport.refractiveIndexMeter" title="Detector: Refractive index detector" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipAscophyllumNodosum15PercentLiquidReport.onlineVaccuumDegasser" title="Online vacuum degasser" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipAscophyllumNodosum15PercentLiquidReport.quarternaryPump" title="Quaternary pump" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipAscophyllumNodosum15PercentLiquidReport.vortexMixer" title="Vortex Mixer" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipAscophyllumNodosum15PercentLiquidReport.sonicator" title="Sonicator" />
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        </div>

        <div className="flex flex-row items-center justify-end">
          <Button
            type="submit"
            className="mt-7 h-14 w-48 rounded-md bg-olms-linear-gradient px-4 py-4 text-xl text-white hover:opacity-90 focus:outline-none"
            style={{ backgroundColor: isValid ? '#4BBA5C' : '#D9534F' }}
          >
            <span className="flex-grow text-center">Next</span>
            <ChevronRight style={{ width: '30px', height: '30px' }} />
          </Button>
        </div>
      </form>
    </FormProvider>
  );
};

export default A2AscophyllumNodosumFertilizers;
