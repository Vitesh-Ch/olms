import React, { useMemo } from "react";
import DynamicArrayInput from "@/components/shared/dynamic-array-input";
import { UseFormReturn, useFormContext } from "react-hook-form";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Text } from "@/components/ui/typography";
import { InsecticideEntry } from "./InsecticideEntry";

export function PesticidesDetailsLegacy({
  namePrefix,
  keyProp,
  headingText,
  form,
  isAgreementField,
  disable,
}: {
  namePrefix: string;
  keyProp?: string;
  headingText?: string;
  form: UseFormReturn<any>;
  isAgreementField?: boolean;
  disable?: boolean;
}) {
  const { watch } = useFormContext();

  const pesticideOtherthanApWatch = watch(namePrefix) || [];

  const pesticidesIndex = pesticideOtherthanApWatch.length - 1;
  const pesticidesEntry = pesticideOtherthanApWatch[pesticidesIndex] || {};
  const isPesticidesCategoryRequired =
    pesticidesEntry.pesticidesOption === "dropdown";

  const ispesticideOtherthanApEntryValid =
    !!pesticidesEntry.name?.trim() &&
    !!pesticidesEntry.tradeName?.trim() &&
    !!pesticidesEntry.cibrcRegistrationNo?.trim() &&
    !!pesticidesEntry.pesticidesOption?.trim() &&
    (!isPesticidesCategoryRequired ||
      !!pesticidesEntry.pesticidesCategory?.trim());

  // const ispesticideOtherthanApEntryValid = useMemo(() => {
  //   if (!Array.isArray(pesticideOtherthanApWatch)) return false;
  //   const lastEntry =
  //     pesticideOtherthanApWatch[pesticideOtherthanApWatch.length - 1];
  //   const isPesticidesCategoryRequired =
  //     lastEntry && lastEntry.pesticidesOption === "dropdown";
  //   return (
  //     !!lastEntry?.name?.trim() &&
  //     !!lastEntry?.tradeName?.trim() &&
  //     !!lastEntry?.cibrcRegistrationNo?.trim() &&
  //     !!lastEntry?.pesticidesOption?.trim() &&
  //     (!isPesticidesCategoryRequired || !!lastEntry.pesticidesCategory?.trim())
  //   );
  // }, [pesticideOtherthanApWatch]);

  return (
    <div className="w-full">
      <Accordion
        type="single"
        collapsible
        key={keyProp}
        className="mt-4 w-full rounded-lg border border-olms-primary-argent bg-olms-primary-white pl-3 pr-3 opacity-100"
      >
        <AccordionItem value="item-1">
          <AccordionTrigger>
            <Text className="text-md font-semibold">{headingText}</Text>
          </AccordionTrigger>
          <AccordionContent>
            <div className="border-2 border-[#C1C1C1] rounded-lg p-3 w-full bg-[#F4F4F4] mt-4">
              <DynamicArrayInput
                form={form}
                name={namePrefix}
                defaultValue={{
                  pesticidesOption: "",
                  pesticidesCategory: "",
                  name: "",
                  tradeName: "",
                  cibrcRegistrationNo: "",
                }}
                addButton={
                  <span className="text-white">+ Add insecticide</span>
                }
                disable={!ispesticideOtherthanApEntryValid}
                title="Insecticide"
              >
                {(index: number) => (
                  <InsecticideEntry
                    index={index}
                    namePrefix={namePrefix}
                    form={form}
                    disable={disable}
                  />
                )}
              </DynamicArrayInput>
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}
