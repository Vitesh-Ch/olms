'use client';

import { FC, useEffect, useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Text } from '@/components/ui/typography';
import { OlmsFormInput } from '@/components/olmsInputField';
import { ApplicationStatus } from '@/sharedinterfaces/applicationStatus/applicationStatus.interface';
import DynamicArrayInput from '@/components/shared/dynamic-array-input';
import { OlmsFormTextarea } from '@/components/olms-textarea-field';
import {
    wholesaleInspectionStep2Schema,
} from '@/sharedvalidation/insepection-reports-schema';
import { FertilizerWholesaleInspectionReport, SampleInspection, StockSeized, WholesaleInspectionReportData } from '@/sharedinterfaces/fertilizers/reports/fertilizerInspectionReport.interface';
import { OptionsBlock } from '../../shared/QuestionBlock';
import { z } from 'zod';
import SampleItem from '../manufacturing/step-forms/SampleItem';
import { ConfirmDialog } from '@/components/shared/models/ConfirmDialog';
import StockSeizedForm from './StockSeized';


interface InspectionBlockProps {
    onNext: (data: Partial<FertilizerWholesaleInspectionReport>) => void;
    onPrevious: () => void;
    applicationData: ApplicationStatus;
}

const wholeSaleInspectionStepTwo: FC<InspectionBlockProps> = ({ applicationData, onNext, onPrevious }) => {
    const saleData = applicationData?.verificationData?.saleInspectionDetails as WholesaleInspectionReportData;

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [submitData, setSubmitData] = useState<Partial<FertilizerWholesaleInspectionReport> | undefined>(undefined)

    const validationSchema = z.object({
        saleInspectionDetails: wholesaleInspectionStep2Schema
    })

    const form = useForm<FertilizerWholesaleInspectionReport>({
        resolver: zodResolver(validationSchema),
        mode: 'all',
        defaultValues: {
            saleInspectionDetails: {
                samplesInspection: [{
                    category: '',
                    gradeAndComposition: [],
                    noOfSamples: '',
                }] as SampleInspection[],
                cumulativeSamples: undefined,
                nonStandardSamples: undefined,
                stocksDetainedSeized: [] as StockSeized[],
                actionOfRectifiableOffences: '',
                actionOfNonRectifiableOffences: '',
                anyPendingCases: {
                    anyPendingCases: undefined,
                    anyPendingCasesRemarks: undefined,
                },
                stockRegisterRemarks: '',
            },
            godownInspectionDetails: [{}],
        },
    });

    const mockApplicationData = {
        verificationData: {
            saleInspectionDetails: {
                samplesInspection: saleData?.samplesInspection,
                cumulativeSamples: saleData?.cumulativeSamples,
                nonStandardSamples: saleData?.nonStandardSamples,
                stocksDetainedSeized: saleData?.stocksDetainedSeized,
                actionOfRectifiableOffences: saleData?.actionOfRectifiableOffences,
                actionOfNonRectifiableOffences: saleData?.actionOfNonRectifiableOffences,
                anyPendingCases: {
                    anyPendingCases: saleData?.anyPendingCases?.anyPendingCases,
                    anyPendingCasesRemarks: saleData?.anyPendingCases?.anyPendingCasesRemarks,
                },
                stockRegisterRemarks: saleData?.stockRegisterRemarks,
            },
        },
    };

    const { control, reset, formState: { isValid }, watch } = form;

    useEffect(() => {
        reset(mockApplicationData.verificationData);
    }, [applicationData, reset]);

    const anyPendingCases = watch('saleInspectionDetails.anyPendingCases.anyPendingCases');

    const onSubmit = (data: Partial<FertilizerWholesaleInspectionReport>) => {
        setSubmitData(data);
        setIsModalOpen(true);
    };

    const onErrors = (errors: unknown) => {
        console.log('errors', errors)
    }

    const cancelRenewalDialoge = () => {
        setIsModalOpen(false);
    };

    const confirmOk = () => {
        setIsModalOpen(false);
        if (submitData) {
            onNext(submitData);
        }
    };

    return (
        <div className="h-auto mb-16 gap-x-4 bg-white p-8 rounded-[10px]'">
            <ConfirmDialog
                open={isModalOpen}
                onOpenChange={setIsModalOpen}
                onConfirm={confirmOk}
                onCancel={cancelRenewalDialoge}
                message={`Once submitted, you cannot make any changes to the report`}
                confirmText="Confirm"
                cancelText="Cancel"
            />
            <FormProvider {...form}>
                <form onSubmit={form.handleSubmit(onSubmit, onErrors)}>
                    <div className="mb-16   gap-x-12 gap-y-7">
                        <div className="mt-4">
                            <Text className="text-[#000000] text-lg font-semibold mb-2">13. Samples drawn during inspection</Text>
                            <div className="rounded-lg border-2 border-olms-primary-argent p-6 bg-olms-white-smoke">
                                <DynamicArrayInput
                                    form={form}
                                    name={`saleInspectionDetails.samplesInspection`}
                                    defaultValue={{
                                        category: "",
                                        gradeAndComposition: [],
                                        noOfSamples: "",
                                    }}
                                    addButton={<span className="text-white">+ Add sample</span>}
                                    title={'Sample'}
                                >
                                    {(index: number) => (
                                        <SampleItem
                                            form={form}
                                            name={`saleInspectionDetails.samplesInspection.${index}`}
                                            index={index}
                                            applicationData={applicationData}
                                        />
                                    )}
                                </DynamicArrayInput>
                            </div>
                        </div>
                        <div className="mt-4">
                            <Text className="text-[#000000] text-lg font-semibold mb-2">
                                14. Cumulative No. of Act samples drawn during year
                                <span className="text-olms-secondary-red">*</span>
                            </Text>
                            <OlmsFormInput
                                control={control}
                                name={`saleInspectionDetails.cumulativeSamples`}
                                label="Number of Act Samples"
                                placeholder="Number of Act samples"
                                type="number"
                            />
                        </div>
                        <div className="mt-4">
                            <Text className="text-[#000000] text-lg font-semibold mb-2">
                                15. No. of Non standard Samples in the year
                                <span className="text-olms-secondary-red">*</span>
                            </Text>
                            <OlmsFormInput
                                control={control}
                                name={`saleInspectionDetails.nonStandardSamples`}
                                label="Number of Non-Standard Samples"
                                placeholder="Enter number of non-standard samples"
                                type="number"
                            />
                        </div>

                        <div className="mt-4">
                            <Text className="text-[#000000] text-lg font-semibold mb-2">
                                16. Any stock detained/Seized due to violation of FCO 1985
                            </Text>
                            <div className="rounded-lg border-2 border-olms-primary-argent p-6 bg-olms-white-smoke">
                                <DynamicArrayInput
                                    form={form}
                                    name={`saleInspectionDetails.stocksDetainedSeized`}
                                    defaultValue={{
                                        category: '',
                                        gradeAndComposition: [],
                                        source: '',
                                        quantity: '',
                                        value: '',
                                    }}
                                    addButton={<span className="text-white">+ Add Fertilizer</span>}
                                    title={'Fertilizer'}
                                >
                                    {(index: number) => (
                                        <StockSeizedForm
                                            form={form}
                                            name={`saleInspectionDetails.stocksDetainedSeized.${index}`}
                                            index={index}
                                            applicationData={applicationData}
                                        />
                                    )}
                                </DynamicArrayInput>
                            </div>
                        </div>
                        <div className="mt-4">
                            <Text className="text-[#000000] text-lg font-semibold mb-2">17. Action on rectifiable offences<span className="text-olms-secondary-red">*</span></Text>
                            <OlmsFormTextarea
                                control={control}
                                name={`saleInspectionDetails.actionOfRectifiableOffences`}
                                label="Specify in detail, if any"
                            />
                        </div>
                        <div className="mt-4">
                            <Text className="text-[#000000] text-lg font-semibold mb-2">
                                18. Action on Non rectifiable offences <span className="text-olms-secondary-red">*</span>
                            </Text>
                            <OlmsFormTextarea
                                control={control}
                                name={`saleInspectionDetails.actionOfNonRectifiableOffences`}
                                label="Specify in detail, if any"
                            />
                        </div>
                        <OptionsBlock
                            control={control}
                            name={`saleInspectionDetails.anyPendingCases.anyPendingCases`}
                            question="19. Any cases pending against the Dealer (6A, FCO)"
                        />
                        {anyPendingCases === true && (
                            <div className='mt-4'>
                                <OlmsFormTextarea
                                    control={control}
                                    name={`saleInspectionDetails.anyPendingCases.anyPendingCasesRemarks`}
                                    label="Remarks"
                                />
                            </div>
                        )}
                        <div className="mt-4">
                            <Text className="text-[#000000] text-lg font-semibold mb-2">
                                20. Remarks recorded in stock register <span className="text-olms-secondary-red">*</span>
                            </Text>
                            <OlmsFormInput
                                control={control}
                                name={`saleInspectionDetails.stockRegisterRemarks`}
                                label="Stock Register Remarks"
                                placeholder="Remarks"
                            />
                        </div>
                    </div>
                    <div className="flex flex-row items-center justify-between">
                        <Button
                            type="button"
                            onClick={onPrevious}
                            className="w-48 h-14 bg-olms-linear-gradient mt-7 text-white text-xl py-4 px-4 rounded-md hover:opacity-90 focus:outline-none"
                            style={{
                                background: 'linear-gradient(207deg, #4BBA5C 0%, #008F83 100%)',
                            }}
                        >
                            <ChevronLeft style={{ width: '30px', height: '30px' }} />
                            <span className="flex-grow text-center">Previous</span>
                        </Button>
                        <Button
                            type="submit"
                            className="mt-7 h-14 w-48 rounded-md bg-olms-linear-gradient px-4 py-4 text-xl text-white hover:opacity-90 focus:outline-none"
                            style={{ backgroundColor: isValid ? '#4BBA5C' : '#D9534F' }}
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

export default wholeSaleInspectionStepTwo;