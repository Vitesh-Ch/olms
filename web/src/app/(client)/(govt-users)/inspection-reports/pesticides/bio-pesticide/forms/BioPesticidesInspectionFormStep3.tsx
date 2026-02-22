'use client';

import { FC, useEffect, useCallback, useState } from 'react';
import { FormProvider, useForm, Path } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { ChevronRight, ChevronLeft } from 'lucide-react';
import { QuestionBlock } from '../../../shared/QuestionBlock';
import { OlmsFormInput } from '@/components/olmsInputField';
import { ApplicationStatus } from '@/sharedinterfaces/applicationStatus/applicationStatus.interface';
import { Document } from '@/sharedinterfaces/document/document.interface';
import { useSession } from 'next-auth/react';
import { useLoading } from '@/hooks/use-loading';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { createDocumentHandlers } from '@/components/utils/document-utils';
import { useParams } from 'next/navigation';
import { Text } from '@/components/ui/typography';
import {
    PesticidesBioPesticidesInspectionReport,
    PesticidesBioPesticidesReportData,
    SourceProcurementOfTGM,
} from '@/sharedinterfaces/pesticides/reports/PesticideInspectionReport.interface';
import { OlmsFormTextarea } from '@/components/olms-textarea-field';

const bioPesticidesInspectionReportSchema3 = z.object({
    saleInspectionDetails: z
        .object({
            hasUnitAdequateFacilities: z
                .object({
                    isSufficientArea: z.boolean().optional(),
                    isSeparatedSections: z.boolean().optional(),
                    isVesselsFitted: z.boolean().optional(),
                    packingLines: z.boolean().optional(),
                    sealingLines: z.boolean().optional(),
                    sufficientTechnicalManPower: z.boolean().optional(),
                    howContainersDisposed: z.boolean().optional(),
                    isDrinkingWaterAvailable: z.boolean().optional(),
                    areWorkersTrained: z.boolean().optional(),
                    isUnitProvided: z.boolean().optional(),
                    protectiveClothingDetails: z.string().optional(),
                    isUnitArrangement: z.boolean().optional(),
                    basicDetails: z
                        .object({
                            areMedicalFacilities: z.boolean().optional(),
                            hasUnitStandard: z.boolean().optional(),
                            areWorkersExamined: z.boolean().optional(),
                            atWhatIntervals: z.string().optional(),
                            isUnitMaintaining: z.boolean().optional(),
                            numberOfPersonsAffected: z.string().optional(),
                            isMedicalExpert: z.boolean().optional(),
                            detailsOfMedicalOfficer: z
                                .object({
                                    name: z.string().optional(),
                                    qualification: z.string().optional(),
                                    qualificationCertificate: z.array(z.any()).optional(), // Document array
                                })
                                .optional(),
                            howClinicSituated: z.string().optional(),
                            arrangements: z.string().optional(),
                            areAntidotesReadily: z.string().optional(),
                        })
                        .optional(),
                })
                .optional(),
        })
        .optional(),
});

interface InspectionBlockProps {
    onNext: (data: Partial<PesticidesBioPesticidesInspectionReport>) => void;
    onPrevious: () => void;
    applicationData: ApplicationStatus;
}

type QuestionItem = {
    name: Path<PesticidesBioPesticidesInspectionReport>;
    question: string;
};

