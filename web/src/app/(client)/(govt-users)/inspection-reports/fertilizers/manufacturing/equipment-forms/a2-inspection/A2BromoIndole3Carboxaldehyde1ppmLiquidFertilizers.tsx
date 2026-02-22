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
import { A2BromoIndole3Carboxaldehyde1ppmLiquidFertilizersSchema } from "@/sharedvalidation/insepection-reports-schema";
import { ConfirmDialog } from '@/components/shared/models/ConfirmDialog';

interface InspectionBlockProps {
  applicationData: ApplicationStatus;
  onNext: (data: Partial<FertilizerFandA2InspectionReport>) => void;
  onPrevious: () => void;
}

const A2BromoIndole3Carboxaldehyde1ppmLiquidFertilizers: FC<InspectionBlockProps> = ({
  applicationData,
  onNext,
}) => {
  const equipData = (
    applicationData?.verificationData as FertilizerFandA2InspectionReport
  )?.equipmentInspectionReport?.equip2BromoIndole3Carboxaldehyde1ppmLiquidReport;

  const _defaultValues: Partial<FertilizerFandA2InspectionReport> = {
    equipmentInspectionReport: {
      equip2BromoIndole3Carboxaldehyde1ppmLiquidReport: {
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
        magneticStirrerWithTemperatureControl: {
          numberOfEquip: equipData?.magneticStirrerWithTemperatureControl?.numberOfEquip ?? undefined,
          workingCondition: equipData?.magneticStirrerWithTemperatureControl?.workingCondition ?? undefined,
        },
        constantTemperatureWaterBath: {
          numberOfEquip: equipData?.constantTemperatureWaterBath?.numberOfEquip ?? undefined,
          workingCondition: equipData?.constantTemperatureWaterBath?.workingCondition ?? undefined,
        },
        whatmanGrade934AHGlassMicrofiberFilters: {
          numberOfEquip: equipData?.whatmanGrade934AHGlassMicrofiberFilters?.numberOfEquip ?? undefined,
          workingCondition: equipData?.whatmanGrade934AHGlassMicrofiberFilters?.workingCondition ?? undefined,
        },
        muffleFurnace: {
          numberOfEquip: equipData?.muffleFurnace?.numberOfEquip ?? undefined,
          workingCondition: equipData?.muffleFurnace?.workingCondition ?? undefined,
        },
        hplcUVSystem: {
          numberOfEquip: equipData?.hplcUVSystem?.numberOfEquip ?? undefined,
          workingCondition: equipData?.hplcUVSystem?.workingCondition ?? undefined,
        },
        syringeFilter045um: {
          numberOfEquip: equipData?.syringeFilter045um?.numberOfEquip ?? undefined,
          workingCondition: equipData?.syringeFilter045um?.workingCondition ?? undefined,
        },
      },
    },
  };

  const form = useForm<FertilizerFandA2InspectionReport>({
    resolver: zodResolver(A2BromoIndole3Carboxaldehyde1ppmLiquidFertilizersSchema as any),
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
    const report = data.equipmentInspectionReport?.equip2BromoIndole3Carboxaldehyde1ppmLiquidReport;

    if (report) {
      report.rotaryShaker.title = "Rotary Shaker";
      report.pHMeter.title = "pH Meter";
      report.pycnometer.title = "Pycnometer";
      report.analyticalBalance.title = "Analytical Balance";
      report.rotaryEvaporatorOrHotAirOvenOrHotPlate.title = "Rotary evaporator or hot air oven or hot plate";
      report.magneticStirrerWithTemperatureControl.title = "Magnetic stirrer with temperature control";
      report.constantTemperatureWaterBath.title = "Constant temperature water bath";
      report.whatmanGrade934AHGlassMicrofiberFilters.title = "Whatman grade 934-AH rtu glass microfiber filters";
      report.muffleFurnace.title = "Muffle Furnace";
      report.hplcUVSystem.title = "HPLC-UV System";
      report.syringeFilter045um.title = "0.45 µ syringe filter";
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
            Equipment Inspection Report for 2-Bromoindole-3-Carboxaldehyde (1 ppm) Liquid Fertilizer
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
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equip2BromoIndole3Carboxaldehyde1ppmLiquidReport.rotaryShaker" title="Rotary Shaker" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equip2BromoIndole3Carboxaldehyde1ppmLiquidReport.pHMeter" title="pH Meter" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equip2BromoIndole3Carboxaldehyde1ppmLiquidReport.pycnometer" title="Pycnometer" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equip2BromoIndole3Carboxaldehyde1ppmLiquidReport.analyticalBalance" title="Analytical Balance" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equip2BromoIndole3Carboxaldehyde1ppmLiquidReport.rotaryEvaporatorOrHotAirOvenOrHotPlate" title="Rotary evaporator or hot air oven or hot plate" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equip2BromoIndole3Carboxaldehyde1ppmLiquidReport.magneticStirrerWithTemperatureControl" title="Magnetic stirrer with temperature control" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equip2BromoIndole3Carboxaldehyde1ppmLiquidReport.constantTemperatureWaterBath" title="Constant temperature water bath" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equip2BromoIndole3Carboxaldehyde1ppmLiquidReport.whatmanGrade934AHGlassMicrofiberFilters" title="Whatman grade 934-AH rtu glass microfiber filters" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equip2BromoIndole3Carboxaldehyde1ppmLiquidReport.muffleFurnace" title="Muffle Furnace" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equip2BromoIndole3Carboxaldehyde1ppmLiquidReport.hplcUVSystem" title="HPLC-UV System" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equip2BromoIndole3Carboxaldehyde1ppmLiquidReport.syringeFilter045um" title="0.45 µ syringe filter" />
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

export default A2BromoIndole3Carboxaldehyde1ppmLiquidFertilizers;
