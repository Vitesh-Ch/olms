import React from "react";
import { useFormContext, UseFormReturn } from "react-hook-form";
import { Text } from "@/components/ui/typography";
import DynamicArrayInput from "@/components/shared/dynamic-array-input";
import { OlmsFormInput } from "@/components/olmsInputField";
import { AddressComponents } from "@/components/addressFields";

export function SeedProcessingRegistrationPlan({
  namePrefix,
  form,
}: {
  namePrefix: string;
  form: UseFormReturn<any> | undefined;
}) {
  const { control, watch } = useFormContext();
  const seedProcessingDetails = watch(namePrefix) || [];
  const lastIndex = seedProcessingDetails.length - 1;
  const lastEntry = seedProcessingDetails[lastIndex] || {};

  const isLastEntryValid =
    lastEntry.address?.vtc?.trim() &&
    lastEntry.address?.doorNo?.trim() &&
    lastEntry.address?.location?.trim() &&
    lastEntry.address?.mmc?.trim() &&
    lastEntry.address?.district?.trim() &&
    lastEntry.address?.state?.trim() &&
    lastEntry.listOfMachines?.trim() &&
    lastEntry.capacity?.trim() &&
    lastEntry.remarks?.trim() &&
    lastEntry.appsscaNumber?.trim();

  return (
    <div className="space-y-4">
      <DynamicArrayInput
        form={form}
        name={namePrefix}
        defaultValue={{
          address: {
            doorNo: "",
            vtc: "",
            location: "",
            mmc: "",
            district: "",
            state: "",
          },
          listOfMachines: "",
          capacity: "",
          remarks: "",
          appsscaNumber: "",
        }}
        addButton={<span className="text-white">+ Add Processing Plant</span>}
        disable={!isLastEntryValid}
        title="Seed Processing Registration"
      >
        {(index: number) => (
          <div className="mt-4 w-full rounded-lg border border-[#C1C1C1] bg-[#F4F4F4] p-6 opacity-100">
            <Text className="text-md mb-4 text-left font-semibold text-black">
              Seed Processing Registration {index + 1}
            </Text>
            <div className="mt-4 gap-x-12 gap-y-7">
              <AddressComponents
                control={control}
                namePrefix={`${namePrefix}.${index}.address`}
                isGeolocation={false}
                isState={true}
                isPincode={false}
              />
            </div>
            <div className="mt-6 grid grid-cols-3 gap-x-12 gap-y-7">
              <OlmsFormInput
                control={control}
                name={`${namePrefix}.${index}.listOfMachines`}
                label="List of Machines"
                placeholder="List of Machines"
              />
              <OlmsFormInput
                control={control}
                name={`${namePrefix}.${index}.capacity`}
                label="Capacity"
                placeholder="Capacity"
              />
              <OlmsFormInput
                control={control}
                name={`${namePrefix}.${index}.remarks`}
                label="Remarks"
                placeholder="Remarks"
              />
              <OlmsFormInput
                control={control}
                name={`${namePrefix}.${index}.appsscaNumber`}
                label="APSSCA Registration Number"
                placeholder="APSSCA Registration Number"
              />
            </div>
          </div>
        )}
      </DynamicArrayInput>
    </div>
  );
}
