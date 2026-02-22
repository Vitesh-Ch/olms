import React, { useEffect, useState } from "react";
import { OlmsFileUpload } from "@/components/olmsFileUpload";
import { FormProvider, useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { ChevronRight, ChevronLeft } from "lucide-react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useSession } from "next-auth/react";
import { useParams } from "next/navigation";
import { PesticideManufactureReqDocs } from "@/sharedinterfaces/pesticides/manufacturing/PesticideManufactureReqDocs.interface";
import { useLoading } from "@/hooks/use-loading";
import { createDocumentHandlers } from "@/components/utils/document-utils";
import { useApiErrorHandler } from "@/components/utils/error-handles";
import { requiredDocsForPesticidesManufacturingSchema } from "@/sharedvalidation/pesticides-schemas";
import { Text } from "@/components/ui/typography";
import { PesticidesBothFormData } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesBothFormData.interface";
import { PesticidesBothApplication } from "@/sharedinterfaces/pesticides/manufacturing/pesticdesBothApplication.interface";
import { PesticidesFormulationsFormData } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesFormulationsFormData.interface";
import { PesticidesFormulationsApplication } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesFormulationsApplication.interface";
import { PesticidesTechnicalFormData } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesTechnicalFormData.interface";
import { PesticidesTechnicalApplication } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesTechnicalApplication.interface";
import { ManufactureLicenseSeqList } from "@/sharedinterfaces/checkList/pestcides/manufacture/newManufactureCheckList";

export function PesticidesStepNine({
  onNext,
  onPrevious,
  applicationData,
}: {
  onNext: (data: Partial<PesticidesBothFormData> | Partial<PesticidesFormulationsFormData> | Partial<PesticidesTechnicalFormData>) => void;
  onPrevious: () => void;
  applicationData?: PesticidesBothApplication | PesticidesFormulationsApplication | PesticidesTechnicalApplication;
}) {
  const { data: session } = useSession();
  const accessToken = session?.accessToken ?? "";
  const { id } = useParams<{ id: string }>();
  const authHeader = `Bearer ${accessToken}`;
  const { showLoading, hideLoading } = useLoading();
  const handleApiError = useApiErrorHandler();

  const form = useForm({
    resolver: zodResolver(requiredDocsForPesticidesManufacturingSchema),
    mode: "all",
  });

  const getInitialDocs = (
    data?: PesticidesBothFormData | PesticidesTechnicalFormData | PesticidesFormulationsFormData
  ): PesticideManufactureReqDocs => ({
    affidavit: data?.requiredDocs.affidavit ?? [],
    pcbConsentOrder: data?.requiredDocs.pcbConsentOrder ?? [],
    firmStatus: data?.requiredDocs.firmStatus ?? [],
    incoporationCertificate: data?.requiredDocs.incoporationCertificate ?? [],
    memorandumOfAssociation: data?.requiredDocs.memorandumOfAssociation ?? [],
    industriesCertificate: data?.requiredDocs.industriesCertificate ?? [],
    staffQualificationCert: data?.requiredDocs.staffQualificationCert ?? [],
    cibrcCertificate: data?.requiredDocs.cibrcCertificate ?? [],
    responsibleDaytoDayDocs: data?.requiredDocs.responsibleDaytoDayDocs ?? [],
    chemistBioData: data?.requiredDocs.chemistBioData ?? [],
    md_undertaking: data?.requiredDocs.md_undertaking ?? [],
    doctorLetter: data?.requiredDocs.doctorLetter ?? [],
  });

  const [uploadDocuments, setUploadDocuments] =
    useState<PesticideManufactureReqDocs>(() =>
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
    fieldPrefix: "requiredDocs",
  });

  const onSubmit = (data: Partial<PesticidesBothFormData> | Partial<PesticidesTechnicalFormData> | Partial<PesticidesFormulationsFormData>) => {
    onNext(data);
  };

  useEffect(() => {
    if (applicationData && applicationData.formData) {
      form.reset({
        requiredDocs: {
          ...applicationData.formData?.requiredDocs,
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
              {ManufactureLicenseSeqList[0].newManufactureLicense
                .map(({ key, text }) => (
                  <OlmsFileUpload
                    key={key}
                    control={form.control}
                    name={
                      `requiredDocs.${key}` as keyof PesticideManufactureReqDocs
                    }
                    label={key}
                    text={text}
                    onFileUpload={(files) =>
                      handleFilesUpload(
                        files,
                        key as keyof PesticideManufactureReqDocs
                      )
                    }
                    selectedFiles={
                      uploadDocuments[
                        key as keyof PesticideManufactureReqDocs
                      ]?.map((doc) => doc.name) || []
                    }
                    onRemove={(doc) =>
                      handleFilesRemove(
                        doc,
                        key as keyof PesticideManufactureReqDocs,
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
