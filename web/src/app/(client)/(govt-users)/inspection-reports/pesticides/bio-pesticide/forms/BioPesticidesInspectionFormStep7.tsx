'use client';

import { FC, useEffect, useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { ChevronRight, ChevronLeft } from 'lucide-react';
import { Text } from '@/components/ui/typography';
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion';
import { OlmsRadioField } from '@/components/OlmsRadioField';
import { OlmsFormInput } from '@/components/olmsInputField';
import { OlmsFormTextarea } from '@/components/olms-textarea-field';
import {
    PesticidesBioPesticidesInspectionReport,
    PesticidesBioPesticidesReportData,
} from '@/sharedinterfaces/pesticides/reports/PesticideInspectionReport.interface';
import { ApplicationStatus } from '@/sharedinterfaces/applicationStatus/applicationStatus.interface';
import { z } from 'zod';
import { useSession } from 'next-auth/react';
import { useParams } from 'next/navigation';
import { useLoading } from '@/hooks/use-loading';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { nameValidation, booleanValidation } from '@/sharedvalidation/validation-schema';

const minimumInfraOptionsSchema = z.object({
    existing: booleanValidation('Existing or not'),
    count: nameValidation('Count'),
    remarks: nameValidation('Remarks'),
});

const botanicalMinimumInfraSchema = z.object({
    manpowerRequirement: z.object({
        qcControlBiologist: minimumInfraOptionsSchema,
        sufficientPersonnel: minimumInfraOptionsSchema,
    }),
    generalRequirement: z.object({
        productionRoom: minimumInfraOptionsSchema,
        qcLab: minimumInfraOptionsSchema,
        formulationUnit: minimumInfraOptionsSchema,
        storeRoom: minimumInfraOptionsSchema,
        protectiveClothing: minimumInfraOptionsSchema,
        respiratoryDevices: minimumInfraOptionsSchema,
        firstAid: minimumInfraOptionsSchema,
        wasteDisposal: minimumInfraOptionsSchema,
        extractionRoom: minimumInfraOptionsSchema,
    }),
    botanicalPlantEqipment: z.object({
        phaseSeparationVessels: minimumInfraOptionsSchema,
        decanter: minimumInfraOptionsSchema,
        mixingVessels: minimumInfraOptionsSchema,
        centrifuge: minimumInfraOptionsSchema,
        soxhletApparatus: minimumInfraOptionsSchema,
        thermometer: minimumInfraOptionsSchema,
        chemicalCylinders: minimumInfraOptionsSchema,
        chemicalPumps: minimumInfraOptionsSchema,
        pressurePump: minimumInfraOptionsSchema,
        measuringCans: minimumInfraOptionsSchema,
        weighingMachine: minimumInfraOptionsSchema,
        counterScales: minimumInfraOptionsSchema,
        filtrationAssembly: minimumInfraOptionsSchema,
        distillationUnit: minimumInfraOptionsSchema,
        wristShaker: minimumInfraOptionsSchema,
        blender: minimumInfraOptionsSchema,
        vortex: minimumInfraOptionsSchema,
        largeContainers: minimumInfraOptionsSchema,
        fillingTrays: minimumInfraOptionsSchema,
        storageTank: minimumInfraOptionsSchema,
        fillingMachine: minimumInfraOptionsSchema,
        sealingMachine: minimumInfraOptionsSchema,
        packingAccessories: minimumInfraOptionsSchema,
    }),
    laboratoryEquipment: z.object({
        hplcSystem: minimumInfraOptionsSchema,
        phMeter: minimumInfraOptionsSchema,
        spectrophotometer: minimumInfraOptionsSchema,
        refrigerator: minimumInfraOptionsSchema,
        thermometer: minimumInfraOptionsSchema,
        microscope: minimumInfraOptionsSchema,
        autoclave: minimumInfraOptionsSchema,
        uvLamp: minimumInfraOptionsSchema,
        abelFlashPointApparatus: minimumInfraOptionsSchema,
        incubator: minimumInfraOptionsSchema,
        glassware: minimumInfraOptionsSchema,
        pipetteFillers: minimumInfraOptionsSchema,
        pipette: minimumInfraOptionsSchema,
        burette: minimumInfraOptionsSchema,
        tlcApparatusAccessories: minimumInfraOptionsSchema,
        microSyringes: minimumInfraOptionsSchema,
    }),
});

const bioPesticidesInspectionReportSchema7 = z.object({
    saleInspectionDetails: z.object({
        botanicalBiopesticides: botanicalMinimumInfraSchema,
    }),
});

const formatRequirementName = (key: string): string => {
    const nameMap: Record<string, string> = {
        qcControlBiologist: 'Quality Control Biologist',
        sufficientPersonnel: 'Sufficient personnel to supervise production, maintenance, stores etc.',
        extractionRoom: 'Extraction Room',
        productionRoom: 'Production Room',
        formulationUnit: 'Formulation Unit',
        storeRoom: 'Packing and storage room',
        qcLab: 'Quality control laboratory',
        protectiveClothing: 'Protective clothing',
        respiratoryDevices: 'Respiratory Devices',
        firstAid: 'First aid measures',
        wasteDisposal: 'Waste Disposal',
        phaseSeparationVessels: 'Phase Separation Vessels',
        decanter: 'Decanter',
        mixingVessels: 'Mixing vessels with stirrer',
        centrifuge: 'Centrifuge',
        soxhletApparatus: 'Soxhlet apparatus',
        thermometer: 'Electric oven with thermometer',
        chemicalCylinders: 'Chemical measuring cylinders',
        chemicalPumps: 'Chemical transfer pumps',
        pressurePump: 'Filter pressure pump',
        measuringCans: 'Measuring cans',
        weighingMachine: 'Electric weighing machine',
        counterScales: 'Counter Scales',
        filtrationAssembly: 'Filtration Assembly',
        distillationUnit: 'Water distillation unit',
        wristShaker: 'Wrist action shaker',
        blender: 'Blender',
        vortex: 'Vortex',
        largeContainers: 'Large air tight containers',
        fillingTrays: 'Material filling trays',
        storageTank: 'Storage tank',
        fillingMachine: 'Filling machine',
        sealingMachine: 'Sealing Machine',
        packingAccessories: 'Packing Accessories',
        hplcSystem: 'HPLC System',
        phMeter: 'pH Meter',
        spectrophotometer: 'Spectrophotometer',
        refrigerator: 'Refrigerator',
        microscope: 'Microscope',
        autoclave: 'Autoclave',
        uvLamp: 'UV Lamp',
        abelFlashPointApparatus: 'Abel Flash Point Apparatus',
        incubator: 'Incubator',
        glassware: 'Glassware viz. Conical Flasks, Test tubes, Beaker, Separating funnel, Funnels, Glass tubes, etc.',
        pipetteFillers: 'Pipette Fillers',
        pipette: 'Pipette',
        burette: 'Burette',
        tlcApparatusAccessories: 'TLC Apparatus Accessories',
        microSyringes: 'Micro Syringes',
    };
    return nameMap[key] || key;
};

interface InspectionBlockProps {
    onNext: (data: Partial<PesticidesBioPesticidesInspectionReport>, isConfirmOtp?: boolean) => void;
    onPrevious: () => void;
    applicationData: ApplicationStatus;
}

const BioPesticidesInspectionFormStep7: FC<InspectionBlockProps> = ({ onNext, onPrevious, applicationData }) => {
    const { data: session } = useSession();
    const { showLoading, hideLoading } = useLoading();
    const handleApiError = useApiErrorHandler();
    const params = useParams();
    const id = params.id as string;
    const accessToken = session?.accessToken ?? '';

    const saleData = applicationData?.verificationData?.saleInspectionDetails as PesticidesBioPesticidesReportData;

    const form = useForm({
        resolver: zodResolver(bioPesticidesInspectionReportSchema7),
        mode: 'all',
    });

    const { control, reset, handleSubmit, trigger } = form;

    // State to control accordion open/close
    const [openAccordions, setOpenAccordions] = useState<string[]>([]);

    useEffect(() => {
        reset({
            saleInspectionDetails: {
                botanicalBiopesticides: saleData?.botanicalBiopesticides || {
                    manpowerRequirement: {},
                    generalRequirement: {},
                    botanicalPlantEqipment: {},
                    laboratoryEquipment: {},
                },
            },
        });
    }, [saleData, reset]);
    useEffect(() => {
        form.trigger()
    }, [openAccordions]);

    const onSubmit = (data: Partial<PesticidesBioPesticidesInspectionReport>) => {
        onNext(data, false);
    };

    const onError = async (error: unknown) => {
        const allAccordionValues = [
            ...manpowerKeys.map((key) => `manpower-${key}`),
            ...generalKeys.map((key) => `general-${key}`),
            ...botanicalPlantEquipmentKeys.map((key) => `botanical-equipment-${key}`),
            ...laboratoryEquipmentKeys.map((key) => `lab-equipment-${key}`),
        ];
        setOpenAccordions(allAccordionValues);
        trigger();
    };

    const manpowerKeys = ['qcControlBiologist', 'sufficientPersonnel'];
    const generalKeys = [
        'productionRoom',
        'qcLab',
        'formulationUnit',
        'storeRoom',
        'protectiveClothing',
        'respiratoryDevices',
        'firstAid',
        'wasteDisposal',
        'extractionRoom',
    ];
    const botanicalPlantEquipmentKeys = [
        'phaseSeparationVessels',
        'decanter',
        'mixingVessels',
        'centrifuge',
        'soxhletApparatus',
        'thermometer',
        'chemicalCylinders',
        'chemicalPumps',
        'pressurePump',
        'measuringCans',
        'weighingMachine',
        'counterScales',
        'filtrationAssembly',
        'distillationUnit',
        'wristShaker',
        'blender',
        'vortex',
        'largeContainers',
        'fillingTrays',
        'storageTank',
        'fillingMachine',
        'sealingMachine',
        'packingAccessories',
    ];
    const laboratoryEquipmentKeys = [
        'hplcSystem',
        'phMeter',
        'spectrophotometer',
        'refrigerator',
        'thermometer',
        'microscope',
        'autoclave',
        'uvLamp',
        'abelFlashPointApparatus',
        'incubator',
        'glassware',
        'pipetteFillers',
        'pipette',
        'burette',
        'tlcApparatusAccessories',
        'microSyringes',
    ];

    return (
        <div className="h-auto mb-16 gap-x-4">
            <FormProvider {...form}>
                <form onSubmit={handleSubmit(onSubmit, onError)}>
                    <div className="mb-8 bg-white rounded-[10px] p-6 shadow-sm">
                        <Text className="col-span-2 text-lg font-semibold text-[#0B5F72]">
                            Minimum infrastructure facilities to be created by the manufacturers of botanical biopesticides
                            (Pyrethrum, Azadirachtin, Cymbopogon etc.) <span className="text-olms-secondary-red">*</span>
                        </Text>
                        <div>
                            <Text className="text-md font-semibold mt-4 mb-4">Manpower Requirement</Text>
                            <Accordion type="multiple" value={openAccordions} onValueChange={setOpenAccordions} className="space-y-4">
                                {manpowerKeys.map((key) => (
                                    <AccordionItem
                                        key={`manpower-${key}`}
                                        value={`manpower-${key}`}
                                        className="rounded-lg border-2 border-olms-primary-argent p-4 bg-white mt-4"
                                    >
                                        <AccordionTrigger className="text-[#0B5F72] font-semibold text-base hover:text-[#008F83]">
                                            {formatRequirementName(key)}
                                        </AccordionTrigger>
                                        <AccordionContent>
                                            <div className="space-y-4">
                                                <OlmsRadioField
                                                    control={form.control}
                                                    name={`saleInspectionDetails.botanicalBiopesticides.manpowerRequirement.${key}.existing`}
                                                    options={[
                                                        { label: 'Existing', value: true },
                                                        { label: 'Not Existing', value: false },
                                                    ]}
                                                />
                                                <OlmsFormInput
                                                    control={form.control}
                                                    name={`saleInspectionDetails.botanicalBiopesticides.manpowerRequirement.${key}.count`}
                                                    label="Count"
                                                    placeholder="Count"
                                                    type="number"
                                                />
                                                <OlmsFormTextarea
                                                    control={form.control}
                                                    name={`saleInspectionDetails.botanicalBiopesticides.manpowerRequirement.${key}.remarks`}
                                                    label="Remarks"
                                                />
                                            </div>
                                        </AccordionContent>
                                    </AccordionItem>
                                ))}
                                <Text className="text-md font-semibold mt-4 mb-4">General Requirement</Text>
                                {generalKeys.map((key) => (
                                    <AccordionItem
                                        key={`general-${key}`}
                                        value={`general-${key}`}
                                        className="rounded-lg border-2 border-olms-primary-argent p-4 bg-white mt-4"
                                    >
                                        <AccordionTrigger className="text-[#0B5F72] font-semibold text-base hover:text-[#008F83]">
                                            {formatRequirementName(key)}
                                        </AccordionTrigger>
                                        <AccordionContent>
                                            <div className="space-y-4">
                                                <OlmsRadioField
                                                    control={form.control}
                                                    name={`saleInspectionDetails.botanicalBiopesticides.generalRequirement.${key}.existing`}
                                                    options={[
                                                        { label: 'Existing', value: true },
                                                        { label: 'Not Existing', value: false },
                                                    ]}
                                                />
                                                <OlmsFormInput
                                                    control={form.control}
                                                    name={`saleInspectionDetails.botanicalBiopesticides.generalRequirement.${key}.count`}
                                                    label="Count"
                                                    placeholder="Count"
                                                    type="number"
                                                />
                                                <OlmsFormTextarea
                                                    control={form.control}
                                                    name={`saleInspectionDetails.botanicalBiopesticides.generalRequirement.${key}.remarks`}
                                                    label="Remarks"
                                                />
                                            </div>
                                        </AccordionContent>
                                    </AccordionItem>
                                ))}
                                <Text className="text-md font-semibold mt-4 mb-4">Botanical Plant Equipment Requirement</Text>
                                {botanicalPlantEquipmentKeys.map((key) => (
                                    <AccordionItem
                                        key={`botanical-equipment-${key}`}
                                        value={`botanical-equipment-${key}`}
                                        className="rounded-lg border-2 border-olms-primary-argent p-4 bg-white mt-4"
                                    >
                                        <AccordionTrigger className="text-[#0B5F72] font-semibold text-base hover:text-[#008F83]">
                                            {formatRequirementName(key)}
                                        </AccordionTrigger>
                                        <AccordionContent>
                                            <div className="space-y-4">
                                                <OlmsRadioField
                                                    control={form.control}
                                                    name={`saleInspectionDetails.botanicalBiopesticides.botanicalPlantEqipment.${key}.existing`}
                                                    options={[
                                                        { label: 'Existing', value: true },
                                                        { label: 'Not Existing', value: false },
                                                    ]}
                                                />
                                                <OlmsFormInput
                                                    control={form.control}
                                                    name={`saleInspectionDetails.botanicalBiopesticides.botanicalPlantEqipment.${key}.count`}
                                                    label="Count"
                                                    placeholder="Count"
                                                    type="number"
                                                />
                                                <OlmsFormTextarea
                                                    control={form.control}
                                                    name={`saleInspectionDetails.botanicalBiopesticides.botanicalPlantEqipment.${key}.remarks`}
                                                    label="Remarks"
                                                />
                                            </div>
                                        </AccordionContent>
                                    </AccordionItem>
                                ))}
                                <Text className="text-md font-semibold mt-4 mb-4">Laboratory Equipment Requirement</Text>
                                {laboratoryEquipmentKeys.map((key) => (
                                    <AccordionItem
                                        key={`lab-equipment-${key}`}
                                        value={`lab-equipment-${key}`}
                                        className="rounded-lg border-2 border-olms-primary-argent p-4 bg-white mt-4"
                                    >
                                        <AccordionTrigger className="text-[#0B5F72] font-semibold text-base hover:text-[#008F83]">
                                            {formatRequirementName(key)}
                                        </AccordionTrigger>
                                        <AccordionContent>
                                            <div className="space-y-4">
                                                <OlmsRadioField
                                                    control={form.control}
                                                    name={`saleInspectionDetails.botanicalBiopesticides.laboratoryEquipment.${key}.existing`}
                                                    options={[
                                                        { label: 'Existing', value: true },
                                                        { label: 'Not Existing', value: false },
                                                    ]}
                                                />
                                                <OlmsFormInput
                                                    control={form.control}
                                                    name={`saleInspectionDetails.botanicalBiopesticides.laboratoryEquipment.${key}.count`}
                                                    label="Count"
                                                    placeholder="Count"
                                                    type="number"
                                                />
                                                <OlmsFormTextarea
                                                    control={form.control}
                                                    name={`saleInspectionDetails.botanicalBiopesticides.laboratoryEquipment.${key}.remarks`}
                                                    label="Remarks"
                                                />
                                            </div>
                                        </AccordionContent>
                                    </AccordionItem>
                                ))}
                            </Accordion>
                        </div>
                    </div>
                    <div className="flex flex-row items-center justify-between">
                        <Button
                            onClick={onPrevious}
                            type="button"
                            className="w-48 h-14 mr-5 mt-7 text-olms-primary-green bg-olms-primary-white text-xl py-5 px-4 rounded-md hover:opacity-90 focus:outline-none border-2 rounded-lg border-olms-primary-green flex justify-between items-center"
                        >
                            <ChevronLeft style={{ width: '30px', height: '30px' }} />
                            <span className="flex-grow text-center">Prev</span>
                        </Button>
                        <Button
                            type="submit"
                            className="w-48 h-14 bg-olms-linear-gradient mt-7 text-white text-xl py-4 px-4 rounded-md hover:opacity-90 focus:outline-none"
                            style={{
                                background: 'linear-gradient(207deg, #4BBA5C 0%, #008F83 100%)',
                            }}
                        >
                            <span className="flex-grow text-center">Next</span>
                            <ChevronRight style={{ width: '30px', height: '30px' }} />
                        </Button>
                    </div>
                </form>
            </FormProvider>
        </div>
    );
};

export default BioPesticidesInspectionFormStep7;