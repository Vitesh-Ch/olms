import React, { useEffect, useMemo, useState } from "react";
import { OlmsFileUpload } from "@/components/olmsFileUpload";
import { FormProvider, useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { ChevronRight, ChevronLeft } from "lucide-react";
import { fileValidation } from "@/sharedvalidation/validation-schema";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { OlmsCheckbox } from "@/components/olmsCheckbox";
import { SeedsDistrictFormData } from "@/sharedinterfaces/seeds/district/seedsDistrictFormData";
import { SeedsDistrictApplication } from "@/sharedinterfaces/seeds/district/seedsDistrictApplication.interface";
import { useSession } from "next-auth/react";
import { useParams } from "next/navigation";
import { RequiredDocumentsForDistrict } from "@/sharedinterfaces/document/requiredDocuments.interface";
import { useLoading } from "@/hooks/use-loading";
import { createDocumentHandlers } from "@/components/utils/document-utils";
import { useApiErrorHandler } from "@/components/utils/error-handles";
import { ResponsiblePersonType } from "@/sharedutilities/enum/responsiblePersonType";

export function StepSevenDistrict({
  onNext,
  onPrevious,
  applicationData,
}: {
  onNext: (data: Partial<SeedsDistrictFormData>) => void;
  onPrevious: () => void;
  applicationData: SeedsDistrictApplication;
}) {
  const { data: session } = useSession();
  const accessToken = session?.accessToken ?? "";
  const { id } = useParams<{ id: string }>();
  const authHeader = `Bearer ${accessToken}`;
  const { showLoading, hideLoading } = useLoading();
  const handleApiError = useApiErrorHandler();

  const documentsValidation = (isBoth: boolean) => z.object({
    requiredDocuments: z.object({
      uploadSignedFormA: fileValidation(),
      requestLetter: fileValidation(),
      proofOfOwnership: fileValidation(),
      legalCorrespondenceBioData: fileValidation(isBoth),
      dayToDayAdminBio: fileValidation(isBoth),
      bothBioData: fileValidation(isBoth ? false : true),
      selfDeclaration: fileValidation(),
      rentalSaleStorage: fileValidation(),
      otherDocs: fileValidation(true),
    }),
  });

  const isBoth = applicationData.formData?.responsiblePersons?.some(person => person.responsibleFor === ResponsiblePersonType.BOTH);

  const form = useForm({
    resolver: zodResolver(documentsValidation(isBoth)),
    mode: "all",
  });

  type RequiredDocsFieldPaths = keyof RequiredDocumentsForDistrict;

  const fieldToEnumMap: Record<RequiredDocsFieldPaths, string> = {
    requestLetter: 'Request Letter of the Firm',
    uploadSignedFormA: 'Upload Signed Form-A',
    legalCorrespondenceBioData: 'Bio-data of person responsible for legal correspondence (i) on a non-judicial stamp paper of not less than Rs.100/- with notary bearing the responsibility of the compliance to terms & conditions of the license (ii) With age, residential address, AADHAAR No., phone No etc. ',
    dayToDayAdminBio: 'Nomination of authorized signatory of person responsible for day-to-day administration (i) on a non-judicial stamp paper of not less than Rs.100/- with notary bearing the responsibility of the compliance to terms & conditions of the license (ii) with age, residential address, AADHAAR No., phone No. etc.',
    selfDeclaration: 'In case of (i) Proprietorship firm- Self declaration (ii) Partnership firm- Partnership deed (iii) Private/Private Ltd -Memorandum of articles of association registered under companies Act (iv) Registered societies/Cooperatives/Federations Bye laws are to be furnished.',
    rentalSaleStorage: 'In case of rental premises of Sale/ Storage - Lease agreement on a non-judicial stamp paper of not less than Rs.100/- duly furnishing (i) Purpose and period of lease, (ii) Schedule of property (iii) Lessee and Lessor signatures. ',
    proofOfOwnership: 'Supporting tax receipts/ proof of owner ship of owner or lessor for Sale/ Storage is to be furnished.',
    otherDocs: 'Other documents if any relevant to Clause 5 of SCO,1983 (Optional)',
    bothBioData: 'Bio-data of person responsible for legal correspondence and day-to-day administration (i) on a non-judicial stamp paper of not less than Rs.100/- with notary bearing the responsibility of the compliance to terms & conditions of the license (ii) With age, residential address, AADHAAR No., phone No etc.',
  };

  const documentFields: RequiredDocsFieldPaths[] = useMemo(() => {
    return isBoth ? [
  "requestLetter",
  "uploadSignedFormA",
  "bothBioData",
  "selfDeclaration",
  "rentalSaleStorage",
  "proofOfOwnership",
  "otherDocs",
] : [
  "requestLetter",
  "uploadSignedFormA",
  "legalCorrespondenceBioData",
  "dayToDayAdminBio",
  "selfDeclaration",
  "rentalSaleStorage",
  "proofOfOwnership",
  "otherDocs"
]
  }, [isBoth]);

  const getInitialDocs = (
    data?: SeedsDistrictFormData
  ): RequiredDocumentsForDistrict => ({
    uploadSignedFormA: data?.requiredDocuments.uploadSignedFormA ?? [],
    requestLetter: data?.requiredDocuments.requestLetter ?? [],
    proofOfOwnership: data?.requiredDocuments.proofOfOwnership ?? [],
    legalCorrespondenceBioData:
      data?.requiredDocuments.legalCorrespondenceBioData ?? [],
    dayToDayAdminBio: data?.requiredDocuments.dayToDayAdminBio ?? [],
    bothBioData: data?.requiredDocuments.bothBioData ?? [],
    selfDeclaration: data?.requiredDocuments.selfDeclaration ?? [],
    otherDocs: data?.requiredDocuments.otherDocs ?? [],
    rentalSaleStorage: data?.requiredDocuments?.rentalSaleStorage ?? [],
  });

  const [uploadDocuments, setUploadDocuments] =
    useState<RequiredDocumentsForDistrict>(() =>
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
    fieldPrefix: "requiredDocuments",
  });

  const onSubmit = (data: Partial<SeedsDistrictFormData>) => {
    console.log(data, "data in six step");
    onNext(data);
  };

  useEffect(() => {
    if (applicationData && applicationData.formData) {
      form.reset({
        requiredDocuments: {
          ...applicationData.formData?.requiredDocuments,
        },
      });
    }
  }, [applicationData]);

  return (
    <div>
      <div className="mb-20 mt-7">
        <FormProvider {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <div className="grid gap-x-20 gap-y-6">
              {documentFields.map((field) => (
                <OlmsFileUpload
                  key={field}
                  control={form.control}
                  name={
                    `requiredDocuments.${field}` as keyof RequiredDocumentsForDistrict
                  }
                  label={field}
                  text={fieldToEnumMap[field]}
                  onFileUpload={(files) =>
                    handleFilesUpload(
                      files,
                      field as keyof RequiredDocumentsForDistrict
                    )
                  }
                  selectedFiles={
                    uploadDocuments[
                      field as keyof RequiredDocumentsForDistrict
                    ]?.map((doc) => doc.name) || []
                  }
                  onRemove={(doc) =>
                    handleFilesRemove(
                      doc,
                      field as keyof RequiredDocumentsForDistrict,
                      id,
                      applicationData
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
