"use client";

import { UseFormReturn } from "react-hook-form";
import { AddressComponents } from "@/components/addressFields";
import { Text } from "@/components/ui/typography";
import DynamicArrayInput from "@/components/shared/dynamic-array-input";
import { InclusionOfStorageStockPointDoc } from "@/sharedutilities/enum/amendments";
import { OlmsFileUpload } from "@/components/olmsFileUpload";
import { useCallback, useEffect, useState } from "react";
import { useApiErrorHandler } from "@/components/utils/error-handles";
import { useSession } from "next-auth/react";
import { useParams, useSearchParams } from "next/navigation";
import { useLoading } from "@/hooks/use-loading";
import { createDocumentHandlers } from "@/components/utils/document-utils";
import { ManufacturingAmendmentType } from "@/sharedinterfaces/pesticides/amendment/manufacturing/manufacturingAmendmentType";
import { RequiredDocsForStorageStockPoint } from "@/sharedinterfaces/pesticides/amendment/manufacturing/inclusionAndDeletion.interface";
import { BioPesticideTypes } from "@/sharedinterfaces/pesticides/amendment/bio-pesticide/bioPesticide.interface";
import { PcoAmendmentType } from "@/sharedinterfaces/pesticides/amendment/pco/pcoAmendment.interface";
import { PesticidesManufacturingAmendmentApplicationtype } from "@/sharedinterfaces/seeds/seedsTypes";
import { LeaveLicenseAmendmentType } from "@/sharedinterfaces/pesticides/amendment/leaveLicense/leaveLicense.interface";
import { RetailAmendmentType } from "@/sharedinterfaces/pesticides/amendment/retail/retailAmendmentType";

type RequiredDocsFieldPaths = keyof RequiredDocsForStorageStockPoint;
const requiredDocsFields: RequiredDocsFieldPaths[] = [
  "ownershipCertificate",
  "proposedStorageStock",
  "copyOfLicense",
  'requestLetter'
];

const fieldToEnumMap: Record<RequiredDocsFieldPaths, string> = {
  ownershipCertificate: InclusionOfStorageStockPointDoc.OWNERTSHIP_CERTIFICATE,
  proposedStorageStock: InclusionOfStorageStockPointDoc.PROPOSED_STORAGE_STOCK,
  copyOfLicense: InclusionOfStorageStockPointDoc.COPY_OF_LICENSE,
  requestLetter: InclusionOfStorageStockPointDoc.REQUEST_LETTER,
};

export function InclusionOfStorageStockPointForm({
  form,
  amendmentApplication,
}: {
  form: UseFormReturn<any>;
  amendmentApplication: PesticidesManufacturingAmendmentApplicationtype;
}) {
  const { data: session } = useSession();
  const { showLoading, hideLoading } = useLoading();
  const accessToken = session?.accessToken ?? "";
  const searchParams = useSearchParams();
  const id = searchParams.get("applicationId") ?? "";
  const authHeader = `Bearer ${accessToken}`;
  const handleApiError = useApiErrorHandler();

  const { control } = form;

  const getInitialDocs = useCallback(
    (
      data?:
        | ManufacturingAmendmentType
        | BioPesticideTypes
        | PcoAmendmentType
        | RetailAmendmentType
        | LeaveLicenseAmendmentType
    ): RequiredDocsForStorageStockPoint => ({
      ownershipCertificate:
        (
          data as
          | ManufacturingAmendmentType
          | BioPesticideTypes
          | LeaveLicenseAmendmentType
        )?.inclusionOfStorageStockPoint?.requiredDocs?.ownershipCertificate ||
        [],
      proposedStorageStock:
        (
          data as
          | ManufacturingAmendmentType
          | BioPesticideTypes
          | LeaveLicenseAmendmentType
        )?.inclusionOfStorageStockPoint?.requiredDocs?.proposedStorageStock ||
        [],
      copyOfLicense:
        (
          data as
          | ManufacturingAmendmentType
          | BioPesticideTypes
          | LeaveLicenseAmendmentType
        )?.inclusionOfStorageStockPoint?.requiredDocs?.copyOfLicense || [],
    }),
    []
  );

  const [uploadDocuments, setUploadDocuments] =
    useState<RequiredDocsForStorageStockPoint>(() =>
      getInitialDocs(amendmentApplication?.amendmentData)
    );

  useEffect(() => {
    const requiredDocs = (
      amendmentApplication?.amendmentData as
      | ManufacturingAmendmentType
      | BioPesticideTypes
      | LeaveLicenseAmendmentType
    )?.inclusionOfStorageStockPoint?.requiredDocs;

    if (requiredDocs) {
      setUploadDocuments(getInitialDocs(amendmentApplication?.amendmentData));

      const currentValues = form.getValues();

      form.reset({
        ...currentValues,
        inclusionOfStorageUnit: {
          ...form.getValues("inclusionOfStorageStockPoint"),
          proposedStorageAddress: {
            ...form.getValues("inclusionOfStorageStockPoint")?.proposedStorageAddress,
            ...((
              amendmentApplication?.amendmentData as
              | ManufacturingAmendmentType
              | BioPesticideTypes
              | LeaveLicenseAmendmentType
            )?.inclusionOfStorageStockPoint?.proposedStorageAddress || {}),
          },
          requiredDocs: requiredDocs || {},
        },
      });
    }
  }, [amendmentApplication?.amendmentData, form, getInitialDocs]);


  const { handleFilesUpload, handleFilesRemove } = createDocumentHandlers<any>({
    form,
    setUploadDocuments,
    id,
    authHeader,
    showLoading,
    hideLoading,
    handleApiError,
    fieldPrefix: "inclusionOfStorageStockPoint.requiredDocs",
  });

  return (
    <div className="mb-4 mt-4">
      <div>
        <Text className="text-2xl font-semibold text-olms-primary-dark-blue">
          Proposed Firm Storage Unit Address{" "}
          <span className="text-olms-secondary-red">*</span>
        </Text>
      </div>
      <DynamicArrayInput
        form={form}
        name="inclusionOfStorageStockPoint.proposedStorageAddress"
        defaultValue={{
          firmName: "",
          doorNo: "",
          vtc: "",
          mmc: "",
          district: "",
          location: "",
          pinCode: "",
          coordinates: "",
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
              namePrefix={`inclusionOfStorageStockPoint.proposedStorageAddress.${index}`}
              isGeolocation={true}
            />
          </div>
        )}
      </DynamicArrayInput>

      <div>
        <Text className="text-2xl font-semibold text-olms-primary-dark-blue mt-4">
          List of the Required Documents{" "}
          <span className="text-olms-secondary-red">*</span>
        </Text>
        <Text className="text-xs text-black font-semibold mt-1 mb-4">
          Inclusion of storage Stock Point
        </Text>
        <div className="grid gap-x-20 gap-y-6 mt-5">
          {requiredDocsFields.map((field) => (
            <OlmsFileUpload
              key={field}
              control={control}
              name={`inclusionOfStorageStockPoint.requiredDocs.${field}`}
              label={field}
              text={fieldToEnumMap[field]}
              selectedFiles={
                uploadDocuments[field]?.map((doc) => doc.name) || []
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
