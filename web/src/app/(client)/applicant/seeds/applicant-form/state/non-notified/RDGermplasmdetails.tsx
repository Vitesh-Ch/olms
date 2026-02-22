import React from "react";
import { useFormContext, UseFormReturn } from "react-hook-form";
import { Text } from "@/components/ui/typography";
import DynamicArrayInput from "@/components/shared/dynamic-array-input";
import { OlmsFormInput } from "@/components/olmsInputField";
import { OlmsDropdownField } from "@/components/olmsDropdownSearch";
import { cropData } from "@/components/utils/dropdown-options";
import { plasmOptions} from "@/components/utils/dropdown-options";

export function RDGermplasmdetails({
  namePrefix,
  form,
}: {
  namePrefix: string;
  form: UseFormReturn<any> | undefined;
}) {
  const { control, watch } = useFormContext();
  const germplasmDetails = watch(namePrefix) || [];
  const lastIndex = germplasmDetails.length - 1;
  const lastEntry = germplasmDetails[lastIndex] || {};

  const isLastEntryValid =
    lastEntry.crop?.trim() &&
    lastEntry.noOfLines !== undefined &&
    lastEntry.noOfLines !== "" &&
    lastEntry.country?.trim();

  return (
    <div className="space-y-4">
      <DynamicArrayInput
        form={form}
        name={namePrefix}
        defaultValue={{
          crop: "",
          noOfLines: "",
          country: "",
        }}
        addButton={<span className="text-white">+ Add Germplasm details</span>}
        disable={!isLastEntryValid}
        title="Germplasm Details"
      >
        {(index: number) => (
          <div className="mt-4 w-full rounded-lg border border-[#C1C1C1] bg-[#F4F4F4] p-6 opacity-100">
            <Text className="text-md mb-4 text-left font-semibold text-black">
              {"Germplasm Details"} {index + 1}
            </Text>
            <div className="mt-4 grid grid-cols-4 gap-x-12 gap-y-7">
              <OlmsDropdownField
                control={control}
                name={`${namePrefix}.${index}.crop`}
                label="Name of the Crop"
                items={cropData}
                placeholder="Name of the Crop"
              />
              <OlmsFormInput
                control={control}
                name={`${namePrefix}.${index}.noOfLines`}
                label="Number Of Lines"
                placeholder="Number Of Lines"
                type="number"
              />
              <OlmsDropdownField
                control={control}
                items={plasmOptions}
                name={`${namePrefix}.${index}.country`}
                label="Origin"
                placeholder="Origin"
              />
            </div>
          </div>
        )}
      </DynamicArrayInput>
    </div>
  );
}