const BioPesticidesInspectionFormStep3: FC<InspectionBlockProps> = ({ onNext, onPrevious, applicationData }) => {
    const { data: session } = useSession();
    const { showLoading, hideLoading } = useLoading();
    const handleApiError = useApiErrorHandler();
    const params = useParams();
    const id = params.id as string;
    const accessToken = session?.accessToken ?? '';
    const authHeader = `Bearer ${accessToken}`;

    const saleData = applicationData?.verificationData?.saleInspectionDetails as PesticidesBioPesticidesReportData;

    const form = useForm<PesticidesBioPesticidesInspectionReport>({
        resolver: zodResolver(bioPesticidesInspectionReportSchema3),
        mode: 'all',
        defaultValues: {
            saleInspectionDetails: {
                hasUnitAdequateFacilities: {
                    isSufficientArea: saleData?.hasUnitAdequateFacilities?.isSufficientArea ?? undefined,
                    isSeparatedSections: saleData?.hasUnitAdequateFacilities?.isSeparatedSections ?? undefined,
                    isVesselsFitted: saleData?.hasUnitAdequateFacilities?.isVesselsFitted ?? undefined,
                    packingLines: saleData?.hasUnitAdequateFacilities?.packingLines ?? undefined,
                    sealingLines: saleData?.hasUnitAdequateFacilities?.sealingLines ?? undefined,
                    sufficientTechnicalManPower: saleData?.hasUnitAdequateFacilities?.sufficientTechnicalManPower ?? undefined,
                    howContainersDisposed: saleData?.hasUnitAdequateFacilities?.howContainersDisposed ?? '',
                    isDrinkingWaterAvailable: saleData?.hasUnitAdequateFacilities?.isDrinkingWaterAvailable ?? undefined,
                    areWorkersTrained: saleData?.hasUnitAdequateFacilities?.areWorkersTrained ?? undefined,
                    isUnitProvided: saleData?.hasUnitAdequateFacilities?.isUnitProvided ?? undefined,
                    protectiveClothingDetails: saleData?.hasUnitAdequateFacilities?.protectiveClothingDetails ?? '',
                    isUnitArrangement: saleData?.hasUnitAdequateFacilities?.isUnitArrangement ?? undefined,
                    basicDetails: saleData?.hasUnitAdequateFacilities?.basicDetails ?? {
                        areMedicalFacilities: undefined,
                        hasUnitStandard: undefined,
                        areWorkersExamined: undefined,
                        atWhatIntervals: '',
                        isUnitMaintaining: undefined,
                        numberOfPersonsAffected: '',
                        isMedicalExpert: undefined,
                        detailsOfMedicalOfficer: {
                            name: '',
                            qualification: '',
                            qualificationCertificate: [],
                        },
                        howClinicSituated: '',
                        arrangements: '',
                        areAntidotesReadily: undefined,
                    },
                },
            },
        },
    });

    const { control, reset, handleSubmit, watch } = form;

    useEffect(() => {
        reset({
            saleInspectionDetails: {
                hasUnitAdequateFacilities: {
                    isSufficientArea: saleData?.hasUnitAdequateFacilities?.isSufficientArea ?? undefined,
                    isSeparatedSections: saleData?.hasUnitAdequateFacilities?.isSeparatedSections ?? undefined,
                    isVesselsFitted: saleData?.hasUnitAdequateFacilities?.isVesselsFitted ?? undefined,
                    packingLines: saleData?.hasUnitAdequateFacilities?.packingLines ?? undefined,
                    sealingLines: saleData?.hasUnitAdequateFacilities?.sealingLines ?? undefined,
                    sufficientTechnicalManPower: saleData?.hasUnitAdequateFacilities?.sufficientTechnicalManPower ?? undefined,
                    howContainersDisposed: saleData?.hasUnitAdequateFacilities?.howContainersDisposed ?? '',
                    isDrinkingWaterAvailable: saleData?.hasUnitAdequateFacilities?.isDrinkingWaterAvailable ?? undefined,
                    areWorkersTrained: saleData?.hasUnitAdequateFacilities?.areWorkersTrained ?? undefined,
                    isUnitProvided: saleData?.hasUnitAdequateFacilities?.isUnitProvided ?? undefined,
                    protectiveClothingDetails: saleData?.hasUnitAdequateFacilities?.protectiveClothingDetails ?? '',
                    isUnitArrangement: saleData?.hasUnitAdequateFacilities?.isUnitArrangement ?? undefined,
                    basicDetails: saleData?.hasUnitAdequateFacilities?.basicDetails ?? {
                        areMedicalFacilities: undefined,
                        hasUnitStandard: undefined,
                        areWorkersExamined: undefined,
                        atWhatIntervals: '',
                        isUnitMaintaining: undefined,
                        numberOfPersonsAffected: '',
                        isMedicalExpert: undefined,
                        detailsOfMedicalOfficer: {
                            name: '',
                            qualification: '',
                            qualificationCertificate: [],
                        },
                        howClinicSituated: '',
                        arrangements: '',
                        areAntidotesReadily: undefined,
                    },
                },
            },
        });
    }, [saleData, reset]);

    const onSubmit = (data: Partial<PesticidesBioPesticidesInspectionReport>) => {
        console.log(data, 'data in step 3');
        onNext(data);
    };

    const onError = (error: unknown) => {
        console.log('error', error);
    };

    const section16Questions: QuestionItem[] = [
        {
            name: 'saleInspectionDetails.hasUnitAdequateFacilities.isSufficientArea',
            question: '16.1. Sufficient area for formulation & storage',
        },
        {
            name: 'saleInspectionDetails.hasUnitAdequateFacilities.isSeparatedSections',
            question: '16.2. Separate sections for Botanical Bio pesticides, Microbial biopesticides, Bacculo viruses etc',
        },
        {
            name: 'saleInspectionDetails.hasUnitAdequateFacilities.isVesselsFitted',
            question: '16.3. Vessels fitted with stirrers, filter, storage tanks for solvents for liquid formulation.',
        },
        {
            name: 'saleInspectionDetails.hasUnitAdequateFacilities.packingLines',
            question:
                '16.4. Filling & packing lines for powder, WP formulation, grinding mill Pulverizer, jet mill etc with blenders.',
        },
        {
            name: 'saleInspectionDetails.hasUnitAdequateFacilities.sealingLines',
            question: '16.5. Filling & sealing line for formulation and granules, granulated plant with accessories.',
        },
        {
            name: 'saleInspectionDetails.hasUnitAdequateFacilities.sufficientTechnicalManPower',
            question: '16.6. Sufficient technical manpower (Details).',
        },
    ];

    const sectionQuestions: QuestionItem[] = [
        {
            name: 'saleInspectionDetails.hasUnitAdequateFacilities.howContainersDisposed',
            question: '17. How are the used containers/packing and washing disposed off?',
        },
        {
            name: 'saleInspectionDetails.hasUnitAdequateFacilities.isDrinkingWaterAvailable',
            question: '18. Is drinking water facility sufficient for the workers at the factory premises?',
        },
        {
            name: 'saleInspectionDetails.hasUnitAdequateFacilities.areWorkersTrained',
            question: '19. Are the workers being trained in safety measures and handling of savory equipments etc?',
        },
        {
            name: 'saleInspectionDetails.hasUnitAdequateFacilities.isUnitProvided',
            question: '20. Has the Unit provided protective clothing to the workers?',
        },
        {
            name: 'saleInspectionDetails.hasUnitAdequateFacilities.isUnitArrangement',
            question: '21. Has the Unit made arrangements for adequate power supply (Electricity)?.',
        },
    ];

    const section22YesNoQuestions: QuestionItem[] = [
        {
            name: 'saleInspectionDetails.hasUnitAdequateFacilities.basicDetails.areMedicalFacilities',
            question: '22.1. Are the medical facilities available in the factory premises?',
        },
        {
            name: 'saleInspectionDetails.hasUnitAdequateFacilities.basicDetails.hasUnitStandard',
            question: '22.2. Has the Unit ISI standard book on symptoms of poisoning and treatment?',
        },
        {
            name: 'saleInspectionDetails.hasUnitAdequateFacilities.basicDetails.areWorkersExamined',
            question: '22.3. Are the workers being examined medically periodically if yes, at what interval?',
        },
        {
            name: 'saleInspectionDetails.hasUnitAdequateFacilities.basicDetails.isUnitMaintaining',
            question: '22.4. Is the Unit maintaining sickness record of its employees?',
        },
        {
            name: 'saleInspectionDetails.hasUnitAdequateFacilities.basicDetails.numberOfPersonsAffected',
            question: '22.5. Number of persons affected by the Bio - pesticides within three years.',
        },
        {
            name: 'saleInspectionDetails.hasUnitAdequateFacilities.basicDetails.isMedicalExpert',
            question: '22.6. Is the medical expert of the Unit familiar with Bio - pesticide poisoning?',
        },
    ];

    return (
        <div className="h-auto mb-16 gap-x-4">
            <FormProvider {...form}>
                <form onSubmit={handleSubmit(onSubmit, onError)}>
                    <div className="bg-white rounded-[10px] p-6 grid grid-cols-1 gap-y-8">
                        <div className="text-lg font-semibold mb-4">16. Has the Unit adequate & proper facilities like</div>
                        <div className="rounded-lg border-2 border-gray-300 bg-gray-50 p-6">
                            <div className="grid grid-cols-1 gap-y-6">
                                {section16Questions.map((q, index) => (
                                    <div key={index} className="grid grid-cols-1 gap-y-6">
                                        <QuestionBlock
                                            isRequired={false}
                                            control={control}
                                            className="text-sm"
                                            name={q.name}
                                            question={q.question}
                                        />
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div>
                            <div className="grid grid-cols-1 gap-y-6">
                                {sectionQuestions.map((q, index) => (
                                    <div key={index} className="grid grid-cols-1 gap-y-6">
                                        <QuestionBlock control={control} name={q.name} question={q.question} isRequired={false} />
                                        {q.question.startsWith('20.') && watch(q.name) && (
                                            <OlmsFormTextarea
                                                control={control}
                                                name={'saleInspectionDetails.hasUnitAdequateFacilities.protectiveClothingDetails'}
                                                label="Detail of protective clothing & respiratory devices being used."
                                            />
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="text-lg font-semibold mb-4">22. Basic Details</div>
                        <div className="rounded-lg border-2 border-gray-300 bg-gray-50 p-6">
                            <div className="grid grid-cols-1 gap-y-6">
                                {section22YesNoQuestions.map((q, index) => (
                                    <div key={index} className="grid grid-cols-1 gap-y-8">
                                        {!q.question.startsWith('22.5') && (
                                            <QuestionBlock
                                                isRequired={false}
                                                className="text-sm"
                                                control={control}
                                                name={q.name}
                                                question={q.question}
                                            />
                                        )}
                                        {q.question.startsWith('22.5') && (
                                            <div>
                                                <Text className="text-sm font-semibold text-[#000000] mt-4 mb-4">
                                                    21.5. Number of persons affected by the Bio - pesticides within three years.
                                                </Text>
                                                <OlmsFormInput
                                                    label="Number of persons"
                                                    placeholder="Number of persons"
                                                    control={control}
                                                    name={q.name}
                                                />
                                            </div>
                                        )}
                                        {q.question.startsWith('22.3') && watch(q.name) && (
                                            <OlmsFormInput
                                                control={control}
                                                name={
                                                    'saleInspectionDetails.hasUnitAdequateFacilities.basicDetails.atWhatIntervals'
                                                }
                                                label="Interval"
                                                placeholder="At what intervals?"
                                            />
                                        )}
                                    </div>
                                ))}
                                <div className="grid grid-cols-1 gap-y-4">
                                    <Text className="text-[#000000] text-sm font-semibold mb-2 mt-4">
                                        22.7. Details of Medical Officer with qualification.
                                    </Text>
                                    <OlmsFormInput
                                        control={control}
                                        name="saleInspectionDetails.hasUnitAdequateFacilities.basicDetails.detailsOfMedicalOfficer.name"
                                        label="Name of medical officer"
                                        placeholder="Name of medical officer"
                                    />
                                    <OlmsFormInput
                                        control={control}
                                        name="saleInspectionDetails.hasUnitAdequateFacilities.basicDetails.detailsOfMedicalOfficer.qualification"
                                        label="Qualification"
                                        placeholder="Qualification"
                                    />
                                </div>
                                <Text className="text-[#000000] text-sm font-semibold mb-2 mt-4">
                                    22.8. How far his clinic is situated. Distance in Kms
                                </Text>
                                <OlmsFormInput
                                    control={control}
                                    name="saleInspectionDetails.hasUnitAdequateFacilities.basicDetails.howClinicSituated"
                                    label=""
                                    placeholder="Distance in Kms"
                                />
                                <Text className="text-[#000000] text-sm font-semibold mb-2 mt-4">
                                    22.9. What are the arrangements to take the patient to the doctor, if doctor is part-time?
                                </Text>
                                <OlmsFormInput
                                    control={control}
                                    name="saleInspectionDetails.hasUnitAdequateFacilities.basicDetails.arrangements"
                                    label="Arrangements for patient transport"
                                    placeholder="Arrangements for patient transport"
                                />
                                <Text className="text-[#000000] text-sm font-semibold mb-2 mt-4">
                                    22.10. Are the antidotes readily available and facilities for first aid measures including
                                    artificial respiration?
                                </Text>
                                <OlmsFormInput
                                    control={control}
                                    name="saleInspectionDetails.hasUnitAdequateFacilities.basicDetails.areAntidotesReadily"
                                    label="Arrangements for patient transport"
                                    placeholder="Arrangements for patient transport"
                                />
                            </div>
                        </div>
                    </div>
                    <div className="flex flex-row items-center justify-between">
                        <Button
                            onClick={onPrevious}
                            type="button"
                            className="w-48 h-16 mr-5 mt-7 text-olms-primary-green bg-olms-primary-white text-xl py-5 px-4 rounded-md hover:opacity-90 focus:outline-none border-2 rounded-lg border-olms-primary-green flex justify-between items-center"
                        >
                            <ChevronLeft style={{ width: '30px', height: '30px' }} />
                            <span className="flex-grow text-center">Prev</span>
                        </Button>
                        <Button
                            type="submit"
                            className="w-48 h-16 bg-olms-linear-gradient mt-7 text-white text-xl py-4 px-4 rounded-md hover:opacity-90 focus:outline-none"
                            style={{
                                background: 'linear-gradient(227deg, #4BBA5C 0%, #008F83 100%)',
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

export default BioPesticidesInspectionFormStep3;
