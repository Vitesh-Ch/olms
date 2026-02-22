import React from 'react';
import { useFormContext, UseFormReturn } from 'react-hook-form';
import { OlmsFormInput } from '@/components/olmsInputField';
import OlmsAadhaarField from '@/components/aadhaarNumberField';

export function ResponsiblePersonFields({ namePrefix, form}: { namePrefix: string, form: UseFormReturn<any> }) {
    const { control } = useFormContext();

    return (
        <div>
            <div className="mt-6 grid grid-cols-3 gap-x-12 gap-y-7">
                <OlmsFormInput control={control} name={`${namePrefix}.name`} label="Name" placeholder="Name of the person" />
                <OlmsFormInput
                    control={control}
                    name={`${namePrefix}.fatherName`}
                    label="Father name"
                    placeholder="Person father’s name"
                />
                <OlmsFormInput control={control} name={`${namePrefix}.age`} label="Age" placeholder="Age" />
                <OlmsFormInput
                    control={control}
                    name={`${namePrefix}.designation`}
                    label="Designation"
                    placeholder="Designation"
                />
                <OlmsFormInput
                    control={control}
                    name={`${namePrefix}.qualification`}
                    label="qualification"
                    placeholder="qualification"
                />
                <OlmsFormInput
                    control={control}
                    name={`${namePrefix}.residentialAddress`}
                    label="Residential address"
                    placeholder="Residential address"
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
               <OlmsAadhaarField form={form} name={`${namePrefix}.aadharNumber`}/>

            </div>
        </div>
    );
}
