'use client';

import { FC, useEffect, useState, useCallback } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { ChevronRight, ChevronLeft } from 'lucide-react';
import { Text } from '@/components/ui/typography';
import {
    PesticidesBioPesticidesInspectionReport,
    PesticidesBioPesticidesReportData,
} from '@/sharedinterfaces/pesticides/reports/PesticideInspectionReport.interface';
import { ApplicationStatus } from '@/sharedinterfaces/applicationStatus/applicationStatus.interface';
import { z } from 'zod';
import { OlmsFormInput } from '@/components/olmsInputField';
import DynamicArrayInput from '@/components/shared/dynamic-array-input';
import { useSession } from 'next-auth/react';
import { useParams } from 'next/navigation';
import { useLoading } from '@/hooks/use-loading';
import { useApiErrorHandler } from '@/components/utils/error-handles';

const detailsOfInstalledSchema = z.object({
    formulationType: z.string().min(1, 'Formulation type is required'),
    installedCapacity: z.string().min(1, 'Installed capacity is required'),
    appcbConsentCapacity: z.string().optional(),
    existingProduction: z.string().min(1, 'Existing production is required'),
    balance: z.string().min(1, 'Balance is required'),
    proposedQuantity: z.string().min(1, 'Proposed quantity is required'),
    remarks: z.string().min(1, 'Remarks are required'),
});

const bioPesticidesInspectionReportSchema5 = z.object({
    saleInspectionDetails: z.object({
        detailsOfInstalled: z.array(detailsOfInstalledSchema).min(1, 'At least one detail of installed capacity is required'),
    }),
});

interface InspectionBlockProps {
    onNext: (data: Partial<PesticidesBioPesticidesInspectionReport>, isConfirmOtp?: boolean) => void;
    onPrevious: () => void;
    applicationData: ApplicationStatus;
}

const BioPesticidesInspectionFormStep5: FC<InspectionBlockProps> = ({ onNext, onPrevious, applicationData }) => {
    const { data: session } = useSession();
    const { showLoading, hideLoading } = useLoading();
    const handleApiError = useApiErrorHandler();
    const params = useParams();
    const id = params.id as string;
    const accessToken = session?.accessToken ?? '';

    const saleData = applicationData?.verificationData?.saleInspectionDetails as PesticidesBioPesticidesReportData;

    const form = useForm({
        resolver: zodResolver(bioPesticidesInspectionReportSchema5),
        mode: 'all',
    });

    const { control, reset, handleSubmit } = form;

    useEffect(() => {
        reset({
            saleInspectionDetails: {
                detailsOfInstalled: saleData?.detailsOfInstalled || [
                    {
                        formulationType: '',
                        installedCapacity: '',
                        appcbConsentCapacity: '',
                        existingProduction: '',
                        balance: '',
                        proposedQuantity: '',
                        remarks: '',
                    },
                ],
            },
        });
    }, [saleData, reset]);

    const onSubmit = (data: Partial<PesticidesBioPesticidesInspectionReport>) => {
        onNext(data);
    };

    const onError = (error: unknown) => {
        console.log('Form submission error:', error);
    };

    return (
        <div className="h-auto mb-16 gap-x-4">
            <FormProvider {...form}>
                <form onSubmit={handleSubmit(onSubmit, onError)}>
                    <div className="mb-8 bg-white rounded-[10px] p-6">
                        <Text className="text-xl text-[#0B5F72] font-semibold mt-4 mb-4">
                            Details of Installed <span className="text-red-500">*</span>
                        </Text>
                        <Text className="col-span-2 text-md mb-4">
                            Utilized and Available Production Capacities in the Manufacturing Unit
                        </Text>
                        <div className="rounded-lg border-2 border-olms-primary-argent p-6 bg-olms-white-smoke gap-x-8 gap-y-8">
                            <DynamicArrayInput
                                form={form}
                                name="saleInspectionDetails.detailsOfInstalled"
                                defaultValue={{
                                    formulationType: '',
                                    installedCapacity: '',
                                    appcbConsentCapacity: '',
                                    existingProduction: '',
                                    balance: '',
                                    proposedQuantity: '',
                                    remarks: '',
                                }}
                                addButton={<span className="text-white">+ Add Formulation</span>}
                                title=""
                            >
                                {(index: number) => (
                                    <div className="w-full p-6">
                                        <Text className="text-md mb-4 text-left font-semibold text-black">
                                        Formulation Type {index + 1}
                                        </Text>
                                        <div className="w-full mt-4 mb-4 grid grid-cols-2 gap-x-8 gap-y-8">
                                            <OlmsFormInput
                                                control={control}
                                                name={`saleInspectionDetails.detailsOfInstalled.${index}.formulationType`}
                                                label="Formulation Type"
                                                placeholder="Formulation Type"
                                            />
                                            <OlmsFormInput
                                                control={control}
                                                name={`saleInspectionDetails.detailsOfInstalled.${index}.installedCapacity`}
                                                label="Installed Capacity (KL/MTs)"
                                                placeholder="Installed Capacity (KL/MTs)"
                                            />
                                            <OlmsFormInput
                                                control={control}
                                                name={`saleInspectionDetails.detailsOfInstalled.${index}.existingProduction`}
                                                label="Existing Production (KL/MTs)"
                                                placeholder="Existing Production (KL/MTs)"
                                            />
                                            <OlmsFormInput
                                                control={control}
                                                name={`saleInspectionDetails.detailsOfInstalled.${index}.balance`}
                                                label="Balance (KL/MTs)"
                                                placeholder="Balance (KL/MTs)"
                                            />
                                            <OlmsFormInput
                                                control={control}
                                                name={`saleInspectionDetails.detailsOfInstalled.${index}.proposedQuantity`}
                                                label="Proposed Quantity to be manufactured"
                                                placeholder="Proposed Quantity to be manufactured"
                                            />
                                            <OlmsFormInput
                                                control={control}
                                                name={`saleInspectionDetails.detailsOfInstalled.${index}.remarks`}
                                                label="Remarks"
                                                placeholder="Remarks"
                                            />
                                        </div>
                                    </div>
                                )}
                            </DynamicArrayInput>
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

export default BioPesticidesInspectionFormStep5;
