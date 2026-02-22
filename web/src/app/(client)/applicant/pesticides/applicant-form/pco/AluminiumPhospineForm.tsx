import React, { useState } from 'react';
import { useFormContext, UseFormReturn } from 'react-hook-form';
import { Text } from '../../../../../../components/ui/typography';
import DynamicArrayInput from '../../../../../../components/shared/dynamic-array-input';
import { OlmsFormInput } from '../../../../../../components/olmsInputField'
import { OlmsDatePicker } from '@/components/olmsDatePicker';
import { OlmsDocsUpload } from '@/components/olmsDocUpload';
import { DatePickerViews } from '@/components/DatePicker';
import { Upload } from '@/sharedinterfaces/document/document.interface';

export function CIBRCDetailsForm({
  namePrefix,
  form,
}: {
  namePrefix: string;
  form: UseFormReturn<any> | undefined;
}) {
  const { control, watch } = useFormContext();
  const cibrcDetails = watch(namePrefix) || [];
  const lastIndex = cibrcDetails.length - 1;
  const lastEntry = cibrcDetails[lastIndex] || {};
  const isLastEntryValid =
    lastEntry.name?.trim() &&
    lastEntry.registrationNo?.trim() &&
    lastEntry.validity;

  function handleFileUploadWrapper(files: Upload, arg1: string) {
    throw new Error('Function not implemented.');
  }

  function handleRemoveWrapper(doc: string, arg1: string): Promise<void> {
    throw new Error('Function not implemented.');
  }

  return (
    <div className="space-y-4 rounded-lg border border-[#C1C1C1] bg-[#F4F4F4] p-6 opacity-100">
      <DynamicArrayInput
        form={form}
        name={namePrefix}
        defaultValue={{
          name: '',
          registrationNo: '',
          validity: '',
        }}
        addButton={<span className="text-white">+ Add type</span>}
        disable={!isLastEntryValid}
        title='CIBRC Details'
      >
        {(index: number) => (
          <div className="mt-4 w-full ">
            <Text className="text-md mb-4 text-left font-semibold text-black">
            Aluminium Phospine {index + 1}
            </Text>
            <div className="mt-4 grid grid-cols-3 gap-x-12 gap-y-7">
              <OlmsFormInput
                control={control}
                name={`${namePrefix}.${index}.name`}
                label="Name"
                placeholder="Name"
              />
              <OlmsFormInput
                control={control}
                name={`${namePrefix}.${index}.registrationNo`}
                label="Registration No"
                placeholder="Registration Number"
              />
               <OlmsFormInput
                control={control}
                name={`${namePrefix}.${index}.name`}
                label="Name"
                placeholder="Name"
              />
              <OlmsFormInput
                control={control}
                name={`${namePrefix}.${index}.registrationNo`}
                label="Registration No"
                placeholder="Registration Number"
              />
              <DatePickerViews
                control={control}
                name={`${namePrefix}.${index}.validity`}
                label="Date of Purchase"
                placeHolder="Date of Purchase"
                views={['year', 'month', 'day']}
              />
               <DatePickerViews
                control={control}
                name={`${namePrefix}.${index}.validity`}
                label="Date of Purchase"
                placeHolder="Date of Purchase"
                views={['year', 'month', 'day']}
              />
               <OlmsDocsUpload
            control={control}
            isPDFAllowed={true}
            name="firmDetails.uploadDocs"
            label="uploadDocs"
            onFileUpload={(files: Upload) => {
              handleFileUploadWrapper(files, "uploadDocs");
            }}
            onRemove={(doc: string) => handleRemoveWrapper(doc, "uploadDocs")}
            subLabel="Upload the Copy of Statement showing existing stock particulars of insecticides used for Pest Control Operations"
          />
            </div>
          </div>
        )}
      </DynamicArrayInput>
    </div>
  );
}