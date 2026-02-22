'use client';

import { UseFormReturn } from 'react-hook-form';
import { AddressComponents } from '@/components/addressFields';
import { Text } from '@/components/ui/typography';
import DynamicArrayInput from '@/components/shared/dynamic-array-input';
import React, { useEffect } from 'react';
import {
    FertilizerApplicationDataType,
} from '@/sharedinterfaces/seeds/seedsTypes';
import {
    FertilizersManufacturingLicenseAmendments,
} from '@/sharedinterfaces/fertilizers/amendment/manufacturing/fertilizersLicenseAmendments';

export function FertilizersAdditionOfStorageUnit({
    form,
    amendmentApplication,
}: {
    form: UseFormReturn<any>;
    amendmentApplication: FertilizerApplicationDataType;
}) {
    const { control } = form;

    useEffect(() => {
        form.reset({
            ...form.getValues(),
            additionOfStorageUnit: {
                ...form.getValues('additionOfStorageUnit'),
                storageAddress:
                    (amendmentApplication?.amendmentData as FertilizersManufacturingLicenseAmendments)?.additionOfStorageUnit
                        ?.storageAddress || {},
            },
        });
    }, [amendmentApplication?.amendmentData, form]);

    return (
        <div className="mb-4 mt-4">
            <div>
                <Text className="text-2xl font-semibold text-olms-primary-dark-blue">
                    Details to add Godown Address <span className="text-olms-secondary-red">*</span>
                </Text>
            </div>
            <DynamicArrayInput
                form={form}
                name="additionOfStorageUnit.storageAddress"
                defaultValue={{
                    firmName: '',
                    doorNo: '',
                    vtc: '',
                    mmc: '',
                    district: '',
                    location: '',
                    pinCode: '',
                    coordinates: '',
                }}
                addButton={<span className="text-white">+ Add Godown address</span>}
                title="New Godown Address"
            >
                {(index) => (
                    <div className="border-2 border-[#C1C1C1] rounded-lg p-6 w-full bg-[#F4F4F4] mt-4">
                        <Text className="font-semibold text-md text-black text-left mb-4">New Godown Address {index + 1}</Text>
                        <AddressComponents
                            control={control}
                            namePrefix={`additionOfStorageUnit.storageAddress.${index}`}
                            isGeolocation={true}
                        />
                    </div>
                )}
            </DynamicArrayInput>
        </div>
    );
}
