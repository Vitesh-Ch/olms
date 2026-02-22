import React from 'react';
import { useFormContext } from 'react-hook-form';
import { OlmsFormInput } from '@/components/olmsInputField';

export function QualificationFields({ namePrefix }: { namePrefix: string }) {
  const {
    control,
  } = useFormContext();

  return (
    <div>
      <div className="mt-6 grid grid-cols-2 gap-x-12 gap-y-7">
        <OlmsFormInput
          control={control}
          name={`${namePrefix}.name`}
          label="Name"
          placeholder="Enter Name"
        />
        <OlmsFormInput
          control={control}
          name={`${namePrefix}.designation`}
          label="Designation"
          placeholder="Enter Designation"
        />
        <OlmsFormInput
          control={control}
          name={`${namePrefix}.qualification`}
          label="Qualification"
          placeholder="Enter Qualification"
        />
        <OlmsFormInput
          control={control}
          name={`${namePrefix}.experience`}
          label="Experience"
          placeholder="Enter Experience"
        />
      </div>
    </div>
  );
}