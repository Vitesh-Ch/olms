"use client";

import React, { use, useEffect } from "react";
import { useFormContext, UseFormReturn } from "react-hook-form";
import DynamicArrayInput from "@/components/shared/dynamic-array-input";
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";
import { Text } from "@/components/ui/typography";
import { OLMSMultiSelectDropdown } from "@/components/OLMSMultiSelectField";
import { OlmsFormInput } from "@/components/olmsInputField";
import { DropdownItem } from "@/components/utils/dropdown-options";
import { OlmsDropdownField } from "@/components/olmsDropdownSearch";

// Define the form data structure for type safety
interface MarketerFormData {
    marketerPesticides: []
    tradeName: string;
}

interface MarketerDetailsLegacyProps {
    namePrefix: string;
    keyProp: string; // Make keyProp required
    headingText?: string;
    form: UseFormReturn<{ [key: string]: MarketerFormData[] }>;
    disable?: boolean;
    pesticides: DropdownItem[];
    marketerPesticides?: string
}

export function MarketerTradeNameLegacy({
    namePrefix,
    keyProp,
    headingText = "Marketer Details",
    form,
    disable = false,
    pesticides,
    marketerPesticides
}: MarketerDetailsLegacyProps) {
    const { watch, setValue, getValues } = useFormContext();

    // const marketerPesticideDetails = watch(marketerPesticides);

    // // Set default values for the form based on marketerPesticideDetails without overwriting existing data
    // useEffect(() => {
    //     if (marketerPesticideDetails && Array.isArray(marketerPesticideDetails)) {
    //         // Get current form values
    //         const currentValues = getValues(namePrefix) || [];

    //         // Create a new array of form values, preserving existing data
    //         const newValues = [...currentValues];

    //         // Add new pesticide indices that don't already exist in the form
    //         marketerPesticideDetails.forEach((pesticideIndex) => {
    //             const exists = currentValues.some((value: any) => value.index === pesticideIndex);
    //             if (!exists) {
    //                 newValues.push({
    //                     index: pesticideIndex,
    //                     tradeName: "",
    //                 });
    //             }
    //         });

    //         // Update form values
    //         setValue(namePrefix, newValues, { shouldValidate: true });
    //         setValue(marketerPesticides, [], { shouldValidate: true });
    //     }
    // }, [namePrefix, setValue, getValues]);

          const pesticideOtherthanApWatch = form.watch(namePrefix) || [];
      const pesticideOtherthanApIndex = pesticideOtherthanApWatch.length - 1;
      const pesticideOtherthanApEntry =
        pesticideOtherthanApWatch[pesticideOtherthanApIndex] || {};
      const isPesticideOtherthanApEntryValid =
        !!(pesticideOtherthanApEntry?.marketerPesticides?.length > 0 && pesticideOtherthanApEntry.tradeName?.trim());

    return (
        <div className="w-full">
            <Accordion
                type="single"
                collapsible
                key={keyProp}
                className="mt-4 w-full rounded-lg border border-olms-primary-argent bg-olms-primary-white p-3 opacity-100"
            >
                <AccordionItem value="item-1">
                    <AccordionTrigger>
                        <Text className="text-md font-semibold">{headingText}</Text>
                    </AccordionTrigger>
                    <AccordionContent>
                        <div className="mt-4 w-full rounded-lg border-2 border-[#C1C1C1] bg-[#F4F4F4] p-3">
                            <DynamicArrayInput
                                form={form}
                                name={namePrefix}
                                defaultValue={{
                                     marketerPesticides: '',
                                    tradeName: "",
                                }}
                                addButton={<span className="text-white">+ Add</span>}
                                title="Marketer"
                                disable={!isPesticideOtherthanApEntryValid}
                            >
                                {(index: number) => {

                                    return (
                                        <div key={`marketer-${index}`} className="mt-4 w-full p-3">
                                            <Text className="mb-2 text-md font-semibold text-olms-primary-black">
                                                Pesticide {index + 1}
                                            </Text>
                                            <div className="grid grid-cols-3 gap-x-12 gap-y-7">

                                                <OlmsDropdownField
                                                    control={form.control}
                                                    name={`${namePrefix}.${index}.marketerPesticides`}
                                                    label="Pesticides"
                                                    items={pesticides}
                                                    placeholder="Name(s) of the Pesticides to which market"
                                                    disable={disable}
                                                />
                                                <OlmsFormInput
                                                    control={form.control}
                                                    name={`${namePrefix}.${index}.tradeName`}
                                                    label="Trade Name"
                                                    placeholder="Trade Name"
                                                    disable={disable}
                                                />
                                            </div>
                                        </div>
                                    );
                                }}
                            </DynamicArrayInput>
                        </div>
                    </AccordionContent>
                </AccordionItem>
            </Accordion>
        </div>
    );
}
