import { OlmsFileUpload } from "@/components/olmsFileUpload";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/typography";
import { createDocumentHandlers } from "@/components/utils/document-utils";
import { useApiErrorHandler } from "@/components/utils/error-handles";
import { useLoading } from "@/hooks/use-loading";
import { NonFumigationLicenseChecklist } from "@/sharedinterfaces/checkList/pestcides/nonFumigation/NonFumigationLicenseChecklist";
import { NonFumigationRequiredDocs } from "@/sharedinterfaces/pesticides/commericalNonFumigation/nonFumigationRequiredDocs.interface";
import { fileValidation } from "@/sharedvalidation/validation-schema";
import { NonFumigationApplication } from "@/sharedinterfaces/pesticides/commericalNonFumigation/nonFumigationApplication.interface";
import { NonFumigationFormData } from "@/sharedinterfaces/pesticides/commericalNonFumigation/nonFumigationFormData.interface";
import { zodResolver } from "@hookform/resolvers/zod";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useSession } from "next-auth/react";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { z } from "zod";


export const requiredDocsNonFumignationLicenseSchema = z.object({
  nonFumigationRequiredDocs: z.object({
    requestLetter: fileValidation(),
    leaseAgreement: fileValidation(),
    additionalGodownAgreement: fileValidation().optional(),
    copyOfGST: fileValidation(),
    panAadhaarCard: fileValidation(),
    // Affidavit: fileValidation(),
    // routeMap: fileValidation(),
    // trainingCertificate: fileValidation(),
    // biodataQualification: fileValidation(),
    // authorizationLetter: fileValidation(),
    // pestControlAffidavit: fileValidation(),
    // leaseAgreement: fileValidation(),
    // personResponsibleAffidavit: fileValidation(),
    // safetyStatement: fileValidation(),
    principalCertificates: fileValidation(),
    // existingStock: fileValidation(),
    otherStateLicenses: fileValidation(),
    // feeParticulars: fileValidation(),
    declaration: fileValidation(),
    // formII: fileValidation(),
  }),
});

export function NonFumigationLicenseStepSix({
  onNext,
  onPrevious,
  applicationData,
}: {
  onNext: (data: Partial<NonFumigationFormData>) => void;
  onPrevious: () => void;
  applicationData?: NonFumigationApplication;
}) {
  const { data: session } = useSession();
  const accessToken = session?.accessToken ?? "";
  const { id } = useParams<{ id: string }>();
  const authHeader = `Bearer ${accessToken}`;
  const { showLoading, hideLoading } = useLoading();
  const handleApiError = useApiErrorHandler();


  const form = useForm({
    resolver: zodResolver(requiredDocsNonFumignationLicenseSchema),
    mode: "all",
  });

  const getInitialDocs = (
    data?: NonFumigationFormData
  ): NonFumigationRequiredDocs => ({
    requestLetter: data?.nonFumigationRequiredDocs?.requestLetter ?? [],
    leaseAgreement:
      data?.nonFumigationRequiredDocs?.leaseAgreement ?? [],
    copyOfGST: data?.nonFumigationRequiredDocs?.copyOfGST ?? [],
    panAadhaarCard: data?.nonFumigationRequiredDocs?.panAadhaarCard ?? [],
    additionalGodownAgreement: data?.nonFumigationRequiredDocs?.additionalGodownAgreement ?? [],
    // routeMap: data?.nonFumigationRequiredDocs?.routeMap ?? [],
    // trainingCertificate:
    //   data?.nonFumigationRequiredDocs?.trainingCertificate ?? [],
    // biodataQualification:
    //   data?.nonFumigationRequiredDocs?.biodataQualification ?? [],
    // authorizationLetter:
    //   data?.nonFumigationRequiredDocs?.authorizationLetter ?? [],
    // pestControlAffidavit:
    //   data?.nonFumigationRequiredDocs?.pestControlAffidavit ?? [],
    // leaseAgreement: data?.nonFumigationRequiredDocs?.leaseAgreement ?? [],
    // personResponsibleAffidavit:
      // data?.nonFumigationRequiredDocs?.personResponsibleAffidavit ?? [],
    // safetyStatement: data?.nonFumigationRequiredDocs?.safetyStatement ?? [],
    principalCertificates:
      data?.nonFumigationRequiredDocs?.principalCertificates ?? [],
    // existingStock: data?.nonFumigationRequiredDocs?.existingStock ?? [],
    otherStateLicenses:
      data?.nonFumigationRequiredDocs?.otherStateLicenses ?? [],
    // feeParticulars: data?.nonFumigationRequiredDocs?.feeParticulars ?? [],
    declaration: data?.nonFumigationRequiredDocs?.declaration ?? [],
    // formII: data?.nonFumigationRequiredDocs?.formII ?? [],
  });

  const [uploadDocuments, setUploadDocuments] =
    useState<NonFumigationRequiredDocs>(() =>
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
    fieldPrefix: "nonFumigationRequiredDocs",
  });
  const handlePrevious = () => {
    console.log("PREVIOUS", applicationData);
    onPrevious();
  };

  const onSubmit = (data: Partial<NonFumigationFormData>) => {
    console.log("DATA", data);
    onNext(data);
  };

  const onError = (error: unknown) => {
    console.log("DOCUMENTS", error);
  };

  useEffect(() => {
    if (applicationData && applicationData.formData) {
      form.reset({
        nonFumigationRequiredDocs:
          getInitialDocs(applicationData?.formData),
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
              {NonFumigationLicenseChecklist[0].householdLicenseList.map(
                ({ key, text }) => (
                  <OlmsFileUpload
                    key={key}
                    control={form.control}
                    name={
                      `nonFumigationRequiredDocs.${key}` as keyof NonFumigationRequiredDocs
                    }
                    label={key}
                    text={text}
                    onFileUpload={(files) =>
                      handleFilesUpload(
                        files,
                        key as keyof NonFumigationRequiredDocs
                      )
                    }
                    selectedFiles={
                      uploadDocuments[
                        key as keyof NonFumigationRequiredDocs
                      ]?.map((doc) => doc.name) || []
                    }
                    onRemove={(doc) =>
                      handleFilesRemove(
                        doc,
                        key as keyof NonFumigationRequiredDocs,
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
                onClick={handlePrevious}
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
