'use client';

import { FC, useEffect } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { ChevronRight } from 'lucide-react';
import { Text } from '@/components/ui/typography';
import { ApplicationStatus } from '@/sharedinterfaces/applicationStatus/applicationStatus.interface';
import { QuestionBlock } from '../../../shared/QuestionBlock';
import { IndianStates } from '@/sharedutilities/enum/states';
import AddressComponents from '@/components/addressFields';
import {
    InsecticideInspectionReportData,
    PesticidesInsecticideInspectionReport,
} from '@/sharedinterfaces/pesticides/reports/PesticideInspectionReport.interface';
import { pesticidesInsecticideInspectionSchema } from '@/sharedvalidation/insepection-reports-schema';
import { Document, Upload } from '@/sharedinterfaces/document/document.interface';
import { OlmsDocsUpload } from '@/components/olmsDocUpload';
import { useFileHandlers } from '@/components/utils/file-handlers';
import { OlmsFormInput } from '@/components/olmsInputField';
import { InsecticideFormData } from '@/sharedinterfaces/pesticides/insecticide/insecticideFormData.interface';
import { InspectionOfficer } from '../../InspectionOfficer';
import { useParams } from 'next/navigation';
import { OlmsMultiplePics } from "@/components/utils/olmsMultiplePics";

interface InspectionBlockProps {
    onNext: (data: Partial<PesticidesInsecticideInspectionReport>) => void;
    applicationData: ApplicationStatus;
}

