import React, { useEffect, useState, useMemo } from "react";
import { OlmsFileUpload } from "@/components/olmsFileUpload";
import { FormProvider, useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { ChevronRight, ChevronLeft } from "lucide-react";
import { fileValidation } from "@/sharedvalidation/validation-schema";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { OlmsCheckbox } from "@/components/olmsCheckbox";
import { SeedsStateNonNotifiedFormData } from "@/sharedinterfaces/seeds/state/seedsStateNonNotifiedFormData";
import { SeedsStateNonNotifiedApplication } from "@/sharedinterfaces/seeds/state/seedsStateNonNotifiedApplication";
import { RequiredDocumentsForNonNotified } from "@/sharedinterfaces/document/requiredDocuments.interface";
import { useLoading } from "@/hooks/use-loading";
import { useSession } from "next-auth/react";
import { useParams } from "next/navigation";
import { createDocumentHandlers } from "@/components/utils/document-utils";
import { useApiErrorHandler } from "@/components/utils/error-handles";
import { Text } from "@/components/ui/typography";
import { ResponsiblePersonType } from "@/sharedutilities/enum/responsiblePersonType";

export function StepFormSevenStateNonNotified({
  onNext,
  onPrevious,
  applicationData,
}: {
  onNext: (data: Partial<SeedsStateNonNotifiedFormData>) => void;
  onPrevious: () => void;
  applicationData: SeedsStateNonNotifiedApplication;
}) {
  const { data: session } = useSession();
  const accessToken = session?.accessToken;
  const authHeader = `Bearer ${accessToken}`;
  const { showLoading, hideLoading } = useLoading();
  const { id } = useParams<{ id: string }>();

  const documentsValidation = (isBoth: boolean) => z.object({
    nonNotifiedRequiredDocuments: z.object({
      uploadSignedFormA: fileValidation(),
      requestLetter: fileValidation(),
      proofOfOwnership: fileValidation(),
      legalCorrespondenceBioData: fileValidation(isBoth),
      dayToDayAdminBio: fileValidation(isBoth),
      bothBioData: fileValidation(isBoth ? false : true),
      selfDeclaration: fileValidation(),
      copyOfPlantRegistration: fileValidation(),
      processingFacility: fileValidation(),
      detailsOfFarmer: fileValidation(),
      detailsOfMarketPlan: fileValidation(),
      latestNotifiedBreeder: fileValidation(),
      otherDocs: fileValidation(true).optional(),
    }),
  });

  const isBoth = applicationData.formData?.responsiblePersons?.some(
    (person) => person.responsibleFor === ResponsiblePersonType.BOTH
  );

  const form = useForm({
    resolver: zodResolver(documentsValidation(isBoth)),
    mode: "all",
  });

  type RequiredDocsFieldPaths = Exclude<keyof RequiredDocumentsForNonNotified, 'inspectionReport'>;

  const fieldToEnumMap: Record<RequiredDocsFieldPaths, string> = {
    requestLetter: 'Request Letter of the Firm',
    uploadSignedFormA: 'Upload Signed Form-A',
    legalCorrespondenceBioData:
    'Bio-data of person responsible for legal correspondence (i) on a non-judicial stamp paper of not less than Rs.100/- with notary bearing the responsibility of the compliance to terms & conditions of the license (ii) With age, residential address, AADHAAR No., phone No etc.',
    bothBioData: 'Bio-data of person responsible for legal correspondence and day-to-day administration (i) on a non-judicial stamp paper of not less than Rs.100/- with notary bearing the responsibility of the compliance to terms & conditions of the license (ii) With age, residential address, AADHAAR No., phone No etc. ',
    dayToDayAdminBio:
    'Nomination of authorized signatory of person responsible for day-to-day administration (i) on a non-judicial stamp paper of not less than Rs.100/- with notary bearing the responsibility of the compliance to terms & conditions of the license, (ii) with age, residential address, AADHAAR No., phone No. etc. ',
    selfDeclaration:
    'In case of (i) Proprietorship firm- Self declaration (ii) Partnership firm- Partnership deed (iii) Private/Private Ltd -Memorandum of articles of association registered under companies Act (iv) Registered societies/Cooperatives/Federations Bye laws are to be furnished.',
    copyOfPlantRegistration: 'In case of rental premises of Sale/ Storage/ Processing & Packing Units - Lease agreement on a non-judicial stamp paper of not less than Rs.100/- duly furnishing Purpose and period of lease, (ii) Schedule of property (iii) Lessee and Lessor signatures. ',
    proofOfOwnership: 'Supporting tax receipts/ proof of owner ship of owner or lessor for Sale/ Storage/ Processing & Packing Units is to be furnished.',
    processingFacility: 'Details of processing facilities- (i) Details of machinery available, (ii) Crops that can be processed, (iii) Capacity of unit (iv) Certificate of APSSCA/SSCA (v) Electricity service connection particulars (vi)Lease agreement and the list of firms to whom the custom processing extended by the Lessor (in case of custom processing) etc.',
    latestNotifiedBreeder: 'Latest Authentic original scanned copies of Purchase bills for Notified Breeder seed/Foundation seed/Parental lines duly mentioning the (i) Class of seed (ii) Label No.s/Tag No.s/Lot No.s (iii) date, Signature & stamp of SAU/ARS/ICAR/Govt Seed Supplying Agencies like AP Seeds, APOILFED, NSC etc.',
    detailsOfFarmer: 'Details of Farmer wise, variety wise seed production plan.',
    detailsOfMarketPlan: 'District wise Market plan.',
    otherDocs: 'Other documents if any relevant to Clause 5 of SCO,1983(Optional)',
  };

  const documentFields: RequiredDocsFieldPaths[] = useMemo(() => {
    return isBoth
      ? [
        'requestLetter',
        'uploadSignedFormA',
        'bothBioData',
        'selfDeclaration',
        'copyOfPlantRegistration',
        'proofOfOwnership',
        'processingFacility',
        'latestNotifiedBreeder',
        'detailsOfFarmer',
        'detailsOfMarketPlan',
        'otherDocs',
      ]
      : [
        'requestLetter',
        'uploadSignedFormA',
        'legalCorrespondenceBioData',
        'dayToDayAdminBio',
        'selfDeclaration',
        'copyOfPlantRegistration',
        'proofOfOwnership',
        'processingFacility',
        'latestNotifiedBreeder',
        'detailsOfFarmer',
        'detailsOfMarketPlan',
        'otherDocs',
      ];
  }, [isBoth]);

  const onSubmit = (data: Partial<SeedsStateNonNotifiedFormData>) => {
    onNext(data);
  };

  const previousNextStep = () => {
    onPrevious();
  };

  useEffect(() => {
    if (applicationData && applicationData.formData) {
      form.reset({
        nonNotifiedRequiredDocuments: {
          ...applicationData.formData?.nonNotifiedRequiredDocuments,
        },
      });
    }
  }, [applicationData]);

  const getInitialDocs = (
    data?: SeedsStateNonNotifiedFormData
  ): RequiredDocumentsForNonNotified => ({
    uploadSignedFormA:
      data?.nonNotifiedRequiredDocuments.uploadSignedFormA ?? [],
    requestLetter: data?.nonNotifiedRequiredDocuments.requestLetter ?? [],
    proofOfOwnership: data?.nonNotifiedRequiredDocuments.proofOfOwnership ?? [],
    legalCorrespondenceBioData:
      data?.nonNotifiedRequiredDocuments.legalCorrespondenceBioData ?? [],
    dayToDayAdminBio: data?.nonNotifiedRequiredDocuments.dayToDayAdminBio ?? [],
    bothBioData: data?.nonNotifiedRequiredDocuments.bothBioData ?? [],
    selfDeclaration: data?.nonNotifiedRequiredDocuments.selfDeclaration ?? [],
    otherDocs: data?.nonNotifiedRequiredDocuments.otherDocs ?? [],
    copyOfPlantRegistration:
      data?.nonNotifiedRequiredDocuments.copyOfPlantRegistration ?? [],
    processingFacility:
      data?.nonNotifiedRequiredDocuments.processingFacility ?? [],
    detailsOfFarmer: data?.nonNotifiedRequiredDocuments.detailsOfFarmer ?? [],
    detailsOfMarketPlan:
      data?.nonNotifiedRequiredDocuments.detailsOfMarketPlan ?? [],
      latestNotifiedBreeder: data?.nonNotifiedRequiredDocuments?.latestNotifiedBreeder ?? []
  });

  const handleApiError = useApiErrorHandler();
  const [uploadDocuments, setUploadDocuments] =
    useState<RequiredDocumentsForNonNotified>(() =>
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
    fieldPrefix: "nonNotifiedRequiredDocuments",
  });

  return (
    <div>
      <div className="mb-20 mt-7">
        <FormProvider {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
          <div>
              <Text className="mb-7 text-2xl font-semibold text-olms-primary-dark-blue">
                List of the Required Documents{" "}
                <span className="text-olms-secondary-red">*</span>
              </Text>
            </div>
            <div className="grid grid-cols-1 gap-x-20 gap-y-6">
              {documentFields.map((field) => (
                <OlmsFileUpload
                  key={field}
                  control={form.control}
                  name={
                    `nonNotifiedRequiredDocuments.${field}` as keyof RequiredDocumentsForNonNotified
                  }
                  label={field}
                  text={fieldToEnumMap[field]}
                  onFileUpload={(files) =>
                    handleFilesUpload(
                      files,
                      field as keyof RequiredDocumentsForNonNotified
                    )
                  }
                  selectedFiles={
                    uploadDocuments[
                      field as keyof RequiredDocumentsForNonNotified
                    ]?.map((doc) => doc.name) || []
                  }
                  onRemove={(doc) =>
                    handleFilesRemove(
                      doc,
                      field as keyof RequiredDocumentsForNonNotified,
                      id,
                      applicationData
                    )
                  }
                />
              ))}
            </div>

            <div className="flex justify-end mb-52 items-center">
              <Button
                onClick={previousNextStep}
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
                <span className="flex-grow text-center">Finish</span>
                <ChevronRight style={{ width: "30px", height: "30px" }} />
              </Button>
            </div>
          </form>
        </FormProvider>
      </div>
    </div>
  );
}
