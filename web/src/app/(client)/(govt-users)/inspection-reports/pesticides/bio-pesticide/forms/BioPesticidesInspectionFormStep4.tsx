'use client';

import { FC, useEffect, useCallback, useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { ChevronRight, ChevronLeft } from 'lucide-react';
import {
    PesticidesBioPesticidesInspectionReport,
    PesticidesBioPesticidesReportData,
} from '@/sharedinterfaces/pesticides/reports/PesticideInspectionReport.interface';
import { ApplicationStatus } from '@/sharedinterfaces/applicationStatus/applicationStatus.interface';
import { bioPesticidesInspectionReportSchema4 } from '@/sharedvalidation/insepection-reports-schema';
import { OlmsFileUpload } from '@/components/olmsFileUpload';
import { useSession } from 'next-auth/react';
import { useLoading } from '@/hooks/use-loading';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { createDocumentHandlers } from '@/components/utils/document-utils';
import { Document } from '@/sharedinterfaces/document/document.interface';
import { useParams } from 'next/navigation';
import { Text } from '@/components/ui/typography';
import { OlmsFormInput } from '@/components/olmsInputField';
import DynamicArrayInput from '@/components/shared/dynamic-array-input';
import { OlmsFormTextarea } from '@/components/olms-textarea-field';
import { OlmsRadioField } from '@/components/OlmsRadioField';

interface InspectionBlockProps {
    onNext: (data: Partial<PesticidesBioPesticidesInspectionReport>, isConfirmOtp?: boolean) => void;
    onPrevious: () => void;
    applicationData: ApplicationStatus;
}

interface DocumentState {
    getherPremises: Document[];
}

const BioPesticidesInspectionFormStep4: FC<InspectionBlockProps> = ({ onNext, onPrevious, applicationData }) => {
    const { data: session } = useSession();
    const { showLoading, hideLoading } = useLoading();
    const handleApiError = useApiErrorHandler();
    const params = useParams();
    const id = params.id as string;
    const accessToken = session?.accessToken ?? '';
    const authHeader = `Bearer ${accessToken}`;

    const saleData = applicationData?.verificationData?.saleInspectionDetails as PesticidesBioPesticidesReportData;

    const form = useForm({
        resolver: zodResolver(bioPesticidesInspectionReportSchema4),
        mode: 'all',
    });

    const { control, watch, reset, handleSubmit } = form;

    const getInitialDocs = useCallback((): DocumentState => {
        return {
            getherPremises: saleData?.getherPremises || [],
        };
    }, [saleData]);

    const [uploadDocuments, setUploadDocuments] = useState<DocumentState>(() => getInitialDocs());

    const createHandlersForIndex = (fieldPrefix: string) => {
        return createDocumentHandlers<any>({
            form,
            setUploadDocuments,
            id,
            authHeader,
            showLoading,
            hideLoading,
            handleApiError,
            fieldPrefix,
        });
    };

    useEffect(() => {
        reset({
            saleInspectionDetails: {
                hasUnitAdequate: saleData?.hasUnitAdequate || {
                    year: '',
                    numberOfInspectionsConducted: '',
                    numberOfBatches: '',
                    nameOfSampleInsecticides: '',
                    numberOfSampleDrawn: '',
                    numberOfSamplesMisbranded: '',
                },
                getherPremises: saleData?.getherPremises || [],
                inspectingOfficer: saleData?.inspectingOfficer || [],
            },
        });
        setUploadDocuments(getInitialDocs());
    }, [saleData, reset, getInitialDocs]);

    const onSubmit = (data: Partial<PesticidesBioPesticidesInspectionReport>) => {
        console.log(data, 'data in step 4');
        onNext(data);
    };

    const onError = (error: unknown) => {
        console.log('error', error);
    };

    return (
        <div className="h-auto mb-16 gap-x-4">
            <FormProvider {...form}>
                <form onSubmit={handleSubmit(onSubmit, onError)}>
                    <div className="mb-8 bg-white rounded-[10px] p-6  ">
                        <Text className="col-span-2 text-lg font-semibold">23. Inspections and sample drawn particulars</Text>
                        <div className="rounded-lg border-2 border-olms-primary-argent p-6 bg-olms-white-smoke gap-x-8 gap-y-8">
                            <DynamicArrayInput
                                form={form}
                                name="saleInspectionDetails.hasUnitAdequate"
                                defaultValue={{
                                    year: '',
                                    numberOfInspectionsConducted: '',
                                    numberOfBatches: '',
                                    nameOfSampleInsecticides: '',
                                    numberOfSampleDrawn: '',
                                    numberOfSamplesMisbranded: '',
                                }}
                                addButton={<span className="text-white">+ Add Inspection</span>}
                                title={''}
                            >
                                {(index: number) => (
                                    <div className="w-full p-6">
                                        <Text className="text-md mb-4 text-left font-semibold text-black">
                                            Inspection {index + 1}
                                        </Text>
                                        <div className="w-full mt-4 mb-4 grid grid-cols-2 gap-x-8 gap-y-8">
                                            <OlmsFormInput
                                                control={control}
                                                name={`saleInspectionDetails.hasUnitAdequate.${index}.year`}
                                                label="Year"
                                                placeholder="Enter year (e.g., 2025)"
                                            />
                                            <OlmsFormInput
                                                control={control}
                                                name={`saleInspectionDetails.hasUnitAdequate.${index}.numberOfInspectionsConducted`}
                                                label="Number of Inspections Conducted"
                                                placeholder="Enter number of inspections"
                                            />
                                            <OlmsFormInput
                                                control={control}
                                                name={`saleInspectionDetails.hasUnitAdequate.${index}.numberOfBatches`}
                                                label="Number of Batches"
                                                placeholder="Enter number of batches"
                                            />
                                            <OlmsFormInput
                                                control={control}
                                                name={`saleInspectionDetails.hasUnitAdequate.${index}.nameOfSampleInsecticides`}
                                                label="Name of Sample Insecticides"
                                                placeholder="Enter name of insecticides"
                                            />
                                            <OlmsFormInput
                                                control={control}
                                                name={`saleInspectionDetails.hasUnitAdequate.${index}.numberOfSampleDrawn`}
                                                label="Number of Samples Drawn"
                                                placeholder="Enter number of samples drawn"
                                            />
                                            <OlmsFormInput
                                                control={control}
                                                name={`saleInspectionDetails.hasUnitAdequate.${index}.numberOfSamplesMisbranded`}
                                                label="Number of Samples Misbranded"
                                                placeholder="Enter number's number of samples misbranded"
                                            />
                                        </div>
                                    </div>
                                )}
                            </DynamicArrayInput>
                        </div>

                        <Text className="text-[#0B5F72] font-semibold mt-2 mb-4">
                            Gather the premises <span className="text-olms-secondary-red">*</span>
                        </Text>
                        <div className="mt-4 mb-4">
                            <OlmsFileUpload
                                control={control}
                                name="saleInspectionDetails.getherPremises"
                                label="getherPremises"
                                text="Upload premises photos"
                                selectedFiles={uploadDocuments.getherPremises?.map((doc) => doc.name) || []}
                                onFileUpload={(files) => {
                                    const { handleFilesUpload } = createHandlersForIndex('saleInspectionDetails');
                                    handleFilesUpload(files, 'getherPremises');
                                }}
                                onRemove={(doc) => {
                                    const { handleFilesRemove } = createHandlersForIndex('saleInspectionDetails');
                                    handleFilesRemove(doc, 'getherPremises', id, applicationData);
                                }}
                            />
                        </div>

                        <Text className="text-[#0B5F72] font-semibold mt-2 mb-4">
                            Details of Inspecting Officer <span className="text-olms-secondary-red">*</span>
                        </Text>
                        <div className="rounded-lg border-2 border-olms-primary-argent p-6 bg-olms-white-smoke gap-x-8 gap-y-8">
                            <DynamicArrayInput
                                form={form}
                                name="saleInspectionDetails.inspectingOfficer"
                                defaultValue={{}}
                                addButton={<span className="text-white">+ Add Officer</span>}
                                title=""
                            >
                                {(index: number) => {
                                    const isAdequateArrangement = watch(
                                        `saleInspectionDetails.inspectingOfficer.${index}.recommended`
                                    );

                                    return (
                                        <div className="w-full p-6">
                                            <Text className="text-md mb-4 text-left text-black">Officer {index + 1}</Text>
                                            <div className="w-full mt-4 mb-4 grid grid-cols-2 gap-x-8 gap-y-8">
                                                <OlmsFormInput
                                                    control={control}
                                                    name={`saleInspectionDetails.inspectingOfficer.${index}.inspectorName`}
                                                    label="Name of the inspector"
                                                    placeholder="Name of the inspector"
                                                />
                                                <OlmsFormInput
                                                    control={control}
                                                    name={`saleInspectionDetails.inspectingOfficer.${index}.inspectorDesignation`}
                                                    label="Designation of the inspector"
                                                    placeholder="Designation of the inspector"
                                                />
                                            </div>
                                            <Text className="text-[#000000] mt-4 mb-4">
                                                Recommendation of the inspecting officer:
                                            </Text>
                                            <OlmsRadioField
                                                control={control}
                                                name={`saleInspectionDetails.inspectingOfficer.${index}.recommended`}
                                                options={[
                                                    { label: 'Recommended for issue of License', value: true },
                                                    { label: 'If No, furnish the reason', value: false },
                                                ]}
                                            />
                                            {isAdequateArrangement === false && (
                                                <div className="mt-4">
                                                    <OlmsFormTextarea
                                                        control={control}
                                                        name={`saleInspectionDetails.inspectingOfficer.${index}.reason`}
                                                        label=""
                                                        placeholder="Reason"
                                                    />
                                                </div>
                                            )}
                                        </div>
                                    );
                                }}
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

export default BioPesticidesInspectionFormStep4;
