import React from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Text } from "@/components/ui/typography";
import DynamicArrayInput from "@/components/shared/dynamic-array-input";
import { useFormContext, UseFormReturn } from "react-hook-form";
import { MarketingManufacturingUnitDetails } from "../../pesticides/applicant-form/marketing/pesticides-marketing-step-forms/MarketingManufacturingUnitDetails";

export const MarketingManufacturingUnitDetailsLegacy = ({
  namePrefix,
  form,
  headingText,
  text,
  keyProp,
  disable,
}: {
  form: UseFormReturn<any>;
  namePrefix: string;
  headingText?: string;
  text?: string;
  keyProp?: string;
  disable?: boolean;
}) => {
  const { watch } = useFormContext();

  const otherManufactureUnit = watch(`${namePrefix}`) || [];
  const lastotherManufactureIndex = otherManufactureUnit.length - 1;
  const lastOtherManufactureEntry =
    otherManufactureUnit[lastotherManufactureIndex] || {};
  const isLastOtherManufactureEntryValid =
    lastOtherManufactureEntry.firmName?.trim() &&
    lastOtherManufactureEntry.firmStatus?.trim() &&
    lastOtherManufactureEntry.name?.trim() &&
    lastOtherManufactureEntry.address?.trim() &&
    lastOtherManufactureEntry.licenseNo?.trim() &&
    lastOtherManufactureEntry.dateofIssue &&
    lastOtherManufactureEntry.validity &&
    lastOtherManufactureEntry.licenseAuthority?.trim() &&
    lastOtherManufactureEntry.licenseAuthorityAddress?.trim();

    return (
    <div className="w-full">
      <Accordion
        type="single"
        collapsible
        key={keyProp}
        className="mt-4 w-full rounded-lg border border-olms-primary-argent bg-olms-primary-white  pl-3 pr-3 opacity-100"
      >
        <AccordionItem value="item-1">
          <AccordionTrigger>
            <Text className="text-md font-semibold">{`${headingText}`}</Text>
          </AccordionTrigger>
          <AccordionContent>
            <div className="w-full bg-olms-primary-white">
              <DynamicArrayInput
                form={form}
                name={namePrefix}
                defaultValue={{
                  firmName: "",
                  firmStatus: "",
                  name: "",
                  address: "",
                  licenseNo: "",
                  dateofIssue: "",
                  validity: "",
                  licenseAuthority: "",
                  licenseAuthorityAddress: "",
                  pesticides: [],
                }}
                addButton={
                  <span className="text-white">+ Add Manufacturing unit</span>
                }
                disable={!isLastOtherManufactureEntryValid}
                title="own Manufactured unit"
              >
                {(index: number) => (
                  <div className="mt-4 w-full rounded-lg border-2 border-olms-primary-argent bg-olms-white-smoke p-6">
                    <Text className="text-md mb-4 text-left font-semibold text-black">
                      {text} {index + 1}
                    </Text>
                    <MarketingManufacturingUnitDetails
                      namePrefix={`${namePrefix}.${index}`}
                      disabled={disable}
                    />
                  </div>
                )}
              </DynamicArrayInput>
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
};
