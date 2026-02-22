import { OlmsDatePicker } from "@/components/olmsDatePicker";
import { OlmsDropdownField } from "@/components/olmsDropdownSearch";
import { OlmsFormInput } from "@/components/olmsInputField";
import {
  DropdownItem,
  PesticidesFirmTypes,
} from "@/components/utils/dropdown-options";
import React, { useEffect, useState } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import { OLMSMultiSelectDropdown } from "@/components/OLMSMultiSelectField";
import locations from "@/sharedlocations/districts.json";
import { DatePickerViews } from "@/components/DatePicker";

export function MarketingDistributorsDetails({
  namePrefix,
  disable,
}: {
  namePrefix: string;
  disable?: boolean;
}) {
  const {
    control,
    formState: { errors },
    watch
  } = useFormContext();

  const [getCropValue, setDistrictValue] = useState<DropdownItem[]>([]);
  const districtData = locations.districts.map((district) => ({
    label: district.name,
    value: district.code,
  }));

  const handleCropChange = (selectedValue: string[]) => {
    const filteredDistricts = districtData.filter((item) =>
      selectedValue.includes(item.value)
    );
    setDistrictValue(filteredDistricts);
  };

  const [validityMinDate, setValidityMinDate] = useState<Date | null>(null);

  // Watching the license issue date field to update min validity date
  const licenseIssueDate = useWatch({
    name: `${namePrefix}.dateOfIssue`,
    control,
  });

  useEffect(() => {
    if (licenseIssueDate) {
      const selectedDate = new Date(licenseIssueDate);
      setValidityMinDate(selectedDate);
    } else {
      setValidityMinDate(null);
    }
  }, [licenseIssueDate]);

    const validtypes: DropdownItem[] = [
      { value: "date", label: "Date" },
      { value: "permanent", label: "Permanent" },
    ];
    const selectedTypeValidity = watch(`${namePrefix}.validity`);

  return (
    <div>
      <div className="mb-3 mt-4 grid grid-cols-3 gap-x-12 gap-y-7">
        <OlmsFormInput
          control={control}
          name={`${namePrefix}.distributorName`}
          label="Name of the Distributor"
          placeholder="Name of the Distributor"
        />
        <OlmsFormInput
          control={control}
          name={`${namePrefix}.sourceAddress`}
          label="Detailed Address for the Sources"
          placeholder="Detailed Address for the Sources"
        />
        <OlmsFormInput
          control={control}
          name={`${namePrefix}.licenseNo`}
          label="License Number"
          placeholder="License Number"
        />
        <OlmsDropdownField
          control={control}
          name={`${namePrefix}.validity`}
          items={validtypes}
          label="Validity"

        />

        {selectedTypeValidity === "date" && (
          <DatePickerViews
            control={control}
            name={`${namePrefix}.validUpto`}
            label="Valid Upto"
            placeHolder={"Valid Upto"}
          />
        )}

        <OlmsFormInput
          control={control}
          name={`${namePrefix}.addressPremises`}
          label="Complete Address of the Premises"
          placeholder="Complete Address of the Premises"
        />
        <OLMSMultiSelectDropdown
          control={control}
          name={`${namePrefix}.districtsForSupply`}
          label="Proposed Districts for supplies"
          items={districtData}
          placeholder="Name(s) of the Districts to which supplies shall be made"
          onChange={handleCropChange}
        />
      </div>
    </div>
  );
}
