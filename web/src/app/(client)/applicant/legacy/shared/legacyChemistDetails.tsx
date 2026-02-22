import OlmsAadhaarField from "@/components/aadhaarNumberField";
import { OlmsDropdownField } from "@/components/olmsDropdownSearch";
import { OlmsFormInput } from "@/components/olmsInputField";
import { DropdownItem } from "@/components/utils/dropdown-options";
import React from "react";
import { useFormContext, UseFormReturn } from "react-hook-form";

export function LegacyChemistDetails({
  namePrefix,
  disable,
  form,
  manufactureUnits,
}: {
  namePrefix: string;
  disable?: boolean;
  form: UseFormReturn<any, undefined>,
  manufactureUnits?: DropdownItem[];
}) {
  const {
    control,
    formState: { errors },
    watch,
  } = useFormContext();

  return (
    <div>
      <div className="mb-6 mt-8 grid grid-cols-3 gap-x-12 gap-y-7">
        <OlmsFormInput
          control={control}
          name={`${namePrefix}.name`}
          label="Name of the person"
          placeholder="Enter Name of the person"
          disable={disable}
        />
        <OlmsAadhaarField form={form} name={`${namePrefix}.aadhaar`}/>

        <OlmsFormInput
          control={control}
          name={`${namePrefix}.fatherName`}
          label="Person father’s name"
          placeholder="Enter Person father’s name"
          disable={disable}
        />
        <OlmsFormInput
          control={control}
          name={`${namePrefix}.qualification`}
          label="Qualification"
          placeholder="Enter Qualification"
          disable={disable}
        />
        <OlmsFormInput
          control={control}
          name={`${namePrefix}.designation`}
          label="Designation"
          placeholder="Enter Designation"
          disable={disable}
        />
        <OlmsFormInput
          control={control}
          name={`${namePrefix}.postalAddress`}
          label="Postal Address"
          placeholder="Enter Postal Address"
          disable={disable}
        />
        <OlmsFormInput
          control={control}
          name={`${namePrefix}.mobileNumber`}
          label="Mobile Number"
          placeholder="Enter Mobile Number"
          maxLength={10}
          disable={disable}
        />
        <OlmsDropdownField
          control={control}
          name={`${namePrefix}.manufactureUnit`}
          label="Manufacture Unit"
          placeholder="Select Manufacture Unit"
          items={manufactureUnits || []}
        />
      </div>
    </div>
  );
}