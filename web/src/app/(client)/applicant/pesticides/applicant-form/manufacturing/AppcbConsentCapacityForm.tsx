import React from 'react';
import { useFormContext } from 'react-hook-form';
import { OlmsFormInput } from '@/components/olmsInputField';
import { DatePickerViews } from '@/components/DatePicker';
import { DropdownItem, OlmsDropdownField } from '@/components/olmsDropdownSearch';
import { FormulationType } from '@/shared/utilities/enum/formulationType';
import { OLMSMultiSelectDropdown } from '@/components/OLMSMultiSelectField';

export function AppcbConsentCapacityForm({
  namePrefix,
  isFormulations,
  isDropDown,
}: {
  namePrefix: string;
  isFormulations?: boolean;
  isDropDown?: boolean;
}) {
  const { control, watch } = useFormContext();

  const validtypes: DropdownItem[] = [
    { value: "date", label: "Date" },
    { value: "permanent", label: "Permanent" },
  ];

  const dropDown :DropdownItem[] = [
    { value: FormulationType.GRANULES, label: "GRANULES" },
    { value: FormulationType.LIQUIDS, label: "LIQUIDS"},
    { value: FormulationType.WETTABLE_GRANULES, label: "WETTABLE GRANULES"},
    { value: FormulationType.POWDER, label: "POWDER"},
  ];
  const selectedTypeValidity = watch(`${namePrefix}.validityType`);

  if (isFormulations) {
    return (
      <div className="mt-6 grid grid-cols-2 gap-x-12 gap-y-7 mx-2">
        <OlmsDropdownField
          control={control}
          name={`${namePrefix}.validityType`}
          items={validtypes}
          label="Validity"
          placeholder="Validity Type"
        />

        {selectedTypeValidity === "date" && (
          <DatePickerViews
            control={control}
            name={`${namePrefix}.validity`}
            label="Valid Upto"
            views={["year", "month", "day"]}
            placeHolder="Valid Upto"
          />
        )}
      </div>
    );
  }

  return (
    <div>
      <div className="mt-6 grid grid-cols-2 gap-x-12 gap-y-7 mx-2">
        {isDropDown ? (
          <OLMSMultiSelectDropdown
            control={control}
            items={dropDown}
            name={`${namePrefix}.formulationType`}
            label="Formulation Type"
            placeholder="Formulation Type"
          />
        ) : (
          <OlmsFormInput
            control={control}
            name={`${namePrefix}.formulationType`}
            label="Formulation Type"
            placeholder="Formulation Type"
          />
        )}

        <OlmsFormInput
          control={control}
          name={`${namePrefix}.capacity`}
          label="Installed Capacity (KL/MTs)"
          placeholder="Installed Capacity (KL/MTs)"
        />

        <OlmsFormInput
          control={control}
          name={`${namePrefix}.appcbCapacity`}
          label="APPCB Consent Capacity (KL/MTs)"
          placeholder="APPCB Consent Capacity (KL/MTs)"
        />

        <OlmsDropdownField
          control={control}
          name={`${namePrefix}.validityType`}
          items={validtypes}
          label="Validity"
          placeholder="Validity Type"
        />

        {selectedTypeValidity === "date" && (
          <DatePickerViews
            control={control}
            name={`${namePrefix}.validity`}
            label="Valid Upto"
            views={["year", "month", "day"]}
            placeHolder="Valid Upto"
          />
        )}

      </div>
    </div>
  );
}
