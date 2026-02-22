import React, { useEffect, useState } from "react";
import { OlmsFileUpload } from "@/components/olmsFileUpload";
import { FormProvider, useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { ChevronRight, ChevronLeft } from "lucide-react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useSession } from "next-auth/react";
import { useParams } from "next/navigation";
import { useLoading } from "@/hooks/use-loading";
import { createDocumentHandlers } from "@/components/utils/document-utils";
import { useApiErrorHandler } from "@/components/utils/error-handles";
import { requiredDocsForPesticidesLeaveLicenseSchema } from "@/sharedvalidation/pesticides-schemas";
import { Text } from "@/components/ui/typography";
import { PesticidesLeaveLicenseFormData } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesLeaveLicenseFormData.interface";
import { PesticidesLeaveLicenseApplcation } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesLeaveLicenseApplcation.interface";
import { PesticidesLeaveLicenseReqDocs } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesLeaveLicenseReqDocs.interface";
import { leaveLicenseCheckList } from "@/sharedinterfaces/checkList/pestcides/manufacture/leaveLicenseCheckList";

export function LeaveLicenseStepSeven({
    onNext,
    onPrevious,
    applicationData,
}: {
    onNext: (data: Partial<PesticidesLeaveLicenseFormData>) => void;
    onPrevious: () => void;
    applicationData?: PesticidesLeaveLicenseApplcation;
}) {
    const { data: session } = useSession();
    const accessToken = session?.accessToken ?? "";
    const { id } = useParams<{ id: string }>();
    const authHeader = `Bearer ${accessToken}`;
    const { showLoading, hideLoading } = useLoading();
    const handleApiError = useApiErrorHandler();

    const form = useForm({
        resolver: zodResolver(requiredDocsForPesticidesLeaveLicenseSchema),
        mode: "all",
    });

    const getInitialDocs = (
        data?: PesticidesLeaveLicenseFormData
    ): PesticidesLeaveLicenseReqDocs => ({
        chemistQualification: data?.leaveLicenseRequiredDocs.chemistQualification ?? [],
        manufacturingLicense: data?.leaveLicenseRequiredDocs.manufacturingLicense ?? [],
        affidavit: data?.leaveLicenseRequiredDocs.affidavit ?? [],
        md_undertaking: data?.leaveLicenseRequiredDocs.md_undertaking ?? [],
        leaveLicenseAgreement: data?.leaveLicenseRequiredDocs.leaveLicenseAgreement ?? [],
        cibrcCertificate: data?.leaveLicenseRequiredDocs.cibrcCertificate ?? [],
        doctorLetter: data?.leaveLicenseRequiredDocs.doctorLetter ?? [],
        udyamCertificate: data?.leaveLicenseRequiredDocs.udyamCertificate ?? [],
        formFour: data?.leaveLicenseRequiredDocs?.formFour ?? [],
        chemistBioData: data?.leaveLicenseRequiredDocs.chemistBioData ?? [],
        daytoDayAdministrator: data?.leaveLicenseRequiredDocs.daytoDayAdministrator ?? [],
        memorandumAssociation: data?.leaveLicenseRequiredDocs.memorandumAssociation ?? [],
        industriesCertificate: data?.leaveLicenseRequiredDocs.industriesCertificate ?? [],
        pcb: data?.leaveLicenseRequiredDocs.pcb ?? []
    });

    const [uploadDocuments, setUploadDocuments] =
        useState<PesticidesLeaveLicenseReqDocs>(() =>
            getInitialDocs(applicationData?.formData)
        );

    const { handleFilesUpload, handleFilesRemove } = createDocumentHandlers<any>({
        form,
        setUploadDocuments,
        id,
        authHeader,
        showLoading,
        hideLoading,
        handleApiError,
        fieldPrefix: "leaveLicenseRequiredDocs",
    });

    const onSubmit = (data: Partial<PesticidesLeaveLicenseFormData>) => {
        onNext(data);
    };

    useEffect(() => {
        if (applicationData && applicationData.formData) {
            form.reset({
                leaveLicenseRequiredDocs: {
                    ...applicationData.formData?.leaveLicenseRequiredDocs,
                },
            });
        }
    }, [applicationData]);

    

    return (
        <div>
            <div className="mb-20 mt-7">
                <FormProvider {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)}>
                        <Text className="text-2xl font-semibold text-olms-primary-dark-blue my-4">
                            List of the Required Documents <span className="text-olms-secondary-red">*</span>
                        </Text>

                        <div className="grid gap-x-20 gap-y-6">
                            {leaveLicenseCheckList[0]?.items
                                .map(({ key, text }) => (
                                    <OlmsFileUpload
                                        key={key}
                                        control={form.control}
                                        name={
                                            `leaveLicenseRequiredDocs.${key}` as keyof PesticidesLeaveLicenseReqDocs
                                        }
                                        label={key}
                                        text={text}
                                        onFileUpload={(files) =>
                                            handleFilesUpload(
                                                files,
                                                key as keyof PesticidesLeaveLicenseReqDocs
                                            )
                                        }
                                        selectedFiles={
                                            uploadDocuments[
                                                key as keyof PesticidesLeaveLicenseReqDocs
                                            ]?.map((doc) => doc.name) || []
                                        }
                                        onRemove={(doc) =>
                                            handleFilesRemove(
                                                doc,
                                                key as keyof PesticidesLeaveLicenseReqDocs,
                                                id,
                                                applicationData as any,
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
