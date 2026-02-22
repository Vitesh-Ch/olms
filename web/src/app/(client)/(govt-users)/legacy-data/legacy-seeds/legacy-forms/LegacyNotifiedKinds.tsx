import React, { useEffect } from "react";
import { useFormContext, UseFormReturn } from "react-hook-form";
import { Text } from "@/components/ui/typography";
import DynamicArrayInput from "@/components/shared/dynamic-array-input";
import { OlmsFormInput } from "@/components/olmsInputField";
import { formatTitleCase } from "@/components/utils/helpers";
import { OlmsDropdownField } from "@/components/olmsDropdownSearch";
import { cropData } from "@/components/utils/dropdown-options";

export function LegacyNotifiedKinds({
  namePrefix,
  form,
  isDisabled,
  isUpperCase,
  isIcon,
}: {
  namePrefix: string;
  form?: UseFormReturn<any>;
  isDisabled?: boolean;
  isUpperCase?: boolean;
  isIcon?: string;
}) {
  const { control, watch } = useFormContext();
  const cropName =
    namePrefix === "nonNotifiedVarieties" ? "NameOfCrop" : "crop";
  const varietyName =
    namePrefix === "nonNotifiedVarieties" ? "nameOfVariety" : "variety";
  const entries = watch(namePrefix) || [];

  const requiredFields = [cropName, varietyName];
  const isLastEntryValid =
    entries.length === 0 ||
    requiredFields.every((field) => {
      const value = entries[entries.length - 1]?.[field];
      return value !== "" && value !== undefined && value !== null;
    });
  return (
    <div className=" border rounded-lg  border-[#C1C1C1] bg-[#F4F4F4] p-4">
      <DynamicArrayInput
        form={form}
        name={namePrefix}
        defaultValue={{
          crop: "",
          varietyList: [],
        }}
        addButton={<span className="text-white">+ Add Kind</span>}
        disable={!isLastEntryValid || isDisabled}
        title={formatTitleCase(namePrefix)}
        isIcon={isIcon}
      >
        {(kindIndex: number) => (
          <div className="  w-full p-6  ">
            <Text className="text-md mb-4 text-left font-semibold text-black">
              Kind {kindIndex + 1}
            </Text>

            <div className="w-full mt-4 mb-4">
              <OlmsDropdownField
                control={control}
                name={`${namePrefix}.${kindIndex}.${cropName}`}
                label="Name of the Crop"
                items={cropData}
                placeholder="Select Crop"
                disable={isDisabled}
              />
            </div>

            <OlmsFormInput
              control={control}
              name={`${namePrefix}.${kindIndex}.${varietyName}`}
              label={`Variety`}
              placeholder="Name of the Variety"
              disable={isDisabled}
              isUpperCase = {isUpperCase}
            />
            <Text className="text-sm mb-4 text-left font-semibold text-black mt-4">
              (If you have multiple variety types, separate them using commas.)
            </Text>
          </div>
        )}
      </DynamicArrayInput>
    </div>
  );
}
