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
import { A2HumicAcidAndFulvicAcidFertilizersSchema } from '@/sharedvalidation/insepection-reports-schema';
import { ConfirmDialog } from '@/components/shared/models/ConfirmDialog';

interface InspectionBlockProps {
  applicationData: ApplicationStatus;
  onNext: (data: Partial<FertilizerFandA2InspectionReport>) => void;
  onPrevious: () => void;
}

const A2HumicAcidAndFulvicAcidFertilizers: FC<InspectionBlockProps> = ({
  applicationData,
  onNext,
  onPrevious,
}) => {
  const equipData =
    (applicationData?.verificationData as FertilizerFandA2InspectionReport)
      ?.equipmentInspectionReport?.equipHumicAcidAndFulvicAcid2505PercentLiquidReport;

  const _defaultValues: Partial<FertilizerFandA2InspectionReport> = {
    equipmentInspectionReport: {
      equipHumicAcidAndFulvicAcid2505PercentLiquidReport: {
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
        rotaryEvaporator: {
          numberOfEquip: equipData?.rotaryEvaporator?.numberOfEquip ?? undefined,
          workingCondition: equipData?.rotaryEvaporator?.workingCondition ?? undefined,
        },
        magneticStirrer: {
          numberOfEquip: equipData?.magneticStirrer?.numberOfEquip ?? undefined,
          workingCondition: equipData?.magneticStirrer?.workingCondition ?? undefined,
        },
        waterBath: {
          numberOfEquip: equipData?.waterBath?.numberOfEquip ?? undefined,
          workingCondition: equipData?.waterBath?.workingCondition ?? undefined,
        },
        whatmanGrade934AHRTUGlassMicrofiberFilters: {
          numberOfEquip: equipData?.whatmanGrade934AHRTUGlassMicrofiberFilters?.numberOfEquip ?? undefined,
          workingCondition: equipData?.whatmanGrade934AHRTUGlassMicrofiberFilters?.workingCondition ?? undefined,
        },
        muffleFurnace: {
          numberOfEquip: equipData?.muffleFurnace?.numberOfEquip ?? undefined,
          workingCondition: equipData?.muffleFurnace?.workingCondition ?? undefined,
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
    resolver: zodResolver(A2HumicAcidAndFulvicAcidFertilizersSchema as any),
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
      data.equipmentInspectionReport?.equipHumicAcidAndFulvicAcid2505PercentLiquidReport;

    if (report) {
      report.rotaryShaker.title = 'Rotary Shaker';
      report.pHMeter.title = 'pH Meter';
      report.hotAirOven.title = 'Hot air oven';
      report.analyticalBalance.title = 'Analytical Balance';
      report.rotaryEvaporator.title = 'Rotary evaporator or hot air oven or hot plate';
      report.magneticStirrer.title = 'Magnetic stirrer with temperature control';
      report.waterBath.title = 'Constant temperature water bath';
      report.whatmanGrade934AHRTUGlassMicrofiberFilters.title = 'Whatman grade 934-AH rtu glass microfiber filters';
      report.muffleFurnace.title = 'Muffle Furnace';
      report.highSpeedCentrifuge.title = 'High Speed Centrifuge';
      report.spectrophotometer.title = 'Spectrophotometer';
      report.peristalticPump.title = 'Peristaltic pump';
      report.rotatingShakingMixer.title = 'Rotating Shaking mixer';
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
              Equipment Inspection Report for Humic Acid + Fulvic Acid 25.05% Liquid Fertilizer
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
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipHumicAcidAndFulvicAcid2505PercentLiquidReport.rotaryShaker" title="Rotary Shaker" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipHumicAcidAndFulvicAcid2505PercentLiquidReport.pHMeter" title="pH Meter" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipHumicAcidAndFulvicAcid2505PercentLiquidReport.hotAirOven" title="Hot Air Oven" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipHumicAcidAndFulvicAcid2505PercentLiquidReport.analyticalBalance" title="Analytical Balance" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipHumicAcidAndFulvicAcid2505PercentLiquidReport.rotaryEvaporator" title="Rotary evaporator or hot air oven or hot plate" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipHumicAcidAndFulvicAcid2505PercentLiquidReport.magneticStirrer" title="Magnetic stirrer with temperature control" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipHumicAcidAndFulvicAcid2505PercentLiquidReport.waterBath" title="Constant temperature water bath" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipHumicAcidAndFulvicAcid2505PercentLiquidReport.whatmanGrade934AHRTUGlassMicrofiberFilters" title="Whatman grade 934-AH rtu glass microfiber filters" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipHumicAcidAndFulvicAcid2505PercentLiquidReport.muffleFurnace" title="Muffle Furnace" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipHumicAcidAndFulvicAcid2505PercentLiquidReport.highSpeedCentrifuge" title="High Speed Centrifuge" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipHumicAcidAndFulvicAcid2505PercentLiquidReport.spectrophotometer" title="Spectrophotometer" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipHumicAcidAndFulvicAcid2505PercentLiquidReport.peristalticPump" title="Peristaltic pump" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipHumicAcidAndFulvicAcid2505PercentLiquidReport.rotatingShakingMixer" title="Rotating Shaking mixer" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipHumicAcidAndFulvicAcid2505PercentLiquidReport.dessicator" title="Dessicator" />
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

export default A2HumicAcidAndFulvicAcidFertilizers;
