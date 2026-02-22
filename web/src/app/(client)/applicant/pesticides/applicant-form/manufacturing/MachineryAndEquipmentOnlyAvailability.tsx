import React from "react";
import { useFormContext } from "react-hook-form";
import { OlmsFormInput } from "@/components/olmsInputField";
import { OlmsYesOrNoField } from "@/components/olmsYesOrNoField";
import { Text } from "@/components/ui/typography";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const machineryAndEquipmentFields = [
  { key: "controlConsole", label: "Control console" },
  { key: "feedTank", label: "Feed tank for raw material" },
  { key: "reactors", label: "Reactors" },
  { key: "distillationTowers", label: "Distillation towers" },
  { key: "evaporators", label: "Evaporators" },
  {
    key: "thermalEquipment",
    label:
      "Condenser / heat exchanger / boiler/ extinguisher plant / chilling system / steam plant",
  },
  { key: "crystallizer", label: "Crystallizer" },
  { key: "centrifuge", label: "Centrifuge" },
  { key: "drier", label: "Drier" },
  { key: "phaseSeparator", label: "Phase separator" },
  { key: "extractor", label: "Extractor" },
  { key: "storageTank", label: "Storage tank" },
  { key: "processWaterTank", label: "Process water tank" },
  { key: "pipeLines", label: "Pipelines with conventional colour code" },
  { key: "gasPlant", label: "Gas plant" },
];

const qualityControlLabFields = [
  { key: "weighingBalance", label: "Analytical weighing balance" },
  { key: "oven", label: "Hot air oven" },
  { key: "refrigerator", label: "Refrigerator" },
  { key: "phMeter", label: "pH meter" },
  { key: "spcMeter", label: "Spectro photometer / Colourimeter" },
  {
    key: "ghAnalyzer",
    label:
      "GLC / HPLC depending on the products analytical process as in the specification",
  },
  {
    key: "labSGCR",
    label:
      "Standard glassware, chemical and general requirements for laboratory",
  },
  { key: "pestiRepo", label: "Pesticide Repository" },
  {
    key: "bismForm",
    label:
      "Specification / BIS standard of the product to be manufactured / formulated",
  },
  { key: "sieveshaker", label: "Sieve shaker" },
  { key: "fumeHood", label: "Fume Hood" },
  { key: "distilPure", label: "Distilled water still" },
  { key: "fpApparatus", label: "Flash point apparatus" },
  { key: "mpApparatus", label: "Melting Point Apparatus" },
];

const packingPlantEquipmentFields = [
  { key: "pMachinery", label: "Packaging machinery" },
  { key: "fMachine", label: "Filling machine (Automatic / Semi Automatic)" },
  { key: "wMachine", label: "Weighing machine" },
  { key: "bMachine", label: "Bagging machine" },
  { key: "sMachine", label: "Sealing machine" },
  { key: "lEquipment", label: "Labeling equipment" },
];
export function MachineryAndEquipmentOnlyAvailability({
  namePrefix,
}: {
  namePrefix: string;
}) {
  const { control, watch } = useFormContext();

  const isPackingPlant = namePrefix === "pesticidesTechnical.packing";
  const isQualityControlLab =
    namePrefix === "pesticidesTechnical.qcLabEquipment";
  const isMachineryAndEquipment =
    namePrefix === "pesticidesTechnical.machineryEquipTech";

  const equipmentFields = isPackingPlant
    ? packingPlantEquipmentFields
    : isQualityControlLab
      ? qualityControlLabFields
      : machineryAndEquipmentFields;

  const sectionTitle = isPackingPlant
    ? "Packaging plant and equipment"
    : isQualityControlLab
      ? "Equipment for quality control laboratory"
      : "Minimum infrastructure with respect to machinery & equipment";

  return (
    <div>
      <div className="mt-6 gap-y-7">
        <div className="mt-4 w-full rounded-lg border border-[#2F4859] bg-white p-3 opacity-100">
          <Accordion type="single" collapsible>
            <AccordionItem value="item-1">
              <AccordionTrigger>
                {/* <Text className="font-bold text-[#0B5F72]"> */}
                  <Text className="text-md font-semibold text-[#000000]">
                    {sectionTitle}
                  </Text>
                {/* </Text> */}
              </AccordionTrigger>
              <AccordionContent>
                {equipmentFields.map((field) => {

                  const isRequired = watch(`${namePrefix}.${field.key}.isAvailable`);
                  return ( 

                  <div
                    key={field.key}
                    className="rounded-lg border border-[#2F4859] p-1 opacity-100 mt-4"
                  >
                    <Accordion type="single" collapsible>
                      <AccordionItem value="item-1">
                        <AccordionTrigger>
                          <Text className="font-bold text-[#0B5F72]">
                            {field.label}
                          </Text>
                        </AccordionTrigger>
                        <AccordionContent>
                          <div className="grid grid-cols-2 mt-4 mx-4 ">
                            <Text className="mb-7">Availability</Text>
                            <OlmsYesOrNoField
                              control={control}
                              name={`${namePrefix}.${field.key}.isAvailable`}
                            />
                          </div>
                          {isRequired && (
                          <div className="grid grid-cols-3 mx-4">
                            <OlmsFormInput
                              control={control}
                              name={`${namePrefix}.${field.key}.count`}
                              label="Number of units"
                              placeholder="Number of units"
                              type="number"
                            />
                          </div>
                           )}
                        </AccordionContent>
                      </AccordionItem>
                    </Accordion>
                  </div>
                   )
                }
                )}
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </div>
    </div>
  );
}
