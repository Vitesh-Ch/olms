'use client';

import { FieldValues, UseFormReturn, useWatch } from 'react-hook-form';
import { Text } from '@/components/ui/typography';
import DynamicArrayInput from '@/components/shared/dynamic-array-input';
import { OlmsFormInput } from '@/components/olmsInputField';
import { OlmsRadioField } from '@/components/OlmsRadioField';
import { OlmsFormTextarea } from '@/components/olms-textarea-field';

type InspectionOfficerProps<T extends FieldValues> = {
    form: UseFormReturn<any>;
    namePrefix: string;
}

export const InspectionOfficer = <T extends FieldValues>({ form, namePrefix }: InspectionOfficerProps<T>) => {

    const inspectionDetailsWatch = form.watch(namePrefix) || [];
    const inspectionDetailsIndex = inspectionDetailsWatch.length - 1;
    const inspectionDetailsEntry = inspectionDetailsWatch[inspectionDetailsIndex] || {};
    const isInspectionDetailsEntryValid =
        !!inspectionDetailsEntry.inspectorName?.trim() &&
        !!inspectionDetailsEntry.inspectorDesignation?.trim() &&
        !!inspectionDetailsEntry.recommended !== undefined;

        const inspectors = useWatch({
            control: form.control,
            name: namePrefix,
          }) || [];

    return (
        <>
            <Text className="text-2xl font-semibold text-olms-primary-dark-blue">
                Details of Inspecting officer <span className="text-olms-secondary-red">*</span>
            </Text>
            {/* <div className="border-2 border-[#C1C1C1] rounded-lg p-5 w-full bg-[#F4F4F4] mt-4">
                <DynamicArrayInput
                    form={form}
                    name={namePrefix}
                    defaultValue={{
                        inspectorName: "",
                        inspectorDesignation: '',
                        recommended: undefined,
                    }}
                    addButton={<span className="text-white">+ Add Inspector</span>}
                    disable={!isInspectionDetailsEntryValid}
                    title="Godown"
                >
                    {(index: number) => (
                        <div className="p-1 w-full mt-4">
                            <Text className="text-md font-semibold text-olms-primary-black mb-2">
                                Inspecting Officer {index + 1}
                            </Text>
                            <div className='mb-3'>
                                <OlmsFormInput
                                    control={form.control}
                                    name={`${namePrefix}.${index}.inspectorName`}
                                    label="Name of the Inspector"
                                    placeholder="Name of the Inspector"
                                />
                            </div>
                            <div className='mb-2'>

                                <OlmsFormInput
                                    control={form.control}
                                    name={`${namePrefix}.${index}.inspectorDesignation`}
                                    label="Designation of the Inspector"
                                    placeholder="Designation of the Inspector"
                                />
                            </div>
                            <Text className="text-sm font-semibold text-olms-primary-clack mt-4 mb-4">
                                Recommendation of the inspecting officer: <span className="text-olms-secondary-red">*</span>
                            </Text>
                            <OlmsRadioField
                                control={form.control}
                                name={`${namePrefix}.${index}.recommended`}
                                options={[
                                    { label: "Recommended", value: true },
                                    { label: "Not Recommended", value: false },
                                ]}
                            />
                        </div>
                    )}
                </DynamicArrayInput>
            </div> */}
            <div className="border-2 border-[#C1C1C1] rounded-lg p-5 w-full bg-[#F4F4F4]">
                <DynamicArrayInput
                    form={form}
                    name={namePrefix}
                    defaultValue={{
                        inspectorName: '',
                        inspectorDesignation: '',
                        recommended: undefined,
                    }}
                    addButton={<span className="text-white">+ Add Inspector</span>}
                    disable={!isInspectionDetailsEntryValid}
                    title="Inspector Officer"
                >
                    {(index: number) => {
                        const inspector = inspectors?.[index];
                        const recommendedValue = inspector?.recommended;

                        return (
                            <div className="p-1 w-full mt-4">
                                <Text className="text-md font-semibold text-olms-primary-black mb-2">
                                    Inspecting Officer {index + 1}
                                </Text>

                                <div className="mb-3">
                                    <OlmsFormInput
                                        control={form.control}
                                        name={`${namePrefix}.${index}.inspectorName`}
                                        label="Name of the Inspector"
                                        placeholder="Name of the Inspector"
                                    />
                                </div>

                                <div className="mb-2">
                                    <OlmsFormInput
                                        control={form.control}
                                        name={`${namePrefix}.${index}.inspectorDesignation`}
                                        label="Designation of the Inspector"
                                        placeholder="Designation of the Inspector"
                                    />
                                </div>

                                <Text className="text-sm font-semibold text-olms-primary-clack mt-4 mb-4">
                                    Recommendation of the inspecting officer:{' '}
                                    <span className="text-olms-secondary-red">*</span>
                                </Text>

                                <OlmsRadioField
                                    control={form.control}
                                    name={`${namePrefix}.${index}.recommended`}
                                    options={[
                                        { label: 'Recommended for issue of License', value: true },
                                        { label: 'If No, furnish the reason', value: false },
                                    ]}
                                />
                                <div className="mt-4">
                                    {recommendedValue === false && (
                                        <OlmsFormTextarea
                                            control={form.control}
                                            name={`${namePrefix}.${index}.reason`}
                                            label=""
                                            placeholder="Description"
                                        />
                                    )}
                                </div>
                            </div>
                        );
                    }}
                </DynamicArrayInput>
            </div>
        </>
    );
};
