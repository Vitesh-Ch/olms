import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { pesticideMarketingOtherAPOrCoMarketingReqDocsSchema } from '@/sharedvalidation/pesticides-schemas';
import { Button } from '@/components/ui/button';
import { OlmsCheckbox } from '@/components/olmsCheckbox';
import { OlmsFileUpload } from '@/components/olmsFileUpload';
import { useEffect, useState } from 'react';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { createDocumentHandlers } from '@/components/utils/document-utils';
import { useLoading } from '@/hooks/use-loading';
import { useSession } from 'next-auth/react';
import { useParams } from 'next/navigation';
import { NewMarketingOtherThanAPDocList } from '@/sharedinterfaces/checkList/pestcides/marketing/newMarketingOtherThanAPList';
import { NonApPesticidesMarketingOwnProductsApplication } from '@/sharedinterfaces/pesticides/marketing/own-products-non-AP/nonApPesticidesMarketingOwnProductsApplication.interface';
import { NonApPesticidesMarketingOwnProductsFormData } from '@/sharedinterfaces/pesticides/marketing/own-products-non-AP/nonApPesticidesMarketingOwnProductsFormData.interface';
import { NonApPesticidesMarketingRequiredDocs } from '@/sharedinterfaces/pesticides/marketing/own-products-non-AP/nonApPesticidesMarketingRequriedDocs.interface';
import { NewMarketingOwnAPDocList } from '@/sharedinterfaces/checkList/pestcides/marketing/newMarketingOwnAPList';

export function PesticidesMarketingOtherAPStepSeven({
    onPrevious,
    onNext,
    selectedType,
    applicationData,
}: {
    onNext: (data: Partial<NonApPesticidesMarketingOwnProductsFormData>) => void;
    onPrevious: () => void;
    selectedType: string;
    applicationData: NonApPesticidesMarketingOwnProductsApplication;
}) {
    const { data: session } = useSession();
    const accessToken = session?.accessToken ?? '';
    const { id } = useParams<{ id: string }>();
    const authHeader = `Bearer ${accessToken}`;
    const { showLoading, hideLoading } = useLoading();
    const handleApiError = useApiErrorHandler();

    const form = useForm({
        resolver: zodResolver(pesticideMarketingOtherAPOrCoMarketingReqDocsSchema),
        mode: 'all',
    });

    const onSubmit = (data: Partial<NonApPesticidesMarketingOwnProductsFormData>) => {
        onNext(data);
    };

    const previousNextStep = () => {
        onPrevious();
    };

    useEffect(() => {
        if (applicationData && applicationData.formData) {
            form.reset({
                otherApRequiredDocs: applicationData?.formData?.otherApRequiredDocs,
            });
        }
    }, [applicationData]);

    const getInitialDocs = (data?: NonApPesticidesMarketingOwnProductsFormData): NonApPesticidesMarketingRequiredDocs => ({
        requestLetter: data?.otherApRequiredDocs?.requestLetter || [],
        formIII: data?.otherApRequiredDocs?.formIII || [],
        affidavit: data?.otherApRequiredDocs?.affidavit || [],
        undertakingDocs: data?.otherApRequiredDocs?.undertakingDocs || [],
        resolutionCopy: data?.otherApRequiredDocs?.resolutionCopy || [],
        responsiblePersonDocs: data?.otherApRequiredDocs?.responsiblePersonDocs || [],
        authorizedPersonDocs: data?.otherApRequiredDocs?.authorizedPersonDocs || [],
        nonOffenceCertificate: data?.otherApRequiredDocs?.nonOffenceCertificate || [],
        qualityPerformanceCertificate: data?.otherApRequiredDocs?.qualityPerformanceCertificate || [],

        leaflets: data?.otherApRequiredDocs?.leaflets || [],
        addressOfOffice: data?.otherApRequiredDocs?.addressOfOffice || [],
        declaration: data?.otherApRequiredDocs?.declaration || [],
        districtLicense: data?.otherApRequiredDocs?.districtLicense || [],
        productRegistrationCertificate: data?.otherApRequiredDocs?.productRegistrationCertificate,
    });

    const [uploadDocuments, setUploadDocuments] = useState<NonApPesticidesMarketingRequiredDocs>(() =>
        getInitialDocs(applicationData.formData)
    );

    const { handleFilesUpload, handleFilesRemove } = createDocumentHandlers<any>({
        form,
        setUploadDocuments,
        id,
        authHeader,
        showLoading,
        hideLoading,
        handleApiError,
        fieldPrefix: 'otherApRequiredDocs',
    });
    const onErrors = (error) => {
        console.log(error, 'error');
    };
    return (
        <div>
            <div className="mb-20 mt-7">
                <FormProvider {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit, onErrors)}>
                        <div className="grid gap-x-20 gap-y-6">
                            {NewMarketingOwnAPDocList[0].newMarketingOwnAPLicense.map(({ key, text }, index) => (
                                <OlmsFileUpload
                                    key={`${key}-${index}`}
                                    control={form.control}
                                    name={`otherApRequiredDocs.${key}` as keyof NonApPesticidesMarketingRequiredDocs}
                                    label={key}
                                    text={text}
                                    onFileUpload={(files) =>
                                        handleFilesUpload(files, key as keyof NonApPesticidesMarketingRequiredDocs)
                                    }
                                    selectedFiles={
                                        uploadDocuments[key as keyof NonApPesticidesMarketingRequiredDocs]?.map(
                                            (doc: { name: any }) => doc.name
                                        ) || []
                                    }
                                    onRemove={(doc) =>
                                        handleFilesRemove(
                                            doc,
                                            key as keyof NonApPesticidesMarketingRequiredDocs,
                                            id,
                                            applicationData
                                        )
                                    }
                                />
                            ))}
                        </div>

                        <div className="flex justify-between mb-52 items-center">
                            <Button
                                onClick={previousNextStep}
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
