import React, { useCallback, useEffect, useState } from "react";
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
import { RenewalDistrictDocs, SeedsRenewalApplication, SeedsRenewalFormData } from "@/sharedinterfaces/seeds/renewal/renewalAmendment";
import { Text } from "@/components/ui/typography";
import { PesticidesApplication, SeedsApplicationType } from "@/sharedinterfaces/seeds/seedsTypes";
import { PesticidesRenewalApplication, PesticidesRenewalFormData, RequiredDocsPesticidesRenewal } from "@/sharedinterfaces/pesticides/renewal/pesticidesRenewalApplication";

export default function PesticidesRenewalRequiredDocs({
  onNext,
  onPrevious,
  pesticidesRenewalData,
}: {
  onNext: (data: Partial<PesticidesRenewalApplication>) => void;
  onPrevious: () => void;
  pesticidesRenewalData: PesticidesApplication;
}) {
  const { data: session } = useSession();
  const accessToken = session?.accessToken ?? "";
  const searchParams = useSearchParams();
  const id = searchParams.get("id") || "";
  const authHeader = `Bearer ${accessToken}`;
  const { showLoading, hideLoading } = useLoading();
  const handleApiError = useApiErrorHandler();

  const documentsValidation = z.object({
    formData: z.object({
      requiredDocs: z.object({
        uploadFormAWithSignature: fileValidation().optional(),
        requestLetterFirm: fileValidation().optional(),
        originalSeedLicense: fileValidation().optional(),
        latestFormD: fileValidation().optional(),
        selfCertifiedNonConviction: fileValidation().optional(),
        bioDataPersonResponsible: fileValidation().optional(),
        nominationOfAuthorized: fileValidation().optional(),
        copyOfSelfDeclaration: fileValidation().optional(),
        proofOfOwnership: fileValidation().optional(),
        detailsOfProcessingFacility: fileValidation().optional(),
        seedProductionPlan: fileValidation().optional(),
        districtWiseMarketPlan: fileValidation().optional(),
        latestAuthenticCopies: fileValidation().optional(),
        inspectionReport: fileValidation().optional(),
        otherDocs: fileValidation().optional(),
      }),
    })
  });

  const form = useForm({
    resolver: zodResolver(documentsValidation),
    mode: "all",

  });

  
  const previousNextStep = useCallback(() => {
    onPrevious();
  }, [onPrevious]);

  const getInitialDocs = (data?: PesticidesRenewalFormData): RequiredDocsPesticidesRenewal => ({
    uploadFormAWithSignature: data?.requiredDocs?.uploadFormAWithSignature ?? [],
    requestLetterFirm: data?.requiredDocs?.requestLetterFirm ?? [],
    originalSeedLicense: data?.requiredDocs?.originalSeedLicense ?? [],
    latestFormD: data?.requiredDocs?.latestFormD ?? [],
    selfCertifiedNonConviction: data?.requiredDocs?.selfCertifiedNonConviction ?? [],
    bioDataPersonResponsible: data?.requiredDocs?.bioDataPersonResponsible ?? [],
    nominationOfAuthorized: data?.requiredDocs?.nominationOfAuthorized ?? [],
    copyOfSelfDeclaration: data?.requiredDocs?.copyOfSelfDeclaration ?? [],
    proofOfOwnership: data?.requiredDocs?.proofOfOwnership ?? [],
    detailsOfProcessingFacility: data?.requiredDocs?.detailsOfProcessingFacility ?? [],
    seedProductionPlan: data?.requiredDocs?.seedProductionPlan ?? [],
    districtWiseMarketPlan: data?.requiredDocs?.districtWiseMarketPlan ?? [],
    latestAuthenticCopies: data?.requiredDocs?.latestAuthenticCopies ?? [],
    inspectionReport: data?.requiredDocs?.inspectionReport ?? [],
    otherDocs: data?.requiredDocs?.otherDocs ?? [],
  });

  const [uploadDocuments, setUploadDocuments] = useState<RequiredDocsPesticidesRenewal>(() =>
    getInitialDocs(pesticidesRenewalData.formData)
  );

  const { handleFilesUpload, handleFilesRemove } = createDocumentHandlers<any>({
    form,
    setUploadDocuments,
    id,
    authHeader,
    showLoading,
    hideLoading,
    handleApiError,
    fieldPrefix: "formData.requiredDocs",
  });

  const onSubmit = (data: Partial<PesticidesRenewalApplication>) => {
    onNext(data);
  };

  useEffect(() => {
    if (pesticidesRenewalData && pesticidesRenewalData.formData) {
      form.reset({
        ...pesticidesRenewalData.renewalData,
        formData: {
            requiredDocs: {
            ...pesticidesRenewalData.renewalData?.formData?.requiredDocs,
          },
        }
      });
    }
    console.log("renewalApplicationData", pesticidesRenewalData);
  }, [pesticidesRenewalData, form]);

  const documentFields = [
    { key: "uploadFormAWithSignature", text: "Upload Form – C with Signature" },
    { key: "requestLetterFirm", text: "Request Letter of the Firm" },
    { key: "originalSeedLicense", text: "Original Seed License" },
    { key: "latestFormD", text: "Latest Form-D for the last one year" },
    { key: "selfCertifiedNonConviction", text: "Self certified latest Non Conviction Certificate stating that the applicant has not been convicted under the EC Act, 1955 or any order issued thereunder within three years preceding the date of application." },
    { key: "bioDataPersonResponsible", text: "Bio-data of person responsible for legal correspondence on a non-judicial stamp paper of not less than Rs.100/-" },
    { key: "nominationOfAuthorized", text: "Nomination of authorized signatory of person responsible for day-to-day administration on a non-judicial stamp paper of not less than Rs.100/-" },
    { key: "copyOfSelfDeclaration", text: "Copy of Self declaration of Proprietorship/ Partnership/ memorandum of articles of association/ if Registered Limited Company/ Registered Societies/ Cooperatives/ Federations → By laws are to be furnished." },
    { key: "proofOfOwnership", text: "Proof of Ownership/ Lease agreement if on a non-judicial stamp paper of not less than Rs.100/-" },
    { key: "detailsOfProcessingFacility", text: "Details of processing facility" },
    { key: "seedProductionPlan", text: "Details of Farmer wise, variety wise and district wise seed production plan" },
    { key: "districtWiseMarketPlan", text: "District wise Market plan." },
    { key: "latestAuthenticCopies", text: "Latest Authentic original scanned copies of Purchase bills for Notified Breeder seed/ Foundation seed for Notified Varieties." },
    { key: "inspectionReport", text: "Inspection report of Seed Inspector for office/ sale/ storage/processing/ packing premises." },
    { key: "otherDocs", text: "Other documents if any relevant to Clause 5 of SCO,1983." },
  ];
  

  return (
    <div>

      <div className="mb-20 mt-3">
        <FormProvider {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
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
                  name={`formData.requiredDocs.${key}` as keyof RequiredDocsPesticidesRenewal}
                  label={key}
                  text={text}
                  onFileUpload={(files) => handleFilesUpload(files, key as keyof RequiredDocsPesticidesRenewal)}
                  selectedFiles={uploadDocuments[key as keyof RequiredDocsPesticidesRenewal]?.map((doc) => doc.name) || []}
                  onRemove={(doc) => handleFilesRemove(doc, key as keyof RequiredDocsPesticidesRenewal,
                    id,
                    pesticidesRenewalData,
                  )}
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
                  background: "linear-gradient(207deg, #4BBA5C 0%, #008F83 100%)",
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