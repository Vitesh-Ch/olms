"use client"
import { useFormContext } from 'react-hook-form';
import React, { useState } from 'react';
import { OlmsDropdownField } from '@/components/olmsDropdownSearch';
import { OlmsFormInput } from '@/components/olmsInputField';
import { DropdownItem, States} from '@/components/utils/dropdown-options';

export function ManufacturingLicenseForm({ namePrefix }: { namePrefix: string }) {
const filteredStates = States.filter((item) => item.label !== 'Andhra Pradesh');
    const {
        control,
        formState: { errors },
    } = useFormContext();

    const [getStateValue, setStateValue] = useState<DropdownItem[]>([]);

    const handleStateChange = (selectedValue: string) => {
        const filteredState = filteredStates.filter((item) => item.value === selectedValue);
        setStateValue(filteredState);
    };
    return (
        <div>
            <div className="mt-6 grid grid-cols-3 gap-x-12 gap-y-7">
                <OlmsDropdownField
                    control={control}
                    name={`${namePrefix}.state`}
                    label="State Name"
                    items={filteredStates}
                    placeholder="Name of the State"
                    onChange={(e) => handleStateChange(e.target.value)}
                />
                <OlmsFormInput
                    control={control}
                    name={`${namePrefix}.licenseNo`}
                    label="License No"
                    placeholder="License No"
                />
                <OlmsFormInput
                    control={control}
                    name={`${namePrefix}.address`}
                    label="Address"
                    placeholder="Full Address of the Premises"
                />
            </div>
        </div>
    );
}
