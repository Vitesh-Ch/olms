"use client";

import { UseFormReturn } from "react-hook-form";
import { Text } from "@/components/ui/typography";
import DynamicArrayInput from "@/components/shared/dynamic-array-input";
import { OlmsFileUpload } from "@/components/olmsFileUpload";
import { useCallback, useEffect, useState } from "react";
import { useApiErrorHandler } from "@/components/utils/error-handles";
import { useSession } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import { useLoading } from "@/hooks/use-loading";
import { createDocumentHandlers } from "@/components/utils/document-utils";
import { MarketingAmendmentType } from "@/sharedinterfaces/pesticides/amendment/marketing/marketingAmendmentType";
import { PesticidesMarketingApplication } from "@/sharedinterfaces/seeds/seedsTypes";
import { OlmsFormInput } from "@/components/olmsInputField";
import { Document } from "@/sharedinterfaces/document/document.interface";
import { PreviewModal } from "@/components/shared/models/PreviewModal";
import { amendmentPesticidesWithInAp } from "@/actions/pdf-forms/pesticides/amendments/with-in-AP/inclusionOfInsecticidesPreviewPdf";
import { SubCategory } from "@/sharedutilities/enum/type";
import OlmsPreviewModal from "@/components/olmsPreviewModal";

interface InclusionOfProductsDocs {
  copyOfManufacturingLicenseFormIII: Document[];
  copyOfPreviousEndorsement: Document[];
  affidavitPersonResponsible: Document[];
  letterOfRequestingApproval: Document[];
  attestedCopyOfCIB: Document[];
  copiesOfLabels: Document[];
  monthlySales: Document[];
  nonOffense?: Document[];
  newSpecimen?: Document[];
  requestLetterAndApproval?: Document[];
}

type RequiredDocsFieldPaths = keyof InclusionOfProductsDocs;
const requiredDocsFields: RequiredDocsFieldPaths[] = [
  "copyOfManufacturingLicenseFormIII",
  "copyOfPreviousEndorsement",
  "affidavitPersonResponsible",
  "letterOfRequestingApproval",
  "attestedCopyOfCIB",
  "copiesOfLabels",
  "monthlySales",
  "nonOffense",
  "newSpecimen",
  "requestLetterAndApproval",
];

const fieldToEnumMap: Record<RequiredDocsFieldPaths, string> = {
  copyOfManufacturingLicenseFormIII:
    "Copy of manufacturing license in Form-III",
  copyOfPreviousEndorsement: "Copy of previous Endorsement",
  affidavitPersonResponsible:
    "Affidavit from the person responsible for quality control (Chemist), as recorded in the manufacturing license unit wise on N.J.S worth of Rs.20/-",
  letterOfRequestingApproval:
    "Letter stating that they have not committed any offence under the Insecticide Act 1968 / Rules 1971, anywhere in the country during the last three years",
  attestedCopyOfCIB:
    "Attested copies of Registration Certificates issued by CIB &RC in full shape",
  copiesOfLabels: "Copies of Labels & Leaflets",
  monthlySales:
    "Monthly Sales and Stock particulars of last two years in prescribed formate",
  nonOffense: "Non-offence/convention declaration",
  newSpecimen: "New specimen Principal Certificate",
  requestLetterAndApproval: "Request letter",
};

