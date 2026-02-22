'use client';

import { FC, useEffect } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { ChevronRight, ChevronLeft } from 'lucide-react';
import { Text } from '@/components/ui/typography';
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion';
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
import { OlmsRadioField } from '@/components/OlmsRadioField';
import { OlmsFormInput } from '@/components/olmsInputField';
import { OlmsFormTextarea } from '@/components/olms-textarea-field';
import { nameValidation, booleanValidation } from '@/sharedvalidation/validation-schema';

const minimumInfraOptionsSchema = z.object({
    existing: booleanValidation('Existing or not'),
    count: nameValidation('Count'),
    remarks: nameValidation('Remarks'),
});

const baculovirusesMinimumInfraSchema = z.object({
    manpowerRequirement: z
        .object({
            qcControlBiologist: minimumInfraOptionsSchema,
            sufficientPersonnel: minimumInfraOptionsSchema,
        })
        ,
    generalRequirement: z
        .object({
            postCulture: minimumInfraOptionsSchema,
            mothOviPosition: minimumInfraOptionsSchema,
            productionRoom: minimumInfraOptionsSchema,
            diet: minimumInfraOptionsSchema,
            virusProcessingLab: minimumInfraOptionsSchema,
            qcLab: minimumInfraOptionsSchema,
            formulationUnit: minimumInfraOptionsSchema,
            coldStorage: minimumInfraOptionsSchema,
            washSterilizationFacility: minimumInfraOptionsSchema,
            storeRoom: minimumInfraOptionsSchema,
            protectiveClothing: minimumInfraOptionsSchema,
            respiratoryDevices: minimumInfraOptionsSchema,
            firstAid: minimumInfraOptionsSchema,
            wasteDisposal: minimumInfraOptionsSchema,
            extractionRoom: minimumInfraOptionsSchema,
        })
        ,
    equipmentRequirement: z
        .object({
            dietPreparation: minimumInfraOptionsSchema,
            dietDispenser: minimumInfraOptionsSchema,
            multiChannelPipette: minimumInfraOptionsSchema,
            vacuumPump: minimumInfraOptionsSchema,
            blenders: minimumInfraOptionsSchema,
            multipurposeCentrifuge: minimumInfraOptionsSchema,
            bodIncubator: minimumInfraOptionsSchema,
            scaleBalance: minimumInfraOptionsSchema,
            digitalBalance: minimumInfraOptionsSchema,
            haemocytometer: minimumInfraOptionsSchema,
            hotAirOven: minimumInfraOptionsSchema,
            compoundResearchMicroscope: minimumInfraOptionsSchema,
            zoomMicroscope: minimumInfraOptionsSchema,
            vortexMixers: minimumInfraOptionsSchema,
            tallyCounters: minimumInfraOptionsSchema,
            electricStove: minimumInfraOptionsSchema,
            autoclave: minimumInfraOptionsSchema,
            shaker: minimumInfraOptionsSchema,
            waterDistillationUnit: minimumInfraOptionsSchema,
            airConditioners: minimumInfraOptionsSchema,
            humidifiers: minimumInfraOptionsSchema,
            ovipositionIronCage: minimumInfraOptionsSchema,
            washingMachine: minimumInfraOptionsSchema,
            racksAndCabinet: minimumInfraOptionsSchema,
            refrigerators: minimumInfraOptionsSchema,
        })
        ,
});

const bioPesticidesInspectionReportSchema6 = z.object({
    saleInspectionDetails: z
        .object({
            baculovirusesMinimumInfra: baculovirusesMinimumInfraSchema,
        })
        ,
});

