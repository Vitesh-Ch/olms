'use client';

import { FC, useEffect } from 'react';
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

const microbialBiopesticidesInfraSchema = z.object({
    manPowerRequirement: z.object({
        qcControlBiologist: minimumInfraOptionsSchema,
        sufficientPersonnel: minimumInfraOptionsSchema,
    }),
    generalRequirement: z.object({
        // postCulture: minimumInfraOptionsSchema,
        // mothOviPosition: minimumInfraOptionsSchema,
        // productionRoom: minimumInfraOptionsSchema,
        // diet: minimumInfraOptionsSchema,
        virusProcessingLab: minimumInfraOptionsSchema,
        qcLab: minimumInfraOptionsSchema,
        // formulationUnit: minimumInfraOptionsSchema,
        // coldStorage: minimumInfraOptionsSchema,
        washSterilizationFacility: minimumInfraOptionsSchema,
        storeRoom: minimumInfraOptionsSchema,
        protectiveClothing: minimumInfraOptionsSchema,
        respiratoryDevices: minimumInfraOptionsSchema,
        firstAid: minimumInfraOptionsSchema,
        wasteDisposal: minimumInfraOptionsSchema,
        // extractionRoom: minimumInfraOptionsSchema,
    }),
    plantEquipmentRequirement: z.object({
        plantFermentor: minimumInfraOptionsSchema,
        steamBioler: minimumInfraOptionsSchema,
        chillingPoint: minimumInfraOptionsSchema,
        airCompressor: minimumInfraOptionsSchema,
        roSoftener: minimumInfraOptionsSchema,
        distillationUnit: minimumInfraOptionsSchema,
        microCentrifuge: minimumInfraOptionsSchema,
        magneticStirrer: minimumInfraOptionsSchema,
        sieves: minimumInfraOptionsSchema,
        electronicWeighingBalance: minimumInfraOptionsSchema,
        blenderHomogenizer: minimumInfraOptionsSchema,
        vortex: minimumInfraOptionsSchema,
        vibroScreen: minimumInfraOptionsSchema,
        autoclavableBag: minimumInfraOptionsSchema,
        largeAirtightContainer: minimumInfraOptionsSchema,
        sealingMachine: minimumInfraOptionsSchema,
        strappingMachine: minimumInfraOptionsSchema,
        racksCabinet: minimumInfraOptionsSchema,
    }),
    labEquipmentRequirement: z.object({
        // hplcSystem: minimumInfraOptionsSchema,
        phMeter: minimumInfraOptionsSchema,
        spectrophotometer: minimumInfraOptionsSchema,
        refrigerator: minimumInfraOptionsSchema,
        thermometer: minimumInfraOptionsSchema,
        microscope: minimumInfraOptionsSchema,
        autoclave: minimumInfraOptionsSchema,
        uvLamp: minimumInfraOptionsSchema,
        // abelFlashPointApparatus: minimumInfraOptionsSchema,
        incubator: minimumInfraOptionsSchema,
        glassware: minimumInfraOptionsSchema,
        pipetteFillers: minimumInfraOptionsSchema,
        pipette: minimumInfraOptionsSchema,
        // burette: minimumInfraOptionsSchema,
        tlcApparatusAccessories: minimumInfraOptionsSchema,
        // microSyringes: minimumInfraOptionsSchema,
        waterBath: minimumInfraOptionsSchema,
        bodIncubator: minimumInfraOptionsSchema,
        hotAirOven: minimumInfraOptionsSchema,
        laminarFlow: minimumInfraOptionsSchema,
        balance: minimumInfraOptionsSchema,
        vacuumPump: minimumInfraOptionsSchema,
        hotPlate: minimumInfraOptionsSchema,
        deepFreezer: minimumInfraOptionsSchema,
        spirit: minimumInfraOptionsSchema,
        petriDish: minimumInfraOptionsSchema,
        titanium: minimumInfraOptionsSchema,
        haemocytometer: minimumInfraOptionsSchema,
        colonyCounter: minimumInfraOptionsSchema,
    }),
});

