import React, { useState } from 'react';
import { useFormContext, UseFormReturn } from 'react-hook-form';
import { Text } from '@/components/ui/typography';
import { ChevronDown, ChevronUp } from 'lucide-react';
import DynamicArrayInput from '@/components/shared/dynamic-array-input';
import { Breeder } from './Breeder';
import { OlmsFormInput } from '@/components/olmsInputField';

const accordionFields = [
  { field: 'Breeder details', value: 'breederDetails', buttonName: 'Add Breeder' },
  { field: 'Breeding staff', value: 'breedingStaff', buttonName: 'Add Breeding staff' },
  { field: 'Seed production staff', value: 'seedProductionStaff', buttonName: 'Add Production staff' },
  { field: 'Seed processing staff', value: 'seedProcessingStaff', buttonName: 'Add Processing staff' },
  { field: 'Seed analyst & testing staff', value: 'seedAnalystStaff', buttonName: 'Add Analyst & Testing staff' },
];

export function RandDPersonalFcilities({ namePrefix, form }: { namePrefix: string; form: UseFormReturn<any> }) {
  const { watch } = useFormContext();
  const [openAccordions, setOpenAccordions] = useState<Set<number>>(new Set());

  const toggleAccordion = (index: number) => {
    setOpenAccordions((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(index)) {
        newSet.delete(index);
      } else {
        newSet.add(index);
      }
      return newSet;
    });
  };

  return (
    <div className="space-y-4 mt-4">
      <div className='flex flex-row items-center space-x-4'>
        <Text className="font-semibold">Breeding staff</Text>
        <OlmsFormInput
          control={form.control}
          name={`${namePrefix}.breedingStaff`}
          label="Staff Available"
          placeholder="Staff Available"
          type="number"
        />
      </div>
      <div className='flex flex-row items-center space-x-4'>
        <Text className="font-semibold">Seed production staff</Text>
        <OlmsFormInput
          control={form.control}
          name={`${namePrefix}.seedProductionStaff`}
          label="Staff Available"
          placeholder="Staff Available"
          type="number"
        />
      </div>
      <div className='flex flex-row items-center space-x-4'>
        <Text className="font-semibold">Seed processing staff</Text>
        <OlmsFormInput
          control={form.control}
          name={`${namePrefix}.seedProcessingStaff`}
          label="Staff Available"
          placeholder="Staff Available"
          type="number"
        />
      </div>
      <div className='flex flex-row items-center space-x-4'>
        <Text className="font-semibold">Seed analyst & testing staff</Text>
        <OlmsFormInput
          control={form.control}
          name={`${namePrefix}.seedAnalystStaff`}
          label="Staff Available"
          placeholder="Staff Available"
          type="number"
        />
      </div>
      {/* {accordionFields.map((breed, index) => {
        const sectionData = watch(`${namePrefix}.${breed.value}`) || [];
        const lastIndex = sectionData.length - 1;
        const lastEntry = sectionData[lastIndex] || {};

        const isLastEntryValid =
          lastEntry.name?.trim() &&
          lastEntry.qualification?.trim() &&
          lastEntry.experience &&
          lastEntry.dateOfJoining !== '' &&
          lastEntry.shift?.trim() &&
          lastEntry.responsibility?.trim() &&
          lastEntry.postHeld?.trim();

        return (
          <div key={index} className="mt-4 rounded-lg border shadow-sm">
            <div className="flex cursor-pointer items-center justify-between bg-gray-100 p-4" onClick={() => toggleAccordion(index)}>
              <Text className="font-semibold">{breed.field}</Text>
              <span className="text-xl">{openAccordions.has(index) ? <ChevronUp /> : <ChevronDown />}</span>
            </div>
            {openAccordions.has(index) && (
              <div className="border-t bg-white p-4">
                <DynamicArrayInput
                  form={form}
                  name={`${namePrefix}.${breed.value}`}
                  defaultValue={{
                    name: '',
                    qualification: '',
                    experience: '',
                    dateOfJoining: null,
                    shift: '',
                    responsibility: '',
                    postHeld: '',
                  }}
                  addButton={<span className="text-white">+ {breed.buttonName}</span>}
                  disable={!isLastEntryValid}
                  title= {breed.field}
                >
                  {(index: number) => (
                    <div className="mt-4 w-full rounded-lg border border-[#C1C1C1] bg-[#F4F4F4] p-6 opacity-100">
                      <Text className="text-md mb-4 text-left font-semibold text-black">
                        {breed.field} {index + 1}
                      </Text>
                      <Breeder namePrefix={`${namePrefix}.${breed.value}.${index}`} />
                    </div>
                  )}
                </DynamicArrayInput>
              </div>
            )}
          </div>
        );
      })} */}
    </div>
  );
}
