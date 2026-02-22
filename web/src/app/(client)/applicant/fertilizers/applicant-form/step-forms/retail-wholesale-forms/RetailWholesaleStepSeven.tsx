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
import { RetailLicence } from '@/sharedinterfaces/checkList/fertilizers/manufacturingFLicence';
import { FertilizerFileUpload } from '@/components/utils/fertilizerFileUpload';
import { CommonDialog } from '../../CommonDialog';
import { FertilizerRetailApplication } from '@/sharedinterfaces/fertilizers/retail/fertilizersRetailApplication.interface';
import { FertilizersRetailFormData } from '@/sharedinterfaces/fertilizers/retail/fertilizersRetailFormData.interface';
import { FertilizersRetailRequiredDocs } from '@/sharedinterfaces/fertilizers/retail/fertilizersRetailRequiredDocs.interface';
import {
    FertilizersRetailRequiredDocsSchema,
    FertilizersWholesaleRequiredDocsSchema,
} from '@/sharedvalidation/fertilizers-license-schemas';
import { FertilizersWholesaleFormData } from '@/sharedinterfaces/fertilizers/wholesale/fertilizersWholesaleFormData.interface';
import { FertilizersWholesaleRequiredDocs } from '@/sharedinterfaces/fertilizers/wholesale/fertilizersWholesaleRequiredDocs.interface';
import { FertilizersWholesaleApplication } from '@/sharedinterfaces/fertilizers/wholesale/fertilizersWholesaleApplication.interface';
import { WholesaleLicence } from '@/sharedinterfaces/checkList/fertilizers/fertilizerswholesaleLicense';
import { FertilizerFormDataType, FertilizersFormDataTypeForRetailAndWholesale } from '@/sharedinterfaces/seeds/seedsTypes';
import { LegacyFertilizerDetails } from '@/sharedinterfaces/legacy/legacy.interface';
import { ImportedProducts } from '@/sharedinterfaces/fertilizers/manufacturing/FertilizersManufacturingA2LicenseFormData';
import { Address } from '@/sharedinterfaces/address/address.interface';

