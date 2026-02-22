"use client";

import { UseFormReturn } from "react-hook-form";
import { AddressComponents } from "@/components/addressFields";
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
import { RequiredDocsForSaleStockPoint } from "@/sharedinterfaces/pesticides/amendment/marketing/inclusionAndDeletionOfStoragePoint";
import { Document } from "@/sharedinterfaces/document/document.interface";

type RequiredDocsFieldPaths = keyof RequiredDocsForSaleStockPoint;
const requiredDocsFields: RequiredDocsFieldPaths[] = [
  "letterRequesting",
  "addressOfOffice",
  "copyOfPesticide",
  "copyOfPrevious",
  "copiesOfPCs",
];

const fieldToEnumMap: Record<RequiredDocsFieldPaths, string> = {
  copyOfPrevious: "Copy of Previous Endorsement",
  letterRequesting: "Request Letter",
  copyOfPesticide: "Copy of Pesticide License",
  addressOfOffice: "Address of Office",
  copiesOfPCs: "Copies of Principal Certificates",
};

export function InclusionOfSaleStockPointForm({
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

  const {
    control,
    formState: { errors },
  } = form;

  const getInitialDocs = useCallback(
    (data?: MarketingAmendmentType): RequiredDocsForSaleStockPoint => ({
      copyOfPrevious:
        data?.inclusionOfSalePoint?.requiredDocs?.copyOfPrevious || [],
      letterRequesting:
        data?.inclusionOfSalePoint?.requiredDocs?.letterRequesting || [],
      copyOfPesticide:
        data?.inclusionOfSalePoint?.requiredDocs?.copyOfPesticide || [],
      addressOfOffice:
        data?.inclusionOfSalePoint?.requiredDocs?.addressOfOffice || [],
      copiesOfPCs: data?.inclusionOfSalePoint?.requiredDocs?.copiesOfPCs || [],
    }),
    []
  );

  const [uploadDocuments, setUploadDocuments] =
    useState<RequiredDocsForSaleStockPoint>(() =>
      getInitialDocs(amendmentApplication.amendmentData)
    );

  useEffect(() => {
    const requiredDocs =
      amendmentApplication?.amendmentData?.inclusionOfSalePoint?.requiredDocs;
    if (requiredDocs) {
      setUploadDocuments(getInitialDocs(amendmentApplication.amendmentData));
      form.reset({
        ...form.getValues(),
        inclusionOfSalePoint: {
          ...form.getValues("inclusionOfSalePoint"),
          requiredDocs: requiredDocs || {},
          proposedSaleAddress:
            amendmentApplication.amendmentData?.inclusionOfSalePoint
              .proposedSaleAddress || [],
        },
      });
    }
  }, [amendmentApplication, form, getInitialDocs]);

  const { handleFilesUpload, handleFilesRemove } = createDocumentHandlers<any>({
    form,
    setUploadDocuments,
    id,
    authHeader,
    showLoading,
    hideLoading,
    handleApiError,
    fieldPrefix: "inclusionOfSalePoint.requiredDocs",
  });

  return (
    <div className="mb-4 mt-4">
      <div>
        <Text className="text-2xl font-semibold text-olms-primary-dark-blue">
          Included Storage Point Address{" "}
          <span className="text-olms-secondary-red">*</span>
        </Text>
      </div>
      <div className="border-2 border-[#C1C1C1] rounded-lg p-6 w-full bg-[#ffffff] mt-4">
        <DynamicArrayInput
          form={form}
          name="inclusionOfSalePoint.proposedSaleAddress"
          defaultValue={{
            newFirm: "",
            licenseNumber: "",
            address: "",
            nameOfDistricts: [],
          }}
          addButton={<span className="text-white">+ Add storage address</span>}
          title="New Storage Address"
        >
          {(index) => (
            <div className="border-2 border-[#C1C1C1] rounded-lg p-6 w-full bg-[#F4F4F4] mt-4">
              <Text className="font-semibold text-md text-black text-left mb-4">
                New Storage Address {index + 1}
              </Text>
              <AddressComponents
                control={control}
                namePrefix={`inclusionOfSalePoint.proposedSaleAddress.${index}`}
              />
            </div>
          )}
        </DynamicArrayInput>
      </div>
      <div>
        <Text className="text-2xl font-semibold text-olms-primary-dark-blue mt-4">
          List of the Required Documents{" "}
          <span className="text-olms-secondary-red">*</span>
        </Text>
        <Text className="text-xs text-black font-semibold mt-1 mb-4">
          Inclusion of Storage Point
        </Text>
        <div className="grid gap-x-20 gap-y-6 mt-5">
          {requiredDocsFields.map((field) => (
            <OlmsFileUpload
              key={field}
              control={control}
              name={`inclusionOfSalePoint.requiredDocs.${field}`}
              label={field}
              text={fieldToEnumMap[field]}
              selectedFiles={
                uploadDocuments[field]?.map((doc: Document) => doc.name) || []
              }
              onFileUpload={(files) => handleFilesUpload(files, field)}
              onRemove={(doc) =>
                handleFilesRemove(doc, field, id, amendmentApplication)
              }
            />
          ))}
        </div>
      </div>
    </div>
  );
}
