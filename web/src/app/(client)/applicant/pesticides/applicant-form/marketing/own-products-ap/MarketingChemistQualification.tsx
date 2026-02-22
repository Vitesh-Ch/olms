import React from 'react';
import { useFormContext, UseFormReturn } from 'react-hook-form';
import { OlmsFormInput } from '@/components/olmsInputField';
import { OlmsDropdownField } from '@/components/olmsDropdownSearch';
import { DropdownItem } from '@/components/utils/dropdown-options';
import OlmsAadhaarField from '@/components/aadhaarNumberField';

export function MarketingChemistQualification({
    namePrefix,
    manufactureUnits,
    form,
    isManufactureUnit
}: {
    namePrefix: string;
    manufactureUnits?: DropdownItem[];
    form: UseFormReturn<any>;
    isManufactureUnit?: boolean;
}) {
    const { control } = useFormContext();

    return (
        <div>
            <div className="mt-6 grid grid-cols-3 gap-x-12 gap-y-7">
                <OlmsFormInput 
                control={control}
                 name={`${namePrefix}.name`}
                  label="Name" 
                  placeholder="Enter Name"
                 />
                <OlmsAadhaarField
                 form={form}
                  name={`${namePrefix}.aadhaar`} 
                />
                <OlmsFormInput
                    control={control}
                    name={`${namePrefix}.fatherName`}
                    label="Father Name"
                    placeholder="Enter Father Name"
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
                <OlmsFormInput
                    control={control}
                    name={`${namePrefix}.postalAddress`}
                    label="Postal address"
                    placeholder="Postal address"
                />
                <OlmsFormInput
                    control={control}
                    name={`${namePrefix}.mobileNumber`}
                    label="Phone number"
                    placeholder="Phone number"
                    maxLength={10}
                />

                <div className="col-span-2">
                    {
                     isManufactureUnit &&
                    <OlmsDropdownField
                        control={control}
                        name={`${namePrefix}.manufactureUnit`}
                        label="Manufacturing Unit"
                        placeholder="Select Manufacturing Unit"
                        items={manufactureUnits || []}
                    />
}
                </div>
            </div>
        </div>
    );
}
