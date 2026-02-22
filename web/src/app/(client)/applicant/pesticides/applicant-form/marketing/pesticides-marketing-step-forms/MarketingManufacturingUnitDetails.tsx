import { OlmsDatePicker } from "@/components/olmsDatePicker";
import { OlmsDropdownField } from "@/components/olmsDropdownSearch";
import { OlmsFormInput } from "@/components/olmsInputField";
import {
  DropdownItem,
  PesticidesFirmTypes,
} from "@/components/utils/dropdown-options";
import React from "react";
import { useFormContext } from "react-hook-form";
import { DatePickerViews } from "@/components/DatePicker";
export function MarketingManufacturingUnitDetails({
  namePrefix,
  disabled,
}: {
  namePrefix: string;
  disabled?: boolean;
}) {
  const {
    control,
    formState: { errors },
    watch,
  } = useFormContext();

  const validtypes: DropdownItem[] = [
    { value: "date", label: "Date" },
    { value: "permanent", label: "Permanent" },
  ];
  const selectedTypeValidity = watch(`${namePrefix}.validity`);

  return (
    <div>
      <div className="grid grid-cols-3 gap-x-11 gap-y-7">
        <OlmsFormInput
          control={control}
          name={`${namePrefix}.firmName`}
          label="Firm name"
          placeholder="Enter Firm name"
          disable={disabled}
        />
        <OlmsDropdownField
          control={control}
          name={`${namePrefix}.firmStatus`}
          label="Firm status"
          items={PesticidesFirmTypes}
          placeholder="Enter Firm status"
          disable={disabled}
        />
        <OlmsFormInput
          control={control}
          name={`${namePrefix}.name`}
          label="Manufacturer Name"
          placeholder="Enter Manufacturer Name"
          disable={disabled}
        />
        <OlmsFormInput
          control={control}
          name={`${namePrefix}.address`}
          label="Manufacture Address"
          placeholder="Enter Manufacture Address"
          disable={disabled}
        />
        <OlmsFormInput
          control={control}
          name={`${namePrefix}.licenseNo`}
          label="License no"
          placeholder="Enter License no"
          disable={disabled}
        />
        <DatePickerViews
          control={control}
          name={`${namePrefix}.dateofIssue`}
          label="Date of Issue"
          hideFutureDates={true}
          disabled={disabled}
          placeHolder={"Date of Issue"}
        />
        <OlmsDropdownField
          control={control}
          name={`${namePrefix}.validity`}
          items={validtypes}
          label="Validity"
          disable={disabled}
          placeholder="Validity"
        />

        {selectedTypeValidity === "date" && (
          <DatePickerViews
            control={control}
            name={`${namePrefix}.validUpto`}
            label="Valid Upto"
            disabled={disabled}
            placeHolder={"Valid Upto"}
          />
        )}
        <OlmsFormInput
          control={control}
          name={`${namePrefix}.licenseAuthority`}
          label="License Authority"
          placeholder="Enter License Authority"
          disable={disabled}
        />
        <OlmsFormInput
          control={control}
          name={`${namePrefix}.licenseAuthorityAddress`}
          label="License Authority Address"
          placeholder="Enter License Authority Address"
          disable={disabled}
        />
      </div>
    </div>
  );
}
