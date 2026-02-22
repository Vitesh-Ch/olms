import { useEffect, useState } from 'react';
import { Text } from '@/components/ui/typography';
import { OlmsRadioField } from '@/components/OlmsRadioField';
import { FormProvider, useForm } from 'react-hook-form';
import { useFileHandlers } from '@/components/utils/file-handlers';
import { OlmsDocsUpload } from '@/components/olmsDocUpload';
import AddressComponents from '@/components/addressFields';
import {
    PcoInspectionReportData,
    PesticidePcoInspectionReport,
} from '@/sharedinterfaces/pesticides/reports/PesticideInspectionReport.interface';
import { ApplicationStatus } from '@/sharedinterfaces/applicationStatus/applicationStatus.interface';
import { PesticidesFormDataType, PesticidesInspectionReports } from '@/sharedinterfaces/seeds/seedsTypes';
import { IndianStates } from '@/sharedutilities/enum/states';
import { zodResolver } from '@hookform/resolvers/zod';
import { Document, Upload } from '@/sharedinterfaces/document/document.interface';
import { z } from 'zod';
import { OlmsFormTextarea } from '@/components/olms-textarea-field';
import { OlmsFormInput } from '@/components/olmsInputField';
import { useSession } from 'next-auth/react';
import { useParams } from 'next/navigation';
import { useLoading } from '@/hooks/use-loading';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { createDocumentHandlers } from '@/components/utils/document-utils';
import { OlmsFileUpload } from '@/components/olmsFileUpload';
import { pesticidesPCOFumigationStep1Schema } from '@/sharedvalidation/insepection-reports-schema';
import { PesticidesFumigationFormData } from '@/sharedinterfaces/pesticides/Fumigation/PesticidesFumigationFormData';
import { Button } from '@/components/ui/button';
import { ChevronRight } from 'lucide-react';
import { getDistrictName } from '@/components/utils/helpers';
import { InspectionOfficer } from '../InspectionOfficer';
import { DatePickerViews } from '@/components/DatePicker';
import { OlmsMultiplePics } from "@/components/utils/olmsMultiplePics";

