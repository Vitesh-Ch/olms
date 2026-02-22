'use client';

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
import { ManufacturingA2Licence } from '@/sharedinterfaces/checkList/fertilizers/manufacturingFLicence';
import { FertilizerFileUpload } from '@/components/utils/fertilizerFileUpload';
import { CommonDialog } from '../../../CommonDialog';
import {
    FertilizersManufacturingA2LicenseFormData,
    RequiredDocsForA2License,
} from '@/sharedinterfaces/fertilizers/manufacturing/FertilizersManufacturingA2LicenseFormData';
import { FertilizerManufacturingA2LicenseApplication } from '@/sharedinterfaces/fertilizers/manufacturing/fertilizerManufacturingA2LicenseApplication.interface';
import { getRequiredDocsForA2LicenseSchema } from '@/sharedvalidation/schemas';
import { Address } from '@/sharedinterfaces/address/address.interface';

export function A2LicenseStepEight({
    onNext,
    onPrevious,
    applicationData,
}: {
    onNext: (data: Partial<FertilizersManufacturingA2LicenseFormData>) => void;
    onPrevious: () => void;
    applicationData?: FertilizerManufacturingA2LicenseApplication;
}) {
    const { data: session } = useSession();
    const accessToken = session?.accessToken ?? '';
    const { id } = useParams<{ id: string }>();
    const authHeader = `Bearer ${accessToken}`;
    const { showLoading, hideLoading } = useLoading();
    const handleApiError = useApiErrorHandler();

    const isWaterSolubleMixture =
        applicationData?.formData?.productDetails?.some(
            (product) => product.nameOfProduct === '100% Water Soluble Mixture Fertilizers'
        ) || applicationData?.formData?.importedProducts?.some((product) => product.importCategory.chooseFertilizerCategory === '100% Water Soluble Mixture Fertilizers') || false;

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
        applicationData?.formData?.addressOfManufacturingUnit,
        applicationData?.formData?.storageAddress
    );

    const formSchema = getRequiredDocsForA2LicenseSchema(
        isWaterSolubleMixture,
        applicationData?.formData?.responsiblePerson?.length,
        applicationData?.formData?.chemistDetails?.length,
        storageAddressLength // Pass storage address length to schema
    );

    const form = useForm({
        resolver: zodResolver(formSchema),
        mode: 'all',
    });

    const getInitialDocs = (data?: FertilizersManufacturingA2LicenseFormData): RequiredDocsForA2License => ({
        requestLetter: data?.requiredDocsForA2License?.requestLetter ?? [],
        memorandumFormD: data?.requiredDocsForA2License?.memorandumFormD ?? [],
        responsiblePerson: data?.requiredDocsForA2License?.responsiblePerson ?? [],
        chemistDetailsDoc: data?.requiredDocsForA2License?.chemistDetailsDoc ?? [],
        proofOfLeaseDeed: data?.requiredDocsForA2License?.proofOfLeaseDeed ?? [],
        copyOfSSICertificate: data?.requiredDocsForA2License?.copyOfSSICertificate ?? [],
        listofLabEquipment: data?.requiredDocsForA2License?.listofLabEquipment ?? [],
        listOfProductsToBeManufactured: data?.requiredDocsForA2License?.listOfProductsToBeManufactured ?? [],
        listOfSourceOfRawMaterial: data?.requiredDocsForA2License?.listOfSourceOfRawMaterial ?? [],
        chemistAppointment: data?.requiredDocsForA2License?.chemistAppointment ?? [],
        additionalDocuments: data?.requiredDocsForA2License?.additionalDocuments ?? [],
        intimationLetterToAllDAO: data?.requiredDocsForA2License?.intimationLetterToAllDAO ?? [],
        intimationLetterToSecretary: data?.requiredDocsForA2License?.intimationLetterToSecretary ?? [],
        intimationLetterToDirector: data?.requiredDocsForA2License?.intimationLetterToDirector ?? [],
        intimationLetterToSecretaryIntegratedNutrient:
            data?.requiredDocsForA2License?.intimationLetterToSecretaryIntegratedNutrient ?? [],
        intimationLetterToDepartmentOfFertilizers:
            data?.requiredDocsForA2License?.intimationLetterToDepartmentOfFertilizers ?? [],
        intimationLetterToCentralfertilizerQualityControl:
            data?.requiredDocsForA2License?.intimationLetterToCentralfertilizerQualityControl ?? [],
        advertisementInTwoLocal: data?.requiredDocsForA2License?.advertisementInTwoLocal ?? [],
    });

    const [uploadDocuments, setUploadDocuments] = useState<RequiredDocsForA2License>(() =>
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
        fieldPrefix: 'requiredDocsForA2License',
    });

    const onSubmit = (data: Partial<FertilizersManufacturingA2LicenseFormData>) => {
        onNext(data);
    };

    const onError = (error: unknown) => {
        console.log('DOCUMENS', error);
    };

    useEffect(() => {
        if (applicationData && applicationData.formData) {
            form.reset({
                requiredDocsForA2License: {
                    ...applicationData.formData?.requiredDocsForA2License,
                },
            });
        }
    }, [applicationData]);

    const [showUploadConfirm, setShowUploadConfirm] = useState(false);
    const [uploadConfirmResolver, setUploadConfirmResolver] = useState<((value: boolean) => void) | null>(null);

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
                            {ManufacturingA2Licence[0].newManufacturingA2Licence
                                .filter(({ id }) => {
                                    if (['12', '13', '14', '15', '16', '17', '18'].includes(id)) {
                                        return isWaterSolubleMixture;
                                    }
                                    return true;
                                })
                                .map(({ key, text }) => {
                                    let count;
                                    if (key === 'responsiblePerson') {
                                        count = applicationData?.formData?.responsiblePerson?.length || 0;
                                    } else if (key === 'chemistDetailsDoc') {
                                        count = applicationData?.formData?.chemistDetails?.length || 0;
                                    } else if (key === 'proofOfLeaseDeed') {
                                        count = storageAddressLength; // Set count for proofOfLeaseDeed
                                    }

                                    const onBeforeFileSelect =
                                        key === 'memorandumFormD' || key === 'responsiblePerson' || key === 'chemistDetailsDoc'
                                            ? () => {
                                                // Prevent opening modal multiple times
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
                                            name={`requiredDocsForA2License.${key}` as keyof RequiredDocsForA2License}
                                            label={key}
                                            text={text}
                                            singleFile={key === 'memorandumFormD'}
                                            onFileUpload={(files) =>
                                                handleFilesUpload(files, key as keyof RequiredDocsForA2License)
                                            }
                                            onRemove={(doc) =>
                                                handleFilesRemove(
                                                    doc,
                                                    key as keyof RequiredDocsForA2License,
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