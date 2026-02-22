import { FC, useEffect, useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { ChevronRight } from 'lucide-react';
import { Text } from '@/components/ui/typography';
import { ApplicationStatus } from '@/sharedinterfaces/applicationStatus/applicationStatus.interface';
import { FertilizerFandA2InspectionReport } from '@/sharedinterfaces/fertilizers/reports/fertilizerInspectionReport.interface';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { EquipmentCardData } from '../shared/EquipmentCardData';
import { A2LipaseSaccharomycesCerevisiaePowderSchema } from '@/sharedvalidation/insepection-reports-schema';
import { ConfirmDialog } from '@/components/shared/models/ConfirmDialog';

interface InspectionBlockProps {
  applicationData: ApplicationStatus;
  onNext: (data: Partial<FertilizerFandA2InspectionReport>) => void;
  onPrevious: () => void;
}

const A2LipaseSaccharomycesCerevisiaeFertilizers: FC<InspectionBlockProps> = ({ applicationData, onNext }) => {
  const equipData =
    (applicationData?.verificationData as FertilizerFandA2InspectionReport)?.equipmentInspectionReport
      ?.equipLipaseSaccharomycesCerevisiaePowderReport;

  const _defaultValues: Partial<FertilizerFandA2InspectionReport> = {
    equipmentInspectionReport: {
      equipLipaseSaccharomycesCerevisiaePowderReport: {
        rotaryShaker: { numberOfEquip: equipData?.rotaryShaker?.numberOfEquip, workingCondition: equipData?.rotaryShaker?.workingCondition },
        pHMeter: { numberOfEquip: equipData?.pHMeter?.numberOfEquip, workingCondition: equipData?.pHMeter?.workingCondition },
        hotAirOven: { numberOfEquip: equipData?.hotAirOven?.numberOfEquip, workingCondition: equipData?.hotAirOven?.workingCondition },
        spectrophotometer: { numberOfEquip: equipData?.spectrophotometer?.numberOfEquip, workingCondition: equipData?.spectrophotometer?.workingCondition },
        fumeHood: { numberOfEquip: equipData?.fumeHood?.numberOfEquip, workingCondition: equipData?.fumeHood?.workingCondition },
        analyticalBalance: { numberOfEquip: equipData?.analyticalBalance?.numberOfEquip, workingCondition: equipData?.analyticalBalance?.workingCondition },
        waterBath: { numberOfEquip: equipData?.waterBath?.numberOfEquip, workingCondition: equipData?.waterBath?.workingCondition },
        automaticPipettes: { numberOfEquip: equipData?.automaticPipettes?.numberOfEquip, workingCondition: equipData?.automaticPipettes?.workingCondition },
        timer: { numberOfEquip: equipData?.timer?.numberOfEquip, workingCondition: equipData?.timer?.workingCondition },
        magneticStirrer: { numberOfEquip: equipData?.magneticStirrer?.numberOfEquip, workingCondition: equipData?.magneticStirrer?.workingCondition },
        pHStatTitrationSystem: { numberOfEquip: equipData?.pHStatTitrationSystem?.numberOfEquip, workingCondition: equipData?.pHStatTitrationSystem?.workingCondition },
        pHElectrode: { numberOfEquip: equipData?.pHElectrode?.numberOfEquip, workingCondition: equipData?.pHElectrode?.workingCondition },
      },
    },
  };

  const form = useForm<FertilizerFandA2InspectionReport>({
    resolver: zodResolver(A2LipaseSaccharomycesCerevisiaePowderSchema as any),
    mode: 'all',
    defaultValues: _defaultValues,
  });

  const { control, reset, formState: { isValid } } = form;

  useEffect(() => {
    reset(_defaultValues);
  }, [applicationData, reset]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitData, setSubmitData] = useState<Partial<FertilizerFandA2InspectionReport> | undefined>(undefined)

  const onSubmit = (data: Partial<FertilizerFandA2InspectionReport>) => {
    const report = data.equipmentInspectionReport?.equipLipaseSaccharomycesCerevisiaePowderReport;

    if (report) {
      report.rotaryShaker.title = 'Rotary Shaker';
      report.pHMeter.title = 'pH Meter';
      report.hotAirOven.title = 'Hot air oven';
      report.spectrophotometer.title = 'Spectrophotometer';
      report.fumeHood.title = 'Fume hood';
      report.analyticalBalance.title = 'Analytical Balance';
      report.waterBath.title = 'Water Bath';
      report.automaticPipettes.title = 'Automatic Pipettes';
      report.timer.title = 'Timer';
      report.magneticStirrer.title = 'Magnetic Stirrer';
      report.pHStatTitrationSystem.title = 'pH Stat Titration system (para 23.1) (page 87 in Gazette)';
      report.pHElectrode.title = 'pH electrode';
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
          <Text className="text-2xl font-semibold text-olms-primary-dark-blue mt-5 mb-3">
            Equipment Inspection Report for Lipase (Saccharomyces cerevisiae) Powder Fertilizer
          </Text>

          <Text className="mt-4 text-2xl font-semibold text-olms-primary-dark-blue mt-5 mb-3">
            List Of The Equipment Required
            <span className="text-olms-secondary-red"> *</span>
          </Text>

          <div className="w-full rounded-lg border border-[#2F4859] bg-white pl-3 pr-3 opacity-100">
            <Accordion type="single" collapsible defaultValue="item-1">
              <AccordionItem value="item-1">
                <AccordionTrigger>
                  <Text className="text-md font-semibold text-[#0B5F72]">Equipments</Text>
                </AccordionTrigger>
                <AccordionContent>
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipLipaseSaccharomycesCerevisiaePowderReport.rotaryShaker" title="Rotary Shaker" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipLipaseSaccharomycesCerevisiaePowderReport.pHMeter" title="pH Meter" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipLipaseSaccharomycesCerevisiaePowderReport.hotAirOven" title="Hot air oven" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipLipaseSaccharomycesCerevisiaePowderReport.spectrophotometer" title="Spectrophotometer" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipLipaseSaccharomycesCerevisiaePowderReport.fumeHood" title="Fume hood" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipLipaseSaccharomycesCerevisiaePowderReport.analyticalBalance" title="Analytical Balance" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipLipaseSaccharomycesCerevisiaePowderReport.waterBath" title="Water Bath" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipLipaseSaccharomycesCerevisiaePowderReport.automaticPipettes" title="Automatic Pipettes" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipLipaseSaccharomycesCerevisiaePowderReport.timer" title="Timer" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipLipaseSaccharomycesCerevisiaePowderReport.magneticStirrer" title="Magnetic Stirrer" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipLipaseSaccharomycesCerevisiaePowderReport.pHStatTitrationSystem" title="pH Stat Titration system (para 23.1) (page 87 in Gazette)" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipLipaseSaccharomycesCerevisiaePowderReport.pHElectrode" title="pH electrode" />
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

export default A2LipaseSaccharomycesCerevisiaeFertilizers;
