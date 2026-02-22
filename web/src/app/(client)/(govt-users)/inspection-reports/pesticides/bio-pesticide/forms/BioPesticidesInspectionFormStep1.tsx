'use client';

import { FC, useEffect, useState, useCallback } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { ChevronRight } from 'lucide-react';
import { Text } from '@/components/ui/typography';
import { Accordion } from '@/components/ui/accordion';
import { QuestionBlock } from '../../../shared/QuestionBlock';
import { IndianStates } from '@/sharedutilities/enum/states';
import AddressComponents from '@/components/addressFields';
import {
    PesticidesBioPesticidesInspectionReport,
    PesticidesBioPesticidesReportData,
    MachineryDetails,
} from '@/sharedinterfaces/pesticides/reports/PesticideInspectionReport.interface';
import { ApplicationStatus } from '@/sharedinterfaces/applicationStatus/applicationStatus.interface';
import { bioPesticidesInspectionReportSchema1 } from '@/sharedvalidation/insepection-reports-schema';
import { OlmsFormInput } from '@/components/olmsInputField';
import { OlmsFileUpload } from '@/components/olmsFileUpload';
import { useSession } from 'next-auth/react';
import { useLoading } from '@/hooks/use-loading';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { createDocumentHandlers } from '@/components/utils/document-utils';
import { Document } from '@/sharedinterfaces/document/document.interface';
import DynamicArrayInput from '@/components/shared/dynamic-array-input';
import { useParams } from 'next/navigation';
import { OlmsFormTextarea } from '@/components/olms-textarea-field';
import { BioPesticidesFormData } from '@/sharedinterfaces/pesticides/bioPesticides/bioPesticidesFormData.interface';
import { OlmsMonthYearSelector } from '@/components/OLMSMonthYearSelector';
import { OlmsRadioField } from '@/components/OlmsRadioField';

interface InspectionBlockProps {
    onNext: (data: Partial<PesticidesBioPesticidesInspectionReport>) => void;
    applicationData: ApplicationStatus;
}

interface MachineryDocumentState {
    forBotanicalBiopesticides: Document[];
    forMicrobialBiopesticides: Document[];
    forBacculoViruses: Document[];
    forAnyOther: Document[];
}

