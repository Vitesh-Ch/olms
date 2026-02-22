import React, { useEffect, useState, useMemo } from "react";
import { OlmsFileUpload } from "@/components/olmsFileUpload";
import { FormProvider, useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { ChevronRight, ChevronLeft } from "lucide-react";
import { fileValidation } from "@/sharedvalidation/validation-schema";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { SeedsStateBothFormData } from "@/sharedinterfaces/seeds/state/both/seedsStateBothFormData.interface";
import { SeedsStateBothApplication } from "@/sharedinterfaces/seeds/state/both/seedsStateBothApplication.interface";
import { RequiredDocumentsForBoth } from "@/sharedinterfaces/document/requiredDocuments.interface";
import { useLoading } from "@/hooks/use-loading";
import { useSession } from "next-auth/react";
import { useParams } from "next/navigation";
import { createDocumentHandlers } from "@/components/utils/document-utils";
import { useApiErrorHandler } from "@/components/utils/error-handles";
import { Document } from "@/sharedinterfaces/document/document.interface";
import { Text } from "@/components/ui/typography";
import { ResponsiblePersonType } from "@/sharedutilities/enum/responsiblePersonType";

export function StepFormSevenStateBoth({
  onNext,
  onPrevious,
  applicationData,
}: {
  onNext: (data: Partial<SeedsStateBothFormData>) => void;
  onPrevious: () => void;
  applicationData: SeedsStateBothApplication;
}) {
  const { data: session } = useSession();
  const accessToken = session?.accessToken ?? "";
  const { id } = useParams<{ id: string }>();
  const authHeader = `Bearer ${accessToken}`;
  const { showLoading, hideLoading } = useLoading();
  const handleApiError = useApiErrorHandler();

  const documentsValidation = (isBoth: boolean) => z.object({
    requiredDocumenetsForBoth: z.object({
      uploadSignedFormA: fileValidation(),
      requestLetter: fileValidation(),
      proofOfOwnership: fileValidation(),
      legalCorrespondenceBioData: fileValidation(isBoth),
      dayToDayAdminBio: fileValidation(isBoth),
      bothBioData: fileValidation(isBoth ? false : true),
      selfDeclaration: fileValidation(),
      otherDocs: fileValidation(true),
      copyOfPlantRegistration: fileValidation(),
      processingFacility: fileValidation(),
      detailsOfFarmer: fileValidation(),
      detailsOfMarketPlan: fileValidation(),
      latestNotifiedBreeder: fileValidation(),
    }),
  });

  const isBoth = applicationData.formData?.responsiblePersons?.some(
    (person) => person.responsibleFor === ResponsiblePersonType.BOTH
  );

  const bothSeedDocsForm = useForm({
    resolver: zodResolver(documentsValidation(isBoth)),
    mode: "all",
  });

  type RequiredDocsFieldPaths = Exclude<keyof RequiredDocumentsForBoth, 'inspectionReport'>;

  const fieldToEnumMap: Record<RequiredDocsFieldPaths, string> = {
    uploadSignedFormA: 'Upload Signed Form-A',
    requestLetter: 'Request Letter of the Firm',
    proofOfOwnership: 'Supporting tax receipts/ proof of owner ship of owner or lessor for Sale/ Storage/ Processing & Packing Units is to be furnished.',
    legalCorrespondenceBioData:
      'Bio-data of person responsible for legal correspondence (i) on a non-judicial stamp paper of not less than Rs.100/- with notary bearing the responsibility of the compliance to terms & conditions of the license (ii) With age, residential address, AADHAAR No., phone No etc. ',
    dayToDayAdminBio:
      'Nomination of authorized signatory of person responsible for day-to-day administration (i) on a non-judicial stamp paper of not less than Rs.100/- with notary bearing the responsibility of the compliance to terms & conditions of the license (ii) with age, residential address, AADHAAR No., phone No. etc. ',
    bothBioData:
      'Bio-data of person responsible for legal correspondence and day-to-day administration (i) on a non-judicial stamp paper of not less than Rs.100/- with notary bearing the responsibility of the compliance to terms & conditions of the license (ii) With age, residential address, AADHAAR No., phone No etc.',
    selfDeclaration:
      'In case of (i) Proprietorship firm- Self declaration (ii) Partnership firm- Partnership deed (iii) Private/Private Ltd -Memorandum of articles of association registered under companies Act (iv) Registered societies/Cooperatives/Federations Bye laws are to be furnished. ',
    copyOfPlantRegistration: 'In case of rental premises of Sale/ Storage/ Processing & Packing Units - Lease agreement on a non-judicial stamp paper of not less than Rs.100/- duly furnishing (i) Purpose and period of lease, (ii) Schedule of property (iii) Lessee and Lessor signatures.',
    processingFacility: 'Details of processing facilities- (i) Details of machinery available, (ii) Crops that can be processed, (iii) Capacity of unit (iv) Certificate of APSSCA/SSCA (v) Electricity service connection particulars (vi)Lease agreement and the list of firms to whom the custom processing extended by the Lessor (in case of custom processing) etc. ',
    detailsOfFarmer: 'Details of Farmer wise, variety wise seed production plan.',
    detailsOfMarketPlan: 'District wise Market plan.',
    latestNotifiedBreeder: 'Latest Authentic original scanned copies of Purchase bills for Notified Breeder seed/Foundation seed/Parental lines duly mentioning the (i) Class of seed (ii) Label No.s/Tag No.s/Lot No.s (iii) date, Signature & stamp of SAU/ARS/ICAR/Govt Seed Supplying Agencies like AP Seeds, APOILFED, NSC etc. ',
    otherDocs: 'Other documents if any relevant to Clause 5 of SCO,1983',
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

  const getInitialDocs = (
    data?: SeedsStateBothFormData
  ): RequiredDocumentsForBoth => ({
    uploadSignedFormA: data?.requiredDocumenetsForBoth.uploadSignedFormA ?? [],
    requestLetter: data?.requiredDocumenetsForBoth.requestLetter ?? [],
    proofOfOwnership: data?.requiredDocumenetsForBoth.proofOfOwnership ?? [],
    legalCorrespondenceBioData:
      data?.requiredDocumenetsForBoth.legalCorrespondenceBioData ?? [],
    dayToDayAdminBio: data?.requiredDocumenetsForBoth.dayToDayAdminBio ?? [],
    bothBioData: data?.requiredDocumenetsForBoth.bothBioData ?? [],
    selfDeclaration: data?.requiredDocumenetsForBoth.selfDeclaration ?? [],
    otherDocs: data?.requiredDocumenetsForBoth.otherDocs ?? [],
    copyOfPlantRegistration:
      data?.requiredDocumenetsForBoth.copyOfPlantRegistration ?? [],
    processingFacility:
      data?.requiredDocumenetsForBoth.processingFacility ?? [],
    detailsOfFarmer: data?.requiredDocumenetsForBoth.detailsOfFarmer ?? [],
    detailsOfMarketPlan:
      data?.requiredDocumenetsForBoth.detailsOfMarketPlan ?? [],
    latestNotifiedBreeder:
      data?.requiredDocumenetsForBoth.latestNotifiedBreeder ?? []
  });

  const [uploadDocuments, setUploadDocuments] =
    useState<RequiredDocumentsForBoth>(() =>
      getInitialDocs(applicationData.formData)
    );

  const { handleFilesUpload, handleFilesRemove } = createDocumentHandlers<any>({
    form: bothSeedDocsForm,
    setUploadDocuments,
    id,
    authHeader,
    showLoading,
    hideLoading,
    handleApiError,
    fieldPrefix: "requiredDocumenetsForBoth",
  });

  const onSubmit = (data: Partial<SeedsStateBothFormData>) => {
    onNext(data);
  };

  const onError = (errors: unknown) => {
    console.log("errors", errors);
  };

  useEffect(() => {
    if (applicationData && applicationData.formData) {
      bothSeedDocsForm.reset({
        requiredDocumenetsForBoth: {
          ...applicationData.formData?.requiredDocumenetsForBoth,
        },
      });
    }
  }, [applicationData]);

  // const documentFields = [
  //   { key: "uploadSignedFormA", text: "Upload Signed Form-A." },
  //   { key: "requestLetter", text: "Request Letter of the Firm" },
  //   {
  //     key: "proofOfOwnership",
  //     text: "Proof of ownership or rental agreement if rent along with proof of ownership.",
  //   },
  //   {
  //     key: "legalCorrespondenceBioData",
  //     text: "Bio-data of person responsible for legal correspondence on a non-judicial stamp paper of not less than Rs.100/- with notary.",
  //   },
  //   {
  //     key: "dayToDayAdminBio",
  //     text: "Person responsible for day to day administration on a non-judicial stamp paper of not File No.AGC02-12027(32)/20/2021-SEED SEC-AGRHOD less than Rs.100/- with notary.",
  //   },
  //   {
  //     key: "selfDeclaration",
  //     text: "Copy of Self declaration of Proprietorship/ Partnership/ memorandum of articles of association if Registered Limited Company/ Registered Societies/ Cooperatives/ Federations - By laws are to be furnished.",
  //   },
  //   {
  //     key: "otherDocs",
  //     text: "Other documents if any relevant to Clause 5 of SCO,1983.",
  //   },
  //   {
  //     key: "copyOfPlantRegistration",
  //     text: "In case of processing plant, copy of registration certificate issued by APSSCA.",
  //   },
  //   { key: "processingFacility", text: "Processing Facility Documents" },
  //   {
  //     key: "detailsOfFarmer",
  //     text: "Details of Farmer wise, variety wise and district wise seed production plan.",
  //   },
  //   { key: "detailsOfMarketPlan", text: "District wise Market plan." },
  //   {
  //     key: "latestNotifiedBreeder",
  //     text: "Latest Authentic original scanned copies of Purchase bills for Notified Breeder seed/Foundation seed/Parental lines",
  //   },
  //   {
  //     key: "morphologicalCharacters",
  //     text: "Distinguished morphological characters along with duly mentioning, physiological & quality attributes, agronomic practices, expected /potential yield, suitability, area adaptability, reaction to pests & diseases etc., along with DUS for each variety along with Breeder certificate.",
  //   },
  //   {
  //     key: "dateOnYeildEvaluation",
  //     text: "Data on Yield evaluation trials – (i) Observation Yield Trial (OYT) (ii) Preliminary Yield Trial (iii) Advanced Yield Trial (AYT).",
  //   },
  //   {
  //     key: "evaluationReports",
  //     text: "Evaluation reports from ANGRAU/YSRHU/ICAR Institutes for Paddy, Bt cotton, Chillies, Maize, Sunflower.",
  //   },
  //   {
  //     key: "germplasmInformation",
  //     text: "Information on Germplasm (i) collection (ii) evaluation, (iii) characterization (iv) utilization etc. by the breeder of the firm.",
  //   },
  // ];

  return (
    <div>
      <div className="mb-20 mt-7">
        <FormProvider {...bothSeedDocsForm}>
          <form onSubmit={bothSeedDocsForm.handleSubmit(onSubmit,onError)}>
          <div>
              <Text className="mb-7 text-2xl font-semibold text-olms-primary-dark-blue">
                List of the Required Documents{" "}
                <span className="text-olms-secondary-red">*</span>
              </Text>
            </div>
            <div className="grid  gap-x-20 gap-y-6">
              {documentFields.map((field) => (
                <OlmsFileUpload
                  key={field}
                  control={bothSeedDocsForm.control}
                  name={
                    `requiredDocumenetsForBoth.${field}` as keyof RequiredDocumentsForBoth
                  }
                  label={field}
                  text={fieldToEnumMap[field]}
                  onFileUpload={(files) =>
                    handleFilesUpload(
                      files,
                      field as keyof RequiredDocumentsForBoth
                    )
                  }
                  selectedFiles={
                    uploadDocuments[field as keyof RequiredDocumentsForBoth]?.map(
                      (doc: Document) => doc.name
                    ) || []
                  }
                  onRemove={(doc: string) =>
                    handleFilesRemove(
                      doc,
                      field as keyof RequiredDocumentsForBoth,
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
