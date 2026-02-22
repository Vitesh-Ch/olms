import React, { useEffect } from "react";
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
import { packingPlantEquipmentFields, QALabsEquipmentFields } from "../../fieldNames";

export function QALabAndPackingPlantEquipments({
  namePrefix,
}: {
  namePrefix: string;
}) {
  const { control, watch, setValue, getValues } = useFormContext();

  const isPackingPlant = namePrefix === "pesticidesFormulations.packing";
  const equipmentFields = isPackingPlant
    ? packingPlantEquipmentFields
    : QALabsEquipmentFields;
  const sectionTitle = isPackingPlant
    ? "Packaging plant and equipment"
    : "Equipment for quality control laboratory";

  const watchedFields = equipmentFields.map((field) => ({
    key: field.key,
    title: field.title,
    isAvailable: watch(`${namePrefix}.${field.key}.isAvailable`),
    count: watch(`${namePrefix}.${field.key}.count`),
  }));

  useEffect(() => {
    watchedFields.forEach(({ key, title, isAvailable, count }) => {
      const currentValue = getValues(`${namePrefix}.${key}`) || {};
      const hasInput = isAvailable !== undefined || (count !== undefined && count !== "");

      if (hasInput && currentValue.title !== title) {
        setValue(
          `${namePrefix}.${key}`,
          { ...currentValue, title, isAvailable, count: count ?? "" },
          { shouldValidate: true }
        );
      }
    });
  }, [watchedFields, namePrefix, setValue, getValues]);

  return (
    <div>
      <div className="mt-6 gap-y-7">
        <div className="mt-4 w-full rounded-lg border border-[#2F4859] bg-white pl-3 pr-3 opacity-100">
          <Accordion type="single" collapsible>
            <AccordionItem value="item-1">
              <AccordionTrigger>
                <Text className="text-md font-semibold text-[#000000]">
                  {sectionTitle}
                </Text>
              </AccordionTrigger>
              <AccordionContent>
                {equipmentFields.map((field) => {
                  const isRequired = watch(`${namePrefix}.${field.key}.isAvailable`);
                  const requiresCount = field.requiresCount !== false; // default to true if not specified
                  return(
                  <div
                    key={field.key}
                    className="rounded-lg border border-[#C1C1C1] bg-[#F4F4F4] p-1 opacity-100 mt-4"
                  >
                    <Accordion type="single" collapsible className="pl-3 pr-3">
                      <AccordionItem value="item-1">
                        <AccordionTrigger>
                          <Text className="font-bold text-[#0B5F72]">
                            {field.title}
                          </Text>
                        </AccordionTrigger>
                        <AccordionContent className="p-2">
                          <div className="grid grid-cols-2">
                            <Text>Availability</Text>
                            <OlmsYesOrNoField
                              control={control}
                              name={`${namePrefix}.${field.key}.isAvailable`}
                            />
                          </div>
                          {isRequired && requiresCount && (
                          <div className="grid grid-cols-3 mt-4">
                            <OlmsFormInput
                              control={control}
                              name={`${namePrefix}.${field.key}.count`}
                              label="Number of Units"
                              placeholder="Number of Units"
                              type="number"
                            />
                          </div>
                          )

                          }
                        </AccordionContent>
                      </AccordionItem>
                    </Accordion>
                  </div>
                  )
                })}
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </div>
    </div>
  );
}