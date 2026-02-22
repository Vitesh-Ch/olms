import React, { useEffect, } from 'react';
import { useFormContext, UseFormReturn, FieldValues, Control, Path } from 'react-hook-form';
import { OlmsFormInput } from '@/components/olmsInputField';
import { OlmsYesOrNoField } from '@/components/olmsYesOrNoField';
import { Text } from '@/components/ui/typography';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { OlmsFormTextarea } from '@/components/olms-textarea-field';
import { OLMSMultiSelectDropdown } from "@/components/OLMSMultiSelectField";

export const aluminimumPhosphideEquiments = [
    {
        key: 'fumigationCovers',
        label: 'Fumigation covers (Tarpaulin)',
    },
    {
        key: 'sandSnakes',
        label: 'Sand snakes',
    },
    {
        key: 'hygrometer',
        label: 'Hygrometer',
    },
    {
        key: 'toolBox',
        label: 'Tool box',
    },
    {
        key: 'adhesiveTape',
        label: 'Adhesive tape(Plastic)',
    },
    {
        key: 'metalProbeALPTablets',
        label: 'Metal Probe for introducing ALP tablets',
    },
    {
        key: 'gasMask',
        label: 'Gas mask(Full vision face mask)',
    },
    {
        key: 'canisterALP',
        label: 'Canister for use with ALP or Universal',
    },
    {
        key: 'dustMasks',
        label: 'Dust masks',
    },
    {
        key: 'portableOxgyenCylinder',
        label: 'Portable Oxgyen cylinder with nose and mouth cap',
    },
    {
        key: 'firstAidBox',
        label: 'First aid box',
    },
    {
        key: 'goggles',
        label: 'Goggles',
    },
    {
        key: 'gloves',
        label: 'Gloves',
    },
    {
        key: 'resusciator',
        label: 'Resuscitator',
    },
    {
        key: 'gumBoats',
        label: 'Gum boats',
    },
    {
        key: 'phosphineGas',
        label: 'Phosphine gas detection strips',
    },
    {
        key: 'dragerType',
        label: 'Drager type multi - gas detector tubes',
    },
    {
        key: 'phosphineAlertnal',
        label: 'Phosphine: Alertnal monitor',
    },
    {
        key: 'fireExtinguishers',
        label: 'Fire extinguishers',
    },
    {
        key: 'magnifier',
        label: 'Magnifier (Pocket type)',
    },
    {
        key: 'specimenTubes',
        label: 'Specimen tubes',
    },
    {
        key: 'plasticSamplingBags',
        label: 'Plastic sampling bags',
    },
    {
        key: 'gasMonitor',
        label: 'Gas monitor equipment',
    },
    {
        key: 'computerAndInternet',
        label: 'Computer with mass store device and internet',
    },
    {
        key: 'digitalCameraPhotography',
        label: 'Digital camera having facility of video photography',
    },
] as const;


interface aluminimumProps<T extends FieldValues> {
    control: Control<T>;
    namePrefix: Path<T>;
    onSelect: (values: string[]) => void
}

