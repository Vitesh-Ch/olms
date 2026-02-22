

import React, { use } from "react";
import { useFormContext, UseFormReturn } from "react-hook-form";
import DynamicArrayInput from "@/components/shared/dynamic-array-input";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Text } from "@/components/ui/typography";
import { OlmsDatePicker } from "@/components/olmsDatePicker";
import { OLMSMultiSelectDropdown } from "@/components/OLMSMultiSelectField";
import { OlmsFormInput } from "@/components/olmsInputField";
import { DropdownItem } from "@/components/utils/dropdown-options";
import { DatePickerViews } from "@/components/DatePicker";
import { OlmsDropdownField } from "@/components/olmsDropdownSearch";

// Define the form data structure for type safety
interface MarketerFormData {
  marketerName: string;
  marketerFirmAddress: string;
  validityOfMarketing: string;
  validUpto?: Date;
  // marketerPesticides: { name: string }[];
  // tradeName: string;
}

interface MarketerDetailsLegacyProps {
  namePrefix: string;
  keyProp: string; // Make keyProp required
  headingText?: string;
  form: UseFormReturn<{ [key: string]: MarketerFormData[] }>;
  isAgreementField?: boolean;
  disable?: boolean;
  // pesticides: DropdownItem[];
}

export function MarketerDetailsLegacy({
  namePrefix,
  keyProp,
  headingText = "Marketer Details",
  form,
  isAgreementField,
  disable = false,
  // pesticides,
}: MarketerDetailsLegacyProps) {
  const { watch } = useFormContext();
  const pesticideOtherthanApWatch = form.watch(namePrefix) || [];
  const pesticideOtherthanApIndex = pesticideOtherthanApWatch.length - 1;
  const pesticideOtherthanApEntry =
    pesticideOtherthanApWatch[pesticideOtherthanApIndex] || {};
  const isPesticideOtherthanApEntryValid =
    !!pesticideOtherthanApEntry.marketerName?.trim() &&
    // !!pesticideOtherthanApEntry.tradeName?.trim() &&
    !!pesticideOtherthanApEntry.marketerFirmAddress?.trim()
    // !!pesticideOtherthanApEntry.marketerPesticides?.length;

  const validtypes: DropdownItem[] = [
    { value: "date", label: "Date" },
    { value: "permanent", label: "Permanent" },
  ];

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
                  marketerName: "",
                  marketerFirmAddress: "",
                  marketerValidity: "",
                  marketerValidUpto: "",
                  // marketerPesticides: [],
                  // tradeName: "",
                }}
                addButton={<span className="text-white">+ Add Marketer</span>}
                disable={!isPesticideOtherthanApEntryValid || disable}
                title="Marketer"
              >
                {(index: number) => {
                  const selectedTypeValidity = watch(
                    `${namePrefix}.${index}.marketerValidity`
                  );
                  return (
                    <div key={`marketer-${index}`} className="mt-4 w-full p-3">
                      <Text className="mb-2 text-md font-semibold text-olms-primary-black">
                        Marketer {index + 1}
                      </Text>
                      <div className="grid grid-cols-3 gap-x-12 gap-y-7">
                        <OlmsFormInput
                          control={form.control}
                          name={`${namePrefix}.${index}.marketerName`}
                          label="Name of the Marketer"
                          placeholder="Name of the Marketer"
                          disable={disable}
                        />
                        <OlmsFormInput
                          control={form.control}
                          name={`${namePrefix}.${index}.marketerFirmAddress`}
                          label="Firm Address"
                          placeholder="Firm Address"
                          disable={disable}
                        />
                        <OlmsDropdownField
                          control={form.control}
                          name={`${namePrefix}.${index}.marketerValidity`}
                          items={validtypes}
                          label="Validity"
                        />
                        {selectedTypeValidity === "date" && (
                          <DatePickerViews
                            control={form.control}
                            name={`${namePrefix}.${index}.marketerValidUpto`}
                            label="Valid Upto"
                            placeHolder={"Valid Upto"}
                          />
                        )}
                        {/* <OLMSMultiSelectDropdown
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
                        /> */}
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
