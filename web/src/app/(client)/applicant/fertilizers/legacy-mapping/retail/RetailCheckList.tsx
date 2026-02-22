import React, { useEffect, useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { ChevronRight, ChevronLeft } from 'lucide-react';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { useLoading } from '@/hooks/use-loading';
import { createDocumentHandlers } from '@/components/utils/document-utils';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { Document } from '@/sharedinterfaces/document/document.interface';
import { Text } from '@/components/ui/typography';
import { LegacyFertilizerDetails } from '@/sharedinterfaces/legacy/legacy.interface';
import { FertilizersRetailRequiredDocs } from '@/sharedinterfaces/fertilizers/retail/fertilizersRetailRequiredDocs.interface';
import { FertilizersRetailFormData } from '@/sharedinterfaces/fertilizers/retail/fertilizersRetailFormData.interface';
import { LegacyStatus } from '@/sharedinterfaces/staff/staff.interface';
import { CommonDialog } from '../../applicant-form/CommonDialog';
import { FertilizerFileUpload } from '@/components/utils/fertilizerFileUpload';
import { documentsValidationRetail } from '@/sharedvalidation/schemas';

export function RetailCheckList({
    onNext,
    onPrevious,
    applicationData,
}: {
    onNext: (data: Partial<FertilizersRetailFormData>) => void;
    onPrevious: () => void;
    applicationData: LegacyFertilizerDetails;
}) {
    const { data: session } = useSession();
    const accessToken = session?.accessToken ?? '';
    const { id } = useParams<{ id: string }>();
    const authHeader = `Bearer ${accessToken}`;
    const { showLoading, hideLoading } = useLoading();
    const handleApiError = useApiErrorHandler();

    const form = useForm({
        resolver: zodResolver(documentsValidationRetail(applicationData.formData?.responsiblePerson?.length)),
        mode: 'all',
    });

    const {
        formState: { isValid },
    } = form;

    const getInitialDocs = (data?: FertilizersRetailFormData): FertilizersRetailRequiredDocs => ({
        responsiblePerson: data?.fertilizersRetailRequiredDocs?.responsiblePerson ?? [],
        existingFormA2: data?.fertilizersRetailRequiredDocs?.existingFormA2 ?? [],
    });

    const [uploadDocuments, setUploadDocuments] = useState<FertilizersRetailRequiredDocs>(() =>
        getInitialDocs(applicationData.formData as FertilizersRetailFormData)
    );

    const { handleFilesUpload, handleFilesRemove } = createDocumentHandlers<any>({
        form,
        setUploadDocuments,
        id,
        authHeader,
        showLoading,
        hideLoading,
        handleApiError,
        fieldPrefix: 'fertilizersRetailRequiredDocs',
    });

    const onSubmit = (data: Partial<FertilizersRetailFormData>) => {
        onNext(data);
    };

    const onError = (error: unknown) => {
        console.log('DOCUMENS', error);
    };

    useEffect(() => {
        if (applicationData && applicationData.formData) {
            form.reset({
                fertilizersRetailRequiredDocs: {
                    ...(applicationData.formData as FertilizersRetailFormData)?.fertilizersRetailRequiredDocs,
                },
            });
        }
    }, [applicationData]);

    const documentFields = [
        { key: 'existingFormA2', text: 'Upload existing form A2' },
        { key: 'responsiblePerson', text: 'Upload responsible person.' },
    ];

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
                        <div>
                            <Text className="mb-7 text-2xl font-semibold text-olms-primary-dark-blue">
                                List of the Required Documents <span className="text-olms-secondary-red">*</span>
                            </Text>
                            <Text className="text-sm font-semibold text-olms-primary-dark-blue my-4">
                                You can upload multiple files in each field (up to 10 MB per file)
                            </Text>
                        </div>
                        <div className="grid gap-x-20 gap-y-6">
                            {documentFields.map(({ key, text }) => {
                                let count;
                                if (key === 'responsiblePerson') {
                                    count = applicationData?.formData?.responsiblePerson?.length;
                                }

                                const onBeforeFileSelect =
                                    key === 'existingFormA2' || key === 'responsiblePerson'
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
                                        name={`fertilizersRetailRequiredDocs.${key}` as keyof FertilizersRetailRequiredDocs}
                                        label={key}
                                        text={text}
                                        onFileUpload={(files) =>
                                            handleFilesUpload(files, key as keyof FertilizersRetailRequiredDocs)
                                        }
                                        selectedFiles={
                                            uploadDocuments[key as keyof FertilizersRetailRequiredDocs]?.map((doc) => doc.name) ||
                                            []
                                        }
                                        onRemove={(doc) =>
                                            handleFilesRemove(
                                                doc,
                                                key as keyof FertilizersRetailRequiredDocs,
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

                        <div className="flex justify-end mb-52 items-center">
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
                                <span className="flex-grow text-center">Finish</span>
                                <ChevronRight style={{ width: '30px', height: '30px' }} />
                            </Button>
                        </div>
                    </form>
                </FormProvider>
            </div>
        </div>
    );
}
