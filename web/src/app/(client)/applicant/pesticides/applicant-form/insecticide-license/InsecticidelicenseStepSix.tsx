import { OlmsFileUpload } from '@/components/olmsFileUpload';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/typography';
import { createDocumentHandlers } from '@/components/utils/document-utils';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { useLoading } from '@/hooks/use-loading';
import { InsecticideApplication } from '@/sharedinterfaces/pesticides/insecticide/insecticideApplication.interface';
import { InsecticideFormData } from '@/sharedinterfaces/pesticides/insecticide/insecticideFormData.interface';
import { InsecticideRequiredDocs } from '@/sharedinterfaces/pesticides/insecticide/insecticideRequiredDocs.interface';
import { zodResolver } from '@hookform/resolvers/zod';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useSession } from 'next-auth/react';
import { useParams } from 'next/navigation';
import { useState, useEffect } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { z } from 'zod';
import { insecticideRequiredDocsList } from '@/sharedinterfaces/checkList/pestcides/insecticide/InsecticideRequiredDocs';
import { fileValidation } from '@/sharedvalidation/validation-schema';
import { insecticideRequiredDocsSchema } from '@/sharedvalidation/pesticides-schemas';

export function InsecticidelicenseStepSix({
    onNext,
    onPrevious,
    applicationData,
}: {
    onNext: (data: Partial<InsecticideFormData>) => void;
    onPrevious: () => void;
    applicationData?: InsecticideApplication;
}) {
    const { data: session } = useSession();
    const accessToken = session?.accessToken ?? '';
    const { id } = useParams<{ id: string }>();
    const authHeader = `Bearer ${accessToken}`;
    const { showLoading, hideLoading } = useLoading();
    const handleApiError = useApiErrorHandler();

    const form = useForm({
        resolver: zodResolver(insecticideRequiredDocsSchema),
        mode: 'all',
    });
    const allowedDocKeys: (keyof InsecticideRequiredDocs)[] = [
        'requestLetter',
        'rentalAgreementOfSalePoint',
        'rentalAgreementOfGodown',  
        'gst',
        'aadharAndPan',
        'responsibleQualification',
        'responsiblePersonLegalAction',
        'technicalPersonAadhar',
        'appointmentLetter',
        'technicalPersonWillingLetter',
    ];
    const getInitialDocs = (data?: InsecticideFormData): InsecticideRequiredDocs => ({
      requestLetter: data?.insecticideRequiredDocs?.requestLetter ?? [],
      rentalAgreementOfSalePoint: data?.insecticideRequiredDocs?.rentalAgreementOfSalePoint ?? [],
      rentalAgreementOfGodown: data?.insecticideRequiredDocs?.rentalAgreementOfGodown ?? [],
      gst: data?.insecticideRequiredDocs?.gst ?? [],
      aadharAndPan: data?.insecticideRequiredDocs?.aadharAndPan ?? [],
      responsibleQualification: data?.insecticideRequiredDocs?.responsibleQualification ?? [],
      responsiblePersonLegalAction: data?.insecticideRequiredDocs?.responsiblePersonLegalAction ?? [],
      technicalPersonAadhar: data?.insecticideRequiredDocs?.technicalPersonAadhar ?? [],
      appointmentLetter: data?.insecticideRequiredDocs?.appointmentLetter ?? [],
      technicalPersonWillingLetter: data?.insecticideRequiredDocs?.technicalPersonWillingLetter ?? [],
  });
  

    const [uploadDocuments, setUploadDocuments] = useState<InsecticideRequiredDocs>(() =>
        getInitialDocs(applicationData?.formData)
    );

    const { handleSubmit, reset, control, formState, watch, trigger } = form;

    const { handleFilesUpload, handleFilesRemove } = createDocumentHandlers<any>({
        form,
        setUploadDocuments,
        id,
        authHeader,
        showLoading,
        hideLoading,
        handleApiError,
        fieldPrefix: 'insecticideRequiredDocs',
    });

    const handlePrevious = () => {
        onPrevious();
    };

    const onSubmit = (data: Partial<InsecticideFormData>) => {
        onNext(data);
    };

    useEffect(() => {
        if (applicationData && applicationData.formData) {
            form.reset({
                insecticideRequiredDocs: {
                    ...applicationData.formData?.insecticideRequiredDocs,
                },
            });
        }
    }, [applicationData]);

    const onErrors = (errors: unknown) => {
        console.log('errors', errors);
    }

    return (
        <div>
            <div className="mb-20 mt-7">
                <FormProvider {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit, onErrors)}>
                        <Text className="text-2xl font-semibold text-olms-primary-dark-blue my-4">
                            List of the Required Documents <span className="text-olms-secondary-red">*</span>
                        </Text>

                        <div className="grid gap-x-20 gap-y-6">
                            <div className="grid gap-x-20 gap-y-6">
                                {insecticideRequiredDocsList[0].insecticidesDocsList
                                    .filter(({ key }) => allowedDocKeys.includes(key as keyof InsecticideRequiredDocs))
                                    .map(({ key, text }) => (
                                        <OlmsFileUpload
                                            key={key}
                                            control={form.control}
                                            name={`insecticideRequiredDocs.${key}` as const}
                                            label={key}
                                            text={text}
                                            onFileUpload={(files) =>
                                                handleFilesUpload(files, key as keyof InsecticideRequiredDocs)
                                            }
                                            selectedFiles={
                                                uploadDocuments[key as keyof InsecticideRequiredDocs]?.map((doc) => doc.name) ||
                                                []
                                            }
                                            onRemove={(doc) =>
                                                handleFilesRemove(
                                                    doc,
                                                    key as keyof InsecticideRequiredDocs,
                                                    id,
                                                    applicationData as any
                                                )
                                            }
                                        />
                                    ))}
                            </div>
                        </div>

                        <div className="flex justify-between mb-52 items-center">
                            <Button
                                onClick={handlePrevious}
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
}
