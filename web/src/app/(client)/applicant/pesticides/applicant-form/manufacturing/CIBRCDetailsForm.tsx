import React, { useState } from 'react';
import { useFormContext, UseFormReturn } from 'react-hook-form';
import { Text } from '../../../../../../components/ui/typography';
import DynamicArrayInput from '../../../../../../components/shared/dynamic-array-input';
import { OlmsFormInput } from '../../../../../../components/olmsInputField';
import { DatePickerViews } from '@/components/DatePicker';
import { DropdownItem, OlmsDropdownField } from '@/components/olmsDropdownSearch';

export function CIBRCDetailsForm({ namePrefix, form }: { namePrefix: string; form: UseFormReturn<any> | undefined }) {
    const { control, watch } = useFormContext();

    const validtypes: DropdownItem[] = [
        { value: "date", label: "Date" },
        { value: "permanent", label: "Permanent" },
    ];
    
    const cibrcDetails = watch(namePrefix) || [];
    const lastIndex = cibrcDetails.length - 1;
    const lastEntry = cibrcDetails[lastIndex] || {};
    const isLastEntryValid = lastEntry.name?.trim() && lastEntry.registrationNo?.trim() && lastEntry.validityType;

    return (
        <div className="space-y-4 rounded-lg border border-[#C1C1C1] bg-[#F4F4F4] p-6 opacity-100">
            <DynamicArrayInput
                form={form}
                name={namePrefix}
                defaultValue={{
                    name: '',
                    registrationNo: '',
                    validity: '',
                    validityType: ''
                }}
                addButton={<span className="text-white">+ Add New</span>}
                disable={!isLastEntryValid}
                title="CIB&RC Details"
            >
                {(index: number) => {
                    // Move this inside the callback
                    const selectedTypeValidity = watch(`${namePrefix}.${index}.validityType`);
                    
                    return (
                        <div className="mt-4 w-full ">
                            <Text className="text-md mb-4 text-left font-semibold text-black">
                                {'Pesticide'} {index + 1}
                            </Text>
                            <div className="mt-4 grid grid-cols-3 gap-x-12 gap-y-7">
                                <OlmsFormInput
                                    control={control}
                                    name={`${namePrefix}.${index}.name`}
                                    label="Name of the Pesticides/Insectides"
                                    placeholder="Name of the Pesticides/Insectides"
                                />
                                <OlmsFormInput
                                    control={control}
                                    name={`${namePrefix}.${index}.registrationNo`}
                                    label="Registration No"
                                    placeholder="CIB & RC Registration No"
                                />

                                <OlmsDropdownField
                                    control={control}
                                    name={`${namePrefix}.${index}.validityType`}
                                    items={validtypes}
                                    label="Validity"
                                    placeholder="Validity Type"
                                />

                                {selectedTypeValidity === 'date' && (
                                    <DatePickerViews
                                        control={control}
                                        name={`${namePrefix}.${index}.validity`}
                                        label="Valid Upto"
                                        views={['year', 'month', 'day']} 
                                        placeHolder={'Valid Upto'}
                                    />
                                )}
                            </div>
                        </div>
                    );
                }}
            </DynamicArrayInput>
        </div>
    );
}