const PcoFumigationStepOne = ({
    onNext,
    applicationData,
}: {
    onNext: (data: Partial<PesticidePcoInspectionReport>) => void;
    applicationData: ApplicationStatus;
}) => {

    const { data: session } = useSession();
    const accessToken = session?.accessToken ?? '';
    const { id } = useParams<{ id: string }>();
    const authHeader = `Bearer ${accessToken}`;
    const { showLoading, hideLoading } = useLoading();
    const handleApiError = useApiErrorHandler();
    const saleData = applicationData?.verificationData?.saleInspectionDetails as PcoInspectionReportData;

    const addressDetails = (applicationData.application?.formData as PesticidesFormDataType as PesticidesFumigationFormData)
        ?.addressOfPremises;

    const firmNameDetails = (applicationData.application?.formData as PesticidesFormDataType as PesticidesFumigationFormData)
        ?.fumigationFirmDetails;
    const operatorDetails = (applicationData.application?.formData as PesticidesFormDataType as PesticidesFumigationFormData)
        ?.operatorTrainingDetails;
    const inspectionData = (applicationData.verificationData as PesticidesInspectionReports)?.inspectionReportDate;
    const applicationDetails = (applicationData.application?.formData as PesticidesFormDataType as PesticidesFumigationFormData)
        ?.applicantDetails;
    const applicationAddress = (applicationData.application?.formData as PesticidesFormDataType as PesticidesFumigationFormData)
        ?.applicantAddress;

    const districtcode = addressDetails?.district;

    const form = useForm<PesticidePcoInspectionReport>({
        resolver: zodResolver(pesticidesPCOFumigationStep1Schema),
        mode: 'all',
        defaultValues: {
            officerName: applicationData?.processedBy,
            officerDesignation: applicationData?.designation,
            inspectionReportDate: inspectionData,
            placeOfInspection: getDistrictName(districtcode ?? '') || '',
            firmName: firmNameDetails?.firmName,

            applicantName: applicationDetails?.fullName,
            applicantMobileNumber: applicationDetails?.mobileNumber,
            applicantAddress: {
                doorNo: applicationAddress?.doorNo || '',
                location: applicationAddress?.location || '',
                district: applicationAddress?.district || '',
                subDivision: applicationAddress?.subDivision || '',
                mmc: applicationAddress?.mmc || '',
                vtc: applicationAddress?.vtc || '',
                state: applicationAddress?.state || IndianStates.ANDHRA_PRADESH,
                pinCode: applicationAddress?.pinCode || '',
            },
            operatorTrainingDetails: (applicationData.verificationData as PesticidePcoInspectionReport)?.operatorTrainingDetails?.length > 0 ? (applicationData?.verificationData as PesticidePcoInspectionReport)?.operatorTrainingDetails :
                operatorDetails?.map((item) => ({
                    operatorFullName: item.nameOfOperator,
                    operatorQualification: item.qualification,
                    operatorMobileNumber: item.operatorMobileNumber,
                    fumigationOperator: item.fumigationOperator,
                    fumigationAgency: item.fumigationAgency,
                    operatorAddress: item.operatorAddress,
                })) || [],

            saleInspectionDetails: {
                siteAddress: {
                    doorNo: addressDetails?.doorNo || '',
                    location: addressDetails?.location || '',
                    district: addressDetails?.district || '',
                    subDivision: addressDetails?.subDivision || '',
                    mmc: addressDetails?.mmc || '',
                    vtc: addressDetails?.vtc || '',
                    state: addressDetails?.state || IndianStates.ANDHRA_PRADESH,
                    pinCode: addressDetails?.pinCode || '',
                },
                ALPAndMBStockOnInspection: saleData?.ALPAndMBStockOnInspection ?? undefined,
                isFumigationEquipmentWorking: saleData?.isFumigationEquipmentWorking ?? undefined,
                hasSeparateFumigantStorage: saleData?.hasSeparateFumigantStorage ?? undefined,
                arePrincipalCertificatesAttached: saleData?.arePrincipalCertificatesAttached ?? undefined,
                registersMaintained: saleData?.registersMaintained ?? undefined,
                fumigationAndSafetyEquipment: saleData?.fumigationAndSafetyEquipment ?? undefined,
                premisesPhoto: saleData?.premisesPhoto && saleData.premisesPhoto.length > 0 ? saleData.premisesPhoto : ([] as Document[]),
                additionalInfo: '',
                inspectionDetails:
                    saleData?.inspectionDetails?.length > 0
                        ? saleData.inspectionDetails
                        : [
                            {
                                inspectorName: '',
                                inspectorDesignation: '',
                                recommended: undefined,
                            },
                        ],
                listofRegisters: [] as Document[],
                fumigationAndSafetyEquipmentDoc: [] as Document[],
            },
        },
    });
    const { handleSubmit, reset, control, watch, getValues, setValue } = form;

    const { handleFileUpload, handleFileRemove } = useFileHandlers();

    useEffect(() => {
        reset({
            officerName: applicationData?.processedBy,
            officerDesignation: applicationData?.designation,
            inspectionReportDate: inspectionData,
            placeOfInspection: getDistrictName(districtcode ?? '') || '',
            firmName: firmNameDetails?.firmName,
            applicantName: applicationDetails?.fullName,
            applicantMobileNumber: applicationDetails?.fullName,
            applicantAddress: {
                doorNo: applicationAddress?.doorNo || '',
                location: applicationAddress?.location || '',
                district: applicationAddress?.district || '',
                subDivision: applicationAddress?.subDivision || '',
                mmc: applicationAddress?.mmc || '',
                vtc: applicationAddress?.vtc || '',
                state: applicationAddress?.state || IndianStates.ANDHRA_PRADESH,
                pinCode: applicationAddress?.pinCode || '',
            },
            operatorTrainingDetails: (applicationData.verificationData as PesticidePcoInspectionReport)?.operatorTrainingDetails?.length > 0 ? (applicationData.verificationData as PesticidePcoInspectionReport)?.operatorTrainingDetails :
                operatorDetails?.map((item) => ({
                    operatorFullName: item.nameOfOperator,
                    operatorQualification: item.qualification,
                    operatorMobileNumber: item.operatorMobileNumber,
                    fumigationOperator: item.fumigationOperator,
                    fumigationAgency: item.fumigationAgency,
                    operatorAddress: item.operatorAddress,
                })) || [],
            // technicalPerson: {
            //     techincalPersonAddress: {
            //         doorNo: technicalPerson.techincalPersonAddress?.doorNo || '',
            //         location: technicalPerson.techincalPersonAddress?.location || '',
            //         district: technicalPerson.techincalPersonAddress?.district || '',
            //         subDivision: techincalPersonAddress?.subDivision || '',
            //         mmc: technicalPerson.techincalPersonAddress?.mmc || '',
            //         vtc: technicalPerson.techincalPersonAddress?.vtc || '',
            //         state: technicalPerson.techincalPersonAddress?.state || IndianStates.ANDHRA_PRADESH,
            //         pinCode: technicalPerson.techincalPersonAddress?.pinCode || '',
            //     },
            //     technicalPersonName: technicalPerson?.technicalPersonName || '',
            //     techincalPersonMobileNumber: technicalPerson?.techincalPersonMobileNumber || '',
            //     fumigationOperator: technicalPerson?.fumigationOperator || undefined,
            //     fumigationAgency: technicalPerson?.fumigationAgency || undefined,
            // },
            saleInspectionDetails: {
                siteAddress: {
                    doorNo: addressDetails?.doorNo || '',
                    location: addressDetails?.location || '',
                    district: addressDetails?.district || '',
                    subDivision: addressDetails?.subDivision || '',
                    mmc: addressDetails?.mmc || '',
                    vtc: addressDetails?.vtc || '',
                    state: addressDetails?.state || IndianStates.ANDHRA_PRADESH,
                    pinCode: addressDetails?.pinCode || '',
                },
                ALPAndMBStockOnInspection: saleData?.ALPAndMBStockOnInspection,
                isFumigationEquipmentWorking: saleData?.isFumigationEquipmentWorking,
                hasSeparateFumigantStorage: saleData?.hasSeparateFumigantStorage,
                arePrincipalCertificatesAttached: saleData?.arePrincipalCertificatesAttached,
                registersMaintained: saleData?.registersMaintained,
                fumigationAndSafetyEquipment: saleData?.fumigationAndSafetyEquipment,
                premisesPhoto: saleData?.premisesPhoto && saleData.premisesPhoto.length > 0 ? saleData.premisesPhoto : ([] as Document[]),
                additionalInfo: saleData?.additionalInfo,
                inspectionDetails:
                    saleData?.inspectionDetails?.length > 0
                        ? saleData.inspectionDetails
                        : [
                            {
                                inspectorName: '',
                                inspectorDesignation: '',
                                recommended: undefined,
                            },
                        ],
                listofRegisters: saleData?.listofRegisters,
                fumigationAndSafetyEquipmentDoc: saleData?.fumigationAndSafetyEquipmentDoc,
            },
        });
    }, [applicationData]);

    const [uploadDocuments, setUploadDocuments] = useState<Document[]>([]);
    const createRegisterDocumentHandlers = () =>
        createDocumentHandlers<any>({
            form,
            setUploadDocuments,
            id,
            authHeader,
            showLoading,
            hideLoading,
            handleApiError,
            fieldPrefix: `saleInspectionDetails`,
        });

    const createSafetyDocumnetHandlers = () =>
        createDocumentHandlers<any>({
            form,
            setUploadDocuments,
            id,
            authHeader,
            showLoading,
            hideLoading,
            handleApiError,
            fieldPrefix: `saleInspectionDetails`,
        });

        const handleFileUploadWrapper = async (files: Upload) => {
            const uploadedDocs = await handleFileUpload(files, 'premisesPhoto', id);
            if (uploadedDocs) {
                form.clearErrors(`saleInspectionDetails.premisesPhoto`);
                const currentPhotos = getValues(`saleInspectionDetails.premisesPhoto`) || [];
                const updatedPhotos = Array.isArray(uploadedDocs) 
                    ? [...currentPhotos, ...uploadedDocs]
                    : [...currentPhotos, uploadedDocs];
                setValue(`saleInspectionDetails.premisesPhoto`, updatedPhotos);
            }
        };
    
        const handleRemoveWrapper = async (docUrl: string) => {
            const currentPhotos = getValues(`saleInspectionDetails.premisesPhoto`) || [];
            const docExists = currentPhotos.some(doc => doc.url === docUrl);
            
            if (!docExists) {
                console.warn(`No document found with URL: ${docUrl} in premisesPhoto array`);
                return;
            }
    
            try {
                await handleFileRemove(form, `saleInspectionDetails.premisesPhoto`, docUrl, id, applicationData, true);
                const updatedPhotos = currentPhotos.filter(doc => doc.url !== docUrl);
                setValue(`saleInspectionDetails.premisesPhoto`, updatedPhotos);
            } catch (error) {
                console.error(`Error removing document with URL: ${docUrl}`, error);
            }
        };

    const onSubmit = (data: PesticidePcoInspectionReport) => {
        console.log('Form submitted successfully:', data);
        onNext(data);
    };
    const isRegisterMaintained = watch('saleInspectionDetails.registersMaintained');
    const isFumigationEquipmentWorking = watch('saleInspectionDetails.fumigationAndSafetyEquipment');

    return (
        <div>
            <div>
                <FormProvider {...form}>
                    <form onSubmit={handleSubmit(onSubmit)}>
                        <Text className="text-[#000000] text-lg font-semibold mb-2">Address</Text>
                        <div className="grid grid-cols-3 gap-x-12 gap-y-7 mt-6">
                            <OlmsFormInput
                                control={control}
                                name={`officerName`}
                                label="Inspection officer"
                                placeholder="Inspection officer"
                            />
                            <OlmsFormInput
                                control={control}
                                name={`placeOfInspection`}
                                label="Place of Inspection"
                                placeholder="Place of Inspection"
                            />
                            <OlmsFormInput
                                control={control}
                                name={`officerDesignation`}
                                label="Designation"
                                placeholder="Designation"
                            />
                            <DatePickerViews
                                control={control}
                                name="inspectionReportDate"
                                label="Date of Inspection"
                                placeHolder="Date of Inspection"
                                views={['year', 'month', 'day']}
                                hideFutureDates
                            />
                        </div>
                        <div>
                            <Text className="text-2xl font-semibold text-olms-primary-dark-blue my-2">
                                Name of the commercial pest control operators (Fumigation) firm
                                <span className="text-olms-secondary-red">*</span>
                            </Text>
                            <div className="my-5">
                                <OlmsFormInput control={control} name={`firmName`} label="firm Name" placeholder="firm Name" />
                            </div>
                            <AddressComponents
                                control={form.control}
                                namePrefix="saleInspectionDetails.siteAddress"
                                isState
                                disable
                            />
                        </div>
                        <div>
                            <Text className="text-2xl font-semibold text-olms-primary-dark-blue my-2">
                                Applicant Details
                                <span className="text-olms-secondary-red">*</span>
                            </Text>
                            <div className="grid grid-cols-3 gap-x-12 gap-y-7 my-6 ">
                                <OlmsFormInput
                                    control={control}
                                    name={`applicantName`}
                                    label="applicant Name"
                                    placeholder="applicant Name"
                                />
                                <OlmsFormInput
                                    control={control}
                                    name={`applicantMobileNumber`}
                                    label="Mobile Number"
                                    placeholder="Mobile Number"
                                />
                            </div>
                            <div>
                                <AddressComponents control={form.control} namePrefix="applicantAddress" isState disable />
                            </div>
                        </div>

                        <div>
                            <Text className="text-2xl font-semibold text-olms-primary-dark-blue my-2">
                                Fumigation operator / Technical person details
                                <span className="text-olms-secondary-red">*</span>
                            </Text>
                            {operatorDetails?.map((operator, index) => (
                                <div key={index} className="grid gap-x-12 gap-y-7 mt-6 mb-5">
                                    <OlmsFormInput
                                        control={control}
                                        name={`operatorTrainingDetails.${index}.operatorFullName`}
                                        label="Name"
                                        placeholder="Name"
                                    />
                                    <OlmsFormInput
                                        control={control}
                                        name={`operatorTrainingDetails.${index}.operatorQualification`}
                                        label="Qualification"
                                        placeholder="Qualification"
                                    />
                                    <OlmsFormInput
                                        control={control}
                                        name={`operatorTrainingDetails.${index}.operatorMobileNumber`}
                                        label="Mobile Number"
                                        placeholder="Mobile Number"
                                        maxLength={10}
                                    />

                                    <AddressComponents
                                        control={form.control}
                                        namePrefix={`operatorTrainingDetails.${index}.operatorAddress`}
                                        isState
                                        isTextFields={true}

                                    />
                                    <div>
                                        <Text className="text-2xl font-semibold text-olms-primary-dark-blue my-2">
                                            3.1. Details of certificate of accreditation for fumigation operator by Directorate of Plant protection Quarantine & Storage, Faridabad
                                            <span className="text-olms-secondary-red">*</span>
                                        </Text>
                                        <div>
                                            <OlmsRadioField
                                                control={form.control}
                                                name={`operatorTrainingDetails.${index}.fumigationOperator`}
                                                options={[
                                                    { label: 'Yes', value: true },
                                                    { label: 'No', value: false },
                                                ]}
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <Text className="text-2xl font-semibold text-olms-primary-dark-blue my-2">
                                            3.2. Details of Certificate of registration for fumigation agency at Directorate of Plant Protection, Quarantine & Storage, Faridabad
                                            <span className="text-olms-secondary-red">*</span>
                                        </Text>
                                        <div>
                                            <OlmsRadioField
                                                control={form.control}
                                                name={`operatorTrainingDetails.${index}.fumigationAgency`}
                                                options={[
                                                    { label: 'Yes', value: true },
                                                    { label: 'No', value: false },
                                                ]}
                                            />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div>
                            <Text className="text-2xl font-semibold text-olms-primary-dark-blue my-2">
                                1. Stock position of ALP/MB on date with the firm (as physically verified) For Renewal
                                <span className="text-olms-secondary-red">*</span>
                            </Text>
                            <div>
                                <OlmsRadioField
                                    control={form.control}
                                    name={`saleInspectionDetails.ALPAndMBStockOnInspection`}
                                    options={[
                                        { label: 'Yes', value: true },
                                        { label: 'No', value: false },
                                    ]}
                                />
                            </div>
                        </div>
                        <div>
                            <Text className="text-2xl font-semibold text-olms-primary-dark-blue my-2">
                                2. Whether the fumigation/safety Equipment possessed by the firm are In working condition?
                                <span className="text-olms-secondary-red">*</span>
                            </Text>
                            <div>
                                <OlmsRadioField
                                    control={form.control}
                                    name={`saleInspectionDetails.isFumigationEquipmentWorking`}
                                    options={[
                                        { label: 'Yes', value: true },
                                        { label: 'No', value: false },
                                    ]}
                                />
                            </div>
                        </div>
                        <div>
                            <Text className="text-2xl font-semibold text-olms-primary-dark-blue my-2">
                                3. Whether the firm possesses separate place for storage of fumigants
                                <span className="text-olms-secondary-red">*</span>
                            </Text>
                            <div>
                                <OlmsRadioField
                                    control={form.control}
                                    name={`saleInspectionDetails.hasSeparateFumigantStorage`}
                                    options={[
                                        { label: 'Yes', value: true },
                                        { label: 'No', value: false },
                                    ]}
                                />
                            </div>
                        </div>
                        <div>
                            <Text className="text-2xl font-semibold text-olms-primary-dark-blue my-2">
                                4. Principal Certificates attached for inclusion
                                <span className="text-olms-secondary-red">*</span>
                            </Text>
                            <div>
                                <OlmsRadioField
                                    control={form.control}
                                    name={`saleInspectionDetails.arePrincipalCertificatesAttached`}
                                    options={[
                                        { label: 'Yes', value: true },
                                        { label: 'No', value: false },
                                    ]}
                                />
                            </div>
                        </div>
                        <div>
                            <Text className="text-2xl font-semibold text-olms-primary-dark-blue my-2">
                                5. List of the Registers maintained
                                <span className="text-olms-secondary-red">*</span>
                            </Text>
                            <div className="my-4">
                                <OlmsRadioField
                                    control={form.control}
                                    name={`saleInspectionDetails.registersMaintained`}
                                    options={[
                                        { label: 'Yes', value: true },
                                        { label: 'No', value: false },
                                    ]}
                                />
                                <div className="my-4">
                                    {isRegisterMaintained && (
                                        <>
                                            <OlmsFileUpload
                                                control={form.control}
                                                name={`saleInspectionDetails.listofRegisters`}
                                                label="listofRegisters"
                                                text="List of the Registers"
                                                onFileUpload={(files: Upload) => {
                                                    const { handleFilesUpload } = createRegisterDocumentHandlers();
                                                    handleFilesUpload(files, 'listofRegisters');
                                                }}

                                                onRemove={(doc) => {
                                                    const { handleFilesRemove } = createRegisterDocumentHandlers();
                                                    handleFilesRemove(doc, 'listofRegisters', id);
                                                }}
                                            />
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>
                        <div>
                            <Text className="text-2xl font-semibold text-olms-primary-dark-blue my-2">
                                6. List of the Fumigation & Safety equipment
                                <span className="text-olms-secondary-red">*</span>
                            </Text>
                            <div className="my-4">
                                <OlmsRadioField
                                    control={form.control}
                                    name={`saleInspectionDetails.fumigationAndSafetyEquipment`}
                                    options={[
                                        { label: 'Yes', value: true },
                                        { label: 'No', value: false },
                                    ]}
                                />
                                <div className="my-4">
                                    {isFumigationEquipmentWorking && (
                                        <>
                                            <OlmsFileUpload
                                                control={form.control}
                                                name={`saleInspectionDetails.fumigationAndSafetyEquipmentDoc`}
                                                label="fumigationAndSafetyEquipmentDoc"
                                                text="Fumigation & Safety equipment Document"
                                                onFileUpload={(files: Upload) => {
                                                    const { handleFilesUpload } = createSafetyDocumnetHandlers();
                                                    handleFilesUpload(files, 'fumigationAndSafetyEquipmentDoc');
                                                }}
                                                onRemove={(doc) => {
                                                    const { handleFilesRemove } = createSafetyDocumnetHandlers();
                                                    handleFilesRemove(doc, 'fumigationAndSafetyEquipmentDoc', id);
                                                }}
                                            />
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>
                        <OlmsMultiplePics 
                                isPDFAllowed={false}
                                control={form.control}
                                name="saleInspectionDetails.premisesPhoto"
                                label="premisesPhoto"
                                onFileUpload={(files: Upload) => {
                                    handleFileUploadWrapper(files);
                                }}
                                onRemove={(doc: string) => handleRemoveWrapper(doc)}
                                subLabel="Upload Premises Photo"
                                customText="Choose files to upload"
                            />
                        <div className="my-4">
                            <InspectionOfficer form={form} namePrefix="saleInspectionDetails.inspectionDetails" />
                        </div>
                        <OlmsFormTextarea
                            control={form.control}
                            name={`saleInspectionDetails.additionalInfo`}
                            label="Specify in detail, if any"
                            placeholder="Specify in detail, if any"
                        />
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
        </div>
    );
};

export default PcoFumigationStepOne;
