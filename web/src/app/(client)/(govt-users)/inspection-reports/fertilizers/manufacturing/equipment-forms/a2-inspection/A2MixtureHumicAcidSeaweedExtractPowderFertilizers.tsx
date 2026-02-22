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
import { A2MixtureHumicAcidSeaweedExtractPowderSchema } from "@/sharedvalidation/insepection-reports-schema";
import { ConfirmDialog } from '@/components/shared/models/ConfirmDialog';

interface InspectionBlockProps {
  applicationData: ApplicationStatus;
  onNext: (data: Partial<FertilizerFandA2InspectionReport>) => void;
  onPrevious: () => void;
}

const A2MixtureHumicAcidSeaweedExtractPowderFertilizers: FC<InspectionBlockProps> = ({
  applicationData,
  onNext,
}) => {
  const equipData = (
    applicationData?.verificationData as FertilizerFandA2InspectionReport
  )?.equipmentInspectionReport?.equipMixtureHumicAcidSeaweedExtractPowderReport;

  const _defaultValues: Partial<FertilizerFandA2InspectionReport> = {
    equipmentInspectionReport: {
      equipMixtureHumicAcidSeaweedExtractPowderReport: {
        rotaryShaker: { numberOfEquip: equipData?.rotaryShaker?.numberOfEquip, workingCondition: equipData?.rotaryShaker?.workingCondition },
        pHMeter: { numberOfEquip: equipData?.pHMeter?.numberOfEquip, workingCondition: equipData?.pHMeter?.workingCondition },
        hotAirOven: { numberOfEquip: equipData?.hotAirOven?.numberOfEquip, workingCondition: equipData?.hotAirOven?.workingCondition },
        analyticalBalance: { numberOfEquip: equipData?.analyticalBalance?.numberOfEquip, workingCondition: equipData?.analyticalBalance?.workingCondition },
        rotaryEvaporatorOrHotAirOvenOrHotPlate: { numberOfEquip: equipData?.rotaryEvaporatorOrHotAirOvenOrHotPlate?.numberOfEquip, workingCondition: equipData?.rotaryEvaporatorOrHotAirOvenOrHotPlate?.workingCondition },
        magneticStirrerWithTempControl: { numberOfEquip: equipData?.magneticStirrerWithTempControl?.numberOfEquip, workingCondition: equipData?.magneticStirrerWithTempControl?.workingCondition },
        constantTempWaterBath: { numberOfEquip: equipData?.constantTempWaterBath?.numberOfEquip, workingCondition: equipData?.constantTempWaterBath?.workingCondition },
        whatman934AHFilter: { numberOfEquip: equipData?.whatman934AHFilter?.numberOfEquip, workingCondition: equipData?.whatman934AHFilter?.workingCondition },
        muffleFurnace: { numberOfEquip: equipData?.muffleFurnace?.numberOfEquip, workingCondition: equipData?.muffleFurnace?.workingCondition },
        hplcRIDSystem: { numberOfEquip: equipData?.hplcRIDSystem?.numberOfEquip, workingCondition: equipData?.hplcRIDSystem?.workingCondition },
        analyticalBalance2: { numberOfEquip: equipData?.analyticalBalance2?.numberOfEquip, workingCondition: equipData?.analyticalBalance2?.workingCondition },
        highSpeedCentrifuge: { numberOfEquip: equipData?.highSpeedCentrifuge?.numberOfEquip, workingCondition: equipData?.highSpeedCentrifuge?.workingCondition },
        syringeFilter045: { numberOfEquip: equipData?.syringeFilter045?.numberOfEquip, workingCondition: equipData?.syringeFilter045?.workingCondition },
        spectrophotometer: { numberOfEquip: equipData?.spectrophotometer?.numberOfEquip, workingCondition: equipData?.spectrophotometer?.workingCondition },
        peristalticPump: { numberOfEquip: equipData?.peristalticPump?.numberOfEquip, workingCondition: equipData?.peristalticPump?.workingCondition },
        rotatingShakingMixer: { numberOfEquip: equipData?.rotatingShakingMixer?.numberOfEquip, workingCondition: equipData?.rotatingShakingMixer?.workingCondition },
        dessicator: { numberOfEquip: equipData?.dessicator?.numberOfEquip, workingCondition: equipData?.dessicator?.workingCondition },
      },
    },
  };

  const form = useForm<FertilizerFandA2InspectionReport>({
    resolver: zodResolver(A2MixtureHumicAcidSeaweedExtractPowderSchema as any),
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
    const report = data.equipmentInspectionReport?.equipMixtureHumicAcidSeaweedExtractPowderReport;

    if (report) {
      report.rotaryShaker.title = "Rotary Shaker";
      report.pHMeter.title = "pH Meter";
      report.hotAirOven.title = "Hot air oven";
      report.analyticalBalance.title = "Analytical Balance";
      report.rotaryEvaporatorOrHotAirOvenOrHotPlate.title = "Rotary evaporator or hot air oven or hot plate";
      report.magneticStirrerWithTempControl.title = "Magnetic stirrer with temperature control";
      report.constantTempWaterBath.title = "Constant temperature water bath";
      report.whatman934AHFilter.title = "Whatman grade 934-AH rtu glass microfiber filters";
      report.muffleFurnace.title = "Muffle Furnace";
      report.hplcRIDSystem.title = "HPLC-RID System";
      report.analyticalBalance2.title = "Analytical Balance";
      report.highSpeedCentrifuge.title = "High Speed Centrifuge";
      report.syringeFilter045.title = "0.45 µ syringe filter";
      report.spectrophotometer.title = "Spectrophotometer";
      report.peristalticPump.title = "Peristaltic pump";
      report.rotatingShakingMixer.title = "Rotating Shaking mixer";
      report.dessicator.title = "Dessicator";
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
            Equipment Inspection Report for Humic Acid & Seaweed Extract Powder Fertilizer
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
  <EquipmentCardData control={control} name="equipmentInspectionReport.equipMixtureHumicAcidSeaweedExtractPowderReport.rotaryShaker" title="Rotary Shaker" />
  <EquipmentCardData control={control} name="equipmentInspectionReport.equipMixtureHumicAcidSeaweedExtractPowderReport.pHMeter" title="pH Meter" />
  <EquipmentCardData control={control} name="equipmentInspectionReport.equipMixtureHumicAcidSeaweedExtractPowderReport.hotAirOven" title="Hot Air Oven" />
  <EquipmentCardData control={control} name="equipmentInspectionReport.equipMixtureHumicAcidSeaweedExtractPowderReport.analyticalBalance" title="Analytical Balance" />
  <EquipmentCardData control={control} name="equipmentInspectionReport.equipMixtureHumicAcidSeaweedExtractPowderReport.rotaryEvaporatorOrHotAirOvenOrHotPlate" title="Rotary evaporator or hot air oven or hot plate" />
  <EquipmentCardData control={control} name="equipmentInspectionReport.equipMixtureHumicAcidSeaweedExtractPowderReport.magneticStirrerWithTempControl" title="Magnetic stirrer with temperature control" />
  <EquipmentCardData control={control} name="equipmentInspectionReport.equipMixtureHumicAcidSeaweedExtractPowderReport.constantTempWaterBath" title="Constant temperature water bath" />
  <EquipmentCardData control={control} name="equipmentInspectionReport.equipMixtureHumicAcidSeaweedExtractPowderReport.whatman934AHFilter" title="Whatman grade 934-AH rtu glass microfiber filters" />
  <EquipmentCardData control={control} name="equipmentInspectionReport.equipMixtureHumicAcidSeaweedExtractPowderReport.muffleFurnace" title="Muffle Furnace" />
  <EquipmentCardData control={control} name="equipmentInspectionReport.equipMixtureHumicAcidSeaweedExtractPowderReport.hplcRIDSystem" title="HPLC-RID System" />
  <EquipmentCardData control={control} name="equipmentInspectionReport.equipMixtureHumicAcidSeaweedExtractPowderReport.analyticalBalance2" title="Analytical Balance" />
  <EquipmentCardData control={control} name="equipmentInspectionReport.equipMixtureHumicAcidSeaweedExtractPowderReport.highSpeedCentrifuge" title="High Speed Centrifuge" />
  <EquipmentCardData control={control} name="equipmentInspectionReport.equipMixtureHumicAcidSeaweedExtractPowderReport.syringeFilter045" title="0.45 µ syringe filter" />
  <EquipmentCardData control={control} name="equipmentInspectionReport.equipMixtureHumicAcidSeaweedExtractPowderReport.spectrophotometer" title="Spectrophotometer" />
  <EquipmentCardData control={control} name="equipmentInspectionReport.equipMixtureHumicAcidSeaweedExtractPowderReport.peristalticPump" title="Peristaltic pump" />
  <EquipmentCardData control={control} name="equipmentInspectionReport.equipMixtureHumicAcidSeaweedExtractPowderReport.rotatingShakingMixer" title="Rotating Shaking mixer" />
  <EquipmentCardData control={control} name="equipmentInspectionReport.equipMixtureHumicAcidSeaweedExtractPowderReport.dessicator" title="Dessicator" />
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

export default A2MixtureHumicAcidSeaweedExtractPowderFertilizers;
