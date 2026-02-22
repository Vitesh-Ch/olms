import React, { useEffect, useState } from "react";
import { OlmsFileUpload } from "@/components/olmsFileUpload";
import { FormProvider, useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { ChevronRight, ChevronLeft } from "lucide-react";
import { zodResolver } from "@hookform/resolvers/zod";
import { OlmsCheckbox } from "@/components/olmsCheckbox";
import { useSession } from "next-auth/react";
import { useParams } from "next/navigation";
import { useLoading } from "@/hooks/use-loading";
import { createDocumentHandlers } from "@/components/utils/document-utils";
import { useApiErrorHandler } from "@/components/utils/error-handles";
import { requiredDocsForPesticidesManufacturingSchema, requiredDocsForPesticidesNocSchema } from "@/sharedvalidation/pesticides-schemas";
import { Text } from "@/components/ui/typography";
import { PesticidesNocFormBFormData } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesNocFormBFormData.interface";
import { PesticidesNocFormBApplication } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesNocFormBApplication.interface";
import { PesticidesNocFormBReqDocs } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesNocFormBReqDocs.interface";

export function NocStepFive({
  onNext,
  onPrevious,
  applicationData,
}: {
  onNext: (data: Partial<PesticidesNocFormBFormData>) => void;
  onPrevious: () => void;
  applicationData?: PesticidesNocFormBApplication;
}) {
  const { data: session } = useSession();
  const accessToken = session?.accessToken ?? "";
  const { id } = useParams<{ id: string }>();
  const authHeader = `Bearer ${accessToken}`;
  const { showLoading, hideLoading } = useLoading();
  const handleApiError = useApiErrorHandler();

  const form = useForm({
    resolver: zodResolver(requiredDocsForPesticidesNocSchema),
    mode: "all",
  });

  const getInitialDocs = (
    data?: PesticidesNocFormBFormData
  ): PesticidesNocFormBReqDocs => ({
    appliedPersonLicenseCopy:
      data?.nocRequiredDocs.appliedPersonLicenseCopy ?? [],
    premisesProviderLicenseCopy:
      data?.nocRequiredDocs.premisesProviderLicenseCopy ?? [],
    leaveAgreement: data?.nocRequiredDocs.leaveAgreement ?? [],
    cibrcCertificate: data?.nocRequiredDocs.cibrcCertificate ?? [],
  });

  const [uploadDocuments, setUploadDocuments] =
    useState<PesticidesNocFormBReqDocs>(() =>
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
    fieldPrefix: "nocRequiredDocs",
  });

  const onSubmit = (data: Partial<PesticidesNocFormBFormData>) => {
    onNext(data);
  };

  useEffect(() => {
    if (applicationData && applicationData.formData) {
      form.reset({
        nocRequiredDocs: {
          ...applicationData.formData?.nocRequiredDocs,
        },
      });
    }
  }, [applicationData]);

  const NocCheckList = [
    {
      text: "Copy of Manufacturing License of the Provider",
      key: "appliedPersonLicenseCopy",
    },
    {
      text: "Copy of Manufacturing License of Customer/Receiver",
      key: "premisesProviderLicenseCopy",
    },
    {
      text: "Leave and License agreement between Customer and Receiver",
      key: "leaveAgreement",
    },
    {
      text: "Registration Certificates of the products. (Receiver)",
      key: "cibrcCertificate",
    },
  ];
const handleError = (error: any) =>{
console.log(error,"dgjfhsgfjdgs")
}
  return (
    <div>
      <div className="mb-20 mt-7">
        <FormProvider {...form}>
          <form onSubmit={form.handleSubmit(onSubmit,handleError)}>
            <Text className="text-2xl font-semibold text-olms-primary-dark-blue my-4">
              List of the Required Documents{" "}
              <span className="text-olms-secondary-red">*</span>
            </Text>
            <div className="grid gap-x-20 gap-y-6">
              {NocCheckList.map(({ key, text }) => (
                <OlmsFileUpload
                  key={key}
                  control={form.control}
                  name={
                    `nocRequiredDocs.${key}` as keyof PesticidesNocFormBReqDocs
                  }
                  label={key}
                  text={text}
                  onFileUpload={(files) =>
                    handleFilesUpload(
                      files,
                      key as keyof PesticidesNocFormBReqDocs
                    )
                  }
                  selectedFiles={
                    uploadDocuments[
                      key as keyof PesticidesNocFormBReqDocs
                    ]?.map((doc) => doc.name) || []
                  }
                  onRemove={(doc) =>
                    handleFilesRemove(
                      doc,
                      key as keyof PesticidesNocFormBReqDocs,
                      id,
                      applicationData as any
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