const bioPesticidesInspectionReportSchema8 = z.object({
    saleInspectionDetails: z.object({
        microbialBiopesticides: microbialBiopesticidesInfraSchema,
    }),
});

const formatRequirementName = (key: string): string => {
    const nameMap: Record<string, string> = {
        qcControlBiologist: 'Quality Control Biologist',
        sufficientPersonnel: 'Sufficient personnel to supervise production, maintenance, stores etc.',
        washSterilizationFacility:
            'Inoculation, Fermentor, & Sterilization Room and Formulation unit for Antagonistic bacteria/ Entomotoxic bacteria.',
        virusProcessingLab:
            'Production, Mixing & Drying Room and Formulation Unit for Antagonistic fungi/ Entomopathogenic fungi',
        storeRoom: 'Packaging and storage room',
        qcLab: 'Quality control laboratory',
        protectiveClothing: 'Protective Clothing',
        respiratoryDevices: 'Respiratory Devices',
        firstAid: 'First aid measures',
        wasteDisposal: 'Waste disposal arrangement in compliance with Pollution Control norms',
        // postCulture: 'Post Culture',
        // mothOviPosition: 'Moth Oviposition',
        // productionRoom: 'Production Room',
        // diet: 'Diet',
        // formulationUnit: 'Formulation Unit',
        // coldStorage: 'Cold Storage',
        // extractionRoom: 'Extraction Room',

        plantFermentor: 'Plant Fermentor with all accessories / Bioreactor / Shaker',
        steamBioler: 'Steam Boiler',
        chillingPoint: 'Chilling Point',
        airCompressor: 'Air Compressor',
        roSoftener: 'RO/ Softener (water treatment plant)',
        distillationUnit: 'Distillation Unit',
        microCentrifuge: 'Micro Centrifuge',
        magneticStirrer: 'Magnetic Stirrer',
        sieves: '300 m and 160 m Sieves',
        electronicWeighingBalance: 'Electronic Weighing Balance',
        blenderHomogenizer: 'Blender/Homogenizer',
        vortex: 'Vortex',
        vibroScreen: 'Vibro Screen',
        autoclavableBag: 'Autoclavable Bag',
        largeAirtightContainer: 'Large air tight container',
        sealingMachine: 'Pouch sealing machine',
        strappingMachine: 'Box strapping machine',
        racksCabinet: 'Racks and cabinet',

        autoclave: 'Autoclave',
        waterBath: 'Water Bath',
        incubator: 'Shaking incubator',
        spectrophotometer: 'Spectrophotometer',
        refrigerator: 'Refrigerator',
        thermometer: 'Thermo hygrometer',
        microscope: 'Microscope',
        uvLamp: 'U. V. light',
        bodIncubator: 'BOD Incubator',
        hotAirOven: 'Hot Air Oven',
        laminarFlow: 'Laminar Flow',
        phMeter: 'pH Meter',
        balance: 'Balance (2-3 decimal places)',
        vacuumPump: 'Vacuum Pump',
        hotPlate: 'Hot Plate',
        deepFreezer: 'Deep Freezer',
        spirit: 'Spirit',
        tlcApparatusAccessories: 'Microscope and all accessories',
        glassware: 'Glassware viz. Conical Flasks, Test tubes, Beaker etc.',
        petriDish: 'Petri Dish',
        titanium: 'Titanium inoculating needles',
        pipetteFillers: 'Pipette fillers',
        pipette: 'Pipettes (0.1 ml to 20 ml)',
        haemocytometer: 'Haemocytometer',
        colonyCounter: 'Colony Counter',
        // hplcSystem: 'HPLC System',
        // abelFlashPointApparatus: 'Abel Flash Point Apparatus',
        // // burette: 'Burette',
        // microSyringes: 'Micro Syringes',
    };
    return nameMap[key] || key;
};

interface InspectionBlockProps {
    onNext: (data: Partial<PesticidesBioPesticidesInspectionReport>, isConfirmOtp?: boolean) => void;
    onPrevious: () => void;
    applicationData: ApplicationStatus;
}

