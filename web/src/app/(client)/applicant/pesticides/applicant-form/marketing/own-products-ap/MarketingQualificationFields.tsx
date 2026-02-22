import React from 'react';
import { useFormContext } from 'react-hook-form';
import { OlmsFormInput } from '@/components/olmsInputField';

export function MarketingQualificationFields({ namePrefix }: { namePrefix: string }) {
  const {
    control,
  } = useFormContext();

  return (
    <div>
      <div className="mt-6 grid grid-cols-3 gap-x-12 gap-y-7">
        <OlmsFormInput
          control={control}
          name={`${namePrefix}.name`}
          label="Name"
          placeholder="Name of the Personnel"
        />
        <OlmsFormInput
          control={control}
          name={`${namePrefix}.fatherName`}
          label="Father name"
          placeholder="Enter Father name"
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
          placeholder="Enter Experience (in Years and Months)"
        />
      </div>
    </div>
  );
}