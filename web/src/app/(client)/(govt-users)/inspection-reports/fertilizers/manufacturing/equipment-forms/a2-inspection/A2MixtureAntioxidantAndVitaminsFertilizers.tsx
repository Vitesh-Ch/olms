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
import { ConfirmDialog } from '@/components/shared/models/ConfirmDialog';
import { A2MixtureAntioxidantAndVitaminsSchema } from "@/sharedvalidation/insepection-reports-schema";

interface InspectionBlockProps {
  applicationData: ApplicationStatus;
  onNext: (data: Partial<FertilizerFandA2InspectionReport>) => void;
  onPrevious: () => void;
}

const A2MixtureAntioxidantAndVitaminsFertilizers: FC<InspectionBlockProps> = ({
  applicationData,
  onNext,
}) => {
  const equipData = (
    applicationData?.verificationData as FertilizerFandA2InspectionReport
  )?.equipmentInspectionReport?.equipMixtureAntioxidantAndVitaminsPowderReport;

  const _defaultValues: Partial<FertilizerFandA2InspectionReport> = {
    equipmentInspectionReport: {
      equipMixtureAntioxidantAndVitaminsPowderReport: {
        rotaryShaker: { numberOfEquip: equipData?.rotaryShaker?.numberOfEquip, workingCondition: equipData?.rotaryShaker?.workingCondition },
        pHMeter: { numberOfEquip: equipData?.pHMeter?.numberOfEquip, workingCondition: equipData?.pHMeter?.workingCondition },
        hotAirOven: { numberOfEquip: equipData?.hotAirOven?.numberOfEquip, workingCondition: equipData?.hotAirOven?.workingCondition },
        analyticalBalance: { numberOfEquip: equipData?.analyticalBalance?.numberOfEquip, workingCondition: equipData?.analyticalBalance?.workingCondition },
        rotaryEvaporatorOrHotAirOvenOrHotPlate: { numberOfEquip: equipData?.rotaryEvaporatorOrHotAirOvenOrHotPlate?.numberOfEquip, workingCondition: equipData?.rotaryEvaporatorOrHotAirOvenOrHotPlate?.workingCondition },
        magneticStirrerWithTempControl: { numberOfEquip: equipData?.magneticStirrerWithTempControl?.numberOfEquip, workingCondition: equipData?.magneticStirrerWithTempControl?.workingCondition },
        constantTempWaterBath: { numberOfEquip: equipData?.constantTempWaterBath?.numberOfEquip, workingCondition: equipData?.constantTempWaterBath?.workingCondition },
        whatman934AHFilter: { numberOfEquip: equipData?.whatman934AHFilter?.numberOfEquip, workingCondition: equipData?.whatman934AHFilter?.workingCondition },
        muffleFurnace: { numberOfEquip: equipData?.muffleFurnace?.numberOfEquip, workingCondition: equipData?.muffleFurnace?.workingCondition },
        chromatographyColumnC18_250x4_6mm_5u: { numberOfEquip: equipData?.chromatographyColumnC18_250x4_6mm_5u?.numberOfEquip, workingCondition: equipData?.chromatographyColumnC18_250x4_6mm_5u?.workingCondition },
        uvDetector: { numberOfEquip: equipData?.uvDetector?.numberOfEquip, workingCondition: equipData?.uvDetector?.workingCondition },
        syringeFilter022: { numberOfEquip: equipData?.syringeFilter022?.numberOfEquip, workingCondition: equipData?.syringeFilter022?.workingCondition },
        reversePhaseLC18Column: { numberOfEquip: equipData?.reversePhaseLC18Column?.numberOfEquip, workingCondition: equipData?.reversePhaseLC18Column?.workingCondition },
        sonicator: { numberOfEquip: equipData?.sonicator?.numberOfEquip, workingCondition: equipData?.sonicator?.workingCondition },
        vacuumFiltrationAssembly: { numberOfEquip: equipData?.vacuumFiltrationAssembly?.numberOfEquip, workingCondition: equipData?.vacuumFiltrationAssembly?.workingCondition },
        micropipettes: { numberOfEquip: equipData?.micropipettes?.numberOfEquip, workingCondition: equipData?.micropipettes?.workingCondition },
      },
    },
  };

  const form = useForm<FertilizerFandA2InspectionReport>({
    resolver: zodResolver(A2MixtureAntioxidantAndVitaminsSchema as any),
    mode: "all",
    defaultValues: _defaultValues,
  });

  const { control, reset, formState: { isValid } } = form;

  useEffect(() => {
    reset(_defaultValues);
  }, [applicationData, reset]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitData, setSubmitData] = useState<Partial<FertilizerFandA2InspectionReport> | undefined>(undefined)

  const onSubmit = (data: Partial<FertilizerFandA2InspectionReport>) => {
    const report = data.equipmentInspectionReport?.equipMixtureAntioxidantAndVitaminsPowderReport;

    if (report) {
      report.rotaryShaker.title = "Rotary Shaker";
      report.pHMeter.title = "pH Meter";
      report.hotAirOven.title = "Hot Air Oven";
      report.analyticalBalance.title = "Analytical Balance";
      report.rotaryEvaporatorOrHotAirOvenOrHotPlate.title = "Rotary evaporator or hot air oven or hot plate";
      report.magneticStirrerWithTempControl.title = "Magnetic stirrer with temperature control";
      report.constantTempWaterBath.title = "Constant temperature water bath";
      report.whatman934AHFilter.title = "Whatman grade 934-AH rtu glass microfiber filters";
      report.muffleFurnace.title = "Muffle Furnace";
      report.chromatographyColumnC18_250x4_6mm_5u.title = "Chromatography column: C18 (250 mm x 4.6 mm); 5µ";
      report.uvDetector.title = "UV detector";
      report.syringeFilter022.title = "0.22 µ syringe filter";
      report.reversePhaseLC18Column.title = "Reverse Phase LC18 Column";
      report.sonicator.title = "Sonicator";
      report.vacuumFiltrationAssembly.title = "Vacuum Filtration Assembly";
      report.micropipettes.title = "Micropipettes";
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
            Equipment Inspection Report for Antioxidant and Vitamins Fertilizer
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
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipMixtureAntioxidantAndVitaminsPowderReport.rotaryShaker" title="Rotary Shaker" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipMixtureAntioxidantAndVitaminsPowderReport.pHMeter" title="pH Meter" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipMixtureAntioxidantAndVitaminsPowderReport.hotAirOven" title="Hot Air Oven" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipMixtureAntioxidantAndVitaminsPowderReport.analyticalBalance" title="Analytical Balance" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipMixtureAntioxidantAndVitaminsPowderReport.rotaryEvaporatorOrHotAirOvenOrHotPlate" title="Rotary evaporator or hot air oven or hot plate" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipMixtureAntioxidantAndVitaminsPowderReport.magneticStirrerWithTempControl" title="Magnetic stirrer with temperature control" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipMixtureAntioxidantAndVitaminsPowderReport.constantTempWaterBath" title="Constant temperature water bath" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipMixtureAntioxidantAndVitaminsPowderReport.whatman934AHFilter" title="Whatman grade 934-AH rtu glass microfiber filters" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipMixtureAntioxidantAndVitaminsPowderReport.muffleFurnace" title="Muffle Furnace" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipMixtureAntioxidantAndVitaminsPowderReport.chromatographyColumnC18_250x4_6mm_5u" title="Chromatography column: C18 (250 mm x 4.6 mm); 5µ" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipMixtureAntioxidantAndVitaminsPowderReport.uvDetector" title="UV detector" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipMixtureAntioxidantAndVitaminsPowderReport.syringeFilter022" title="0.22 µ syringe filter" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipMixtureAntioxidantAndVitaminsPowderReport.reversePhaseLC18Column" title="Reverse Phase LC18 Column" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipMixtureAntioxidantAndVitaminsPowderReport.sonicator" title="Sonicator" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipMixtureAntioxidantAndVitaminsPowderReport.vacuumFiltrationAssembly" title="Vacuum Filtration Assembly" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipMixtureAntioxidantAndVitaminsPowderReport.micropipettes" title="Micropipettes" />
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

export default A2MixtureAntioxidantAndVitaminsFertilizers;
