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
import { requiredDocsForBioPesticidesSchema, requiredDocsForPesticidesManufacturingSchema } from "@/sharedvalidation/pesticides-schemas";
import { Text } from "@/components/ui/typography";
import { BioPesticidesFormData } from "@/sharedinterfaces/pesticides/bioPesticides/bioPesticidesFormData.interface";
import { BioPesticidesApplication } from "@/sharedinterfaces/pesticides/bioPesticides/bioPesticidesApplication.interface";
import { BioPesticidesReqDocs } from "@/sharedinterfaces/pesticides/bioPesticides/bioPesticidesReqDocs.interface";
import { BioPesticidesCheckList } from "@/sharedinterfaces/checkList/pestcides/bioPesticides/BioPesticidesCheckList";

export function BioPesticideStep10({
  onNext,
  onPrevious,
  applicationData,
}: {
  onNext: (data: Partial<BioPesticidesFormData>) => void;
  onPrevious: () => void;
  applicationData?: BioPesticidesApplication;
}) {
  const { data: session } = useSession();
  const accessToken = session?.accessToken ?? "";
  const { id } = useParams<{ id: string }>();
  const authHeader = `Bearer ${accessToken}`;
  const { showLoading, hideLoading } = useLoading();
  const handleApiError = useApiErrorHandler();

  const form = useForm({
    resolver: zodResolver(requiredDocsForBioPesticidesSchema),
    mode: "all",
  });

  const allowedBioDocKeys: (keyof BioPesticidesReqDocs)[] = [
    'chemistAffidavit',
    'md_undertaking',
    'expertStaff',
    'bioDtaChemist',
    'responsibleDaytoDayDocs',
    'statusOfFirm',
    'notarized',
    'doctorLetter',
    'udyam',
    'rule4',
    'microbialStatement',
    'botanicalStatement',
    'baculovirusesStatement',
  ];

  const getInitialDocs = (
    data?: BioPesticidesFormData
  ): BioPesticidesReqDocs => ({
    chemistAffidavit: data?.bioRequiredDocs?.chemistAffidavit ?? [],
    md_undertaking: data?.bioRequiredDocs?.md_undertaking ?? [],
    expertStaff: data?.bioRequiredDocs?.expertStaff ?? [],
    bioDtaChemist: data?.bioRequiredDocs?.bioDtaChemist ?? [],
    responsibleDaytoDayDocs: data?.bioRequiredDocs?.responsibleDaytoDayDocs ?? [],
    statusOfFirm: data?.bioRequiredDocs?.statusOfFirm ?? [],
    notarized: data?.bioRequiredDocs?.notarized ?? [],
    doctorLetter: data?.bioRequiredDocs?.doctorLetter ?? [],
    udyam: data?.bioRequiredDocs?.udyam ?? [],
    rule4: data?.bioRequiredDocs?.rule4 ?? [],
    microbialStatement: data?.bioRequiredDocs?.microbialStatement ?? [],
    botanicalStatement: data?.bioRequiredDocs?.botanicalStatement ?? [],
    baculovirusesStatement: data?.bioRequiredDocs?.baculovirusesStatement ?? [],
  });


  const [uploadDocuments, setUploadDocuments] = useState<BioPesticidesReqDocs>(
    () => getInitialDocs(applicationData?.formData)
  );

  const { handleFilesUpload, handleFilesRemove } = createDocumentHandlers<any>({
    form,
    setUploadDocuments,
    id,
    authHeader,
    showLoading,
    hideLoading,
    handleApiError,
    fieldPrefix: "bioRequiredDocs",
  });

  const onSubmit = (data: Partial<BioPesticidesFormData>) => {
    onNext(data);
  };

  const onError = (error: unknown) => {
    console.log("DOCUMENS", error)
  };

  useEffect(() => {
    if (applicationData && applicationData.formData) {
      form.reset({
        bioRequiredDocs: {
          ...applicationData.formData?.bioRequiredDocs,
        },
      });
    }
  }, [applicationData]);

  return (
    <div>
      <div className="mb-20 mt-7">
        <FormProvider {...form}>
          <form onSubmit={form.handleSubmit(onSubmit, onError)}>
            <Text className="text-2xl font-semibold text-olms-primary-dark-blue my-4">
              List of the Required Documents{" "}
              <span className="text-olms-secondary-red">*</span>
            </Text>
            <div className="grid gap-x-20 gap-y-6">
              {BioPesticidesCheckList[0].bioPesticidesList
                .filter(({ key }) =>
                  allowedBioDocKeys.includes(key as keyof BioPesticidesReqDocs)
                )
                .map(({ key, text }) => (
                  <OlmsFileUpload
                    key={key}
                    control={form.control}
                    name={
                      `bioRequiredDocs.${key}` as keyof BioPesticidesReqDocs
                    }
                    label={key}
                    text={text}
                    onFileUpload={(files) =>
                      handleFilesUpload(
                        files,
                        key as keyof BioPesticidesReqDocs
                      )
                    }
                    selectedFiles={
                      uploadDocuments[key as keyof BioPesticidesReqDocs]?.map(
                        (doc) => doc.name
                      ) || []
                    }
                    onRemove={(doc) =>
                      handleFilesRemove(
                        doc,
                        key as keyof BioPesticidesReqDocs,
                        id,
                        applicationData as any
                      )
                    }
                  />
                )
                )}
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
