import React, { useEffect, useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { ChevronRight, ChevronLeft } from 'lucide-react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useSession } from 'next-auth/react';
import { useParams } from 'next/navigation';
import { useLoading } from '@/hooks/use-loading';
import { createDocumentHandlers } from '@/components/utils/document-utils';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { Text } from '@/components/ui/typography';
import { FertilizerFileUpload } from '@/components/utils/fertilizerFileUpload';
import { CommonDialog } from '../../../applicant-form/CommonDialog';
import {
    FertilizersRetailRenewalFormData,
    FertilizersRetailRenewalRequiredDocs,
} from '@/sharedinterfaces/fertilizers/renewal/fertilizersRetailRenewal.interface';
import {
    FertilizersWholesaleRenewalFormData,
    FertilizersWholesaleRenewalRequiredDocs,
} from '@/sharedinterfaces/fertilizers/renewal/fertilizersWholesaleRenewal.interface';
import { FertilizerRetailApplication } from '@/sharedinterfaces/fertilizers/retail/fertilizersRetailApplication.interface';
import { z } from 'zod';
import { FertilizersWholesaleApplication } from '@/sharedinterfaces/fertilizers/wholesale/fertilizersWholesaleApplication.interface';
import { fileValidation } from '@/sharedvalidation/validation-schema';
import { Address } from '@/sharedinterfaces/address/address.interface';

const WholesaleRenewalRequiredDocsSchema = (responsiblePersonLength?: number, storageAddressLength?: number) => z.object({
    requiredDocsForWholesale: z.object({
        requestLetter: fileValidation(),
        memorandumOfIntimation: fileValidation(),
        copyOfExistingFormA2: fileValidation(),
        responsiblePerson: responsiblePersonLength
            ? fileValidation(true).refine(
                (files) => {
                    const uploadedCount = files.filter((f) => f.file || f.url).length;
                    return uploadedCount >= responsiblePersonLength;
                },
                {
                    message: `Please upload atleast ${responsiblePersonLength} responsible person document${responsiblePersonLength > 1 ? 's' : ''}.`,
                },
            )
            : fileValidation(),
        proofOfLeaseDeed: storageAddressLength
            ? fileValidation(true).refine(
                (files) => {
                    const uploadedCount = files.filter((f) => f.file || f.url).length;
                    return uploadedCount >= storageAddressLength;
                },
                {
                    message: `Please upload atleast ${storageAddressLength} proof of lease deed document${storageAddressLength > 1 ? 's' : ''}.`,
                },
            )
            : fileValidation(),
        detailsOfSamples: fileValidation(),
        productWise: fileValidation(),
        nonConviction: fileValidation(),
        additionalDocuments: fileValidation(true),
    }),
});

const RetailRenewalRequiredDocsSchema = (responsiblePersonLength?: number, storageAddressLength?: number) => z.object({
    requiredDocsForRetailRenewal: z.object({
        requestLetter: fileValidation(),
        memorandumOfIntimation: fileValidation(),
        copyOfExistingFormA2: fileValidation(),
        responsiblePerson: responsiblePersonLength
            ? fileValidation(true).refine(
                (files) => {
                    const uploadedCount = files.filter((f) => f.file || f.url).length;
                    return uploadedCount >= responsiblePersonLength;
                },
                {
                    message: `Please upload atleast ${responsiblePersonLength} responsible person document${responsiblePersonLength > 1 ? 's' : ''}.`,
                },
            )
            : fileValidation(),
        educationQualification: fileValidation(),
        proofOfLeaseDeed: storageAddressLength
            ? fileValidation(true).refine(
                (files) => {
                    const uploadedCount = files.filter((f) => f.file || f.url).length;
                    return uploadedCount >= storageAddressLength;
                },
                {
                    message: `Please upload atleast ${storageAddressLength} proof of lease deed document${storageAddressLength > 1 ? 's' : ''}.`,
                },
            )
            : fileValidation(),
        detailsOfSamples: fileValidation(),
        productWise: fileValidation(),
        nonConviction: fileValidation(),
        additionalDocuments: fileValidation(true),
    }),
});

type RenewalFormData = FertilizersRetailRenewalFormData | FertilizersWholesaleRenewalFormData;
type RequiredDocs = FertilizersRetailRenewalRequiredDocs | FertilizersWholesaleRenewalRequiredDocs;
type ApplicationData = FertilizerRetailApplication | FertilizersWholesaleApplication;

interface DocumentConfig {
    key: string;
    text: string;
    requiredFor: ('retail' | 'wholesale')[];
}

const WHOLESALE_DOCUMENT_CONFIG: DocumentConfig[] = [
    { key: 'requestLetter', text: 'Request Letter', requiredFor: ['wholesale'] },
    {
        key: 'memorandumOfIntimation',
        text: 'Memorandum of Intimation in Form A1 duly signed by the Applicant',
        requiredFor: ['wholesale'],
    },
    { key: 'copyOfExistingFormA2', text: 'Copy of Existing Form A2', requiredFor: ['wholesale'] },
    {
        key: 'responsiblePerson',
        text: 'Person responsible for dealing with legal tangles and compliance with the order of FCO 1985',
        requiredFor: ['wholesale'],
    },
    { key: 'proofOfLeaseDeed', text: 'Proof of lease deed or rental deed', requiredFor: ['wholesale'] },
    {
        key: 'detailsOfSamples',
        text: 'Details of Samples drawn particulars in the last 5 years along with the results duly signed by MAO or ADA',
        requiredFor: ['wholesale'],
    },
    { key: 'productWise', text: 'Product wise sale particulars for the last 5 years', requiredFor: ['wholesale'] },
    { key: 'nonConviction', text: 'Non Conviction Certificate duly signed by the MAO or ADA', requiredFor: ['wholesale'] },
    {
        key: 'additionalDocuments',
        text: 'Additional documents like Aadhar of the Applicant (optional)',
        requiredFor: ['wholesale'],
    },
];

const RETAIL_DOCUMENT_CONFIG: DocumentConfig[] = [
    { key: 'requestLetter', text: 'Request Letter', requiredFor: ['retail'] },
    {
        key: 'memorandumOfIntimation',
        text: 'Memorandum of Intimation in Form A1 duly signed by the Applicant',
        requiredFor: ['retail'],
    },
    { key: 'copyOfExistingFormA2', text: 'Copy of Existing Form A2', requiredFor: ['retail'] },
    {
        key: 'responsiblePerson',
        text: 'Person responsible for dealing with legal tangles and compliance with the order of FCO 1985 (For Private Retailer Applicant will be the Person Responsible who is having required education qualification for Cooperatives and registered FPOs the Applicant can appoint a Person Responsible who is having Required educational qualification)',
        requiredFor: ['retail'],
    },
    { key: 'educationQualification', text: 'Education Qualification Certificate of Person Responsible', requiredFor: ['retail'] },
    { key: 'proofOfLeaseDeed', text: 'Proof of lease deed or rental deed', requiredFor: ['retail'] },
    {
        key: 'detailsOfSamples',
        text: 'Details of Samples drawn particulars in the last 5 years along with the results duly signed by MAO or ADA',
        requiredFor: ['retail'],
    },
    { key: 'productWise', text: 'Product wise sale particulars for the last 5 years', requiredFor: ['retail'] },
    { key: 'nonConviction', text: 'Non Conviction Certificate duly signed by the MAO or ADA', requiredFor: ['retail'] },
    { key: 'additionalDocuments', text: 'Additional documents like Aadhar of the Applicant (optional)', requiredFor: ['retail'] },
];

interface RenewalDocumentUploadProps {
    onNext: (data: Partial<RenewalFormData>) => void;
    onPrevious: () => void;
    applicationData?: ApplicationData;
    licenseType: 'retail' | 'wholesale';
}

export function RenewalDocumentUpload({ onNext, onPrevious, applicationData, licenseType }: RenewalDocumentUploadProps) {
    const { data: session } = useSession();
    const accessToken = session?.accessToken ?? '';
    const { id } = useParams<{ id: string }>();
    const authHeader = `Bearer ${accessToken}`;
    const { showLoading, hideLoading } = useLoading();
    const handleApiError = useApiErrorHandler();

    const renewalFormData = applicationData?.renewalData?.renewalFormData;

    const responsiblePersonLength = renewalFormData?.praposedData?.responsiblePerson?.length ?? 1;

    const storageAddressCompareLength = (
        add1: Address | undefined,
        add2: Address[] | undefined
    ): number => {
        if (!add1 || !add2 || add2.length === 0) return 0;

        const addressKeys: (keyof Address)[] = [
            'doorNo',
            'location',
            'vtc',
            'mmc',
            'subDivision',
            'district',
            'state',
            'pinCode',
            'coordinates',
        ];

        const hasMatchingAddress = add2.some((storageAddr) =>
            addressKeys.every((key) => storageAddr[key] === add1[key])
        );

        if (hasMatchingAddress) {
            return add2.length;
        }

        return add2.length + 1;
    };

    const storageAddressLength = storageAddressCompareLength(
        renewalFormData?.praposedData?.isManfactureAddressChanged && renewalFormData.praposedData?.saleAddress ? renewalFormData.praposedData?.saleAddress : applicationData?.formData?.saleAddress,
        renewalFormData?.praposedData?.storageAddress
    );

    const schema = licenseType === 'retail' ? RetailRenewalRequiredDocsSchema(responsiblePersonLength, storageAddressLength) : WholesaleRenewalRequiredDocsSchema(responsiblePersonLength, storageAddressLength);

    const form = useForm({
        resolver: zodResolver(schema),
        mode: 'all',
    });

    const getInitialDocs = (data?: RenewalFormData): RequiredDocs => {
        if (licenseType === 'retail') {
            return {
                requestLetter: (data as FertilizersRetailRenewalFormData)?.requiredDocsForRetailRenewal?.requestLetter ?? [],
                memorandumOfIntimation:
                    (data as FertilizersRetailRenewalFormData)?.requiredDocsForRetailRenewal?.memorandumOfIntimation ?? [],
                copyOfExistingFormA2:
                    (data as FertilizersRetailRenewalFormData)?.requiredDocsForRetailRenewal?.copyOfExistingFormA2 ?? [],
                responsiblePerson:
                    (data as FertilizersRetailRenewalFormData)?.requiredDocsForRetailRenewal?.responsiblePerson ?? [],
                educationQualification:
                    (data as FertilizersRetailRenewalFormData)?.requiredDocsForRetailRenewal?.educationQualification ?? [],
                proofOfLeaseDeed:
                    (data as FertilizersRetailRenewalFormData)?.requiredDocsForRetailRenewal?.proofOfLeaseDeed ?? [],
                detailsOfSamples:
                    (data as FertilizersRetailRenewalFormData)?.requiredDocsForRetailRenewal?.detailsOfSamples ?? [],
                productWise: (data as FertilizersRetailRenewalFormData)?.requiredDocsForRetailRenewal?.productWise ?? [],
                nonConviction: (data as FertilizersRetailRenewalFormData)?.requiredDocsForRetailRenewal?.nonConviction ?? [],
                additionalDocuments:
                    (data as FertilizersRetailRenewalFormData)?.requiredDocsForRetailRenewal?.additionalDocuments ?? [],
                intimationLetterToAllDAO:
                    (data as FertilizersRetailRenewalFormData)?.requiredDocsForRetailRenewal?.intimationLetterToAllDAO ?? [],
                intimationLetterToSecretary:
                    (data as FertilizersRetailRenewalFormData)?.requiredDocsForRetailRenewal?.intimationLetterToSecretary ?? [],
                intimationLetterToDirector:
                    (data as FertilizersRetailRenewalFormData)?.requiredDocsForRetailRenewal?.intimationLetterToDirector ?? [],
                intimationLetterToSecretaryIntegratedNutrient:
                    (data as FertilizersRetailRenewalFormData)?.requiredDocsForRetailRenewal
                        ?.intimationLetterToSecretaryIntegratedNutrient ?? [],
                intimationLetterToDepartmentOfFertilizers:
                    (data as FertilizersRetailRenewalFormData)?.requiredDocsForRetailRenewal
                        ?.intimationLetterToDepartmentOfFertilizers ?? [],
                intimationLetterToCentralfertilizerQualityControl:
                    (data as FertilizersRetailRenewalFormData)?.requiredDocsForRetailRenewal
                        ?.intimationLetterToCentralfertilizerQualityControl ?? [],
                advertisementInTwoLocal:
                    (data as FertilizersRetailRenewalFormData)?.requiredDocsForRetailRenewal?.advertisementInTwoLocal ?? [],
            };
        } else {
            return {
                requestLetter: (data as FertilizersWholesaleRenewalFormData)?.requiredDocsForWholesale?.requestLetter ?? [],
                memorandumOfIntimation:
                    (data as FertilizersWholesaleRenewalFormData)?.requiredDocsForWholesale?.memorandumOfIntimation ?? [],
                copyOfExistingFormA2:
                    (data as FertilizersWholesaleRenewalFormData)?.requiredDocsForWholesale?.copyOfExistingFormA2 ?? [],
                responsiblePerson:
                    (data as FertilizersWholesaleRenewalFormData)?.requiredDocsForWholesale?.responsiblePerson ?? [],
                proofOfLeaseDeed: (data as FertilizersWholesaleRenewalFormData)?.requiredDocsForWholesale?.proofOfLeaseDeed ?? [],
                detailsOfSamples: (data as FertilizersWholesaleRenewalFormData)?.requiredDocsForWholesale?.detailsOfSamples ?? [],
                productWise: (data as FertilizersWholesaleRenewalFormData)?.requiredDocsForWholesale?.productWise ?? [],
                nonConviction: (data as FertilizersWholesaleRenewalFormData)?.requiredDocsForWholesale?.nonConviction ?? [],
                additionalDocuments:
                    (data as FertilizersWholesaleRenewalFormData)?.requiredDocsForWholesale?.additionalDocuments ?? [],
                intimationLetterToAllDAO:
                    (data as FertilizersWholesaleRenewalFormData)?.requiredDocsForWholesale?.intimationLetterToAllDAO ?? [],
                intimationLetterToSecretary:
                    (data as FertilizersWholesaleRenewalFormData)?.requiredDocsForWholesale?.intimationLetterToSecretary ?? [],
                intimationLetterToDirector:
                    (data as FertilizersWholesaleRenewalFormData)?.requiredDocsForWholesale?.intimationLetterToDirector ?? [],
                intimationLetterToSecretaryIntegratedNutrient:
                    (data as FertilizersWholesaleRenewalFormData)?.requiredDocsForWholesale
                        ?.intimationLetterToSecretaryIntegratedNutrient ?? [],
                intimationLetterToDepartmentOfFertilizers:
                    (data as FertilizersWholesaleRenewalFormData)?.requiredDocsForWholesale
                        ?.intimationLetterToDepartmentOfFertilizers ?? [],
                intimationLetterToCentralfertilizerQualityControl:
                    (data as FertilizersWholesaleRenewalFormData)?.requiredDocsForWholesale
                        ?.intimationLetterToCentralfertilizerQualityControl ?? [],
                advertisementInTwoLocal:
                    (data as FertilizersWholesaleRenewalFormData)?.requiredDocsForWholesale?.advertisementInTwoLocal ?? [],
            };
        }
    };

    const [uploadDocuments, setUploadDocuments] = useState<RequiredDocs>(() =>
        getInitialDocs(renewalFormData)
    );

    const {
        formState: { isValid },
    } = form;

    const { handleFilesUpload, handleFilesRemove } = createDocumentHandlers<any>({
        form,
        setUploadDocuments,
        id,
        authHeader,
        showLoading,
        hideLoading,
        handleApiError,
        fieldPrefix: licenseType === 'retail' ? 'requiredDocsForRetailRenewal' : 'requiredDocsForWholesale',
    });

    const onSubmit = (data: Partial<RenewalFormData>) => {
        console.log('DOCUMENTS save', data);
        onNext(data);
    };

    const onError = (error: unknown) => {
        console.log('DOCUMENTS', error);
    };

    useEffect(() => {
        if (applicationData && renewalFormData) {
            if (licenseType === 'retail' && 'requiredDocsForRetailRenewal' in renewalFormData) {
                form.reset({
                    requiredDocsForRetailRenewal: renewalFormData.requiredDocsForRetailRenewal,
                });
            } else if (licenseType === 'wholesale' && 'requiredDocsForWholesale' in renewalFormData) {
                form.reset({
                    requiredDocsForWholesale: renewalFormData.requiredDocsForWholesale,
                });
            }
        }
    }, [applicationData, licenseType, form]);

    const [showUploadConfirm, setShowUploadConfirm] = useState(false);
    const [uploadConfirmResolver, setUploadConfirmResolver] = useState<((value: boolean) => void) | null>(null);

    const documentConfig = licenseType === 'retail' ? RETAIL_DOCUMENT_CONFIG : WHOLESALE_DOCUMENT_CONFIG;

    return (
        <div>
            <CommonDialog
                open={showUploadConfirm}
                onClose={() => {
                    setShowUploadConfirm(false);
                    setUploadConfirmResolver(null);
                }}
                titleTop="Please upload only the downloaded, Signed & scanned document"
                imageSrc="/api/image?name=signed.svg"
                imageAlt="Upload Illustration"
                buttonText="Upload"
                onButtonClick={() => {
                    uploadConfirmResolver?.(true);
                    setUploadConfirmResolver(null);
                    setShowUploadConfirm(false);
                }}
            />

            <div className="mb-20 mt-7">
                <FormProvider {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit, onError)}>
                        <Text className="text-2xl font-semibold text-olms-primary-dark-blue my-4">
                            List of the Required Documents <span className="text-olms-secondary-red">*</span>
                        </Text>
                        <Text className="text-sm font-semibold text-olms-primary-dark-blue my-4">
                            You can upload multiple files in each field (up to 10 MB per file)
                        </Text>
                        <div className="grid gap-x-20 gap-y-6">
                            {documentConfig.map(({ key, text }) => {
                                let count;
                                if (key === 'responsiblePerson') {
                                    count =
                                        renewalFormData?.praposedData?.responsiblePerson?.length ||
                                        0;
                                }

                                const onBeforeFileSelect =
                                    key === 'memorandumOfIntimation' || key === 'responsiblePerson'
                                        ? () => {
                                            if (showUploadConfirm || uploadConfirmResolver) {
                                                return Promise.resolve(false);
                                            }

                                            return new Promise<boolean>((resolve) => {
                                                setShowUploadConfirm(true);
                                                setUploadConfirmResolver(() => resolve);
                                            });
                                        }
                                        : undefined;

                                return (
                                    <FertilizerFileUpload
                                        key={key}
                                        control={form.control}
                                        name={`${licenseType === 'retail' ? 'requiredDocsForRetailRenewal' : 'requiredDocsForWholesale'}.${key}`}
                                        label={key}
                                        text={text}
                                        singleFile={key === 'memorandumOfIntimation'}
                                        onFileUpload={(files) => handleFilesUpload(files, key as keyof RequiredDocs)}
                                        onRemove={(doc) =>
                                            handleFilesRemove(doc, key as keyof RequiredDocs, id, applicationData as any)
                                        }
                                        {...(count !== undefined && { count })}
                                        {...(onBeforeFileSelect && { onBeforeFileSelect })}
                                    />
                                );
                            })}
                        </div>
                        <div className="flex justify-between mb-52 items-center">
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
                                    backgroundColor: isValid ? '#4BBA5C' : '#D9534F',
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
}
