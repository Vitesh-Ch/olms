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
import { A2MixtureHumicAminoVitaminsBioChemicalsSchema } from "@/sharedvalidation/insepection-reports-schema";
import { ConfirmDialog } from '@/components/shared/models/ConfirmDialog';

interface InspectionBlockProps {
  applicationData: ApplicationStatus;
  onNext: (data: Partial<FertilizerFandA2InspectionReport>) => void;
  onPrevious: () => void;
}

const A2MixtureHumicAminoVitaminsBioChemicalsFertilizers: FC<InspectionBlockProps> = ({
  applicationData,
  onNext,
}) => {
  const equipData = (
    applicationData?.verificationData as FertilizerFandA2InspectionReport
  )?.equipmentInspectionReport?.equipMixtureHumicAminoVitaminsBioChemicalsPowderReport;

  const _defaultValues: Partial<FertilizerFandA2InspectionReport> = {
    equipmentInspectionReport: {
      equipMixtureHumicAminoVitaminsBioChemicalsPowderReport: {
        rotaryShaker: { numberOfEquip: equipData?.rotaryShaker?.numberOfEquip ?? undefined, workingCondition: equipData?.rotaryShaker?.workingCondition ?? undefined },
        pHMeter: { numberOfEquip: equipData?.pHMeter?.numberOfEquip ?? undefined, workingCondition: equipData?.pHMeter?.workingCondition ?? undefined },
        muffleFurnace: { numberOfEquip: equipData?.muffleFurnace?.numberOfEquip ?? undefined, workingCondition: equipData?.muffleFurnace?.workingCondition ?? undefined },
        analyticalBalance: { numberOfEquip: equipData?.analyticalBalance?.numberOfEquip ?? undefined, workingCondition: equipData?.analyticalBalance?.workingCondition ?? undefined },
        dryingOven: { numberOfEquip: equipData?.dryingOven?.numberOfEquip ?? undefined, workingCondition: equipData?.dryingOven?.workingCondition ?? undefined },
        highSpeedCentrifuge: { numberOfEquip: equipData?.highSpeedCentrifuge?.numberOfEquip ?? undefined, workingCondition: equipData?.highSpeedCentrifuge?.workingCondition ?? undefined },
        rotaryEvaporator: { numberOfEquip: equipData?.rotaryEvaporator?.numberOfEquip ?? undefined, workingCondition: equipData?.rotaryEvaporator?.workingCondition ?? undefined },
        spectrophotometer: { numberOfEquip: equipData?.spectrophotometer?.numberOfEquip ?? undefined, workingCondition: equipData?.spectrophotometer?.workingCondition ?? undefined },
        peristalticPump: { numberOfEquip: equipData?.peristalticPump?.numberOfEquip ?? undefined, workingCondition: equipData?.peristalticPump?.workingCondition ?? undefined },
        rotatingShakingMixer: { numberOfEquip: equipData?.rotatingShakingMixer?.numberOfEquip ?? undefined, workingCondition: equipData?.rotatingShakingMixer?.workingCondition ?? undefined },
        dessicator: { numberOfEquip: equipData?.dessicator?.numberOfEquip ?? undefined, workingCondition: equipData?.dessicator?.workingCondition ?? undefined },
        uhplcSystemWithFLD: { numberOfEquip: equipData?.uhplcSystemWithFLD?.numberOfEquip ?? undefined, workingCondition: equipData?.uhplcSystemWithFLD?.workingCondition ?? undefined },
        adjustableMicropipettes: { numberOfEquip: equipData?.adjustableMicropipettes?.numberOfEquip ?? undefined, workingCondition: equipData?.adjustableMicropipettes?.workingCondition ?? undefined },
        vortexMixer: { numberOfEquip: equipData?.vortexMixer?.numberOfEquip ?? undefined, workingCondition: equipData?.vortexMixer?.workingCondition ?? undefined },
        heatingBlock: { numberOfEquip: equipData?.heatingBlock?.numberOfEquip ?? undefined, workingCondition: equipData?.heatingBlock?.workingCondition ?? undefined },
        laboratoryOven: { numberOfEquip: equipData?.laboratoryOven?.numberOfEquip ?? undefined, workingCondition: equipData?.laboratoryOven?.workingCondition ?? undefined },
        hplcWithAminoColumn: { numberOfEquip: equipData?.hplcWithAminoColumn?.numberOfEquip ?? undefined, workingCondition: equipData?.hplcWithAminoColumn?.workingCondition ?? undefined },
        elsdDetector: { numberOfEquip: equipData?.elsdDetector?.numberOfEquip ?? undefined, workingCondition: equipData?.elsdDetector?.workingCondition ?? undefined },
        syringeFilter022: { numberOfEquip: equipData?.syringeFilter022?.numberOfEquip ?? undefined, workingCondition: equipData?.syringeFilter022?.workingCondition ?? undefined },
        uvDetector: { numberOfEquip: equipData?.uvDetector?.numberOfEquip ?? undefined, workingCondition: equipData?.uvDetector?.workingCondition ?? undefined },
      },
    },
  };

  const form = useForm<FertilizerFandA2InspectionReport>({
    resolver: zodResolver(A2MixtureHumicAminoVitaminsBioChemicalsSchema as any),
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
    const report = data.equipmentInspectionReport?.equipMixtureHumicAminoVitaminsBioChemicalsPowderReport;

    if (report) {
      report.rotaryShaker.title = "Rotary Shaker";
      report.pHMeter.title = "pH Meter";
      report.muffleFurnace.title = "Muffle Furnace";
      report.analyticalBalance.title = "Analytical Balance";
      report.dryingOven.title = "Drying oven";
      report.highSpeedCentrifuge.title = "High Speed Centrifuge";
      report.rotaryEvaporator.title = "Rotary evaporator";
      report.spectrophotometer.title = "Spectrophotometer";
      report.peristalticPump.title = "Peristaltic pump";
      report.rotatingShakingMixer.title = "Rotating Shaking mixer";
      report.dessicator.title = "Dessicator";
      report.uhplcSystemWithFLD.title = "UHPLC system with FLD";
      report.adjustableMicropipettes.title = "Adjustable micropipettes (10, 20, 200 and 1000 µl) and tips";
      report.vortexMixer.title = "Vortex Mixer";
      report.heatingBlock.title = "Heating Block";
      report.laboratoryOven.title = "Laboratory Oven";
      report.hplcWithAminoColumn.title = "HPLC with column: Amino (250 mm x 4.6 mm); 5µ (particle size)";
      report.elsdDetector.title = "ELSD - Evoporative light scattering detector";
      report.syringeFilter022.title = "0.22 µ syringe filter";
      report.uvDetector.title = "UV detector";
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
            Equipment Inspection Report for Sargassum Tenerrimum 10% Fertilizer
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
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipMixtureHumicAminoVitaminsBioChemicalsPowderReport.rotaryShaker" title="Rotary Shaker" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipMixtureHumicAminoVitaminsBioChemicalsPowderReport.pHMeter" title="pH Meter" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipMixtureHumicAminoVitaminsBioChemicalsPowderReport.muffleFurnace" title="Muffle Furnace" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipMixtureHumicAminoVitaminsBioChemicalsPowderReport.analyticalBalance" title="Analytical Balance" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipMixtureHumicAminoVitaminsBioChemicalsPowderReport.dryingOven" title="Drying oven" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipMixtureHumicAminoVitaminsBioChemicalsPowderReport.highSpeedCentrifuge" title="High Speed Centrifuge" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipMixtureHumicAminoVitaminsBioChemicalsPowderReport.rotaryEvaporator" title="Rotary evaporator" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipMixtureHumicAminoVitaminsBioChemicalsPowderReport.spectrophotometer" title="Spectrophotometer" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipMixtureHumicAminoVitaminsBioChemicalsPowderReport.peristalticPump" title="Peristaltic pump" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipMixtureHumicAminoVitaminsBioChemicalsPowderReport.rotatingShakingMixer" title="Rotating Shaking mixer" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipMixtureHumicAminoVitaminsBioChemicalsPowderReport.dessicator" title="Dessicator" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipMixtureHumicAminoVitaminsBioChemicalsPowderReport.uhplcSystemWithFLD" title="UHPLC system with FLD" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipMixtureHumicAminoVitaminsBioChemicalsPowderReport.adjustableMicropipettes" title="Adjustable micropipettes (10, 20, 200 and 1000 µl) and tips" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipMixtureHumicAminoVitaminsBioChemicalsPowderReport.vortexMixer" title="Vortex Mixer" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipMixtureHumicAminoVitaminsBioChemicalsPowderReport.heatingBlock" title="Heating Block" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipMixtureHumicAminoVitaminsBioChemicalsPowderReport.laboratoryOven" title="Laboratory Oven" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipMixtureHumicAminoVitaminsBioChemicalsPowderReport.hplcWithAminoColumn" title="HPLC with column: Amino (250 mm x 4.6 mm); 5µ (particle size)" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipMixtureHumicAminoVitaminsBioChemicalsPowderReport.elsdDetector" title="ELSD - Evoporative light scattering detector" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipMixtureHumicAminoVitaminsBioChemicalsPowderReport.syringeFilter022" title="0.22 µ syringe filter" />
                  <EquipmentCardData control={control} name="equipmentInspectionReport.equipMixtureHumicAminoVitaminsBioChemicalsPowderReport.uvDetector" title="UV detector" />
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

export default A2MixtureHumicAminoVitaminsBioChemicalsFertilizers;
