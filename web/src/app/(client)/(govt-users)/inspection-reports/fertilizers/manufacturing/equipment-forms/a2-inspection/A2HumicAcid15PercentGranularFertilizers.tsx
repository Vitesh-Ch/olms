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
import { A2HumicAcid15PercentGranularFertilizersSchema } from '@/sharedvalidation/insepection-reports-schema';
import { ConfirmDialog } from '@/components/shared/models/ConfirmDialog';

interface InspectionBlockProps {
  applicationData: ApplicationStatus;
  onNext: (data: Partial<FertilizerFandA2InspectionReport>) => void;
  onPrevious: () => void;
}

const A2HumicAcid15PercentGranularFertilizers: FC<InspectionBlockProps> = ({
  applicationData,
  onNext,
  onPrevious,
}) => {
  const equipData =
    (applicationData?.verificationData as FertilizerFandA2InspectionReport)
      ?.equipmentInspectionReport?.equipHumicAcid15PercentGranularReport;

  const _defaultValues: Partial<FertilizerFandA2InspectionReport> = {
    equipmentInspectionReport: {
      equipHumicAcid15PercentGranularReport: {
        rotaryShaker: {
          numberOfEquip: equipData?.rotaryShaker?.numberOfEquip ?? undefined,
          workingCondition: equipData?.rotaryShaker?.workingCondition ?? undefined,
        },
        pHMeter: {
          numberOfEquip: equipData?.pHMeter?.numberOfEquip ?? undefined,
          workingCondition: equipData?.pHMeter?.workingCondition ?? undefined,
        },
        hotAirOven: {
          numberOfEquip: equipData?.hotAirOven?.numberOfEquip ?? undefined,
          workingCondition: equipData?.hotAirOven?.workingCondition ?? undefined,
        },
        analyticalBalance: {
          numberOfEquip: equipData?.analyticalBalance?.numberOfEquip ?? undefined,
          workingCondition: equipData?.analyticalBalance?.workingCondition ?? undefined,
        },
        rotaryEvaporatorOrHotAirOvenOrHotPlate: {
          numberOfEquip: equipData?.rotaryEvaporatorOrHotAirOvenOrHotPlate?.numberOfEquip ?? undefined,
          workingCondition: equipData?.rotaryEvaporatorOrHotAirOvenOrHotPlate?.workingCondition ?? undefined,
        },
        magneticStirrerWithTemperatureControl: {
          numberOfEquip: equipData?.magneticStirrerWithTemperatureControl?.numberOfEquip ?? undefined,
          workingCondition: equipData?.magneticStirrerWithTemperatureControl?.workingCondition ?? undefined,
        },
        whatmanGrade934AHRTUGlassMicrofiberFilters: {
          numberOfEquip: equipData?.whatmanGrade934AHRTUGlassMicrofiberFilters?.numberOfEquip ?? undefined,
          workingCondition: equipData?.whatmanGrade934AHRTUGlassMicrofiberFilters?.workingCondition ?? undefined,
        },
        muffleFurnace: {
          numberOfEquip: equipData?.muffleFurnace?.numberOfEquip ?? undefined,
          workingCondition: equipData?.muffleFurnace?.workingCondition ?? undefined,
        },
        dryingOven: {
          numberOfEquip: equipData?.dryingOven?.numberOfEquip ?? undefined,
          workingCondition: equipData?.dryingOven?.workingCondition ?? undefined,
        },
        highSpeedCentrifuge: {
          numberOfEquip: equipData?.highSpeedCentrifuge?.numberOfEquip ?? undefined,
          workingCondition: equipData?.highSpeedCentrifuge?.workingCondition ?? undefined,
        },
        spectrophotometer: {
          numberOfEquip: equipData?.spectrophotometer?.numberOfEquip ?? undefined,
          workingCondition: equipData?.spectrophotometer?.workingCondition ?? undefined,
        },
        peristalticPump: {
          numberOfEquip: equipData?.peristalticPump?.numberOfEquip ?? undefined,
          workingCondition: equipData?.peristalticPump?.workingCondition ?? undefined,
        },
        rotatingShakingMixer: {
          numberOfEquip: equipData?.rotatingShakingMixer?.numberOfEquip ?? undefined,
          workingCondition: equipData?.rotatingShakingMixer?.workingCondition ?? undefined,
        },
        dessicator: {
          numberOfEquip: equipData?.dessicator?.numberOfEquip ?? undefined,
          workingCondition: equipData?.dessicator?.workingCondition ?? undefined,
        },
      },
    },
  };

  const form = useForm<FertilizerFandA2InspectionReport>({
    resolver: zodResolver(A2HumicAcid15PercentGranularFertilizersSchema as any),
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
      data.equipmentInspectionReport?.equipHumicAcid15PercentGranularReport;

    if (report) {
      report.rotaryShaker.title = 'Rotary Shaker';
      report.pHMeter.title = 'pH Meter';
      report.hotAirOven.title = 'Hot Air Oven';
      report.analyticalBalance.title = 'Analytical Balance';
      report.rotaryEvaporatorOrHotAirOvenOrHotPlate.title = 'Rotary Evaporator / Hot Air Oven / Hot Plate';
      report.magneticStirrerWithTemperatureControl.title = 'Magnetic Stirrer with Temperature Control';
      report.whatmanGrade934AHRTUGlassMicrofiberFilters.title = 'Whatman Grade 934-AH RTU Glass Microfiber Filters';
      report.muffleFurnace.title = 'Muffle Furnace';
      report.dryingOven.title = 'Drying Oven';
      report.highSpeedCentrifuge.title = 'High Speed Centrifuge';
      report.spectrophotometer.title = 'Spectrophotometer';
      report.peristalticPump.title = 'Peristaltic Pump';
      report.rotatingShakingMixer.title = 'Rotating Shaking Mixer';
      report.dessicator.title = 'Dessicator';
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
              Equipment Inspection Report for Humic Acid 1.5% Granular Fertilizer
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
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipHumicAcid15PercentGranularReport.rotaryShaker" title="Rotary Shaker" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipHumicAcid15PercentGranularReport.pHMeter" title="pH Meter" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipHumicAcid15PercentGranularReport.hotAirOven" title="Hot Air Oven" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipHumicAcid15PercentGranularReport.analyticalBalance" title="Analytical Balance" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipHumicAcid15PercentGranularReport.rotaryEvaporatorOrHotAirOvenOrHotPlate" title="Rotary Evaporator / Hot Air Oven / Hot Plate" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipHumicAcid15PercentGranularReport.magneticStirrerWithTemperatureControl" title="Magnetic Stirrer with Temperature Control" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipHumicAcid15PercentGranularReport.whatmanGrade934AHRTUGlassMicrofiberFilters" title="Whatman Grade 934-AH RTU Glass Microfiber Filters" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipHumicAcid15PercentGranularReport.muffleFurnace" title="Muffle Furnace" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipHumicAcid15PercentGranularReport.dryingOven" title="Drying Oven" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipHumicAcid15PercentGranularReport.highSpeedCentrifuge" title="High Speed Centrifuge" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipHumicAcid15PercentGranularReport.spectrophotometer" title="Spectrophotometer" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipHumicAcid15PercentGranularReport.peristalticPump" title="Peristaltic Pump" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipHumicAcid15PercentGranularReport.rotatingShakingMixer" title="Rotating Shaking Mixer" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipHumicAcid15PercentGranularReport.dessicator" title="Dessicator" />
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

export default A2HumicAcid15PercentGranularFertilizers;
