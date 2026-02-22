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

type InfraField = {
  key: string;
  title: string;
};

type InfraSectionProps = {
  namePrefix: string;
  title: string;
  fields: readonly InfraField[];
};

export function BioPesticidesDynamicSection({
  namePrefix,
  title,
  fields,
}: InfraSectionProps) {
  const { control, watch, setValue, getValues } = useFormContext();

  const watchedFields = fields.map((field) => ({
    key: field.key,
    title: field.title,
    isAvailable: watch(`${namePrefix}.${field.key}.isAvailable`),
    count: watch(`${namePrefix}.${field.key}.count`),
  }));

  useEffect(() => {
    watchedFields.forEach(({ key, title, isAvailable, count }) => {
      const currentValue = getValues(`${namePrefix}.${key}`) || {};
      const hasInput =
        isAvailable !== undefined || (count !== undefined && count !== "");

      if (hasInput && currentValue.title !== title) {
        const updatedValue = {
          ...currentValue,

          isAvailable,
          count: count ?? "",
          title,
        };
        setValue(`${namePrefix}.${key}`, updatedValue, {
          shouldValidate: true,
        });
      }
    });
  }, [watchedFields, namePrefix, setValue, getValues]);

  useEffect(() => {
    fields.forEach((field) => {
      const path = `${namePrefix}.${field.key}.title`;
      const currentTitle = getValues(path);
      if (!currentTitle) {
        setValue(path, field.title);
      }
    });
  }, [fields, namePrefix, setValue, getValues]);

  return (
    <div>
      <div className="mt-6 gap-y-7">
        <div className="mt-4 w-full rounded-lg border border-[#2F4859] bg-white pl-3 pr-3 opacity-100">
          <Accordion type="single" collapsible>
            <AccordionItem value="item-1">
              <AccordionTrigger>
                <Text className="text-md font-semibold text-[#000000]">
                  {title}
                </Text>
              </AccordionTrigger>
              <AccordionContent>
                {fields.map((field) => (
                  <div
                    key={field.key}
                    className="rounded-lg border border-[#2F4859] p-1 opacity-100 mt-4"
                  >
                    <Accordion type="single" collapsible className="pl-3 pr-3">
                      <AccordionItem value="item-1">
                        <AccordionTrigger>
                          <Text className="font-bold text-[#0B5F72]">
                            {field.title}
                          </Text>
                        </AccordionTrigger>
                        <AccordionContent className="p-2">
                          <div className="grid grid-cols-2 mt-4">
                            <Text>Availability</Text>
                            <OlmsYesOrNoField
                              control={control}
                              name={`${namePrefix}.${field.key}.isAvailable`}
                            />
                          </div>
                          <div className="grid grid-cols-3 mt-4">
                            <OlmsFormInput
                              control={control}
                              name={`${namePrefix}.${field.key}.count`}
                              label="Number of units"
                              placeholder="Number of units"
                            />
                          </div>
                        </AccordionContent>
                      </AccordionItem>
                    </Accordion>
                  </div>
                ))}
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </div>
    </div>
  );
}
