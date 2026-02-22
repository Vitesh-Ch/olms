import React, { useEffect } from 'react';
import { useFormContext } from 'react-hook-form';
import { OlmsFormInput } from '@/components/olmsInputField';
import { OlmsYesOrNoField } from '@/components/olmsYesOrNoField';
import { Text } from '@/components/ui/typography';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { OlmsFormTextarea } from '@/components/olms-textarea-field';

export const MBEquipment = [
    {
        key: 'fumigationCovers',
        label: 'Fumigation covers (Covers)',
    },
    {
        key: 'gasLeakChecker',
        label: 'Gas leak checker',
    },
    {
        key: 'halideLeakDetector',
        label: 'Halide leak detector',
    },
    {
        key: 'vaporizerLPG',
        label: 'Vaporizer fitted with LPG or Electric Heater',
    },
    {
        key: 'gasMonitor',
        label: 'Gas monitor equipment',
    },
    {
        key: 'stopWatch',
        label: 'Stop watch',
    },
    {
        key: 'thermometer',
        label: 'Thermometer',
    },
    {
        key: 'axialfans',
        label: 'Axial fans',
    },
    {
        key: 'gasMask',
        label: 'Gas mask',
    },
    {
        key: 'selfContainedApparatus',
        label: 'Self contained breathing apparatus(SCBA)',
    },
    {
        key: 'MBCanApplicator',
        label: 'MB can applicator',
    },
    {
        key: 'sandSnakes',
        label: 'Sand snakes',
    },
    {
        key: 'calculator',
        label: 'Calculator',
    },
    {
        key: 'measuringTape',
        label: 'Measuring tape',
    },
    {
        key: 'gasDistributionPipes',
        label: 'Gas distribution pipes',
    },
    {
        key: 'gasSamplingTube',
        label: 'Gas sampling tube/pipes',
    },
    {
        key: 'y/tConnection',
        label: 'Y/T- connection',
    },
    {
        key: 'adhesiveTape',
        label: 'Adhesive/Sealing tape',
    },
    {
        key: 'gasDetector',
        label: 'Gas detector tubes',
    },
    {
        key: 'pumpGasDetectors',
        label: 'Pump for gas detectors tubes',
    },
    {
        key: 'gloves',
        label: 'Gloves',
    },
    {
        key: 'Resuscitator',
        label: 'Resuscitator',
    },
    {
        key: 'toolBox',
        label: 'Tool box',
    },
    {
        key: 'firstAidBox',
        label: 'First aid box',
    },
    {
        key: 'plasticRopes',
        label: 'Plastic ropes(to hold sheets in place)',
    },
    {
        key: 'fireExtinguishers',
        label: 'Fire extinguishers',
    },
    {
        key: 'ProtectiveApron',
        label: 'Protective apron or boiler suit',
    },
] as const;

export function MethylBromideEquipmentDetails({ namePrefix }: { namePrefix: string }) {
    const { control, watch, setValue, getValues } = useFormContext();

    return (
        <div>
            <div className="mt-6 gap-y-7">
                <div className="mt-4 w-full rounded-lg border border-[#2F4859] bg-white p-4 opacity-100">
                    {MBEquipment.map((field) => (
                        <div key={field.key} className="rounded-lg border border-[#2F4859] p-1 opacity-100 mt-4">
                            <Accordion type="single" collapsible className="pl-3 pr-3">
                                <AccordionItem value="item-1">
                                    <AccordionTrigger>
                                        <Text className="font-bold text-[#0B5F72]">{field.label}</Text>
                                    </AccordionTrigger>
                                    <AccordionContent className="p-2">
                                        <div className="grid grid-cols-2 gap-x-12 gap-y-7 mt-6">
                                            <OlmsFormInput
                                                control={control}
                                                name={`${namePrefix}.${field.key}.minUnits`}
                                                label="Min No of units"
                                                placeholder="Minimum No of Units"
                                            />
                                            <OlmsFormInput
                                                control={control}
                                                name={`${namePrefix}.${field.key}.availableUnits`}
                                                label="Available units"
                                                placeholder="Available units"
                                            />
                                            <OlmsFormTextarea
                                                control={control}
                                                name={`${namePrefix}.${field.key}.purpose`}
                                                label="Purpose"
                                                
                                            />
                                            <OlmsFormTextarea
                                                control={control}
                                                name={`${namePrefix}.${field.key}.specifications`}
                                                label="Specifications"
                                                
                                            />
                                        </div>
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