const RetailInspectionForm: FC<InspectionBlockProps> = ({ onNext, applicationData }) => {
    const { id } = useParams<{ id: string }>();
    const saleAddressDetails = (applicationData.application?.formData as InsecticideFormData)?.salePointAddress?.address;
    const godownAddressDetails = ((applicationData.application?.formData as InsecticideFormData)?.godownAddress || []).map(
        (item) => item.address
    );

    const saleData = applicationData?.verificationData?.saleInspectionDetails as InsecticideInspectionReportData;

    const form = useForm<PesticidesInsecticideInspectionReport>({
        resolver: zodResolver(pesticidesInsecticideInspectionSchema),
        mode: 'all',
        defaultValues: {
            nameOfThePerson: applicationData?.processedBy || '',
            licenseNumber: applicationData?.application?.referenceNo || '',
            godownAddress: godownAddressDetails.length > 0 ? godownAddressDetails : undefined,
            saleAddress: saleAddressDetails ? saleAddressDetails : undefined,
            dateOfInspection: applicationData?.verificationData?.dateOfInspection || new Date(), // fallback to today
            saleInspectionDetails: {
                siteAddress: {
                    doorNo: saleAddressDetails?.doorNo || '',
                    location: saleAddressDetails?.location || '',
                    district: saleAddressDetails?.district || '',
                    subDivision: saleAddressDetails?.subDivision || '',
                    mmc: saleAddressDetails?.mmc || '',
                    vtc: saleAddressDetails?.vtc || '',
                    state: saleAddressDetails?.state || IndianStates.ANDHRA_PRADESH,
                    pinCode: saleAddressDetails?.pinCode || '',
                    coordinates: saleAddressDetails?.coordinates || '',
                },
                isEligibleForEducationalExemption: saleData?.isEligibleForEducationalExemption || undefined,
                hasResponsiblePersonQualification: saleData?.hasResponsiblePersonQualification || undefined,
                hasApplicantPaidChallanFee: saleData?.hasApplicantPaidChallanFee || undefined,
                // hasApplicantSubmittedNOCForStorage: saleData?.hasApplicantSubmittedNOCForStorage || undefined,
                isGodownSuitableForPesticideStorage: saleData?.isGodownSuitableForPesticideStorage || undefined,
                isFoodStoredInPremises: saleData?.isFoodStoredInPremises || undefined,
                isGodownWellVentilated: saleData?.isGodownWellVentilated || undefined,
                hasGodownSufficientStorageSpace: saleData?.hasGodownSufficientStorageSpace || undefined,
                approximateStorageSpaceAreaSqFt: saleData?.approximateStorageSpaceAreaSqFt || undefined,
                storageSpaceAreaSqFt: saleData?.storageSpaceAreaSqFt || '',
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
                premisesPhoto: saleData?.premisesPhoto?.length > 0 ? saleData.premisesPhoto : ([] as Document[]),
            },
        },
    });

    const { control, reset, watch, setValue, getValues } = form;

    useEffect(() => {
        reset({
            nameOfThePerson: applicationData?.processedBy || '',
            licenseNumber: applicationData?.application?.referenceNo || '',
            godownAddress: godownAddressDetails.length > 0 ? godownAddressDetails : undefined,
            saleAddress: saleAddressDetails ? saleAddressDetails : undefined,
            dateOfInspection: applicationData?.verificationData?.dateOfInspection || new Date(),
            saleInspectionDetails: {
                siteAddress: {
                    doorNo: saleAddressDetails?.doorNo || '',
                    location: saleAddressDetails?.location || '',
                    district: saleAddressDetails?.district || '',
                    subDivision: saleAddressDetails?.subDivision || '',
                    mmc: saleAddressDetails?.mmc || '',
                    vtc: saleAddressDetails?.vtc || '',
                    state: saleAddressDetails?.state || IndianStates.ANDHRA_PRADESH,
                    pinCode: saleAddressDetails?.pinCode || '',
                    coordinates: saleAddressDetails?.coordinates || '',
                },
                isEligibleForEducationalExemption: saleData?.isEligibleForEducationalExemption || undefined,
                hasResponsiblePersonQualification: saleData?.hasResponsiblePersonQualification || undefined,
                hasApplicantPaidChallanFee: saleData?.hasApplicantPaidChallanFee || undefined,
                // hasApplicantSubmittedNOCForStorage: saleData?.hasApplicantSubmittedNOCForStorage || undefined,
                isGodownSuitableForPesticideStorage: saleData?.isGodownSuitableForPesticideStorage || undefined,
                isFoodStoredInPremises: saleData?.isFoodStoredInPremises || undefined,
                isGodownWellVentilated: saleData?.isGodownWellVentilated || undefined,
                hasGodownSufficientStorageSpace: saleData?.hasGodownSufficientStorageSpace || undefined,
                approximateStorageSpaceAreaSqFt: saleData?.approximateStorageSpaceAreaSqFt || undefined,
                storageSpaceAreaSqFt: saleData?.storageSpaceAreaSqFt || '',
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
                premisesPhoto: saleData?.premisesPhoto?.length > 0 ? saleData.premisesPhoto : ([] as Document[]),
            },
        });
    }, [applicationData, reset]);

    const { handleFileUpload, handleFileRemove } = useFileHandlers();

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

    const approximateStorageSpaceAreaSqFt = watch('saleInspectionDetails.approximateStorageSpaceAreaSqFt');
    const inspectionDetailsWatch = watch('saleInspectionDetails.inspectionDetails') || [];

    const inspectionDetailsIndex = inspectionDetailsWatch.length - 1;
    const inspectionDetailsEntry = inspectionDetailsWatch[inspectionDetailsIndex] || {};

    const onSubmit = (data: Partial<PesticidesInsecticideInspectionReport>) => {
        const enrichedData: Partial<PesticidesInsecticideInspectionReport> = {
            ...data,
            saleAddress: saleAddressDetails,
            godownAddress: godownAddressDetails,
            dateOfInspection: data.dateOfInspection || new Date(),
            licenseNumber: applicationData?.application?.referenceNo || '',
        };

        console.log(enrichedData, 'final payload On Submit');
        onNext(enrichedData);
    };

    return (
        <div className="h-auto mb-16 gap-x-4">
            <FormProvider {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)}>
                    <div className=" mb-4">
                        <OlmsFormInput
                            control={control}
                            name={`nameOfThePerson`}
                            label="Name of the Personnel"
                            placeholder="Name of the Personnel"
                            disable={true}
                        />
                    </div>

                    <div className=" mb-4">
                        <OlmsFormInput
                            control={control}
                            name={`licenseNumber`}
                            label="License Number"
                            placeholder="License Number"
                            disable={true}
                        />
                    </div>

                    <Text className="text-[#0B5F72] text-lg font-semibold mb-2">Sale point address</Text>
                    <div className="mb-10 bg-white rounded-[10px] p-6">
                        <AddressComponents
                            control={control}
                            namePrefix="saleInspectionDetails.siteAddress"
                            isGeolocation
                            isState
                            disable
                        />
                    </div>

                    {godownAddressDetails.map((_, index) => (
                        <div key={`godown-${index}`}>
                            <Text className="text-[#0B5F72] text-lg font-semibold mb-2">Storage address {index + 1}</Text>
                            <div key={index} className="mb-10 bg-white rounded-[10px] p-6">
                                <AddressComponents
                                    control={control}
                                    namePrefix={`godownAddress.${index}`}
                                    isGeolocation
                                    disable
                                />
                            </div>
                        </div>
                    ))}

                    <div className="mb-16 bg-white rounded-[10px] p-6 grid grid-cols-1 gap-y-8">
                        <QuestionBlock
                            control={control}
                            name={`saleInspectionDetails.isEligibleForEducationalExemption`}
                            question="1. Whether the applicant is eligible under exemption from educational qualifications as per the Rule 10(1-A) of Insecticide Rule, 1971? "
                        />
                        <QuestionBlock
                            control={control}
                            name={`saleInspectionDetails.hasResponsiblePersonQualification`}
                            question="2. If No., Wether the Responsible person engaged has prescribed qualification as per the Rule 10 (1-A) of Rule, 1971 "
                        />
                        <QuestionBlock
                            control={control}
                            name={`saleInspectionDetails.hasApplicantPaidChallanFee`}
                            question="3. Whether the Applicant has paid prescribed fee/ submitted challan as per the Rule 10 (2) of Insecticide Rules. 1971 ? "
                        />
                        {/* <QuestionBlock
                            control={control}
                            name={`saleInspectionDetails.hasApplicantSubmittedNOCForStorage`}
                            question="4. Whether the Applicant has submitted NOC from Gram Panchayat or Local Administration for pesticide storage godowns in the residential areas? "
                        /> */}
                        <QuestionBlock
                            control={control}
                            name={`saleInspectionDetails.isGodownSuitableForPesticideStorage`}
                            question="4. Whether the Godown(s) is/are suitable for storage pesticides?"
                        />
                        <QuestionBlock
                            control={control}
                            name={`saleInspectionDetails.isFoodStoredInPremises`}
                            question="5. Whether food articles are also storage in any of the above premises?"
                        />
                        <QuestionBlock
                            control={control}
                            name={`saleInspectionDetails.isGodownWellVentilated`}
                            question="6. Whether the Godown(s) is/well ventilated?"
                        />
                        <QuestionBlock
                            control={control}
                            name={`saleInspectionDetails.hasGodownSufficientStorageSpace`}
                            question="7. Whether the Godown(s) is/with sufficient storage space?"
                        />
                        <QuestionBlock
                            control={control}
                            name={`saleInspectionDetails.approximateStorageSpaceAreaSqFt`}
                            question="8. If Yes, approximate area of storage space in square Foot?"
                        />
                        {approximateStorageSpaceAreaSqFt && (
                            <OlmsFormInput
                                control={control}
                                name={`saleInspectionDetails.storageSpaceAreaSqFt`}
                                label="Enter Storage space in square foot"
                                placeholder="Enter Storage space in square foot"
                            />
                        )}
                        <div className="mt-4">
                            <Text className="text-[#0B5F72] text-lg font-semibold">
                                Gather the premises
                                <span className="text-olms-secondary-red">*</span>
                            </Text>
                        </div>
                        <OlmsMultiplePics 
                            isPDFAllowed={false}
                            control={form.control}
                            name="saleInspectionDetails.premisesPhoto"
                            subLabel="Upload Premises Photos"
                            customText="Choose files to upload"
                            label="premisesPhoto"
                            onFileUpload={(files: Upload) => {
                                handleFileUploadWrapper(files);
                            }}
                            onRemove={(doc: string) => handleRemoveWrapper(doc)}
                        />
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
                            <span className="flex-grow text-center">Submit report</span>
                            <ChevronRight style={{ width: '30px', height: '30px' }} />
                        </Button>
                    </div>
                </form>
            </FormProvider>
        </div>
    );
};

export default RetailInspectionForm;