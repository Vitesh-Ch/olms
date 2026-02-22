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
    fertilizerRetailInspectionReportSchema2,
} from '@/sharedvalidation/insepection-reports-schema';
import { FertilizerRetailInspectionReport, GroundAndEPOsBalance, RetailInspectionReportData, SampleInspection, StockSeized } from '@/sharedinterfaces/fertilizers/reports/fertilizerInspectionReport.interface';
import { OptionsBlock } from '../../../shared/QuestionBlock';
import SampleItem from '../../manufacturing/step-forms/SampleItem';
import GroundEPOsBalanceForm from './GroundEPOsBalanceForm';
import StockFCOForm from './StockFCOForm';
import { ConfirmDialog } from '@/components/shared/models/ConfirmDialog';

interface InspectionBlockProps {
    onNext: (data: Partial<FertilizerRetailInspectionReport>) => void;
    onPrevious: () => void;
    applicationData: ApplicationStatus;
}

const RetailInspectionFormStep2: FC<InspectionBlockProps> = ({ applicationData, onNext, onPrevious }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [submitData, setSubmitData] = useState<Partial<FertilizerRetailInspectionReport> | undefined>(undefined)
    
    const saleData = applicationData?.verificationData?.saleInspectionDetails as RetailInspectionReportData;
    const _defaultValues = {
        saleInspectionDetails: {
            samplesInspection: saleData?.samplesInspection && saleData?.samplesInspection?.length > 0 ? saleData?.samplesInspection : [
                {
                    category: '',
                    gradeAndComposition: [],
                    noOfSamples: '',
                }
            ],
            numberOfActSamples: saleData?.numberOfActSamples,
            numberOfNonStandardSamples: saleData?.numberOfNonStandardSamples,
            actionTakenOnNonStandardFertilizers: saleData?.actionTakenOnNonStandardFertilizers,
            isDealerLicenseWithValidity: saleData?.isDealerLicenseWithValidity,
            encloseDetails: saleData?.encloseDetails,
            groundAndEPOsBalance: saleData?.groundAndEPOsBalance,
            stockSeizedFCO1985: saleData?.stockSeizedFCO1985,
            actionOfRectifiableOffences: saleData?.actionOfRectifiableOffences,
            actionOfNonRectifiableOffences: saleData?.actionOfNonRectifiableOffences,
            anyPendingCases: {
                anyPendingCases: saleData?.anyPendingCases?.anyPendingCases,
                anyPendingCasesRemarks: saleData?.anyPendingCases?.anyPendingCasesRemarks,
            },
            stockRegisterRemarks: saleData?.stockRegisterRemarks,
        },
    }
    const form = useForm<FertilizerRetailInspectionReport>({
        resolver: zodResolver(fertilizerRetailInspectionReportSchema2),
        mode: 'all',
        defaultValues: _defaultValues,
    });

    const { control, watch, reset, formState: { isValid } } = form;

    useEffect(() => {
        console.log('applicationData retail 2', applicationData)
        reset(_defaultValues);
    }, [applicationData, reset]);

    const watchedGroup = watch('saleInspectionDetails.groundAndEPOsBalance') || [];

    const lastGroupIndex = watchedGroup.length - 1;
    const lastGroupEntry = watchedGroup[lastGroupIndex] || {};

    const isLastGroupEntryValid =
        lastGroupEntry.actualBalance?.trim() &&
        lastGroupEntry.bookBalance?.trim() &&
        lastGroupEntry.category?.trim() &&
        lastGroupEntry.eposBalance?.trim() &&
        lastGroupEntry.gradeAndComposition?.length > 0 &&
        lastGroupEntry.manufactureCompany?.trim() &&
        lastGroupEntry.remarks?.trim();

    const onSubmit = (data: Partial<FertilizerRetailInspectionReport>) => {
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

    const checkFormO = watch('saleInspectionDetails.isDealerLicenseWithValidity')
    const anyPendingCases = watch('saleInspectionDetails.anyPendingCases.anyPendingCases');
    const onerror = (error: unknown) => {
        console.log("form error", error);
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
                <form onSubmit={form.handleSubmit(onSubmit, onerror)}>
                    <div className="mb-16   gap-x-12 gap-y-7">
                        <div className="mt-4">
                            <Text className="text-[#000000] text-lg font-semibold mb-2">14. Samples drawn during inspection</Text>
                            <div className="rounded-lg border-2 border-olms-primary-argent p-6 bg-olms-white-smoke">
                                <DynamicArrayInput
                                    form={form}
                                    name={`saleInspectionDetails.samplesInspection`}
                                    defaultValue={{
                                        category: "",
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
                        <div className="mt-4">
                            <Text className="text-[#000000] text-lg font-semibold mb-2">
                                15. Cumulative No. of Act samples drawn during the year <span className="text-olms-secondary-red">*</span>
                            </Text>
                            <OlmsFormInput
                                control={control}
                                name={`saleInspectionDetails.numberOfActSamples`}
                                label="Number of Act Samples"
                                placeholder="Number of Act samples"
                            />
                        </div>
                        <div className="mt-4">
                            <Text className="text-[#000000] text-lg font-semibold mb-2">
                                16. No. of Non standard Samples in the year <span className="text-olms-secondary-red">*</span>
                            </Text>
                            <OlmsFormInput
                                control={control}
                                name={`saleInspectionDetails.numberOfNonStandardSamples`}
                                label="Number of Non-Standard Samples"
                                placeholder="Enter number of non-standard samples"
                            />
                        </div>
                        <div className="mt-4">
                            <Text className="text-[#000000] text-lg font-semibold mb-2">
                                17. Action taken on Non standard fertilisers <span className="text-olms-secondary-red">*</span>
                            </Text>
                            <OlmsFormInput
                                control={control}
                                name={`saleInspectionDetails.actionTakenOnNonStandardFertilizers`}
                                label="Action taken on Non-Standard Fertilisers"
                                placeholder="Action taken on Non-Standard Fertilisers"
                            />
                        </div>
                        <OptionsBlock
                            control={control}
                            name={`saleInspectionDetails.isDealerLicenseWithValidity`}
                            question="18. Check all Form “Os” for which the dealer is carrying business of fertilizers are included in the License along with validity"
                        />
                        {checkFormO === false && (
                            <div className='mt-4'>
                                <OlmsFormTextarea
                                    control={control}
                                    name={`saleInspectionDetails.encloseDetails`}
                                    label="If no, enclose details"
                                />
                            </div>
                        )}
                        <div className="mt-4">
                            <Text className="text-[#000000] text-lg font-semibold mb-2">
                                19. Verify the actual stock position with ground balance and ePOS balance <span className="text-olms-secondary-red">*</span>
                            </Text>
                            <div className="rounded-lg border-2 border-olms-primary-argent p-6 bg-olms-white-smoke">
                                <DynamicArrayInput
                                    form={form}
                                    name={`saleInspectionDetails.groundAndEPOsBalance`}
                                    defaultValue={{
                                        category: '',
                                        gradeAndComposition: [],
                                        manufactureCompany: '',
                                        eposBalance: '',
                                        bookBalance: '',
                                        actualBalance: '',
                                        remarks: '',
                                    }}
                                    addButton={<span className="text-white">+ Add Fertilizer</span>}
                                    title={'Fertilizer'}
                                    disable={!isLastGroupEntryValid}
                                >
                                    {(index: number) => (
                                        <GroundEPOsBalanceForm
                                            form={form}
                                            name={`saleInspectionDetails.groundAndEPOsBalance.${index}`}
                                            index={index}
                                            applicationData={applicationData}
                                        />
                                    )}
                                </DynamicArrayInput>
                            </div>
                        </div>
                        <div className="mt-4">
                            <Text className="text-[#000000] text-lg font-semibold mb-2">
                                20. Any stock detained/Seized due to violation of FCO 1985
                            </Text>
                            <div className="rounded-lg border-2 border-olms-primary-argent p-6 bg-olms-white-smoke">
                                <DynamicArrayInput
                                    form={form}
                                    name={`saleInspectionDetails.stockSeizedFCO1985`}
                                    defaultValue={{
                                        category: '',
                                        gradeAndComposition: [],
                                        source: '',
                                        quantity: '',
                                        value: '',
                                    }}
                                    addButton={<span className="text-white">+ Add Fertilizer</span>}
                                    title={'Sample'}
                                >
                                    {(index: number) => (
                                        <StockFCOForm
                                            form={form}
                                            name={`saleInspectionDetails.stockSeizedFCO1985.${index}`}
                                            index={index}
                                            applicationData={applicationData}
                                        />
                                    )}
                                </DynamicArrayInput>
                            </div>
                        </div>
                        <div className="mt-4">
                            <Text className="text-[#000000] text-lg font-semibold mb-2">21. Action on rectifiable offences <span className="text-olms-secondary-red">*</span></Text>
                            <OlmsFormTextarea
                                control={control}
                                name={`saleInspectionDetails.actionOfRectifiableOffences`}
                                label="Specify in detail, if any"
                            />
                        </div>
                        <div className="mt-4">
                            <Text className="text-[#000000] text-lg font-semibold mb-2">
                                22. Action on Non rectifiable offences <span className="text-olms-secondary-red">*</span>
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
                            question="23. Any cases pending against the Dealer (6A, FCO)"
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
                                24. Remarks recorded in stock register <span className="text-olms-secondary-red">*</span>
                            </Text>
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

export default RetailInspectionFormStep2;