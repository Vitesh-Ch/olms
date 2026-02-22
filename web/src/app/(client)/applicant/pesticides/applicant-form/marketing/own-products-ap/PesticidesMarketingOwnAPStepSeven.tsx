import { ApPesticideMarketingOwnProductsApplication } from "@/sharedinterfaces/pesticides/marketing/own-products-AP/ApPesticideMarketingOwnProductsApplication.interface";
import { ApPesticideMarketingOwnProductsFormData } from "@/sharedinterfaces/pesticides/marketing/own-products-AP/ApPesticideMarketingOwnProductsFormData.interface";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { pesticideMarketingOwnAPReqDocsSchema } from "@/sharedvalidation/pesticides-schemas";
import { Button } from "@/components/ui/button";
import { OlmsCheckbox } from "@/components/olmsCheckbox";
import { OlmsFileUpload } from "@/components/olmsFileUpload";
import { ApPesticideMarketingRequiredDocs } from "@/sharedinterfaces/pesticides/marketing/own-products-AP/ApPesticideMarketingRequiredDocs.interface";
import { useEffect, useState } from "react";
import { useApiErrorHandler } from "@/components/utils/error-handles";
import { createDocumentHandlers } from "@/components/utils/document-utils";
import { useLoading } from "@/hooks/use-loading";
import { useSession } from "next-auth/react";
import { useParams } from "next/navigation";
import { NewMarketingOwnAPDocList } from "@/sharedinterfaces/checkList/pestcides/marketing/newMarketingOwnAPList"
export function PesticidesMarketingOwnAPStepSeven({
    onPrevious,
    onNext,
    selectedType,
    applicationData
}: {
    onNext: (data: Partial<ApPesticideMarketingOwnProductsFormData>) => void;
    onPrevious: () => void;
    selectedType: string;
    applicationData: ApPesticideMarketingOwnProductsApplication
}) {
    const { data: session } = useSession();
    const accessToken = session?.accessToken ?? "";
    const { id } = useParams<{ id: string }>();
    const authHeader = `Bearer ${accessToken}`;
    const { showLoading, hideLoading } = useLoading();
    const handleApiError = useApiErrorHandler();

    const form = useForm({
        resolver: zodResolver(pesticideMarketingOwnAPReqDocsSchema),
        mode: "all",
    });

    const onSubmit = (data: Partial<ApPesticideMarketingOwnProductsFormData>) => {
        onNext(data);
    };

    const previousNextStep = () => {
        onPrevious();
    };
    
    useEffect(() => {
        if (applicationData && applicationData.formData) {
          form.reset({
            apRequiredDocs: 
          applicationData?.formData?.apRequiredDocs,
            
          });
        }
      }, [applicationData]);

      const getInitialDocs = (
        data?: ApPesticideMarketingOwnProductsFormData
    ): ApPesticideMarketingRequiredDocs => ({
        requestLetter: data?.apRequiredDocs.requestLetter || [],
        formIII: data?.apRequiredDocs.formIII || [],
        affidavit:
            data?.apRequiredDocs.affidavit || [],
        undertakingDocs: data?.apRequiredDocs.undertakingDocs || [],
        resolutionCopy: data?.apRequiredDocs.resolutionCopy || [],
        responsiblePersonDocs: data?.apRequiredDocs.responsiblePersonDocs || [],
        authorizedPersonDocs:
            data?.apRequiredDocs.authorizedPersonDocs || [],
        nonOffenceCertificate: data?.apRequiredDocs.nonOffenceCertificate || [],
        productRegistrationCertificate: data?.apRequiredDocs?.productRegistrationCertificate || [],
        qualityPerformanceCertificate:
            data?.apRequiredDocs.qualityPerformanceCertificate || [],
        leaflets:
            data?.apRequiredDocs.leaflets || [],
        addressOfOffice:
            data?.apRequiredDocs.addressOfOffice || [],
        declaration:
            data?.apRequiredDocs.declaration || [],
        copiesOfPCs:
            data?.apRequiredDocs.copiesOfPCs || [],
        districtLicense: data?.apRequiredDocs.districtLicense || [],
        otherDocs: data?.apRequiredDocs.otherDocs || [],
    });


    const [uploadDocuments, setUploadDocuments] =
        useState<ApPesticideMarketingRequiredDocs>(() =>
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
        fieldPrefix: "apRequiredDocs",
    });

    const onerror = (errors:any ) => {
        console.log('errros UUUUUUUUUUU',errors)
    }

    return (
        <div>
            <div className="mb-20 mt-7">
                <FormProvider {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit, onerror)}>
                        <div className="grid gap-x-20 gap-y-6">
                            {NewMarketingOwnAPDocList[0].newMarketingOwnAPLicense.map(({ key, text }) => (
                                <OlmsFileUpload
                                    key={key}
                                    control={form.control}
                                    name={
                                        `apRequiredDocs.${key}` as keyof ApPesticideMarketingRequiredDocs
                                    }
                                    label={key}
                                    text={text}
                                    onFileUpload={(files) =>
                                        handleFilesUpload(
                                            files,
                                            key as keyof ApPesticideMarketingRequiredDocs
                                        )
                                    }
                                    selectedFiles={
                                        uploadDocuments[
                                            key as keyof ApPesticideMarketingRequiredDocs
                                        ]?.map((doc) => doc.name) ||  []
                                    }
                                    onRemove={(doc) =>
                                        handleFilesRemove(
                                            doc,
                                            key as keyof ApPesticideMarketingRequiredDocs,
                                            id,
                                            applicationData,
                                        )
                                    }
                                />
                            ))}
                        </div>


                        <div className="flex justify-between mb-52 items-center">
                            <Button
                                onClick={onPrevious}
                                type="button"
                                className="w-48 h-14 mr-5 mt-7 text-olms-primary-green bg-olms-primary-white text-xl py-5 px-4 rounded-md hover:opacity-90 focus:outline-none border-2 rounded-lg border-olms-primary-green flex justify-between items-center"
                            >
                                <ChevronLeft style={{ width: "30px", height: "30px" }} />
                                <span className="flex-grow text-center">Prev</span>
                            </Button>

                            <Button
                                type="submit"
                                className="w-48 h-14 bg-olms-linear-gradient mt-7 text-white text-xl py-4 px-4 rounded-md hover:opacity-90 focus:outline-none"
                                style={{
                                    background:
                                        "linear-gradient(207deg, #4BBA5C 0%, #008F83 100%)",
                                }}
                            >
                                <span className="flex-grow text-center">Next</span>
                                <ChevronRight style={{ width: "30px", height: "30px" }} />
                            </Button>
                        </div>
                    </form>
                </FormProvider>
            </div>
        </div>
    );
}