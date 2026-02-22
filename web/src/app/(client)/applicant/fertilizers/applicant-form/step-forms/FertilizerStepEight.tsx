import React, { useEffect, useMemo, useState } from 'react';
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
import { ManufacturingFLicence } from '@/sharedinterfaces/checkList/fertilizers/manufacturingFLicence';
import {
    FertilizersManufacturingFLicenseFormData,
    ProductDetails,
    RequiredDocsForFLicense,
} from '@/sharedinterfaces/fertilizers/manufacturing/fertilizerManufacturingFLicenseFormData';
import { FertilizersManufacturingFLicenseApplication } from '@/sharedinterfaces/fertilizers/manufacturing/manufacturingFLicenseApplication.interface';
import { FertilizerFileUpload } from '@/components/utils/fertilizerFileUpload';
import { createRequiredDocsSchema } from '@/sharedvalidation/schemas';

import { CommonDialog } from '../CommonDialog';

export function FertilizerStepEight({
    onNext,
    onPrevious,
    applicationData,
}: {
    onNext: (data: Partial<FertilizersManufacturingFLicenseFormData>) => void;
    onPrevious: () => void;
    applicationData?: FertilizersManufacturingFLicenseApplication;
}) {
    const { data: session } = useSession();
    const accessToken = session?.accessToken ?? '';
    const { id } = useParams<{ id: string }>();
    const authHeader = `Bearer ${accessToken}`;
    const { showLoading, hideLoading } = useLoading();
    const handleApiError = useApiErrorHandler();

    const selectedSubcategories = applicationData?.formData?.fLicenseSubCategories ?? [];
    const hasOtherState = selectedSubcategories.some((subCategory) => subCategory.name === 'Other State mixtures of micronutrients');
    const hasNPKOrAP =
        selectedSubcategories.some((subCategory) => subCategory.name === 'NPK granulated mixture fertiliser') ||
        selectedSubcategories.some((subCategory) => subCategory.name === 'AP mixtures of micronutrients');

    const form = useForm({
        resolver: zodResolver(
            createRequiredDocsSchema(
                applicationData?.formData?.productWithOtherThanAP || [] as ProductDetails[],
                applicationData?.formData?.responsiblePerson?.length,
                applicationData?.formData?.chemistDetails?.length,
                (applicationData?.formData?.storageAddress?.length || 0) + 1,
                hasOtherState,
                hasNPKOrAP
            )
        ),
        mode: 'all',
    });

    const get_stategazette_map = () => {
        const stateCategoryMap: Record<string, string> = {
            'Assam State Grades': 'gazetteNotificationAssam',
            'Bihar State Grades': 'gazetteNotificationBihar',
            'Chhattisgarh State Grades': 'gazetteNotificationChhattisgarh',
            'Delhi State Grades': 'gazetteNotificationDelhi',
            'Gujarat State Grades': 'gazetteNotificationGujarat',
            'Haryana State Grades': 'gazetteNotificationHaryana',
            'Himachal Pradesh State Grades': 'gazetteNotificationHimachalPradesh',
            'Jharkhand State Grades': 'gazetteNotificationJharkhand',
            'Karnataka State Grades': 'gazetteNotificationKarnataka',
            'Maharashtra State Grades': 'gazetteNotificationMaharashtra',
            'Madhya Pradesh State Grades': 'gazetteNotificationMadhyaPradesh',
            'Orissa State Grades': 'gazetteNotificationOrissa',
            'Punjab State Grades': 'gazetteNotificationPunjab',
            'Rajasthan State Grades': 'gazetteNotificationRajasthan',
            'Tamil Nadu State Grades': 'gazetteNotificationTamilNadu',
            'Uttar Pradesh State Grades': 'gazetteNotificationUttarPradesh',
            'West Bengal State Grades': 'gazetteNotificationWestBengal',
        };
        return stateCategoryMap;
    };

    const getInitialDocs = (data?: FertilizersManufacturingFLicenseFormData): RequiredDocsForFLicense => {
        const stateMap = get_stategazette_map();
        const initial: any = {
            requestLetter: data?.requiredDocsForFLicense?.requestLetter ?? [],
            uploadFormD: data?.requiredDocsForFLicense?.uploadFormD ?? [],
            responsiblePerson: data?.requiredDocsForFLicense?.responsiblePerson ?? [],
            chemistPerson: data?.requiredDocsForFLicense?.chemistPerson ?? [],
            proofOfLeaseDeed: data?.requiredDocsForFLicense?.proofOfLeaseDeed ?? [],
            copyOfSSI: data?.requiredDocsForFLicense?.copyOfSSI ?? [],
            listofLabEquipment: data?.requiredDocsForFLicense?.listofLabEquipment ?? [],
            listOfProductsToBeManufactured: data?.requiredDocsForFLicense?.listOfProductsToBeManufactured ?? [],
            listOfSourceOfRawMaterial: hasNPKOrAP ? (data?.requiredDocsForFLicense?.listOfSourceOfRawMaterial ?? []) : [],
            chemistAppointment: data?.requiredDocsForFLicense?.chemistAppointment ?? [],
            aadharOfApplicant: data?.requiredDocsForFLicense?.aadharOfApplicant ?? [],
        };

        if (hasOtherState) {
            Object.keys(stateMap).forEach((state) => {
                const key = stateMap[state];
                initial[key] = data?.requiredDocsForFLicense?.[key as keyof RequiredDocsForFLicense] ?? [];
            });
        }

        return initial as RequiredDocsForFLicense;
    };

    const [uploadDocuments, setUploadDocuments] = useState<RequiredDocsForFLicense>(() =>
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
        fieldPrefix: 'requiredDocsForFLicense',
    });

    const onSubmit = (data: Partial<FertilizersManufacturingFLicenseFormData>) => {
        onNext(data);
    };

    const onError = (error: unknown) => {
        console.log('DOCUMENS', error);
    };

    useEffect(() => {
        console.log('applicationData in 8 step', applicationData)
        if (applicationData && applicationData.formData) {
            form.reset({
                requiredDocsForFLicense: {
                    ...applicationData.formData?.requiredDocsForFLicense,
                },
            });
        }
    }, [applicationData]);

    const [showUploadConfirm, setShowUploadConfirm] = useState(false);
    const [uploadConfirmResolver, setUploadConfirmResolver] = useState<((value: boolean) => void) | null>(null);

    const requiredDocsFields = useMemo(() => {
        const allDocs = ManufacturingFLicence[0].newManufacturingFLicence;
        const aadharDoc = allDocs.find(doc => doc.id === '28');

        let docs: typeof allDocs = [];

        docs = allDocs.filter(doc => Number(doc.id) <= 10);
        if (!hasNPKOrAP) {
            docs = docs.filter(doc => doc.key !== 'listOfSourceOfRawMaterial');
        }

        if (hasOtherState) {
            const otherProducts = applicationData?.formData?.productWithOtherThanAP || [];
            const selectedStates = otherProducts.map(product => product.category).filter(Boolean);
            const stateMap = get_stategazette_map();

            const relevantGazetteKeys = selectedStates
                .map(state => stateMap[state])
                .filter(Boolean);

            const gazetteDocs = allDocs.filter(doc => 
                Number(doc.id) >= 11 && 
                Number(doc.id) <= 27 && 
                relevantGazetteKeys.includes(doc.key)
            );

            docs = [...docs, ...gazetteDocs];
        }

        if (aadharDoc) {
            docs = [...docs, aadharDoc];
        }

        return docs;
    }, [applicationData, hasOtherState, hasNPKOrAP]);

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
                            {requiredDocsFields.map(({ key, text }) => {
                                let count;
                                if (key === 'responsiblePerson') {
                                    count = applicationData?.formData?.responsiblePerson?.length || 0;
                                } else if (key === 'chemistPerson') {
                                    count = applicationData?.formData?.chemistDetails?.length || 0;
                                }

                                const onBeforeFileSelect =
                                    key === 'uploadFormD' || key === 'responsiblePerson' || key === 'chemistPerson'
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
                                        name={`requiredDocsForFLicense.${key}` as keyof RequiredDocsForFLicense}
                                        label={key}
                                        text={text}
                                        singleFile={key === 'uploadFormD'}
                                        onFileUpload={(files) => handleFilesUpload(files, key as keyof RequiredDocsForFLicense)}
                                        onRemove={(doc) =>
                                            handleFilesRemove(
                                                doc,
                                                key as keyof RequiredDocsForFLicense,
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
