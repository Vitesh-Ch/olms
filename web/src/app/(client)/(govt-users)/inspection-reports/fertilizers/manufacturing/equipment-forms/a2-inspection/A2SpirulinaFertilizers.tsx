import { FC, useEffect, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { ChevronRight } from "lucide-react";
import { Text } from "@/components/ui/typography";
import { ApplicationStatus } from "@/sharedinterfaces/applicationStatus/applicationStatus.interface";
import { FertilizerFandA2InspectionReport } from "@/sharedinterfaces/fertilizers/reports/fertilizerInspectionReport.interface";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { EquipmentCardData } from "../shared/EquipmentCardData";
import { A2SpirulinaFertilizersSchema } from "@/sharedvalidation/insepection-reports-schema";
import { ConfirmDialog } from '@/components/shared/models/ConfirmDialog';

interface InspectionBlockProps {
  applicationData: ApplicationStatus;
  onNext: (data: Partial<FertilizerFandA2InspectionReport>) => void;
  onPrevious: () => void;
}

const A2SpirulinaFertilizers: FC<InspectionBlockProps> = ({
  applicationData,
  onNext,
}) => {
  const equipData = (
    applicationData?.verificationData as FertilizerFandA2InspectionReport
  )?.equipmentInspectionReport?.equipSpirulina10PercentLiquidReport;

  const _defaultValues: Partial<FertilizerFandA2InspectionReport> = {
    equipmentInspectionReport: {
      equipSpirulina10PercentLiquidReport: {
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
        analyticalBalance: {
          numberOfEquip: equipData?.analyticalBalance?.numberOfEquip ?? undefined,
          workingCondition: equipData?.analyticalBalance?.workingCondition ?? undefined,
        },
        rotaryEvaporatorOrHotAirOvenOrHotPlate: {
          numberOfEquip: equipData?.rotaryEvaporatorOrHotAirOvenOrHotPlate?.numberOfEquip ?? undefined,
          workingCondition: equipData?.rotaryEvaporatorOrHotAirOvenOrHotPlate?.workingCondition ?? undefined,
        },
        magneticStirrerWithTempControl: {
          numberOfEquip: equipData?.magneticStirrerWithTempControl?.numberOfEquip ?? undefined,
          workingCondition: equipData?.magneticStirrerWithTempControl?.workingCondition ?? undefined,
        },
        constantTempWaterBath: {
          numberOfEquip: equipData?.constantTempWaterBath?.numberOfEquip ?? undefined,
          workingCondition: equipData?.constantTempWaterBath?.workingCondition ?? undefined,
        },
        whatman934AHFilter: {
          numberOfEquip: equipData?.whatman934AHFilter?.numberOfEquip ?? undefined,
          workingCondition: equipData?.whatman934AHFilter?.workingCondition ?? undefined,
        },
        waterBath: {
          numberOfEquip: equipData?.waterBath?.numberOfEquip ?? undefined,
          workingCondition: equipData?.waterBath?.workingCondition ?? undefined,
        },
        spectrophotometer: {
          numberOfEquip: equipData?.spectrophotometer?.numberOfEquip ?? undefined,
          workingCondition: equipData?.spectrophotometer?.workingCondition ?? undefined,
        },
        automaticPipetters: {
          numberOfEquip: equipData?.automaticPipetters?.numberOfEquip ?? undefined,
          workingCondition: equipData?.automaticPipetters?.workingCondition ?? undefined,
        },
        timer: {
          numberOfEquip: equipData?.timer?.numberOfEquip ?? undefined,
          workingCondition: equipData?.timer?.workingCondition ?? undefined,
        },
      },
    },
  };

  const form = useForm<FertilizerFandA2InspectionReport>({
    resolver: zodResolver(A2SpirulinaFertilizersSchema as any),
    mode: "all",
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
    const report = data.equipmentInspectionReport?.equipSpirulina10PercentLiquidReport;

    if (report) {
      report.rotaryShaker.title = "Rotary Shaker";
      report.pHMeter.title = "pH Meter";
      report.pycnometer.title = "Pycnometer";
      report.analyticalBalance.title = "Analytical Balance";
      report.rotaryEvaporatorOrHotAirOvenOrHotPlate.title = "Rotary evaporator / Hot air oven / Hot plate";
      report.magneticStirrerWithTempControl.title = "Magnetic stirrer with temperature control";
      report.constantTempWaterBath.title = "Constant temperature water bath";
      report.whatman934AHFilter.title = "Whatman grade 934-AH rtu glass microfiber filters";
      report.waterBath.title = "Water Bath";
      report.spectrophotometer.title = "Spectrophotometer";
      report.automaticPipetters.title = "Automatic Pipetters";
      report.timer.title = "Timer";
    }

    setSubmitData(data);
    setIsModalOpen(true);
  };

  const onError = (error: unknown) => {
    console.log("error", error);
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
            Equipment Inspection Report for Spirulina 10% Liquid Fertilizer
          </Text>

          <Text className="mt-4 text-2xl font-semibold text-olms-primary-dark-blue mt-5 mb-3">
            List Of The Equipment Required
            <span className="text-olms-secondary-red"> *</span>
          </Text>

          <div className="w-full rounded-lg border border-[#2F4859] bg-white pl-3 pr-3 opacity-100">
            <Accordion type="single" collapsible defaultValue="item-1">
              <AccordionItem value="item-1">
                <AccordionTrigger>
                  <Text className="text-md font-semibold text-[#0B5F72]">
                    Equipments
                  </Text>
                </AccordionTrigger>
                <AccordionContent>
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipSpirulina10PercentLiquidReport.rotaryShaker" title="Rotary Shaker" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipSpirulina10PercentLiquidReport.pHMeter" title="pH Meter" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipSpirulina10PercentLiquidReport.pycnometer" title="Pycnometer" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipSpirulina10PercentLiquidReport.analyticalBalance" title="Analytical Balance" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipSpirulina10PercentLiquidReport.rotaryEvaporatorOrHotAirOvenOrHotPlate" title="Rotary evaporator / Hot air oven / Hot plate" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipSpirulina10PercentLiquidReport.magneticStirrerWithTempControl" title="Magnetic stirrer with temperature control" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipSpirulina10PercentLiquidReport.constantTempWaterBath" title="Constant temperature water bath" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipSpirulina10PercentLiquidReport.whatman934AHFilter" title="Whatman grade 934-AH rtu glass microfiber filters" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipSpirulina10PercentLiquidReport.waterBath" title="Water Bath" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipSpirulina10PercentLiquidReport.spectrophotometer" title="Spectrophotometer" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipSpirulina10PercentLiquidReport.automaticPipetters" title="Automatic Pipetters" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipSpirulina10PercentLiquidReport.timer" title="Timer" />
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        </div>

        <div className="flex flex-row items-center justify-end">
          <Button
            type="submit"
            className="mt-7 h-14 w-48 rounded-md bg-olms-linear-gradient px-4 py-4 text-xl text-white hover:opacity-90 focus:outline-none"
            style={{ backgroundColor: isValid ? "#4BBA5C" : "#D9534F" }}
          >
            <span className="flex-grow text-center">Next</span>
            <ChevronRight style={{ width: "30px", height: "30px" }} />
          </Button>
        </div>
      </form>
    </FormProvider>
  );
};

export default A2SpirulinaFertilizers;