export const AluminiumPhosphideEquipmentDetails = <T extends FieldValues>({
    control,
    namePrefix,
    onSelect,
}: aluminimumProps<T>) => {
    const { watch } = useFormContext<T>();
    const selectedFumigationCovers = watch(`${namePrefix}.fumigationCovers.dropDown` as Path<T>) || [] as string[];
    const fumigationCoverOptions = [
        { label: 'Low Density Polythene Films', value: 'lowDensityPolytheneFilms' },
        { label: 'Rubberized Polythene Sheets', value: 'rubberizedPolytheneSheets' },
    ];

    return (
        <div>
            <div className="mt-6 gap-y-7">
                <div className="mt-4 w-full bg-white p-4 opacity-100">
                    {aluminimumPhosphideEquiments.map((field) => (
                        <div key={field.key} className="rounded-lg border border-[#2F4859] p-1 opacity-100 mt-4">
                            <Accordion type="single" collapsible>
                                <AccordionItem value="item-1">
                                    <AccordionTrigger>
                                        <Text className="font-bold text-[#0B5F72]">{field.label}</Text>
                                    </AccordionTrigger>
                                    <AccordionContent className="p-2">
                                        {field.key === 'fumigationCovers' ? (
                                            <div className="grid gap-x-12 gap-y-7 mt-6">
                                                <OLMSMultiSelectDropdown
                                                    control={control}
                                                    name={`${namePrefix}.fumigationCovers.dropDown` as Path<T>}
                                                    label="Select Fumigation Covers"
                                                    items={fumigationCoverOptions}
                                                    onChange={(values: string[]) => onSelect(values)}
                                                />
                                                {selectedFumigationCovers && selectedFumigationCovers.includes('lowDensityPolytheneFilms') && (
                                                    <div className="mt-2 p-4 border border-gray-300 rounded-lg grid gap-x-12 gap-y-7 ">
                                                        <Text className="font-bold text-[#0B5F72]">
                                                            Low Density Polythene Films
                                                        </Text>
                                                        <OlmsFormInput
                                                            control={control}
                                                            name={`${namePrefix}.fumigationCovers.lowDensityPolytheneFilms.minUnits` as Path<T>}
                                                            label="Min No of units"
                                                            placeholder="Minimum No of Units"
                                                        />
                                                        <OlmsFormInput
                                                            control={control}
                                                            name={`${namePrefix}.fumigationCovers.lowDensityPolytheneFilms.availableUnits` as Path<T>}
                                                            label="Available units"
                                                            placeholder="Available units"
                                                        />
                                                        <OlmsFormTextarea
                                                            control={control}
                                                            name={`${namePrefix}.fumigationCovers.lowDensityPolytheneFilms.purpose` as Path<T>}
                                                            label="Purpose"
                                                            placeholder="Purpose"
                                                        />
                                                        <OlmsFormTextarea
                                                            control={control}
                                                            name={`${namePrefix}.fumigationCovers.lowDensityPolytheneFilms.specifications` as Path<T>}
                                                            label="Specifications"
                                                            placeholder="Specifications"
                                                        />
                                                    </div>
                                                )}
                                                {selectedFumigationCovers && selectedFumigationCovers.includes('rubberizedPolytheneSheets') && (
                                                    <div className="mt-2 p-4 border border-gray-300 rounded-lg grid gap-x-12 gap-y-7">
                                                        <Text className="font-bold text-[#0B5F72]">
                                                            Rubberized Polythene Sheets
                                                        </Text>
                                                        <OlmsFormInput
                                                            control={control}
                                                            name={`${namePrefix}.fumigationCovers.rubberizedPolytheneSheets.minUnits` as Path<T>}
                                                            label="Min No of units"
                                                            placeholder="Minimum No of Units"
                                                        />
                                                        <OlmsFormInput
                                                            control={control}
                                                            name={`${namePrefix}.fumigationCovers.rubberizedPolytheneSheets.availableUnits` as Path<T>}
                                                            label="Available units"
                                                            placeholder="Available units"
                                                        />
                                                        <OlmsFormTextarea
                                                            control={control}
                                                            name={`${namePrefix}.fumigationCovers.rubberizedPolytheneSheets.purpose` as Path<T>}
                                                            label="Purpose"
                                                            placeholder="Purpose"
                                                        />
                                                        <OlmsFormTextarea
                                                            control={control}
                                                            name={`${namePrefix}.fumigationCovers.rubberizedPolytheneSheets.specifications` as Path<T>}
                                                            label="Specifications"
                                                            placeholder="Specifications"
                                                        />
                                                    </div>
                                                )}
                                            </div>
                                        ) : (
                                            <div className="grid gap-x-12 gap-y-7 mt-6">
                                                <OlmsFormInput
                                                    control={control}
                                                    name={`${namePrefix}.${field.key}.minUnits` as Path<T>}
                                                    label="Min No of units"
                                                    placeholder="Minimum No of Units"
                                                />
                                                <OlmsFormInput
                                                    control={control}
                                                    name={`${namePrefix}.${field.key}.availableUnits` as Path<T>}
                                                    label="Available units"
                                                    placeholder="Available units"
                                                />
                                                <OlmsFormTextarea
                                                    control={control}
                                                    name={`${namePrefix}.${field.key}.purpose` as Path<T>}
                                                    label="Purpose"
                                                    placeholder="Purpose"
                                                />
                                                <OlmsFormTextarea
                                                    control={control}
                                                    name={`${namePrefix}.${field.key}.specifications` as Path<T>}
                                                    label="Specifications"
                                                    placeholder="Specifications"
                                                />
                                            </div>
                                        )}
                                    </AccordionContent>
                                </AccordionItem>
                            </Accordion>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