export function RetailWholesaleStepSeven({
    onNext,
    onPrevious,
    applicationData,
    selectedType,
}: {
    onNext: (
        data: Partial<FertilizersRetailFormData> | Partial<FertilizersWholesaleFormData> | Partial<FertilizerFormDataType>
    ) => void;
    onPrevious: () => void;
    selectedType?: string;
    applicationData?: FertilizerRetailApplication | FertilizersWholesaleApplication | LegacyFertilizerDetails;
}) {
    const { data: session } = useSession();
    const accessToken = session?.accessToken ?? '';
    const { id } = useParams<{ id: string }>();
    const authHeader = `Bearer ${accessToken}`;
    const { showLoading, hideLoading } = useLoading();
    const handleApiError = useApiErrorHandler();

    const isWaterSolubleMixture =
        ((applicationData as FertilizerRetailApplication | FertilizersWholesaleApplication)?.formData?.importedProducts?.some((product: ImportedProducts) => product.importCategory?.chooseFertilizerCategory ===
            '100% Water Soluble Mixture Fertilizers')) || false;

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
        (applicationData?.formData as FertilizersFormDataTypeForRetailAndWholesale)?.saleAddress,
        applicationData?.formData?.storageAddress
    );

    const validationSchema =
        selectedType === 'wholesale'
            ? FertilizersWholesaleRequiredDocsSchema(isWaterSolubleMixture, applicationData?.formData?.responsiblePerson?.length, storageAddressLength)
            : FertilizersRetailRequiredDocsSchema(
                isWaterSolubleMixture,
                (applicationData?.formData as FertilizersRetailFormData)?.retailLicenseType,
                applicationData?.formData?.responsiblePerson?.length,
                storageAddressLength,
            );

    const form = useForm({
        resolver: zodResolver(validationSchema),
        mode: 'all',
    });

    const getInitialDocs = (
        data?: FertilizersRetailFormData | FertilizersWholesaleFormData | FertilizerFormDataType
    ): FertilizersRetailRequiredDocs | FertilizersWholesaleRequiredDocs => {
        if (selectedType === 'wholesale') {
            return {
                requestLetter: (data as FertilizersWholesaleFormData)?.requiredDocsForWholesale?.requestLetter ?? [],
                memorandomOfIntimation:
                    (data as FertilizersWholesaleFormData)?.requiredDocsForWholesale?.memorandomOfIntimation ?? [],
                responsiblePerson: (data as FertilizersWholesaleFormData)?.requiredDocsForWholesale?.responsiblePerson ?? [],
                proofOfLeaseDeed: (data as FertilizersWholesaleFormData)?.requiredDocsForWholesale?.proofOfLeaseDeed ?? [],
                // formA2andO: (data as FertilizersWholesaleFormData)?.requiredDocsForWholesale?.formA2andO ?? [],
                additionalDocuments: (data as FertilizersWholesaleFormData)?.requiredDocsForWholesale?.additionalDocuments ?? [],
                intimationLetterToAllDAO:
                    (data as FertilizersWholesaleFormData)?.requiredDocsForWholesale?.intimationLetterToAllDAO ?? [],
                intimationLetterToSecretary:
                    (data as FertilizersWholesaleFormData)?.requiredDocsForWholesale?.intimationLetterToSecretary ?? [],
                intimationLetterToDirector:
                    (data as FertilizersWholesaleFormData)?.requiredDocsForWholesale?.intimationLetterToDirector ?? [],
                intimationLetterToSecretaryIntegratedNutrient:
                    (data as FertilizersWholesaleFormData)?.requiredDocsForWholesale
                        ?.intimationLetterToSecretaryIntegratedNutrient ?? [],
                intimationLetterToDepartmentOfFertilizers:
                    (data as FertilizersWholesaleFormData)?.requiredDocsForWholesale?.intimationLetterToDepartmentOfFertilizers ??
                    [],
                intimationLetterToCentralfertilizerQualityControl:
                    (data as FertilizersWholesaleFormData)?.requiredDocsForWholesale
                        ?.intimationLetterToCentralfertilizerQualityControl ?? [],
                AdvertisementInTwoLocal:
                    (data as FertilizersWholesaleFormData)?.requiredDocsForWholesale?.AdvertisementInTwoLocal ?? [],
            };
        }
        return {
            requestLetter: (data as FertilizersRetailFormData)?.fertilizersRetailRequiredDocs?.requestLetter ?? [],
            memorandomOfIntimation:
                (data as FertilizersRetailFormData)?.fertilizersRetailRequiredDocs?.memorandomOfIntimation ?? [],
            responsiblePerson: (data as FertilizersRetailFormData)?.fertilizersRetailRequiredDocs?.responsiblePerson ?? [],
            qualificatinDoc: (data as FertilizersRetailFormData)?.fertilizersRetailRequiredDocs?.qualificatinDoc ?? [],
            appointmentLetter: (data as FertilizersRetailFormData)?.fertilizersRetailRequiredDocs?.appointmentLetter ?? [],
            proofOfLeaseDeed: (data as FertilizersRetailFormData)?.fertilizersRetailRequiredDocs?.proofOfLeaseDeed ?? [],
            // formA2OandO: (data as FertilizersRetailFormData)?.fertilizersRetailRequiredDocs?.formA2OandO ?? [],
            additionalDocuments: (data as FertilizersRetailFormData)?.fertilizersRetailRequiredDocs?.additionalDocuments ?? [],
            intimationLetterToAllDAO:
                (data as FertilizersRetailFormData)?.fertilizersRetailRequiredDocs?.intimationLetterToAllDAO ?? [],
            intimationLetterToSecretary:
                (data as FertilizersRetailFormData)?.fertilizersRetailRequiredDocs?.intimationLetterToSecretary ?? [],
            intimationLetterToDirector:
                (data as FertilizersRetailFormData)?.fertilizersRetailRequiredDocs?.intimationLetterToDirector ?? [],
            intimationLetterToSecretaryIntegratedNutrient:
                (data as FertilizersRetailFormData)?.fertilizersRetailRequiredDocs
                    ?.intimationLetterToSecretaryIntegratedNutrient ?? [],
            intimationLetterToDepartmentOfFertilizers:
                (data as FertilizersRetailFormData)?.fertilizersRetailRequiredDocs?.intimationLetterToDepartmentOfFertilizers ??
                [],
            intimationLetterToCentralfertilizerQualityControl:
                (data as FertilizersRetailFormData)?.fertilizersRetailRequiredDocs
                    ?.intimationLetterToCentralfertilizerQualityControl ?? [],
            AdvertisementInTwoLocal:
                (data as FertilizersRetailFormData)?.fertilizersRetailRequiredDocs?.AdvertisementInTwoLocal ?? [],
        };
    };

    const [uploadDocuments, setUploadDocuments] = useState<FertilizersRetailRequiredDocs | FertilizersWholesaleRequiredDocs>(() =>
        getInitialDocs(applicationData?.formData)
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
        fieldPrefix: selectedType === 'wholesale' ? 'requiredDocsForWholesale' : 'fertilizersRetailRequiredDocs',
    });

    const onSubmit = (
        data: Partial<FertilizersRetailFormData> | Partial<FertilizersWholesaleFormData> | Partial<FertilizerFormDataType>
    ) => {
        onNext(data);
    };

    const onError = (error: unknown) => {
        console.log('DOCUMENTS', error);
    };

    useEffect(() => {
        console.log('applicationData in retail new', applicationData)
        if (applicationData && applicationData.formData) {
            form.reset({
                [selectedType === 'wholesale' ? 'requiredDocsForWholesale' : 'fertilizersRetailRequiredDocs']: {
                    ...(selectedType === 'wholesale'
                        ? (applicationData.formData as FertilizersWholesaleFormData)?.requiredDocsForWholesale
                        : (applicationData.formData as FertilizersRetailFormData)?.fertilizersRetailRequiredDocs),
                },
            });
        }
    }, [applicationData, selectedType]);

    const [showUploadConfirm, setShowUploadConfirm] = useState(false);
    const [uploadConfirmResolver, setUploadConfirmResolver] = useState<((value: boolean) => void) | null>(null);

    const requiredDocsList = (() => {
        const baseList =
            selectedType === 'wholesale' ? WholesaleLicence[0].newWholesaleLicence : RetailLicence[0].newManufacturingA2Licence;

        if (isWaterSolubleMixture) {
            return baseList;
        }
        const excludedIds =
            selectedType === 'wholesale'
                ? ['8', '9', '10', '11', '12', '13', '14']
                : ['9', '10', '11', '12', '13', '14', '15'];
        return baseList.filter((doc) => !excludedIds.includes(doc.id));
    })();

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
                            {requiredDocsList.map(({ key, text }) => {
                                let count;
                                if (key === 'responsiblePerson') {
                                    count = applicationData?.formData?.responsiblePerson?.length || 0;
                                }

                                const onBeforeFileSelect =
                                    key === 'memorandomOfIntimation' || key === 'responsiblePerson'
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
                                        name={`${selectedType === 'wholesale'
                                                ? 'requiredDocsForWholesale'
                                                : 'fertilizersRetailRequiredDocs'
                                            }.${key}`}
                                        label={key}
                                        text={text}
                                        singleFile={key === 'memorandomOfIntimation'}
                                        onFileUpload={(files) =>
                                            handleFilesUpload(
                                                files,
                                                key as keyof (FertilizersRetailRequiredDocs | FertilizersWholesaleRequiredDocs)
                                            )
                                        }
                                        onRemove={(doc) =>
                                            handleFilesRemove(
                                                doc,
                                                key as keyof (FertilizersRetailRequiredDocs | FertilizersWholesaleRequiredDocs),
                                                id,
                                                applicationData as any
                                            )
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