const formatRequirementName = (key: string): string => {
    const nameMap: Record<string, string> = {
        qcControlBiologist: 'Quality Control Biologist',
        sufficientPersonnel: 'Sufficient personnel to supervise production, maintenance, stores etc.',
        postCulture: 'Post culture production room with temperature and humidity control',
        mothOviPosition: 'Moth ovi-position room with temperature and humidity control',
        productionRoom: 'Production room with temperature and humidity control',
        diet: 'Diet preparation room',
        virusProcessingLab: 'Virus processing lab',
        qcLab: 'Quality control lab',
        formulationUnit: 'Formulation Unit',
        coldStorage: 'Cold Storage',
        washSterilizationFacility: 'Washing and sterilization facility',
        storeRoom: 'Stores Room',
        protectiveClothing: 'Protective Clothing',
        respiratoryDevices: 'Respiratory Devices',
        firstAid: 'First aid measures',
        wasteDisposal: 'Waste disposal arrangement in compliance with Pollution Control norms',
        extractionRoom: 'Extraction Room',
        dietPreparation: 'Diet preparation machine (mixer)',
        dietDispenser: 'Diet Dispenser',
        multiChannelPipette: 'Multi channel pipette',
        vacuumPump: 'Vacuum pump with an aspirator',
        blenders: 'Blenders',
        multipurposeCentrifuge: 'Multipurpose centrifuges',
        bodIncubator: 'B.O.D. incubator or an incubator room or an environmental chamber',
        scaleBalance: 'Scale Balance',
        digitalBalance: 'Digital Balance',
        haemocytometer: 'Haemocytometer shallow depth Counting chamber',
        hotAirOven: 'Hot Air Oven',
        compoundResearchMicroscope: 'Compound research microscope',
        zoomMicroscope: 'Zoom Microscope',
        vortexMixers: 'Vortex Mixers',
        tallyCounters: 'Tally Counters',
        electricStove: 'Electric Stove',
        autoclave: 'Autoclave',
        shaker: 'Shaker',
        waterDistillationUnit: 'Water Distillation Unit',
        airConditioners: 'Air Conditioners',
        humidifiers: 'Humidifiers',
        ovipositionIronCage: 'Oviposition Iron Cage',
        washingMachine: 'Washing Machine',
        racksAndCabinet: 'Racks and Cabinet',
        refrigerators: 'Refrigerators',
    };
    return nameMap[key] || key;
};

interface InspectionBlockProps {
    onNext: (data: Partial<PesticidesBioPesticidesInspectionReport>, isConfirmOtp?: boolean) => void;
    onPrevious: () => void;
    applicationData: ApplicationStatus;
}