export function InclusionOfProductsInPCForm({
  form,
  amendmentApplication,
}: {
  form: UseFormReturn<any>;
  amendmentApplication: PesticidesMarketingApplication;
}) {
  const { data: session } = useSession();
  const { showLoading, hideLoading } = useLoading();
  const accessToken = session?.accessToken ?? "";
  const searchParams = useSearchParams();
  const id = searchParams.get("applicationId") || "";
  const authHeader = `Bearer ${accessToken}`;
  const handleApiError = useApiErrorHandler();
  const [showModal, setShowModal] = useState(false);
  const {
    control,
    formState: { errors },
    setValue,
  } = form;

  const getInitialDocs = useCallback(
    (data?: MarketingAmendmentType): InclusionOfProductsDocs => ({
      copyOfManufacturingLicenseFormIII:
        data?.inclusionOfProductsInPC?.requiredDocs
          ?.copyOfManufacturingLicenseFormIII || [],
      copyOfPreviousEndorsement:
        data?.inclusionOfProductsInPC?.requiredDocs
          ?.copyOfPreviousEndorsement || [],
      affidavitPersonResponsible:
        data?.inclusionOfProductsInPC?.requiredDocs
          ?.affidavitPersonResponsible || [],
      letterOfRequestingApproval:
        data?.inclusionOfProductsInPC?.requiredDocs
          ?.letterOfRequestingApproval || [],
      attestedCopyOfCIB:
        data?.inclusionOfProductsInPC?.requiredDocs?.attestedCopyOfCIB || [],
      copiesOfLabels:
        data?.inclusionOfProductsInPC?.requiredDocs?.copiesOfLabels || [],
      monthlySales:
        data?.inclusionOfProductsInPC?.requiredDocs?.monthlySales || [],
      nonOffense: data?.inclusionOfProductsInPC?.requiredDocs?.nonOffense || [],
      newSpecimen:
        data?.inclusionOfProductsInPC?.requiredDocs?.newSpecimen || [],
      requestLetterAndApproval:
        data?.inclusionOfProductsInPC?.requiredDocs?.requestLetterAndApproval ||
        [],
    }),
    []
  );

  const [uploadDocuments, setUploadDocuments] =
    useState<InclusionOfProductsDocs>(() =>
      getInitialDocs(amendmentApplication.amendmentData)
    );

    useEffect(() => {
      const amendmentData = amendmentApplication?.amendmentData;
      const requiredDocs = amendmentData?.inclusionOfProductsInPC?.requiredDocs;
      const proposedProducts =
        amendmentData?.inclusionOfProductsInPC?.proposedProducts || [];
      if (requiredDocs || proposedProducts.length > 0) {
        setValue("inclusionOfProductsInPC.proposedProducts", proposedProducts, {
          shouldValidate: true,
          shouldDirty: true,
        });
        requiredDocsFields.forEach((field) => {
          const docs = requiredDocs?.[field] || [];
          setValue(`inclusionOfProductsInPC.requiredDocs.${field}`, docs, {
            shouldValidate: true,
            shouldDirty: true,
          });
        });
        setUploadDocuments(getInitialDocs(amendmentData));
        form.trigger();
      }
    }, [amendmentApplication, getInitialDocs, setValue, form.trigger]);

  const { handleFilesUpload, handleFilesRemove } = createDocumentHandlers<any>({
    form,
    setUploadDocuments,
    id,
    authHeader,
    showLoading,
    hideLoading,
    handleApiError,
    fieldPrefix: "inclusionOfProductsInPC.requiredDocs",
  });

  const handlePreview = (label: string) => {
    setShowModal(true);
  };

  const generatePdfFunction = useCallback(
    (id: string, accessToken: string, subCategory: SubCategory) => {
      return amendmentPesticidesWithInAp(
        id,
        accessToken,
        SubCategory.OWN_PRODUCTS_WITH_IN_AP
      );
    },
    [amendmentApplication.id, accessToken]
  );

  const memoizedGeneratePdf = useCallback(
    () =>
      generatePdfFunction(
        amendmentApplication.id || "",
        accessToken,
        SubCategory.OWN_PRODUCTS_WITH_IN_AP
      ),
    [generatePdfFunction]
  );

  return (
    <div className="mb-4 mt-4">
      <div>
        <Text className="text-2xl font-semibold text-olms-primary-dark-blue">
          Existing products details{" "}
          <span className="text-olms-secondary-red">*</span>
        </Text>
      </div>
      <div className="rounded-lg p-6 w-full mt-4 bg-[#F4F4F4]">
        <Text className="text-sm font-bold text-black">Endorsement No:</Text>
        <Text className="text-[14px] text-gray-700 mb-4">
          {
            amendmentApplication.amendmentData?.inclusionOfProductsInPC
              .existingEndorsementNumber
          }{" "}
          || N/A
        </Text>
        {showModal && (
          <OlmsPreviewModal
            isOpen={showModal}
            onClose={() => setShowModal(false)}
            generatePdfFunction={memoizedGeneratePdf}
            fileName={"Declaration Document"}
          />
        )}
        <PreviewModal
          label="List of existing insecticides"
          onPreview={() => handlePreview("Endorsement Docs")}
        />
      </div>
      <div>
        <Text className="text-2xl font-semibold text-olms-primary-dark-blue mt-4">
          Proposed Pesticide <span className="text-olms-secondary-red">*</span>
        </Text>
      </div>
      <div className="border-2 border-[#C1C1C1] rounded-lg p-6 w-full bg-[#ffffff] mt-4">
        <DynamicArrayInput
          form={form}
          name="inclusionOfProductsInPC.proposedProducts"
          defaultValue={{
            nameOfPesticide: "",
            tradeName: "",
            cibAndRcNo: "",
          }}
          addButton={<span className="text-white">+ Add Pesticide</span>}
          title="Proposed Pesticide"
        >
          {(index) => (
            <div className="border-2 border-[#C1C1C1] rounded-lg p-6 w-full bg-[#F4F4F4] mt-4">
              <Text className="font-semibold text-md text-black text-left mb-4">
                Pesticide {index + 1}
              </Text>
              <div className="p-6 w-full bg-[#F4F4F4] mt-4 flex gap-10 flex-col gap-y-4 grid grid-cols-3">
                <OlmsFormInput
                  control={control}
                  name={`inclusionOfProductsInPC.proposedProducts.${index}.nameOfPesticide`}
                  label="Name of the insecticide"
                  placeholder="Name of the insecticide"
                />
                <OlmsFormInput
                  control={control}
                  name={`inclusionOfProductsInPC.proposedProducts.${index}.tradeName`}
                  label="Trade Name"
                  placeholder="Trade Name"
                />
                <OlmsFormInput
                  control={control}
                  name={`inclusionOfProductsInPC.proposedProducts.${index}.cibAndRcNo`}
                  label="CIB & RC Registration No"
                  placeholder="CIB & RC Registration No"
                />
              </div>
            </div>
          )}
        </DynamicArrayInput>
      </div>
      <div>
        <Text className="text-2xl font-semibold text-olms-primary-dark-blue mt-4">
          List of the Required Documents{" "}
          <span className="text-olms-secondary-red">*</span>
        </Text>
        <div className="grid gap-x-20 gap-y-6 mt-5">
          {requiredDocsFields.map((field) => (
            <div key={field}>
              <OlmsFileUpload
                control={control}
                name={`inclusionOfProductsInPC.requiredDocs.${field}`}
                label={field}
                text={fieldToEnumMap[field]}
                selectedFiles={
                  uploadDocuments[field]?.map((doc) => doc.name) || []
                }
                onFileUpload={(files) => handleFilesUpload(files, field)}
                onRemove={(doc) =>
                  handleFilesRemove(
                    doc,
                    field,
                    amendmentApplication?.id || "",
                    amendmentApplication
                  )
                }
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