const BioPesticidesInspectionFormStep8: FC<InspectionBlockProps> = ({ onNext, onPrevious, applicationData }) => {
    const { data: session } = useSession();
    const { showLoading, hideLoading } = useLoading();
    const handleApiError = useApiErrorHandler();
    const params = useParams();
    const id = params.id as string;
    const accessToken = session?.accessToken ?? '';

    const saleData = applicationData?.verificationData?.saleInspectionDetails as PesticidesBioPesticidesReportData;

    const form = useForm({
        resolver: zodResolver(bioPesticidesInspectionReportSchema8),
        mode: 'all',
    });

    const { control, reset, handleSubmit } = form;

    useEffect(() => {
        reset({
            saleInspectionDetails: {
                microbialBiopesticides: saleData?.microbialBiopesticides || {
                    manPowerRequirement: {},
                    generalRequirement: {},
                    plantEquipmentRequirement: {},
                    labEquipmentRequirement: {},
                },
            },
        });
    }, [saleData, reset]);

    const onSubmit = (data: Partial<PesticidesBioPesticidesInspectionReport>) => {
        onNext(data, true);
    };

    const onError = (error: unknown) => {
        console.log('Form submission error:', error);
    };

    const manpowerKeys = ['qcControlBiologist', 'sufficientPersonnel'];
    const generalKeys = [
        // 'postCulture',
        // 'mothOviPosition',
        // 'productionRoom',
        // 'diet',
        'virusProcessingLab',
        'qcLab',
        // 'formulationUnit',
        // 'coldStorage',
        'washSterilizationFacility',
        'storeRoom',
        'protectiveClothing',
        'respiratoryDevices',
        'firstAid',
        'wasteDisposal',
        // 'extractionRoom',
    ];
    const plantEquipmentKeys = [
        'plantFermentor',
        'steamBioler',
        'chillingPoint',
        'airCompressor',
        'roSoftener',
        'distillationUnit',
        'microCentrifuge',
        'magneticStirrer',
        'sieves',
        'electronicWeighingBalance',
        'blenderHomogenizer',
        'vortex',
        'vibroScreen',
        'autoclavableBag',
        'largeAirtightContainer',
        'sealingMachine',
        'strappingMachine',
        'racksCabinet',
    ];
    const labEquipmentKeys = [
        'autoclave',
        'waterBath',
        'incubator',
        'refrigerator',
        'thermometer',
        'uvLamp',
        'bodIncubator',
        'hplcSystem',
        'phMeter',
        'spectrophotometer',
        'microscope',
        // 'abelFlashPointApparatus',
        'glassware',
        'pipetteFillers',
        'pipette',
        // 'burette',
        'tlcApparatusAccessories',
        // 'microSyringes',
        'hotAirOven',
        'laminarFlow',
        'balance',
        'vacuumPump',
        'hotPlate',
        'deepFreezer',
        'spirit',
        'petriDish',
        'titanium',
        'haemocytometer',
        'colonyCounter',
    ];

    return (
        <div className="h-auto mb-16 gap-x-4">
            <FormProvider {...form}>
                <form onSubmit={handleSubmit(onSubmit, onError)}>
                    <div className="mb-8 bg-white rounded-[10px] p-6 shadow-sm">
                        <Text className="col-span-2 text-lg font-semibold text-[#0B5F72]">
                            Minimum infrastructure facilities to be created by the manufacturers of microbial biopesticides
                            (Antagonistic fungi, Entomopathogenic fungi, Antagonistic bacteria, Entomotoxic bacteria).{' '}
                            <span className="text-olms-secondary-red">*</span>
                        </Text>
                        <div className=" ">
                            <Text className="text-md font-semibold mt-4 mb-4">Manpower Requirement</Text>
                            <Accordion type="single" collapsible className="space-y-4">
                                {/* Manpower Requirement Accordions */}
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
                                                    name={`saleInspectionDetails.microbialBiopesticides.manPowerRequirement.${key}.existing`}
                                                    options={[
                                                        { label: 'Existing', value: true },
                                                        { label: 'Not Existing', value: false },
                                                    ]}
                                                />
                                                <OlmsFormInput
                                                    control={control}
                                                    name={`saleInspectionDetails.microbialBiopesticides.manPowerRequirement.${key}.count`}
                                                    label="Count"
                                                    placeholder="Count"
                                                    type="number"
                                                />
                                                <OlmsFormTextarea
                                                    control={control}
                                                    name={`saleInspectionDetails.microbialBiopesticides.manPowerRequirement.${key}.remarks`}
                                                    label="Remarks"
                                                />
                                            </div>
                                        </AccordionContent>
                                    </AccordionItem>
                                ))}
                                <Text className="text-md font-semibold mt-4 mb-4">General Requirement</Text>
                                {/* General Requirement Accordions */}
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
                                                    name={`saleInspectionDetails.microbialBiopesticides.generalRequirement.${key}.existing`}
                                                    options={[
                                                        { label: 'Existing', value: true },
                                                        { label: 'Not Existing', value: false },
                                                    ]}
                                                />
                                                <OlmsFormInput
                                                    control={control}
                                                    name={`saleInspectionDetails.microbialBiopesticides.generalRequirement.${key}.count`}
                                                    label="Count"
                                                    placeholder="Count"
                                                    type="number"
                                                />
                                                <OlmsFormTextarea
                                                    control={control}
                                                    name={`saleInspectionDetails.microbialBiopesticides.generalRequirement.${key}.remarks`}
                                                    label="Remarks"
                                                />
                                            </div>
                                        </AccordionContent>
                                    </AccordionItem>
                                ))}
                                <Text className="text-md font-semibold mt-4 mb-4">Plant Equipment Requirement</Text>
                                {/* Plant Equipment Requirement Accordions */}
                                {plantEquipmentKeys.map((key) => (
                                    <AccordionItem
                                        key={`plant-equipment-${key}`}
                                        value={`plant-equipment-${key}`}
                                        className="rounded-lg border-2 border-olms-primary-argent p-4 bg-white mt-4"
                                    >
                                        <AccordionTrigger className="text-[#0B5F72] font-semibold text-base hover:text-[#008F83]">
                                            {formatRequirementName(key)}
                                        </AccordionTrigger>
                                        <AccordionContent>
                                            <div className="space-y-4">
                                                <OlmsRadioField
                                                    control={form.control}
                                                    name={`saleInspectionDetails.microbialBiopesticides.plantEquipmentRequirement.${key}.existing`}
                                                    options={[
                                                        { label: 'Existing', value: true },
                                                        { label: 'Not Existing', value: false },
                                                    ]}
                                                />
                                                <OlmsFormInput
                                                    control={control}
                                                    name={`saleInspectionDetails.microbialBiopesticides.plantEquipmentRequirement.${key}.count`}
                                                    label="Count"
                                                    placeholder="Count"
                                                    type="number"
                                                />
                                                <OlmsFormTextarea
                                                    control={control}
                                                    name={`saleInspectionDetails.microbialBiopesticides.plantEquipmentRequirement.${key}.remarks`}
                                                    label="Remarks"
                                                />
                                            </div>
                                        </AccordionContent>
                                    </AccordionItem>
                                ))}
                                <Text className="text-md font-semibold mt-4 mb-4">Laboratory Equipment Requirement</Text>
                                {/* Laboratory Equipment Requirement Accordions */}
                                {labEquipmentKeys.map((key) => (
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
                                                    name={`saleInspectionDetails.microbialBiopesticides.labEquipmentRequirement.${key}.existing`}
                                                    options={[
                                                        { label: 'Existing', value: true },
                                                        { label: 'Not Existing', value: false },
                                                    ]}
                                                />
                                                <OlmsFormInput
                                                    control={control}
                                                    name={`saleInspectionDetails.microbialBiopesticides.labEquipmentRequirement.${key}.count`}
                                                    label="Count"
                                                    placeholder="Count"
                                                    type="number"
                                                />
                                                <OlmsFormTextarea
                                                    control={control}
                                                    name={`saleInspectionDetails.microbialBiopesticides.labEquipmentRequirement.${key}.remarks`}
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

export default BioPesticidesInspectionFormStep8;
