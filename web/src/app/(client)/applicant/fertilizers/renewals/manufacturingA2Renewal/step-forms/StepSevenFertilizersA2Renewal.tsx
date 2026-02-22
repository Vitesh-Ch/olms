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
import { docSchemaForRenewalA2License } from '@/sharedvalidation/schemas';
import { CommonDialog } from '../../../applicant-form/CommonDialog';
import { ManufacturingA2LicenceRenewal } from '@/sharedinterfaces/checkList/fertilizers/manufacturingFLicence';
import { ManufacturingA2RenewalFormData } from '@/sharedinterfaces/fertilizers/renewal/manufacturingA2LicenseRenewal.interface';
import { RequiredDocsForA2License } from '@/sharedinterfaces/fertilizers/manufacturing/FertilizersManufacturingA2LicenseFormData';
import { FertilizerManufacturingA2LicenseApplication } from '@/sharedinterfaces/fertilizers/manufacturing/fertilizerManufacturingA2LicenseApplication.interface';
import { Address } from '@/sharedinterfaces/address/address.interface';

export function StepSevenFertilizersA2Renewal({
    onNext,
    onPrevious,
    applicationData,
}: {
    onNext: (data: Partial<ManufacturingA2RenewalFormData>) => void;
    onPrevious: () => void;
    applicationData?: FertilizerManufacturingA2LicenseApplication;
}) {
    const { data: session } = useSession();
    const accessToken = session?.accessToken ?? '';
    const { id } = useParams<{ id: string }>();
    const authHeader = `Bearer ${accessToken}`;
    const { showLoading, hideLoading } = useLoading();
    const handleApiError = useApiErrorHandler();

    const praposedData = applicationData?.renewalData?.renewalFormData?.praposedData;

    const isWaterSoluble = praposedData?.productDetails?.some((product) => product.category === '100% Water Soluble Mixture Fertilizers') || praposedData?.importedProducts?.some((product) => product.importCategory.chooseFertilizerCategory === '100% Water Soluble Mixture Fertilizers') || false;
    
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
        praposedData?.isManfactureAddressChanged && praposedData?.addressOfManufacturingUnit ? praposedData.addressOfManufacturingUnit : applicationData?.formData?.addressOfManufacturingUnit,
        praposedData?.storageAddress
    );

    const form = useForm({
        resolver: zodResolver(docSchemaForRenewalA2License(isWaterSoluble, applicationData?.renewalData?.renewalFormData?.responsiblePerson?.length, applicationData?.renewalData?.renewalFormData?.chemistDetails?.length, storageAddressLength)),
        mode: 'all',
    });

    const getInitialDocs = (data?: ManufacturingA2RenewalFormData): RequiredDocsForA2License => ({
        requestLetter: data?.a2RenewalRequiredDocs?.requestLetter ?? [],
        memorandumFormD: data?.a2RenewalRequiredDocs?.memorandumFormD ?? [],
        responsiblePerson: data?.a2RenewalRequiredDocs?.responsiblePerson ?? [],
        chemistDetailsDoc: data?.a2RenewalRequiredDocs?.chemistDetailsDoc ?? [],
        proofOfLeaseDeed: data?.a2RenewalRequiredDocs?.proofOfLeaseDeed ?? [],
        copyOfSSICertificate: data?.a2RenewalRequiredDocs?.copyOfSSICertificate ?? [],
        listofLabEquipment: data?.a2RenewalRequiredDocs?.listofLabEquipment ?? [],
        listOfProductsToBeManufactured: data?.a2RenewalRequiredDocs?.listOfProductsToBeManufactured ?? [],
        listOfSourceOfRawMaterial: data?.a2RenewalRequiredDocs?.listOfSourceOfRawMaterial ?? [],
        chemistAppointment: data?.a2RenewalRequiredDocs?.chemistAppointment ?? [],
        detailsofSamplesParticulars: data?.a2RenewalRequiredDocs?.detailsofSamplesParticulars ?? [],
        additionalDocuments: data?.a2RenewalRequiredDocs?.additionalDocuments ?? [],
        ProductWiseSale5Years: data?.a2RenewalRequiredDocs?.ProductWiseSale5Years ?? [],
        copyofFormA2: data?.a2RenewalRequiredDocs?.copyofFormA2 ?? [],
        nonConvictionCertificate: data?.a2RenewalRequiredDocs?.nonConvictionCertificate ?? [],
        intimationLetterToAllDAO: data?.a2RenewalRequiredDocs?.intimationLetterToAllDAO ?? [],
        intimationLetterToSecretary: data?.a2RenewalRequiredDocs?.intimationLetterToSecretary ?? [],
        intimationLetterToDirector: data?.a2RenewalRequiredDocs?.intimationLetterToDirector ?? [],
        intimationLetterToSecretaryIntegratedNutrient:
            data?.a2RenewalRequiredDocs?.intimationLetterToSecretaryIntegratedNutrient ?? [],
        intimationLetterToDepartmentOfFertilizers: data?.a2RenewalRequiredDocs?.intimationLetterToDepartmentOfFertilizers ?? [],
        intimationLetterToCentralfertilizerQualityControl:
            data?.a2RenewalRequiredDocs?.intimationLetterToCentralfertilizerQualityControl ?? [],
        advertisementInTwoLocal: data?.a2RenewalRequiredDocs?.advertisementInTwoLocal ?? [],
    });

    const [uploadDocuments, setUploadDocuments] = useState<RequiredDocsForA2License>(() =>
        getInitialDocs(applicationData?.renewalData?.renewalFormData)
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
        fieldPrefix: 'a2RenewalRequiredDocs',
    });

    const onSubmit = (data: Partial<ManufacturingA2RenewalFormData>) => {
        onNext(data);
    };

    const onError = (error: unknown) => {
        console.log('DOCUMENS', error);
    };

    useEffect(() => {
        console.log('application data in documents', applicationData)
        if (applicationData && applicationData.formData) {
            form.reset({
                a2RenewalRequiredDocs: {
                    ...applicationData.renewalData?.renewalFormData?.a2RenewalRequiredDocs,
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
                            {ManufacturingA2LicenceRenewal[0].newManufacturingA2LicenceRenewal.filter(({ id }) => {
                                if (['16', '17', '18', '19', '20', '21', '22'].includes(id)) {
                                    return isWaterSoluble;
                                }
                                return true;
                            }).map(({ key, text }) => {
                                let count;
                                if (key === 'responsiblePerson') {
                                    count = applicationData?.renewalData?.renewalFormData?.responsiblePerson?.length || 0;
                                } else if (key === 'chemistDetailsDoc') {
                                    count = applicationData?.renewalData?.renewalFormData?.chemistDetails?.length || 0;
                                } else if (key === 'proofOfLeaseDeed') {
                                    count = storageAddressLength;
                                }

                                const onBeforeFileSelect =
                                    key === 'memorandumFormD' || key === 'responsiblePerson' || key === 'chemistDetailsDoc'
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
                                        name={`a2RenewalRequiredDocs.${key}` as keyof RequiredDocsForA2License}
                                        label={key}
                                        text={text}
                                        singleFile={key === 'memorandumFormD'}
                                        onFileUpload={(files) => handleFilesUpload(files, key as keyof RequiredDocsForA2License)}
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
