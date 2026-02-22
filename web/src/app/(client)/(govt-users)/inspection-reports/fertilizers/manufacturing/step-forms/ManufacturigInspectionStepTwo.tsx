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
import { fertilizerManufacturingSchema2 } from '@/sharedvalidation/insepection-reports-schema';
import {
    FertilizerFandA2InspectionReport,
    FandA2InspectionReportData,
    SampleInspection,
    Stocks,
} from '@/sharedinterfaces/fertilizers/reports/fertilizerInspectionReport.interface';
import { OptionsBlock } from '../../../shared/QuestionBlock';
import SampleItem from './SampleItem';
import { ConfirmDialog } from '@/components/shared/models/ConfirmDialog';
import StockFCO from './StockFCO';

interface InspectionBlockProps {
    onNext: (data: Partial<FertilizerFandA2InspectionReport>) => void;
    onPrevious: () => void;
    applicationData: ApplicationStatus;
}

const ManufacturingInspectionStepTwo: FC<InspectionBlockProps> = ({ applicationData, onNext, onPrevious }) => {
    const saleData = applicationData?.verificationData?.saleInspectionDetails as FandA2InspectionReportData;

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [submitData, setSubmitData] = useState<Partial<FertilizerFandA2InspectionReport> | undefined>(undefined)

    const form = useForm<FertilizerFandA2InspectionReport>({
        resolver: zodResolver(fertilizerManufacturingSchema2),
        mode: 'all',
        defaultValues: {
            saleInspectionDetails: {
                samplesInspection: [] as SampleInspection[],
                numberOfActSamples: '',
                numberOfNonStandardSamples: '',
                stocksFCO: [] as Stocks[],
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
                numberOfActSamples: saleData?.numberOfActSamples,
                numberOfNonStandardSamples: saleData?.numberOfNonStandardSamples,
                stocksFCO: saleData?.stocksFCO,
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

    const { control, watch, reset, formState: {isValid} } = form;

    const anyPendingCases = watch('saleInspectionDetails.anyPendingCases.anyPendingCases');

    useEffect(() => {
        console.log('applicationData in step two', applicationData)
        reset(mockApplicationData.verificationData);
    }, [applicationData, reset]);

    const onSubmit = (data: Partial<FertilizerFandA2InspectionReport>) => {
        setSubmitData(data);
        setIsModalOpen(true);
    };

    const cancelRenewalDialoge = () => {
        setIsModalOpen(false);
    };

    const confirmOk = () => {
        setIsModalOpen(false);
        if (submitData) {
            onNext(submitData);
        }
    };

    const onErrors = (errors: unknown) => {
        console.log('errors', errors)
    }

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
                            <div>
                                <Text className="text-2xl font-semibold text-olms-black mt-5">
                                    11. Samples drawn during inspection
                                </Text>
                            </div>

                            <div className="rounded-lg border-2 border-olms-primary-argent p-6 bg-olms-white-smoke mt-3">
                                <DynamicArrayInput
                                    form={form}
                                    name={`saleInspectionDetails.samplesInspection`}
                                    defaultValue={{
                                        category: '',
                                        gradeAndComposition: [],
                                        noOfSamples: '',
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

                        <div>
                            <Text className="text-2xl font-semibold text-olms-black mt-5 mb-3">
                                12. Cumulative No. of Act samples drawn during
                                <span className="text-olms-secondary-red"> *</span>
                            </Text>
                        </div>

                        <div className="mt-4">
                            <OlmsFormInput
                                control={control}
                                name={`saleInspectionDetails.numberOfActSamples`}
                                label="Number of Act Samples"
                                placeholder="Number of Act samples"
                            />
                        </div>
                        <div className="mt-4">
                            <div>
                                <Text className="text-2xl font-semibold text-olms-black mt-5 mb-3">
                                    13. No. of Non standard Samples in the year
                                    <span className="text-olms-secondary-red"> *</span>
                                </Text>
                            </div>

                            <OlmsFormInput
                                control={control}
                                name={`saleInspectionDetails.numberOfNonStandardSamples`}
                                label="Number of Non-Standard Samples"
                                placeholder="Enter number of non-standard samples"
                            />
                        </div>

                        <div className="mt-4">
                            <div>
                                <Text className="text-2xl font-semibold text-olms-black mt-5 mb-3">
                                    14. Any stock detained/Seized due to violation of FCO 1985
                                </Text>
                            </div>

                            <div className="rounded-lg border-2 border-olms-primary-argent p-6 bg-olms-white-smoke">
                                <DynamicArrayInput
                                    form={form}
                                    name={`saleInspectionDetails.stocksFCO`}
                                    defaultValue={{
                                        category: '',
                                        gradeAndComposition: [],
                                        value: '',
                                        units: '',
                                        reasons: '',
                                    }}
                                    addButton={<span className="text-white">+ Add Fertilizer</span>}
                                    title={'Sample'}
                                >
                                    {(index: number) => (
                                        <StockFCO
                                            form={form}
                                            name={`saleInspectionDetails.stocksFCO.${index}`}
                                            index={index}
                                            applicationData={applicationData}
                                        />
                                    )}
                                </DynamicArrayInput>
                            </div>
                        </div>
                        <div className="mt-4">
                            <div>
                                <Text className="text-2xl font-semibold text-olms-black mt-5 mb-3">
                                    15. Action on rectifiable offences
                                    <span className="text-olms-secondary-red"> *</span>
                                </Text>
                            </div>

                            <OlmsFormTextarea
                                control={control}
                                name={`saleInspectionDetails.actionOfRectifiableOffences`}
                                label="Specify in detail, if any"
                            />
                        </div>
                        <div className="mt-4">
                            <div>
                                <Text className="text-2xl font-semibold text-olms-black mt-5 mb-3">
                                    16. Action on Non rectifiable offences
                                    <span className="text-olms-secondary-red"> *</span>
                                </Text>
                            </div>

                            <OlmsFormTextarea
                                control={control}
                                name={`saleInspectionDetails.actionOfNonRectifiableOffences`}
                                label="Specify in detail, if any"
                            />
                        </div>
                        <OptionsBlock
                            control={control}
                            name={`saleInspectionDetails.anyPendingCases.anyPendingCases`}
                            question="17. Any cases pending against the Dealer (6A, FCO)"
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
                            <div>
                                <Text className="text-2xl font-semibold text-olms-black mt-5 mb-3">
                                    18. Remarks recorded in stock register
                                    <span className="text-olms-secondary-red"> *</span>
                                </Text>
                            </div>

                            <OlmsFormTextarea
                                control={control}
                                name={`saleInspectionDetails.stockRegisterRemarks`}
                                label="Stock Register Remarks"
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

export default ManufacturingInspectionStepTwo;
