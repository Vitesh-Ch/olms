import React, { useEffect, useMemo } from "react";
import { useFormContext, UseFormReturn } from "react-hook-form";
import DynamicArrayInput from "@/components/shared/dynamic-array-input";
import { Text } from "@/components/ui/typography";
import { OlmsDropdownField } from "@/components/olmsDropdownSearch";
import { OlmsFormInput } from "@/components/olmsInputField";
import Pesticides from "@/sharedlocations/pesticidesData.json";
import { DatePickerViews } from "@/components/DatePicker";
import { PesticideEntry } from "./PesticideEntry";

export function PesticidesLegacy({
  namePrefix,
  form,
  isBioPesticide = false,
}: {
  namePrefix: string;
  form: UseFormReturn<any>;
  isBioPesticide?: boolean;
}) {
  const { watch } = useFormContext();

  const pesticidesApWatch = watch(`${namePrefix}`) || [];
  const pesticidesIndex = pesticidesApWatch.length - 1;
  const pesticidesEntry = pesticidesApWatch[pesticidesIndex] || {};
  const isPesticidesCategoryRequired =
    pesticidesEntry.pesticidesOption === "dropdown";
  const isPesticidesValidityType = pesticidesEntry.validityType === "date";

  const ispesticidesEntryValid =
    !!pesticidesEntry.name?.trim() &&
    !!pesticidesEntry.registrationNo?.trim() &&
    !!pesticidesEntry.dateOfLicenseIssue &&
    !!pesticidesEntry.pesticidesOption?.trim() &&
    (!isPesticidesCategoryRequired ||
      !!pesticidesEntry.pesticidesCategory?.trim()) &&
    !!pesticidesEntry.validityType?.trim() &&
    (!isPesticidesValidityType || !!pesticidesEntry.validity);

  return (
    <div className="w-full">
      
      <div className="border-2 border-[#C1C1C1] rounded-lg p-3 w-full bg-[#F4F4F4] mt-4">
        <DynamicArrayInput
          form={form}
          name={namePrefix}
          defaultValue={{
            name: "",
            pesticidesOption: "",
            pesticidesCategory: "",
            registrationNo: "",
            dateOfLicenseIssue: "",
            validity: undefined,
            validityType: "",
          }}
          addButton={<span className="text-white">+ Add pesticide</span>}
          disable={!ispesticidesEntryValid}
          title="Pesticide"
        >
          {(index: number) => (
            <PesticideEntry
              index={index}
              namePrefix={namePrefix}
              form={form}
              isBioPesticide={isBioPesticide}
            />
          )}
        </DynamicArrayInput>
      </div>
    </div>
  );
}