const BioPesticidesInspectionFormStep6: FC<InspectionBlockProps> = ({ onNext, onPrevious, applicationData }) => {
    const { data: session } = useSession();
    const { showLoading, hideLoading } = useLoading();
    const handleApiError = useApiErrorHandler();
    const params = useParams();
    const id = params.id as string;
    const accessToken = session?.accessToken ?? '';

    const saleData = applicationData?.verificationData?.saleInspectionDetails as PesticidesBioPesticidesReportData;

    const form = useForm({
        resolver: zodResolver(bioPesticidesInspectionReportSchema6),
        mode: 'all',
    });

    const { control, reset, handleSubmit } = form;

    useEffect(() => {
        reset({
            saleInspectionDetails: {
                baculovirusesMinimumInfra: saleData?.baculovirusesMinimumInfra || {
                    manpowerRequirement: {},
                    generalRequirement: {},
                    equipmentRequirement: {},
                },
            },
        });
    }, [saleData, reset]);

    const onSubmit = (data: Partial<PesticidesBioPesticidesInspectionReport>) => {
        onNext(data, false);
    };

    const onError = (error: unknown) => {
        console.log('Form submission error:', error);
    };

    const manpowerKeys = ['qcControlBiologist', 'sufficientPersonnel'];
    const generalKeys = [
        'postCulture',
        'mothOviPosition',
        'productionRoom',
        'diet',
        'virusProcessingLab',
        'qcLab',
        'formulationUnit',
        'coldStorage',
        'washSterilizationFacility',
        'storeRoom',
        'protectiveClothing',
        'respiratoryDevices',
        'firstAid',
        'wasteDisposal',
        'extractionRoom',
    ];
    const equipmentKeys = [
        'dietPreparation',
        'dietDispenser',
        'multiChannelPipette',
        'vacuumPump',
        'blenders',
        'multipurposeCentrifuge',
        'bodIncubator',
        'scaleBalance',
        'digitalBalance',
        'haemocytometer',
        'hotAirOven',
        'compoundResearchMicroscope',
        'zoomMicroscope',
        'vortexMixers',
        'tallyCounters',
        'electricStove',
        'autoclave',
        'shaker',
        'waterDistillationUnit',
        'airConditioners',
        'humidifiers',
        'ovipositionIronCage',
        'washingMachine',
        'racksAndCabinet',
        'refrigerators',
    ];

    return (
        <div className="h-auto mb-16 gap-x-4">
            <FormProvider {...form}>
                <form onSubmit={handleSubmit(onSubmit, onError)}>
                    <div className="mb-8 bg-white rounded-[10px] p-6 shadow-sm">
                        <Text className="col-span-2 text-lg font-semibold text-[#0B5F72]">
                        Minimum infrastructure facilities to be created by the manufacturers of Baculoviruses (NPV, GV)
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
                                        <AccordionTrigger className="text-[#0B5F72] font-semibold text-base hover:text-[#008F83]  ">
                                            {formatRequirementName(key)}
                                        </AccordionTrigger>
                                        <AccordionContent>
                                            <div className="space-y-4">
                                                <OlmsRadioField
                                                    control={form.control}
                                                    name={`saleInspectionDetails.baculovirusesMinimumInfra.manpowerRequirement.${key}.existing`}
                                                    options={[
                                                        { label: 'Existing', value: true },
                                                        { label: 'Not Existing', value: false },
                                                    ]}
                                                />
                                                <OlmsFormInput
                                                    control={control}
                                                    name={`saleInspectionDetails.baculovirusesMinimumInfra.manpowerRequirement.${key}.count`}
                                                    label="Count"
                                                    placeholder="Count"
                                                    type="number"
                                                />
                                                <OlmsFormTextarea
                                                    control={control}
                                                    name={`saleInspectionDetails.baculovirusesMinimumInfra.manpowerRequirement.${key}.remarks`}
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
                                                    name={`saleInspectionDetails.baculovirusesMinimumInfra.generalRequirement.${key}.existing`}
                                                    options={[
                                                        { label: 'Existing', value: true },
                                                        { label: 'Not Existing', value: false },
                                                    ]}
                                                />
                                                <OlmsFormInput
                                                    control={control}
                                                    name={`saleInspectionDetails.baculovirusesMinimumInfra.generalRequirement.${key}.count`}
                                                    label="Count"
                                                    placeholder="Count"
                                                    type="number"
                                                />
                                                <OlmsFormTextarea
                                                    control={control}
                                                    name={`saleInspectionDetails.baculovirusesMinimumInfra.generalRequirement.${key}.remarks`}
                                                    label="Remarks"
                                                />
                                            </div>
                                        </AccordionContent>
                                    </AccordionItem>
                                ))}

                                <Text className="text-md font-semibold mt-4 mb-4">Equipment/Instrument Requirement</Text>

                                {/* Equipment Requirement Accordions */}
                                {equipmentKeys.map((key) => (
                                    <AccordionItem
                                        key={`equipment-${key}`}
                                        value={`equipment-${key}`}
                                        className="rounded-lg border-2 border-olms-primary-argent p-4 bg-white mt-4"
                                    >
                                        <AccordionTrigger className="text-[#0B5F72] font-semibold text-base hover:text-[#008F83]">
                                            {formatRequirementName(key)}
                                        </AccordionTrigger>
                                        <AccordionContent>
                                            <div className="space-y-4">
                                                <OlmsRadioField
                                                    control={form.control}
                                                    name={`saleInspectionDetails.baculovirusesMinimumInfra.equipmentRequirement.${key}.existing`}
                                                    options={[
                                                        { label: 'Existing', value: true },
                                                        { label: 'Not Existing', value: false },
                                                    ]}
                                                />
                                                <OlmsFormInput
                                                    control={control}
                                                    name={`saleInspectionDetails.baculovirusesMinimumInfra.equipmentRequirement.${key}.count`}
                                                    label="Count"
                                                    placeholder="Count"
                                                    type="number"
                                                />
                                                <OlmsFormTextarea
                                                    control={control}
                                                    name={`saleInspectionDetails.baculovirusesMinimumInfra.equipmentRequirement.${key}.remarks`}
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

export default BioPesticidesInspectionFormStep6;
