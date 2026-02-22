'use client';

import React, { use, useEffect } from 'react';
import { useFormContext, UseFormReturn } from 'react-hook-form';
import DynamicArrayInput from '@/components/shared/dynamic-array-input';
import { SelfPesticidesForm } from '../../../marketing/own-products-ap/SelfPesticidesForm';
import { Text } from '@/components/ui/typography';

interface MarketerDetailsLegacyProps {
    namePrefix: string;
    form: UseFormReturn<any>;
    excludeAgreementField?: boolean;
}

export default function PesticidesSelection({ namePrefix, form, excludeAgreementField }: MarketerDetailsLegacyProps) {
    const { watch, setValue, getValues } = useFormContext();

    console.log('name', namePrefix)

    return (
        <div className="w-full">
            <div className="mt-4 w-full rounded-lg border-2 border-[#C1C1C1] bg-[#F4F4F4] p-3">
                <DynamicArrayInput
                    form={form}
                    name={namePrefix}
                    defaultValue={{
                        nameOfPesticide: '',
                        tradeName: '',
                        cibAndRcNo: '',
                    }}
                    addButton={<span className="text-white">+ Add Pesticides</span>}
                    title="Pesticides"
                >
                    {(index: number) => {
                        return (
                            <div className="mt-4 w-full p-3">
                                <Text className="mb-2 text-md font-semibold text-olms-primary-black">Pesticide {index + 1}</Text>
                                <SelfPesticidesForm
                                    namePrefix={`${namePrefix}.${index}`}
                                    excludeAgreementField={excludeAgreementField}
                                    form={form}
                                />
                            </div>
                        );
                    }}
                </DynamicArrayInput>
            </div>
        </div>
    );
}