const BioPesticidesInspectionFormStep1: FC<InspectionBlockProps> = ({ onNext, applicationData }) => {
    const addressDetails = (applicationData.verificationData as PesticidesBioPesticidesInspectionReport)?.saleInspectionDetails
        ?.siteAddress;
    const saleData = applicationData?.verificationData?.saleInspectionDetails as PesticidesBioPesticidesReportData;
    const nameOfManufacturingUnitName = (applicationData.application?.formData as BioPesticidesFormData)?.firmDetails?.firmName;
    const purpose = applicationData.application?.applicationForm?.type;

    const { data: session } = useSession();
    const { showLoading, hideLoading } = useLoading();
    const handleApiError = useApiErrorHandler();
    const accessToken = session?.accessToken ?? '';
    const authHeader = `Bearer ${accessToken}`;
    const { id } = useParams();
    const ID = id as string;

    const form = useForm<PesticidesBioPesticidesInspectionReport>({
        resolver: zodResolver(bioPesticidesInspectionReportSchema1),
        mode: 'all',
        defaultValues: {
            nameOfManufacturingUnit: nameOfManufacturingUnitName ?? '',
            purposeOfInspection: purpose ?? '',
            address: {
                doorNo: addressDetails?.doorNo ?? '',
                location: addressDetails?.location ?? '',
                district: addressDetails?.district ?? '',
                subDivision: addressDetails?.subDivision ?? '',
                mmc: addressDetails?.mmc ?? '',
                vtc: addressDetails?.vtc ?? '',
                state: IndianStates.ANDHRA_PRADESH,
                pinCode: addressDetails?.pinCode ?? '',
                coordinates: addressDetails?.coordinates ?? '',
            },
            saleInspectionDetails: {
                registration: {
                    departmentOfIndustries: saleData?.registration?.departmentOfIndustries ?? false,
                    registrationNumber: saleData?.registration?.registrationNumber ?? '',
                    yearOfRegistration: saleData?.registration?.yearOfRegistration ?? '',
                },
                isUnitCertified: saleData?.isUnitCertified ?? false,
                isWhetherSufficientProvision: saleData?.isWhetherSufficientProvision ?? false,
                hasUnitSeparate: saleData?.hasUnitSeparate ?? false,
                isMachineryWorking: saleData?.isMachineryWorking ?? false,
                detailsOfMachinery: {
                    forBotanicalBiopesticides: saleData?.detailsOfMachinery?.forBotanicalBiopesticides ?? [],
                    forMicrobialBiopesticides: saleData?.detailsOfMachinery?.forMicrobialBiopesticides ?? [],
                    forBacculoViruses: saleData?.detailsOfMachinery?.forBacculoViruses ?? [],
                    forAnyOther: saleData?.detailsOfMachinery?.forAnyOther ?? [],
                },
                laboratoryEquipment:
                    saleData?.laboratoryEquipment?.map((x) => ({
                        name: x.name,
                        existing: x.existing,
                    })) ?? [],
                internalAnalysis: saleData?.internalAnalysis ?? [],
                isBathroomFacility: saleData?.isBathroomFacility,
                hasUnitMade: {
                    hasUnitMade: saleData?.hasUnitMade?.hasUnitMade,
                    unitDescription: saleData?.hasUnitMade?.unitDescription ?? '',
                },
                detailsOfArrangements: {
                    detailsOfArrangements: saleData?.detailsOfArrangements?.detailsOfArrangements,
                    arrangementDetails: saleData?.detailsOfArrangements?.arrangementDetails ?? '',
                },
            },
        },
    });

    const { control, reset, watch, handleSubmit } = form;

    const getInitialDocs = useCallback(
        (): MachineryDocumentState => ({
            forBotanicalBiopesticides: saleData?.detailsOfMachinery?.forBotanicalBiopesticides ?? [],
            forMicrobialBiopesticides: saleData?.detailsOfMachinery?.forMicrobialBiopesticides ?? [],
            forBacculoViruses: saleData?.detailsOfMachinery?.forBacculoViruses ?? [],
            forAnyOther: saleData?.detailsOfMachinery?.forAnyOther ?? [],
        }),
        [saleData]
    );

    const [uploadDocuments, setUploadDocuments] = useState<MachineryDocumentState>(getInitialDocs);

    useEffect(() => {
        reset({
            nameOfManufacturingUnit: nameOfManufacturingUnitName ?? '',
            purposeOfInspection: purpose ?? '',
            address: {
                doorNo: addressDetails?.doorNo ?? '',
                location: addressDetails?.location ?? '',
                district: addressDetails?.district ?? '',
                subDivision: addressDetails?.subDivision ?? '',
                mmc: addressDetails?.mmc ?? '',
                vtc: addressDetails?.vtc ?? '',
                state: IndianStates.ANDHRA_PRADESH,
                pinCode: addressDetails?.pinCode ?? '',
                coordinates: addressDetails?.coordinates ?? '',
            },
            saleInspectionDetails: {
                registration: {
                    departmentOfIndustries: saleData?.registration?.departmentOfIndustries ?? false,
                    registrationNumber: saleData?.registration?.registrationNumber ?? '',
                    yearOfRegistration: saleData?.registration?.yearOfRegistration ?? '',
                },
                isUnitCertified: saleData?.isUnitCertified ?? false,
                isWhetherSufficientProvision: saleData?.isWhetherSufficientProvision ?? false,
                hasUnitSeparate: saleData?.hasUnitSeparate ?? false,
                isMachineryWorking: saleData?.isMachineryWorking ?? false,
                detailsOfMachinery: {
                    forBotanicalBiopesticides: saleData?.detailsOfMachinery?.forBotanicalBiopesticides ?? [],
                    forMicrobialBiopesticides: saleData?.detailsOfMachinery?.forMicrobialBiopesticides ?? [],
                    forBacculoViruses: saleData?.detailsOfMachinery?.forBacculoViruses ?? [],
                    forAnyOther: saleData?.detailsOfMachinery?.forAnyOther ?? [],
                },
                laboratoryEquipment:
                    saleData?.laboratoryEquipment?.map((x) => ({
                        name: x.name,
                        existing: x.existing,
                    })) ?? [],
                internalAnalysis: saleData?.internalAnalysis ?? [],
                isBathroomFacility: saleData?.isBathroomFacility ?? false,
                hasUnitMade: {
                    hasUnitMade: saleData?.hasUnitMade?.hasUnitMade ?? false,
                    unitDescription: saleData?.hasUnitMade?.unitDescription ?? '',
                },
                detailsOfArrangements: {
                    detailsOfArrangements: saleData?.detailsOfArrangements?.detailsOfArrangements ?? false,
                    arrangementDetails: saleData?.detailsOfArrangements?.arrangementDetails ?? '',
                },
            },
        });
        setUploadDocuments(getInitialDocs());
    }, [applicationData, reset, getInitialDocs]);

    const createHandlers = () => {
        return createDocumentHandlers<any>({
            form,
            setUploadDocuments,
            id: ID,
            authHeader,
            showLoading,
            hideLoading,
            handleApiError,
            fieldPrefix: 'saleInspectionDetails.detailsOfMachinery',
        });
    };

    const onSubmit = (data: PesticidesBioPesticidesInspectionReport) => {
        onNext(data);
    };

    const onError = (error: unknown) => {
        console.log('Form submission error:', error);
    };

    const departmentOfIndustries = watch('saleInspectionDetails.registration.departmentOfIndustries');
    const hasUnitMade = watch('saleInspectionDetails.hasUnitMade.hasUnitMade');
    const detailsOfArrangements = watch('saleInspectionDetails.detailsOfArrangements.detailsOfArrangements');

    const machineryDocumentFields: Array<{
        field: keyof MachineryDetails;
        label: string;
    }> = [
        {
            field: 'forBotanicalBiopesticides',
            label: 'Botanical Bio-pesticides Documents',
        },
        {
            field: 'forMicrobialBiopesticides',
            label: 'Microbial Bio-pesticides Documents',
        },
        {
            field: 'forBacculoViruses',
            label: 'Bacculo Viruses Documents',
        },
        {
            field: 'forAnyOther',
            label: 'Any Other Machinery Documents',
        },
    ];

    return (
        <div className="h-auto mb-16 gap-x-4">
            <FormProvider {...form}>
                <form onSubmit={handleSubmit(onSubmit, onError)}>
                    <OlmsFormInput
                        control={control}
                        name="nameOfManufacturingUnit"
                        label="Name of Manufacturing Unit"
                        placeholder="Name of Manufacturing Unit"
                    />
                    <Text className="text-[#0B5F72] text-lg font-semibold mb-2 mt-4">Location/Address of the unit</Text>
                    <div className="mb-10 bg-white rounded-[10px] p-6">
                        <AddressComponents control={control} namePrefix="address" isGeolocation isState disable />
                    </div>
                    <div className="mb-8">
                        <Text className="text-[#0B5F72] text-lg font-semibold mb-2 mt-4">Purpose of inspection</Text>
                        <OlmsFormInput
                            disable={true}
                            control={control}
                            name="purposeOfInspection"
                            label="Purpose of inspection"
                            placeholder="Purpose of inspection"
                        />
                    </div>
                    <div className="bg-white rounded-[10px] p-6 grid grid-cols-1 gap-y-4">
                        <QuestionBlock
                            control={control}
                            name="saleInspectionDetails.registration.departmentOfIndustries"
                            question="1. Is the Unit registered with DGT/Department of Industries & Commerce?"
                        />
                        {departmentOfIndustries && (
                            <div className="grid grid-cols-2 gap-x-8">
                                <OlmsFormInput
                                    control={control}
                                    name="saleInspectionDetails.registration.registrationNumber"
                                    label="Registration number"
                                    placeholder="Registration number"
                                />
                                <OlmsMonthYearSelector
                                    control={control}
                                    name="saleInspectionDetails.registration.yearOfRegistration"
                                    label="Year of registration"
                                    onlyYears={true}
                                />
                            </div>
                        )}
                        <QuestionBlock
                            control={control}
                            name="saleInspectionDetails.isUnitCertified"
                            question="2. Is the Unit certified by the Authority under Factories Act?"
                        />
                        <div>
                            <Text className="text-[#000000] text-lg font-semibold mb-2">
                                3. Infrastructural Facilities<span className="text-olms-secondary-red">*</span>
                            </Text>
                            <div className="pl-4">
                                <QuestionBlock
                                    control={control}
                                    name="saleInspectionDetails.isWhetherSufficientProvision"
                                    className="text-sm"
                                    question="3.1. Whether sufficient provisions have been made for storage of raw material and finished products of Botanical Bio pesticides, Microbial biopesticides, Bacculo viruses etc separately."
                                />
                                <QuestionBlock
                                    control={control}
                                    name="saleInspectionDetails.hasUnitSeparate"
                                    className="text-sm"
                                    question="3.2. Has the Unit separate sheds and machinery required for the formulation of Botanical Bio pesticides, Microbial biopesticides, Bacculo viruses etc?"
                                />
                                <QuestionBlock
                                    control={control}
                                    name="saleInspectionDetails.isMachineryWorking"
                                    className="text-sm"
                                    question="3.3. Is the machinery in working order?"
                                />
                            </div>
                        </div>
                        <div>
                            <Text className="text-[#000000] text-lg font-semibold mb-2">4. Details of Machinery</Text>
                            <div className="pl-4">
                                <Text className="text-[#000000] text-sm font-semibold mb-2">Upload machinery documents</Text>
                                <Accordion type="single" collapsible className="space-y-4">
                                    {machineryDocumentFields.map(({ field, label }) => {
                                        const { handleFilesUpload, handleFilesRemove } = createHandlers();
                                        return (
                                            <OlmsFileUpload
                                                key={field}
                                                control={control}
                                                name={`saleInspectionDetails.detailsOfMachinery.${field}`}
                                                label={field}
                                                text={`Upload ${label}`}
                                                selectedFiles={
                                                    uploadDocuments[field as keyof MachineryDocumentState]?.map(
                                                        (doc) => doc.name
                                                    ) || []
                                                }
                                                onFileUpload={(files) => handleFilesUpload(files, field)}
                                                onRemove={(doc) =>
                                                    handleFilesRemove(doc, field, applicationData?.id || '', applicationData)
                                                }
                                            />
                                        );
                                    })}
                                </Accordion>
                            </div>
                        </div>
                        <div>
                            <Text className="text-[#000000] text-lg font-semibold mb-2">5. Laboratory</Text>
                            <Text className="text-[#000000] text-sm font-semibold mb-2">
                                Is the Laboratory equipped as per ISI requirements
                            </Text>
                            <DynamicArrayInput
                                form={form}
                                name="saleInspectionDetails.laboratoryEquipment"
                                defaultValue={{ name: '', existing: false }}
                                addButton={<span className="text-white">+ Add Equipment</span>}
                                title=""
                            >
                                {(index: number) => (
                                    <div className="w-full rounded-lg border-2 border-olms-primary-argent p-6 bg-olms-white-smoke gap-x-8 gap-y-8">
                                        <Text className="text-md mb-4 text-left text-black">Equipment {index + 1}</Text>
                                        <div className="w-full mt-4 mb-4 grid grid-cols-1 gap-x-8 gap-y-8">
                                            <OlmsFormInput
                                                control={control}
                                                name={`saleInspectionDetails.laboratoryEquipment.${index}.name`}
                                                label="Equipment Name"
                                                placeholder="Enter equipment name"
                                            />
                                            <OlmsRadioField
                                                control={control}
                                                name={`saleInspectionDetails.laboratoryEquipment.${index}.existing`}
                                                options={[
                                                    { label: 'Existing', value: true },
                                                    { label: 'Not Existing', value: false },
                                                ]}
                                            />
                                        </div>
                                    </div>
                                )}
                            </DynamicArrayInput>
                        </div>
                        <div className="mb-4 mt-4">
                            <Text className="text-[#000000] text-lg font-semibold mb-2">
                                6. Internal analysis of bio pesticides carried out:
                            </Text>
                            <div className="rounded-lg border-2 border-gray-300 bg-gray-50 p-6">
                                <DynamicArrayInput
                                    form={form}
                                    name="saleInspectionDetails.internalAnalysis"
                                    defaultValue={{
                                        nameOfBioPesticides: '',
                                        year: '',
                                        frequencyOfAnalysis: '',
                                        analysisResults: '',
                                    }}
                                    addButton={<span className="text-white">+ Add Bio-pesticide</span>}
                                >
                                    {(index: number) => (
                                        <div>
                                            <Text className="mb-6 text-left font-medium text-black">
                                                Bio-Pesticide {index + 1}
                                            </Text>
                                            <div className="grid grid-cols-2 gap-x-8 gap-y-8">
                                                <OlmsFormInput
                                                    control={control}
                                                    name={`saleInspectionDetails.internalAnalysis.${index}.nameOfBioPesticides`}
                                                    label="Name of the bio-pesticide"
                                                    placeholder="Name of the bio-pesticide"
                                                />
                                                <OlmsMonthYearSelector
                                                    control={control}
                                                    name={`saleInspectionDetails.internalAnalysis.${index}.year`}
                                                    label="Year"
                                                    onlyYears={true}
                                                />
                                                <OlmsFormInput
                                                    control={control}
                                                    name={`saleInspectionDetails.internalAnalysis.${index}.frequencyOfAnalysis`}
                                                    label="Frequency of Analysis"
                                                    placeholder="Enter frequency of analysis"
                                                />
                                                <OlmsFormInput
                                                    control={control}
                                                    name={`saleInspectionDetails.internalAnalysis.${index}.analysisResults`}
                                                    label="Analysis Results"
                                                    placeholder="Enter analysis results"
                                                />
                                            </div>
                                        </div>
                                    )}
                                </DynamicArrayInput>
                            </div>
                        </div>
                        <QuestionBlock
                            control={control}
                            name="saleInspectionDetails.isBathroomFacility"
                            question="7. Whether Bathroom/Toilet facilities have been provided at the site?"
                        />
                        <QuestionBlock
                            control={control}
                            name="saleInspectionDetails.hasUnitMade.hasUnitMade"
                            question="8. Has the unit made adequate arrangements for fire-fighting devices?"
                        />
                        {hasUnitMade && (
                            <OlmsFormTextarea
                                control={control}
                                name="saleInspectionDetails.hasUnitMade.unitDescription"
                                label=""
                                placeholder="Describe the fire-fighting arrangements"
                            />
                        )}
                        <QuestionBlock
                            control={control}
                            name="saleInspectionDetails.detailsOfArrangements.detailsOfArrangements"
                            question="9. Details of arrangements made for discharge of dust particles, fumes, effluents etc"
                        />
                        {detailsOfArrangements && (
                            <OlmsFormTextarea
                                control={control}
                                name="saleInspectionDetails.detailsOfArrangements.arrangementDetails"
                                label=""
                                placeholder="Details of system provided"
                            />
                        )}
                    </div>
                    <div className="flex flex-row items-center justify-end">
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

export default BioPesticidesInspectionFormStep1;
