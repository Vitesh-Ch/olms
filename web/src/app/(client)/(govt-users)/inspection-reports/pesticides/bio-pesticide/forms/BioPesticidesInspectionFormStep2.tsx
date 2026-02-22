'use client';

import { FC, useEffect, useCallback, useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { ChevronRight, ChevronLeft } from 'lucide-react';
import { QuestionBlock } from '../../../shared/QuestionBlock';
import {
    PesticidesBioPesticidesInspectionReport,
    PesticidesBioPesticidesReportData,
    SourceProcurementOfTGM,
} from '@/sharedinterfaces/pesticides/reports/PesticideInspectionReport.interface';
import { ApplicationStatus } from '@/sharedinterfaces/applicationStatus/applicationStatus.interface';
import { bioPesticidesInspectionReportSchema2 } from '@/sharedvalidation/insepection-reports-schema';
import { OlmsFileUpload } from '@/components/olmsFileUpload';
import { DatePickerViews } from '@/components/DatePicker';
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

interface InspectionBlockProps {
    onNext: (data: Partial<PesticidesBioPesticidesInspectionReport>) => void;
    onPrevious: () => void;
    applicationData: ApplicationStatus;
}

interface DocumentState {
    qualityAssurance: Document[];
    bioPesticidesFormulatedList: Document[];
    expertStaffQualificationCertificate: Document[];
    responsiblePersonQualificationCertificate: Document[];
}

const BioPesticidesInspectionFormStep2: FC<InspectionBlockProps> = ({ onNext, onPrevious, applicationData }) => {
    const { data: session } = useSession();
    const { showLoading, hideLoading } = useLoading();
    const handleApiError = useApiErrorHandler();
    const params = useParams();
    const id = params.id as string;
    const accessToken = session?.accessToken ?? '';
    const authHeader = `Bearer ${accessToken}`;

    const saleData = applicationData?.verificationData?.saleInspectionDetails as PesticidesBioPesticidesReportData;

    const form = useForm({
        resolver: zodResolver(bioPesticidesInspectionReportSchema2),
        mode: 'all',
    });

    const { control, reset, handleSubmit, watch } = form;

    const getInitialDocs = useCallback((): DocumentState => {
        const expertCertificates = (saleData?.expertStaffConnected || [])
            .map((x) => x.qualificationCertificate)
            .filter((cert): cert is Document[] => cert !== undefined)
            .flat();

        return {
            qualityAssurance: saleData?.sourceProcurementOfTGM?.qualityAssurance || [],
            bioPesticidesFormulatedList: saleData?.quantityOfBioPesticides?.bioPesticidesFormulatedList || [],
            expertStaffQualificationCertificate: expertCertificates,
            responsiblePersonQualificationCertificate: saleData?.responsiblePersonNominated?.qualificationCertificate || [],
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
                isContractFormulation: saleData?.isContractFormulation,
                contactFormulationText: saleData?.contactFormulationText,
                isUnitMarketed: saleData?.isUnitMarketed,
                nameOfAgency: saleData?.nameOfAgency,
                addressOfAgency: saleData?.addressOfAgency,
                sourceProcurementOfTGM: saleData?.sourceProcurementOfTGM || ({} as SourceProcurementOfTGM),
                quantityOfBioPesticides: saleData?.quantityOfBioPesticides || {
                    bioPesticidesFormulatedList: [],
                    periodFrom: undefined,
                    periodTo: undefined,
                    isQuantity: undefined,
                },
                expertStaffConnected: saleData?.expertStaffConnected || {
                    name: '',
                    fatherName: '',
                    qualification: '',
                    Experience: '',
                    residentialAddress: '',
                    otherStaff: '',
                    qualificationCertificate: [],
                },
                responsiblePersonNominated: saleData?.responsiblePersonNominated || {
                    name: '',
                    fatherName: '',
                    qualification: '',
                    Experience: '',
                    residentialAddress: '',
                    otherStaff: '',
                    qualificationCertificate: [],
                },
            },
        });
        setUploadDocuments(getInitialDocs());
    }, [saleData, reset, getInitialDocs]);

    const onSubmit = (data: Partial<PesticidesBioPesticidesInspectionReport>) => {
        console.log(data, 'data in step 2');
        onNext(data);
    };

    const onError = (error: unknown) => {
        console.log('error', error);
    };

    const isContractFormulation = watch('saleInspectionDetails.isContractFormulation');
    const isUnitMarketed = watch('saleInspectionDetails.isUnitMarketed');

    return (
        <div className="h-auto mb-16 gap-x-4">
            <FormProvider {...form}>
                <form onSubmit={handleSubmit(onSubmit, onError)}>
                    <div className="mb-16 bg-white rounded-[10px] p-6 grid grid-cols-1 gap-y-8">
                        <div className="rounded-lg border-2 border-olms-primary-argent p-6 bg-olms-white-smoke  gap-x-8 gap-y-8">
                            <Text className="col-span-2 text-lg font-semibold">
                                10. Expert staff connected with the manufacturing
                            </Text>
                            <DynamicArrayInput
                                form={form}
                                name="saleInspectionDetails.expertStaffConnected"
                                defaultValue={{}}
                                addButton={<span className="text-white">+ Add Kind</span>}
                                title={''}
                            >
                                {(index: number) => (
                                    <div className="  w-full p-6  ">
                                        <Text className="text-md mb-4 text-left font-semibold text-black">Staff {index + 1}</Text>

                                        <div className="w-full mt-4 mb-4 grid grid-cols-2 gap-x-8 gap-y-8">
                                            <OlmsFormInput
                                                control={control}
                                                name={`saleInspectionDetails.expertStaffConnected.${index}.name`}
                                                label="Name"
                                                placeholder="Enter name"
                                            />
                                            <OlmsFormInput
                                                control={control}
                                                name={`saleInspectionDetails.expertStaffConnected.${index}.qualification`}
                                                label="Qualification"
                                                placeholder="Enter qualification"
                                            />
                                            <OlmsFormInput
                                                control={control}
                                                name={`saleInspectionDetails.expertStaffConnected.${index}.experience`}
                                                label="Experience"
                                                placeholder="Enter experience"
                                            />
                                            <OlmsFormInput
                                                control={control}
                                                name={`saleInspectionDetails.expertStaffConnected.${index}.residentialAddress`}
                                                label="Residential Address"
                                                placeholder="Residential Address"
                                            />
                                        </div>
                                    </div>
                                )}
                            </DynamicArrayInput>
                        </div>

                        <div className="rounded-lg border-2 border-olms-primary-argent p-6 bg-olms-white-smoke  gap-x-8 gap-y-8">
                            <Text className="col-span-2 text-lg font-semibold">11. Responsible Person nominated</Text>
                            <DynamicArrayInput
                                form={form}
                                name="saleInspectionDetails.responsiblePersonNominated"
                                defaultValue={{}}
                                addButton={<span className="text-white">+ Add Person</span>}
                                title={''}
                            >
                                {(index: number) => (
                                    <div className="  w-full p-6  ">
                                        <Text className="text-md mb-4 text-left font-semibold text-black">
                                            Person {index + 1}
                                        </Text>

                                        <div className="w-full mt-4 mb-4 grid grid-cols-2 gap-x-8 gap-y-8">
                                            <OlmsFormInput
                                                control={control}
                                                name={`saleInspectionDetails.responsiblePersonNominated.${index}.name`}
                                                label="Name"
                                                placeholder="Enter name"
                                            />
                                            <OlmsFormInput
                                                control={control}
                                                name={`saleInspectionDetails.responsiblePersonNominated.${index}.fatherName`}
                                                label="Father's Name"
                                                placeholder="Enter father's name"
                                            />
                                            <OlmsFormInput
                                                control={control}
                                                name={`saleInspectionDetails.responsiblePersonNominated.${index}.qualification`}
                                                label="Qualification"
                                                placeholder="Enter qualification"
                                            />
                                            <OlmsFormInput
                                                control={control}
                                                name={`saleInspectionDetails.responsiblePersonNominated.${index}.experience`}
                                                label="Experience"
                                                placeholder="Enter experience"
                                            />
                                            <OlmsFormInput
                                                control={control}
                                                name={`saleInspectionDetails.responsiblePersonNominated.${index}.residentialAddress`}
                                                label="Residential Address"
                                                placeholder="Residential Address"
                                            />
                                        </div>
                                    </div>
                                )}
                            </DynamicArrayInput>
                        </div>

                        <QuestionBlock
                            control={control}
                            name={`saleInspectionDetails.isContractFormulation`}
                            question="12. Are they doing any contract formulation ?"
                        />
                        {isContractFormulation && (
                            <OlmsFormTextarea
                                control={control}
                                name={`saleInspectionDetails.contactFormulationText`}
                                label=""
                                placeholder="Details of contract formulation"
                            />
                        )}

                        <QuestionBlock
                            control={control}
                            name={`saleInspectionDetails.isUnitMarketed`}
                            question="13. Are the products manufactured by the Unit marketed by any other agency?"
                        />
                        {isUnitMarketed && (
                            <div className='grid grid-cols-2 gap-x-8 gap-y-8'>
                                <OlmsFormInput
                                    control={control}
                                    name={`saleInspectionDetails.nameOfAgency`}
                                    label="Name of agency"
                                    placeholder="Name of agency"
                                />
                                <OlmsFormInput
                                    control={control}
                                    name={`saleInspectionDetails.addressOfAgency`}
                                    label="Address of agency"
                                    placeholder="Address of agency"
                                />
                            </div>
                        )}
                        <Text className="text-[#000000] text-lg font-semibold">
                            14. Source of procurement of TGM (Technical Grade Material)
                        </Text>
                        <Text className="text-[#000000] text-md">Quality assurance for TGM (Technical Grade Material)</Text>
                        <div className="grid grid-cols-3 gap-x-8">
                            <OlmsFormInput
                                control={control}
                                name={`saleInspectionDetails.sourceProcurementOfTGM.testingFacilityOfTGM`}
                                label="Testing facilities for TGM"
                                placeholder="Testing facilities for TGM"
                            />
                            <OlmsFormInput
                                control={control}
                                name={`saleInspectionDetails.sourceProcurementOfTGM.noOfTestsCarriedOut`}
                                label="No. of tests carried out for TGM"
                                placeholder="No. of tests carried out for TGM"
                            />
                            <OlmsFormInput
                                control={control}
                                name={`saleInspectionDetails.sourceProcurementOfTGM.frequencyTests`}
                                label="Frequency of tests"
                                placeholder="Frequency of tests"
                            />
                        </div>
                        <div className="grid grid-cols-1 gap-x-8 gap-y-8">
                            <QuestionBlock
                                control={control}
                                name={`saleInspectionDetails.quantityOfBioPesticides.isQuantity`}
                                question="15. Quantity of Bio - pesticides (product-wise) formulated (attach list) during the period"
                            />
                            <OlmsFileUpload
                                control={control}
                                name="saleInspectionDetails.quantityOfBioPesticides.bioPesticidesFormulatedList"
                                label="bioPesticidesFormulatedList"
                                text="Bio - pesticides formulated list"
                                selectedFiles={uploadDocuments.bioPesticidesFormulatedList?.map((doc) => doc.name) || []}
                                onFileUpload={(files) => {
                                    const { handleFilesUpload } = createHandlersForIndex(
                                        'saleInspectionDetails.quantityOfBioPesticides'
                                    );
                                    handleFilesUpload(files, 'bioPesticidesFormulatedList');
                                }}
                                onRemove={(doc) => {
                                    const { handleFilesRemove } = createHandlersForIndex(
                                        'saleInspectionDetails.quantityOfBioPesticides'
                                    );
                                    handleFilesRemove(doc, 'bioPesticidesFormulatedList', id, applicationData);
                                }}
                            />
                            <DatePickerViews
                                control={form.control}
                                name={`saleInspectionDetails.quantityOfBioPesticides.periodFrom`}
                                label="Period from"
                                placeHolder="Period from"
                                views={['year', 'month', 'day']}
                            />
                            <DatePickerViews
                                control={form.control}
                                name={`saleInspectionDetails.quantityOfBioPesticides.periodTo`}
                                label="Period To"
                                placeHolder="Period To"
                                views={['year', 'month', 'day']}
                            />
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

export default BioPesticidesInspectionFormStep2;
