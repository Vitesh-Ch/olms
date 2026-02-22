'use client';

import { FC, useEffect, useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { ChevronRight } from 'lucide-react';
import { Text } from '@/components/ui/typography';
import { ApplicationStatus } from '@/sharedinterfaces/applicationStatus/applicationStatus.interface';
import { QuestionBlock } from '../../../shared/QuestionBlock';
import { IndianStates } from '@/sharedutilities/enum/states';
import AddressComponents from '@/components/addressFields';
import { houseHoldInspectionReport } from '@/sharedvalidation/insepection-reports-schema';
import { Document, Upload } from '@/sharedinterfaces/document/document.interface';
import { OlmsDocsUpload } from '@/components/olmsDocUpload';
import { useFileHandlers } from '@/components/utils/file-handlers';
import {
    NonFumigationInspectionReportData,
    PesticidesNonFumigationInspectionReport,
} from '@/sharedinterfaces/pesticides/reports/PesticideInspectionReport.interface';
import { useSession } from 'next-auth/react';
import { useLoading } from '@/hooks/use-loading';
import { useParams } from 'next/navigation';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { DropdownItem, OlmsDropdownField } from '@/components/olmsDropdownSearch';
import { NonFumigationFormData } from '@/sharedinterfaces/pesticides/commericalNonFumigation/nonFumigationFormData.interface';
import { OlmsFileUpload } from '@/components/olmsFileUpload';
import { createDocumentHandlers } from '@/components/utils/document-utils';
import { InspectionOfficer } from '../../InspectionOfficer';
import { HouseHoldInspection } from '@/sharedutilities/enum/houseHoldInspection';
import { Address } from '@/sharedinterfaces/address/address.interface';
import { OlmsMultiplePics } from "@/components/utils/olmsMultiplePics";
import { nonFumigationinspectionTypes } from '@/components/utils/dropdown-options';

interface InspectionBlockProps {
    onNext: (data: Partial<PesticidesNonFumigationInspectionReport>) => void;
    applicationData: ApplicationStatus;
}

const HouseHoldInspctionReportOne: FC<InspectionBlockProps> = ({ onNext, applicationData }) => {
    const { data: session } = useSession();
    const accessToken = session?.accessToken ?? '';
    const { id } = useParams<{ id: string }>();
    const authHeader = `Bearer ${accessToken}`;
    const { showLoading, hideLoading } = useLoading();
    const handleApiError = useApiErrorHandler();
    const premisesAddress = (applicationData.application?.formData as NonFumigationFormData)?.premisesAddress;
    const storageAddress = (applicationData.application?.formData as NonFumigationFormData)?.salePointAddress?.address;
    const operator = (applicationData.application?.formData as NonFumigationFormData)?.nonFumigationoperatorTraningDetails;
    const saleData = applicationData?.verificationData?.saleInspectionDetails as NonFumigationInspectionReportData;

    const form = useForm<PesticidesNonFumigationInspectionReport>({
        resolver: zodResolver(houseHoldInspectionReport as any),
        mode: 'all',
        defaultValues: {
            saleInspectionDetails: {
                inspectionType: HouseHoldInspection.STOCK_AND_USE,
                applicationType: '',
                nameOfThePerson: '',
                premisesAddress: {
                    doorNo: premisesAddress?.doorNo || '',
                    location: premisesAddress?.location || '',
                    district: premisesAddress?.district || '',
                    subDivision: premisesAddress?.subDivision || '',
                    mmc: premisesAddress?.mmc || '',
                    vtc: premisesAddress?.vtc || '',
                    state: premisesAddress?.state || IndianStates.ANDHRA_PRADESH,
                    pinCode: premisesAddress?.pinCode || '',
                    coordinates: premisesAddress?.coordinates || '',
                } as Address,
                storageUnitAddress: {
                    doorNo: storageAddress?.doorNo || '',
                    location: storageAddress?.location || '',
                    district: storageAddress?.district || '',
                    subDivision: storageAddress?.subDivision || '',
                    mmc: storageAddress?.mmc || '',
                    vtc: storageAddress?.vtc || '',
                    state: storageAddress?.state || IndianStates.ANDHRA_PRADESH,
                    pinCode: storageAddress?.pinCode || '',
                    coordinates: storageAddress?.coordinates || '',
                } as Address,
                isAgencyMaintainingStockRecords: undefined,
                insecticideStockPositionOnInspectionDate: [] as Document[],
                technicalPerson: undefined,
                saftyApplication: undefined,
                gatherThePremises: saleData?.gatherThePremises && saleData.gatherThePremises.length > 0 ? saleData.gatherThePremises : ([] as Document[]),
                inspectionDetails: [
                    {
                        inspectorName: '',
                        inspectorDesignation: '',
                        recommended: undefined,
                    },
                ],
            },
        },
    });

    const { control, reset, watch, getValues, setValue } = form;

    useEffect(() => {
        reset({
            saleInspectionDetails: {
                inspectionType: HouseHoldInspection.STOCK_AND_USE,
                applicationType: '',
                nameOfThePerson: '',
                premisesAddress: {
                    doorNo: premisesAddress?.doorNo || '',
                    location: premisesAddress?.location || '',
                    district: premisesAddress?.district || '',
                    subDivision: premisesAddress?.subDivision || '',
                    mmc: premisesAddress?.mmc || '',
                    vtc: premisesAddress?.vtc || '',
                    state: premisesAddress?.state || IndianStates.ANDHRA_PRADESH,
                    pinCode: premisesAddress?.pinCode || '',
                    coordinates: premisesAddress?.coordinates || '',
                },
                storageUnitAddress: {
                    doorNo: storageAddress?.doorNo || '',
                    location: storageAddress?.location || '',
                    district: storageAddress?.district || '',
                    subDivision: storageAddress?.subDivision || '',
                    mmc: storageAddress?.mmc || '',
                    vtc: storageAddress?.vtc || '',
                    state: storageAddress?.state || IndianStates.ANDHRA_PRADESH,
                    pinCode: storageAddress?.pinCode || '',
                    coordinates: storageAddress?.coordinates || '',
                },
                isAgencyMaintainingStockRecords: undefined,
                insecticideStockPositionOnInspectionDate: [] as Document[],
                technicalPerson: undefined,
                saftyApplication: undefined,
                gatherThePremises: saleData?.gatherThePremises && saleData.gatherThePremises.length > 0 ? saleData.gatherThePremises : ([] as Document[]),
                inspectionDetails: [
                    {
                        inspectorName: '',
                        inspectorDesignation: '',
                        recommended: undefined,
                    },
                ],
            },
        });
    }, [applicationData, reset]);

    const { handleFileUpload, handleFileRemove } = useFileHandlers();

    const handleFileUploadWrapper = async (files: Upload) => {
        const uploadedDocs = await handleFileUpload(files, 'gatherThePremises', id);
        if (uploadedDocs) {
            form.clearErrors(`saleInspectionDetails.gatherThePremises`);
            const currentPhotos = getValues(`saleInspectionDetails.gatherThePremises`) || [];
            const updatedPhotos = Array.isArray(uploadedDocs) 
                ? [...currentPhotos, ...uploadedDocs]
                : [...currentPhotos, uploadedDocs];
            setValue(`saleInspectionDetails.gatherThePremises`, updatedPhotos);
        }
    };

    const handleRemoveWrapper = async (docUrl: string) => {
        const currentPhotos = getValues(`saleInspectionDetails.gatherThePremises`) || [];
        const docExists = currentPhotos.some(doc => doc.url === docUrl);
        
        if (!docExists) {
            console.warn(`No document found with URL: ${docUrl} in gatherThePremises array`);
            return;
        }

        try {
            await handleFileRemove(form, `saleInspectionDetails.gatherThePremises`, docUrl, id, applicationData, true);
            const updatedPhotos = currentPhotos.filter(doc => doc.url !== docUrl);
            setValue(`saleInspectionDetails.gatherThePremises`, updatedPhotos);
        } catch (error) {
            console.error(`Error removing document with URL: ${docUrl}`, error);
        }
    };

    const inspectionDetailsWatch = watch('saleInspectionDetails.inspectionDetails') || [];
    const inspectionDetailsIndex = inspectionDetailsWatch.length - 1;

    const onSubmit = (data: Partial<PesticidesNonFumigationInspectionReport>) => {
        onNext(data);
    };

    const operatorDropdown: DropdownItem[] = operator
        ? operator
              .map((op) => op.nameOfOperator)
              .filter((name) => !!name)
              .sort((a, b) => a.localeCompare(b))
              .map((name) => ({ value: name, label: name }))
        : [];

    const getInitialDocs = (data?: PesticidesNonFumigationInspectionReport): NonFumigationInspectionReportData => ({
        insecticideStockPositionOnInspectionDate: data?.saleInspectionDetails?.insecticideStockPositionOnInspectionDate ?? [],
    });

    const [uploadDocuments, setUploadDocuments] = useState<NonFumigationInspectionReportData>(() =>
        getInitialDocs(applicationData.verificationData as PesticidesNonFumigationInspectionReport)
    );

    const { handleFilesUpload, handleFilesRemove } = createDocumentHandlers<any>({
        form,
        setUploadDocuments,
        id,
        authHeader,
        showLoading,
        hideLoading,
        handleApiError,
        fieldPrefix: 'saleInspectionDetails',
    });

    return (
        <div className="h-auto mb-16 gap-x-4">
            <FormProvider {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)}>
                    <Text className="text-[#000000] text-lg font-semibold mb-2 mt-5">1. Whether the Application is for </Text>

                    <OlmsDropdownField
                        control={control}
                        name="saleInspectionDetails.applicationType"
                        label="Choose the application type"
                        items={nonFumigationinspectionTypes}
                        placeholder="Choose the application type"
                    />

                    <Text className="text-[#000000] text-lg font-semibold mb-2 mt-5">
                        2. Details of the premises Inspected & operators
                    </Text>

                    <div className="mt-4 mb-4">
                        <OlmsDropdownField
                            control={control}
                            name="saleInspectionDetails.nameOfThePerson"
                            label="Name of the operator"
                            items={operatorDropdown}
                            placeholder="Name of the operator"
                        />
                    </div>

                    <div className="mb-10 bg-white rounded-[10px] p-6">
                        <AddressComponents control={control} namePrefix="saleInspectionDetails.premisesAddress" isState disable />
                    </div>
                    <Text className="text-[#000000] text-lg font-semibold mb-2 mt-5">3. Details of the storage unit </Text>
                    <div className="mb-10 bg-white rounded-[10px] p-6">
                        <AddressComponents
                            control={control}
                            namePrefix="saleInspectionDetails.storageUnitAddress"
                            isState
                            disable
                        />
                    </div>
                    <div className="mb-16 bg-white rounded-[10px] p-6 grid grid-cols-1 gap-y-8">
                        <QuestionBlock
                            control={control}
                            name={`saleInspectionDetails.isAgencyMaintainingStockRecords`}
                            question="4. Whether the Agency has been maintaining stock Records or not "
                        />

                        <div className="mt-4">
                            <Text className="text-[#000000] text-lg font-semibold mb-2">
                                5. Stock position of Insecticides on the date of Inspection
                                <span className="text-olms-secondary-red">*</span>
                            </Text>

                            <OlmsFileUpload
                                key={'insecticideStockPositionOnInspectionDate'}
                                control={form.control}
                                name={`saleInspectionDetails.insecticideStockPositionOnInspectionDate`}
                                label={'insecticideStockPositionOnInspectionDate'}
                                text={'Stock position of Insecticides'}
                                onFileUpload={(files) => handleFilesUpload(files, 'insecticideStockPositionOnInspectionDate')}
                                selectedFiles={
                                    uploadDocuments['insecticideStockPositionOnInspectionDate']?.map((doc) => doc.name) || []
                                }
                                onRemove={(doc) => handleFilesRemove(doc, 'insecticideStockPositionOnInspectionDate', id)}
                            />
                        </div>

                        <QuestionBlock
                            control={control}
                            name={`saleInspectionDetails.technicalPerson`}
                            question="6. Whether the technical person(s) obtained valid training certificate(s) for using insecticides in public places & House hold pest control? "
                        />

                        <QuestionBlock
                            control={control}
                            name={`saleInspectionDetails.saftyApplication`}
                            question="7. Whether the Safety and Application equipment’s are available with the Pest Control Operator? "
                        />

                        <QuestionBlock
                            control={control}
                            name={`saleInspectionDetails.isFirmSubmittingMonthlyActivityReports`}
                            question="8. Whether the firm is submitting regular monthly activity report and returns on stock/use of Insecticides? "
                        />

                        <div>
                            <Text className="text-olms-primary-dark-blue text-2xl font-semibold mb-3">
                                Gather the premises
                                <span className="text-olms-secondary-red">*</span>
                            </Text>
                            <OlmsMultiplePics 
                                isPDFAllowed={false}
                                control={form.control}
                                name="saleInspectionDetails.gatherThePremises"
                                label="gatherThePremises"
                                onFileUpload={(files: Upload) => {
                                    handleFileUploadWrapper(files);
                                }}
                                onRemove={(doc: string) => handleRemoveWrapper(doc)}
                                subLabel="Upload Premises Photo"
                                customText="Choose files to upload"
                            />
                        </div>

                        <InspectionOfficer form={form} namePrefix="saleInspectionDetails.inspectionDetails" />
                    </div>
                    <div className="flex flex-row items-center justify-end">
                        <Button
                            type="submit"
                            className="w-48 h-14 bg-olms-linear-gradient mt-7 text-white text-xl py-4 px-4 rounded-md hover:opacity-90 focus:outline-none"
                            style={{
                                background: 'linear-gradient(207deg, #4BBA5C 0%, #008F83 100%)',
                            }}
                        >
                            <span className="flex-grow text-center">Submit</span>
                            <ChevronRight style={{ width: '30px', height: '30px' }} />
                        </Button>
                    </div>
                </form>
            </FormProvider>
        </div>
    );
};

export default HouseHoldInspctionReportOne;
