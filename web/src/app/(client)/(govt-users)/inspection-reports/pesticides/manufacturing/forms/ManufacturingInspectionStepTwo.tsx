'use client';

import { FC, useEffect, useState, useCallback } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { ChevronRight } from 'lucide-react';
import { Text } from '@/components/ui/typography';
import { ApplicationStatus } from '@/sharedinterfaces/applicationStatus/applicationStatus.interface';
import { QuestionBlock } from '../../../shared/QuestionBlock';
import {
    PesticidesManufacturingReportData,
    PesticidesManufacturingInspectionReport,
    MachineryEquipmentChecklist,
    EquipmentForQualityControl,
    PackagingPlantAndEquipment,
} from '@/sharedinterfaces/pesticides/reports/PesticideInspectionReport.interface';
import { PesticideManufacturingInspectionStepTwoSchema } from '@/sharedvalidation/insepection-reports-schema';
import { OlmsFormInput } from '@/components/olmsInputField';
import { OlmsRadioField } from '@/components/OlmsRadioField';
import { MinimumInfrastructure } from './MinimumInfrastructure';
import DynamicArrayInput from '@/components/shared/dynamic-array-input';
import { StaffDetails } from '@/sharedinterfaces/pesticides/reports/PesticideInspectionReport.interface';
import { DatePickerViews } from '@/components/DatePicker';
import { ChevronLeft } from 'lucide-react';
import { OlmsFormTextarea } from '@/components/olms-textarea-field';
import { OlmsFileUpload } from '@/components/olmsFileUpload';
import { createDocumentHandlers } from '@/components/utils/document-utils';
import { useParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { useLoading } from '@/hooks/use-loading';
import { useApiErrorHandler } from '@/components/utils/error-handles';

interface StepProps {
    onNext: (data: Partial<PesticidesManufacturingInspectionReport>) => void;
    applicationData: ApplicationStatus;
    onPrev: () => void;
}

const ManufacturigInspectionStepTwo: FC<StepProps> = ({ onNext, applicationData, onPrev }) => {
    const saleData = applicationData?.verificationData?.saleInspectionDetails as PesticidesManufacturingReportData;
    const _defaultValues: Partial<PesticidesManufacturingReportData> = {
        expertStaffConnected:
            saleData?.expertStaffConnected?.length > 0
                ? saleData.expertStaffConnected
                : [
                      {
                          name: '',
                          qualification: '',
                          experience: '',
                          residentialAddress: '',
                          otherStaff: '',
                      },
                  ],
        responsiblePersonNominated:
            saleData?.responsiblePersonNominated?.length > 0
                ? saleData.responsiblePersonNominated
                : [
                      {
                          name: '',
                          fatherName: '',
                          qualification: '',
                          experience: '',
                          residentialAddress: '',
                      },
                  ],
        anyContractFormulation: saleData?.anyContractFormulation ?? undefined,
        contractDescription: saleData?.contractDescription || '',
        areProductsManufactured: saleData?.areProductsManufactured ?? undefined,
        sourceProcurementOfTGM: saleData?.sourceProcurementOfTGM || {
            testingFacilityOfTGM: '',
            noOfTestsCarriedOut: '',
            frequencyTests: '',
        },
        nameOfAgency: saleData?.nameOfAgency || '',
        addressOfAgency: saleData?.addressOfAgency || '',
        bioPesticideFormulatedList: saleData?.bioPesticideFormulatedList || [],
        periodFrom: saleData?.periodFrom || '',
        periodTo: saleData?.periodTo || '',
    };
    const form = useForm<PesticidesManufacturingInspectionReport>({
        resolver: zodResolver(PesticideManufacturingInspectionStepTwoSchema),
        mode: 'all',
        defaultValues: {
            saleInspectionDetails: _defaultValues,
        },
    });
    const { control, reset, watch } = form;
    const { data: session } = useSession();
    const { showLoading, hideLoading } = useLoading();
    const handleApiError = useApiErrorHandler();
    const accessToken = session?.accessToken ?? '';
    const authHeader = `Bearer ${accessToken}`;
    const { id } = useParams();
    const ID = id as string;
    const contract = watch('saleInspectionDetails.anyContractFormulation');
    const areProductsManufactured = watch('saleInspectionDetails.areProductsManufactured');
    const personWatch = watch('saleInspectionDetails.expertStaffConnected') || [];
    const personIndex = personWatch.length - 1;
    const personEntry = personWatch[personIndex] || {};
    const isPersonEntryValid: boolean =
        !!personEntry?.name?.trim() &&
        !!personEntry?.qualification?.trim() &&
        !!personEntry?.experience?.trim() &&
        !!personEntry?.residentialAddress?.trim() &&
        !!personEntry?.otherStaff?.trim();

    const responsible = watch('saleInspectionDetails.responsiblePersonNominated') || [];
    const responsibleIndex = responsible.length - 1;
    const responsibleEntry = responsible[responsibleIndex] || {};
    const isResponsibleEntryValid: boolean =
        !!responsibleEntry?.name?.trim() &&
        !!responsibleEntry?.fatherName?.trim() &&
        !!responsibleEntry?.qualification?.trim() &&
        !!responsibleEntry?.experience?.trim() &&
        !!responsibleEntry?.residentialAddress?.trim();

    const getInitialDocs = useCallback(
        () => ({
            bioPesticideFormulatedList: saleData?.bioPesticideFormulatedList,
        }),
        [saleData]
    );

    const [uploadDocuments, setUploadDocuments] = useState(getInitialDocs);

    const createHandlers = () => {
        return createDocumentHandlers<any>({
            form,
            setUploadDocuments,
            id: ID,
            authHeader,
            showLoading,
            hideLoading,
            handleApiError,
            fieldPrefix: 'saleInspectionDetails',
        });
    };
    const { handleFilesUpload, handleFilesRemove } = createHandlers();
    useEffect(() => {
        console.log('manufacturing inspection form', applicationData);
        reset({
            saleInspectionDetails: _defaultValues,
        });
    }, [applicationData, reset]);

    const onSubmit = (data: Partial<PesticidesManufacturingInspectionReport>) => {
        console.log('data', data);

        onNext(data);
    };

    const onerror = (error: unknown) => {
        console.log('error', error);
    };

    useEffect(() => {
        if (!contract) {
            form.setValue('saleInspectionDetails.contractDescription', '');
        }
    }, [contract, form]);

    return (
        <div className="h-auto mb-16 gap-x-4">
            <FormProvider {...form}>
                <form onSubmit={form.handleSubmit(onSubmit, onerror)}>
                    <div className="mb-16 bg-white rounded-[10px] p-6 grid grid-cols-1 gap-y-8">
                        <Text>12. Expert staff connected with the manufacturing</Text>
                        <div className="rounded-lg border-2 border-olms-primary-argent p-3 bg-olms-white-smoke">
                            <DynamicArrayInput
                                form={form}
                                name="licenseData.insecticideResponsiblePerson"
                                defaultValue={{
                                    name: '',
                                    qualification: '',
                                    experience: '',
                                    residentialAddress: '',
                                    otherStaff: '',
                                }}
                                addButton={<span className="text-white">+ Add person</span>}
                                disable={!isPersonEntryValid}
                                title="Person"
                            >
                                {(index: number) => (
                                    <div className="p-3 w-full mt-4">
                                        <Text className="text-md font-semibold text-olms-primary-black mb-2">
                                            Expert Staff {index + 1}
                                        </Text>
                                        <div className="mb-3 mt-4 grid grid-cols-1 gap-x-12 gap-y-7">
                                            <OlmsFormInput
                                                control={control}
                                                name={`saleInspectionDetails.expertStaffConnected.${index}.name`}
                                                label="Name"
                                                placeholder="Name"
                                            />
                                            <OlmsFormInput
                                                control={control}
                                                name={`saleInspectionDetails.expertStaffConnected.${index}.qualification`}
                                                label="Qualification"
                                                placeholder="Qualification"
                                            />
                                            <OlmsFormInput
                                                control={control}
                                                name={`saleInspectionDetails.expertStaffConnected.${index}.experience`}
                                                label="Experience"
                                                placeholder="Experience"
                                            />
                                            <OlmsFormInput
                                                control={control}
                                                name={`saleInspectionDetails.expertStaffConnected.${index}.residentialAddress`}
                                                label="Residential Address"
                                                placeholder="Residential Address"
                                            />
                                            <OlmsFormInput
                                                control={control}
                                                name={`saleInspectionDetails.expertStaffConnected.${index}.otherStaff`}
                                                label="Other Staff"
                                                placeholder="Other Staff"
                                            />
                                        </div>
                                    </div>
                                )}
                            </DynamicArrayInput>
                        </div>
                        <Text>13. Responsible Person nominated</Text>
                        <div className="rounded-lg border-2 border-olms-primary-argent p-3 bg-olms-white-smoke">
                            <DynamicArrayInput
                                form={form}
                                name="licenseData.insecticideResponsiblePerson"
                                defaultValue={{
                                    name: '',
                                    qualification: '',
                                    experience: '',
                                    residentialAddress: '',
                                    fatherName: '',
                                }}
                                addButton={<span className="text-white">+ Add person</span>}
                                disable={!isResponsibleEntryValid}
                                title="Person"
                            >
                                {(index: number) => (
                                    <div className="p-3 w-full mt-4">
                                        <Text className="text-md font-semibold text-olms-primary-black mb-2">
                                            Responsible Person nominated {index + 1}
                                        </Text>
                                        <div className="mb-3 mt-4 grid grid-cols-1 gap-x-12 gap-y-7">
                                            <OlmsFormInput
                                                control={control}
                                                name={`saleInspectionDetails.responsiblePersonNominated.${index}.name`}
                                                label="Name"
                                                placeholder="Name"
                                            />
                                            <OlmsFormInput
                                                control={control}
                                                name={`saleInspectionDetails.responsiblePersonNominated.${index}.fatherName`}
                                                label="Father Name"
                                                placeholder="Father Name"
                                            />
                                            <OlmsFormInput
                                                control={control}
                                                name={`saleInspectionDetails.responsiblePersonNominated.${index}.qualification`}
                                                label="Qualification"
                                                placeholder="Qualification"
                                            />
                                            <OlmsFormInput
                                                control={control}
                                                name={`saleInspectionDetails.responsiblePersonNominated.${index}.experience`}
                                                label="Experience"
                                                placeholder="Experience"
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
                            name="saleInspectionDetails.anyContractFormulation"
                            question="14. Are they doing any contract formulation ?"
                        />
                        {contract && (
                            <OlmsFormTextarea
                                control={control}
                                name={`saleInspectionDetails.contractDescription`}
                                label="Contract Description"
                            />
                        )}
                        <QuestionBlock
                            control={control}
                            name="saleInspectionDetails.areProductsManufactured"
                            question="15. Are the products manufactured by the Unit marketed by any other agency"
                        />
                        {areProductsManufactured && (
                            <div className="grid grid-cols-1 gap-10 border bg-[#F4F4F4] p-4 rounded-lg border-[#C1C1C1] gap-y-5">
                                <OlmsFormInput
                                    control={control}
                                    name={`saleInspectionDetails.nameOfAgency`}
                                    label="Name of Agency"
                                    placeholder="Name of Agency"
                                />
                                <OlmsFormInput
                                    control={control}
                                    name={`saleInspectionDetails.addressOfAgency`}
                                    label="Address of Agency"
                                    placeholder="Address of Agency"
                                />
                            </div>
                        )}
                        <Text>16. Source of procurement of TGM (Technical Grade Material)</Text>
                        <div className="grid grid-cols-1 gap-5 border bg-[#F4F4F4] p-4 rounded-lg border-[#C1C1C1]">
                            <OlmsFormInput
                                control={control}
                                name={`saleInspectionDetails.sourceProcurementOfTGM.testingFacilityOfTGM`}
                                label="Testing facilities for TGM"
                                placeholder="Testing facilities for TGM"
                            />
                            <OlmsFormInput
                                control={control}
                                name={`saleInspectionDetails.sourceProcurementOfTGM.noOfTestsCarriedOut`}
                                label="No. Of tests carried out for TGM"
                                placeholder="No. Of tests carried out for TGM"
                            />
                            <OlmsFormInput
                                control={control}
                                name={`saleInspectionDetails.sourceProcurementOfTGM.frequencyTests`}
                                label="Frequency of tests"
                                placeholder="Frequency of tests"
                            />
                        </div>

                        <Text>17. Quantity of pesticides (product-wise) formulated (attach list) during the period</Text>
                        <div className="grid grid-cols-1 gap-5 border bg-[#F4F4F4] p-4 rounded-lg border-[#C1C1C1]">
                            <OlmsFileUpload
                                control={control}
                                name={`saleInspectionDetails.bioPesticideFormulatedList`}
                                label={'bioPesticideFormulatedList'}
                                text={`Product-wise List`}
                                onFileUpload={(files) => handleFilesUpload(files, 'bioPesticideFormulatedList')}
                                onRemove={(doc) =>
                                    handleFilesRemove(
                                        doc,
                                        'bioPesticideFormulatedList',
                                        applicationData?.id || '',
                                        applicationData
                                    )
                                }
                            />
                            <DatePickerViews
                                control={control}
                                name={`saleInspectionDetails.periodFrom`}
                                label="Period from"
                                placeHolder="Period from"
                            />
                            <DatePickerViews
                                control={control}
                                name={`saleInspectionDetails.periodTo`}
                                label="Period to"
                                placeHolder="Period to"
                            />
                        </div>
                    </div>
                    <div className="mb-52 flex justify-between">
                        <Button
                            onClick={onPrev}
                            type="button"
                            className="mr-5 mt-7 flex h-14 w-48 items-center justify-between rounded-lg rounded-md border-2 border-olms-primary-green bg-olms-primary-white px-4 py-5 text-xl text-olms-primary-green hover:opacity-90 focus:outline-none"
                        >
                            <ChevronLeft style={{ width: '30px', height: '30px' }} />
                            <span className="flex-grow text-center">Prev</span>
                        </Button>

                        <Button
                            type="submit"
                            className="mt-7 h-14 w-48 rounded-md bg-olms-linear-gradient px-4 py-4 text-xl text-white hover:opacity-90 focus:outline-none"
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

export default ManufacturigInspectionStepTwo;
