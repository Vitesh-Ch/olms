import { useFormContext } from 'react-hook-form';
import React from 'react';
import { OlmsDropdownField } from '@/components/olmsDropdownSearch';
import { OlmsFormInput } from '@/components/olmsInputField';
import { shifts } from '@/components/utils/dropdown-options';
import { OlmsDatePicker } from '@/components/olmsDatePicker';

export function Breeder({ namePrefix }: { namePrefix: string }) {
  const {
    control,
    formState: { errors },
  } = useFormContext();
  return (
    <div>
      <div className="mt-6 grid grid-cols-3 gap-x-12 gap-y-7">
        <OlmsFormInput
          control={control}
          name={`${namePrefix}.name`}
          label="Name"
          placeholder="Enter Name"
        />
        <OlmsFormInput
          control={control}
          name={`${namePrefix}.qualification`}
          label="Qualification"
          placeholder="Qualification"
        />
        <OlmsFormInput
          control={control}
          name={`${namePrefix}.experience`}
          label="Experience in year"
          placeholder="Experience in year"
          type="number"
        />
        <OlmsDatePicker
          control={control}
          name={`${namePrefix}.dateOfJoining`}
          label="Date of Joining"
        />
        <OlmsDropdownField
          control={control}
          name={`${namePrefix}.shift`}
          label="Full Time/ Part Time"
          items={shifts}
          placeholder="Full Time/ Part Time"
        />
        <OlmsFormInput
          control={control}
          name={`${namePrefix}.responsibility`}
          label="Allocation of work/ Responsibility"
          placeholder="Allocation of work/ Responsibility"
        />
        <OlmsFormInput
          control={control}
          name={`${namePrefix}.postHeld`}
          label="Post Held Before Joining Organization"
          placeholder="Post Held Before Joining Organization"
        />
      </div>
    </div>
  );
}
