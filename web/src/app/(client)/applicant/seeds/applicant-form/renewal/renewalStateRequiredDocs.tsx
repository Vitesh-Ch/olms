import React, { useEffect, useState } from "react";
import { OlmsFileUpload } from "@/components/olmsFileUpload";
import { FormProvider, useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { ChevronRight, ChevronLeft } from "lucide-react";
import { fileValidation } from "@/sharedvalidation/validation-schema";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useSession } from "next-auth/react";
import { useParams, useSearchParams } from "next/navigation";
import { useLoading } from "@/hooks/use-loading";
import { createDocumentHandlers } from "@/components/utils/document-utils";
import { useApiErrorHandler } from "@/components/utils/error-handles";
import { SeedsRenewalApplication, SeedsRenewalFormData, StateRenewalDocs } from "@/sharedinterfaces/seeds/renewal/renewalAmendment";
import { Text } from "@/components/ui/typography";
import { SeedsApplicationType } from "@/sharedinterfaces/seeds/seedsTypes";

export default function StateRenewalRequiredDocs({
  onNext,
  onPrevious,
  renewalApplicationData,
}: {
  onNext: (data: Partial<SeedsRenewalApplication>) => void;
  onPrevious: () => void;
  renewalApplicationData: SeedsApplicationType;
}) {
  const { data: session } = useSession();
  const accessToken = session?.accessToken ?? "";
  const searchParams = useSearchParams();
  const id = searchParams.get("id") || "";
  const authHeader = `Bearer ${accessToken}`;
  const { showLoading, hideLoading } = useLoading();
  const handleApiError = useApiErrorHandler();

  const stateRenewalDocsValidation = z.object({
    formData: z.object({
      requiredDocsForState: z.object({
        requestLetterOfTheFirm: fileValidation(),
        formC: fileValidation(),
        originalSeedLicense: fileValidation(),
        seedSales: fileValidation(),
        nonConvictionCertificate: fileValidation(),
        rentalPremises: fileValidation(),
        proofOfOwnership: fileValidation(),
        validRandDCertificate: fileValidation(),
        RandDFacilities: fileValidation(),
        validLeaseAgreement: fileValidation(),
        otherDocs: fileValidation().optional(),
      }),
    }),
  });

  const form = useForm({
    resolver: zodResolver(stateRenewalDocsValidation),
    mode: "all",
  });

  const getInitialDocs = (data?: SeedsRenewalFormData): StateRenewalDocs => ({
    requestLetterOfTheFirm:
      data?.requiredDocsForState?.requestLetterOfTheFirm ?? [],
    // applicationInFormC: data?.requiredDocsForState?.applicationInFormC ?? [],
    originalSeedLicense: data?.requiredDocsForState?.originalSeedLicense ?? [],
    formC: data?.requiredDocsForState?.formC ?? [],
    seedSales: data?.requiredDocsForState?.seedSales ?? [],
    nonConvictionCertificate:
      data?.requiredDocsForState?.nonConvictionCertificate ?? [],
    rentalPremises:
      data?.requiredDocsForState?.rentalPremises ?? [],
    validRandDCertificate:
      data?.requiredDocsForState?.validRandDCertificate ?? [],
    RandDFacilities: data?.requiredDocsForState?.RandDFacilities ?? [],
    proofOfOwnership:
      data?.requiredDocsForState?.proofOfOwnership ?? [],
    validLeaseAgreement:
      data?.requiredDocsForState?.validLeaseAgreement ?? [],
    otherDocs: data?.requiredDocsForState?.otherDocs ?? [],
  });

  const [uploadDocuments, setUploadDocuments] = useState<StateRenewalDocs>(() =>
    getInitialDocs(renewalApplicationData?.formData as SeedsRenewalFormData)
  );

  const { handleFilesUpload, handleFilesRemove } = createDocumentHandlers<any>({
    form,
    setUploadDocuments,
    id,
    authHeader,
    showLoading,
    hideLoading,
    handleApiError,
    fieldPrefix: "formData.requiredDocsForState",
  });

  const onSubmit = (data: Partial<SeedsRenewalApplication>) => {
    onNext(data);
  };

  useEffect(() => {
    if (renewalApplicationData && renewalApplicationData.formData) {
      form.reset({
        ...renewalApplicationData.renewalData,
        formData: {
          requiredDocsForState: {
            ...renewalApplicationData.renewalData?.formData.requiredDocsForState,
          },
        }
      });
     }
  }, [renewalApplicationData, form]);

  const documentFields = [
    // { key: "applicationInFormC", text: "Upload signed Form-C" },
    { key: "requestLetterOfTheFirm", text: "Request Letter of the Firm" },
    { key: "formC", text: "Form-C (Duly signed by person to whom license issued.)" },
    { key: "originalSeedLicense", text: "Original Seed License (Do not upload Photostat copy)" },
    { key : "seedSales", text: "Seed sales particulars for 3 years."},
    {
      key: "nonConvictionCertificate",
      text: "Self certified latest Non Conviction Certificate stating that the applicant has not been convicted under the EC Act, 1955 or any order issued thereunder within three years preceding the date of application. ",
    },
    {
      key: "rentalPremises",
      text: "In case of rental premises of Sale/ Storage/ Processing & Packing Units - Lease agreement on a non-judicial stamp paper of not less than Rs.100/- duly furnishing (i) Purpose and period of lease, (ii) Schedule of property (iii) Lessee and Lessor signatures.",
    },
    {
      key: "proofOfOwnership",
      text: "Supporting tax receipts/ proof of owner ship of owner or lessor for Sale/ Storage/ Processing & Packing Units is to be furnished. "
    },

    {
      key: "validRandDCertificate",
      text: "Valid R&D Certificate - DSIR certificate (In House recognition of R&D Unit) or Certificate issued by IIHR in case of Horticulture crops. ",
    },
    {
      key: "RandDFacilities",
      text: "R & D facilities available duly mentioning all the particulars of the Breeder of the firm. ",
    },
    {
      key: "validLeaseAgreement",
      text: "Valid Lease agreement/ sale deed of R&D Farm on a non-judicial stamp paper of not less than Rs100/- with (i) extent of farm land (minimum-5 Acres (ii) lease period - 3 years (minimum) (iii) Source of irrigation. ",
    }, 
    {
      key: "otherDocs",
      text: "Other Documents Relevant to Clause 5 of SCO, 1983 (if any)",
    },
  ];
 
  const onError = (error: unknown) => {
    console.log("shagjsaf", error)
  }
  return (
    <div>
      <div className="mb-20 mt-7">
        <FormProvider {...form}>
          <form onSubmit={form.handleSubmit(onSubmit, onError)}>
            <div>
              <Text className="mb-7 text-2xl font-semibold text-olms-primary-dark-blue">
                List of the Required Documents{" "}
                <span className="text-olms-secondary-red">*</span>
              </Text>
            </div>
            <div className="grid gap-x-20 gap-y-6">
              {documentFields.map(({ key, text }) => (
                <OlmsFileUpload
                  key={key}
                  control={form.control}
                  name={`formData.requiredDocsForState.${key}` as keyof StateRenewalDocs}
                  label={key}
                  text={text}
                  onFileUpload={(files) =>
                    handleFilesUpload(files, key as keyof StateRenewalDocs)
                  }
                  selectedFiles={
                    uploadDocuments[key as keyof StateRenewalDocs]?.map(
                      (doc: any) => doc.name
                    ) || []
                  }
                  onRemove={(doc) =>
                    handleFilesRemove(doc, key as keyof StateRenewalDocs,
                      id,
                      renewalApplicationData
                    )
                  }
                />
              ))}
            </div>

            <div className="flex justify-end mb-52 items-center">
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
