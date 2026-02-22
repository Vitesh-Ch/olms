"use client";

import { useFieldArray, UseFormReturn } from "react-hook-form";
import { AddressComponents } from "@/components/addressFields";
import { Text } from "@/components/ui/typography";
import { OlmsFileUpload } from "@/components/olmsFileUpload";
import { useCallback, useEffect, useState } from "react";
import {
  DistrictAmendmentType,
  RequiredDocsForDeletionOfStorageAddress,
  StateAmendmentType,
} from "@/sharedinterfaces/seeds/amendment/amendment.interface";
import { useApiErrorHandler } from "@/components/utils/error-handles";
import { useSession } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import { useLoading } from "@/hooks/use-loading";
import { StorageDeletionAddress } from "@/sharedutilities/enum/amendments";
import DynamicArrayInput from "@/components/shared/dynamic-array-input";
import { createDocumentHandlers } from "@/components/utils/document-utils";
import { SeedsApplicationType } from "@/sharedinterfaces/seeds/seedsTypes";
import { formatTitleCase } from "@/components/utils/helpers";

type RequiredDocsFieldPaths = keyof RequiredDocsForDeletionOfStorageAddress;
const requiredDocsFields: RequiredDocsFieldPaths[] = [
  "requestLetter",
  "originalSeedLicense",
  "validLeaseAgreement",
  "selfDeclarationAuthorized",
  "selfCertifiedNonConvictionCertificate",
  "latestFormD",
  "otherRelevantDocuments",
];

const fieldToEnumMap: Record<RequiredDocsFieldPaths, string> = {
  requestLetter: StorageDeletionAddress.REQUEST_LETTER,
  originalSeedLicense: StorageDeletionAddress.ORIGINAL_SEED_LICENSE,
  validLeaseAgreement: StorageDeletionAddress.LEASE_AGREEMENT,
  selfDeclarationAuthorized: StorageDeletionAddress.SELF_DECLARATION,
  selfCertifiedNonConvictionCertificate: StorageDeletionAddress.SELF_CERTIFIED,
  latestFormD: StorageDeletionAddress.LATEST_FORM_D,
  otherRelevantDocuments: StorageDeletionAddress.OTHER_DOCUMENTS,
};

export function DeletionOfStorageUnitForm({
  form,
  amendmentApplication,
}: {
  form: UseFormReturn<any>;
  amendmentApplication: SeedsApplicationType;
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
      data?: DistrictAmendmentType | StateAmendmentType
    ): RequiredDocsForDeletionOfStorageAddress => ({
      requestLetter:
        data?.deletionOfStorageUnit?.requiredDocs?.requestLetter || [],
      originalSeedLicense:
        data?.deletionOfStorageUnit?.requiredDocs?.originalSeedLicense || [],
      validLeaseAgreement:
        data?.deletionOfStorageUnit?.requiredDocs?.validLeaseAgreement || [],
      selfDeclarationAuthorized:
        data?.deletionOfStorageUnit?.requiredDocs?.selfDeclarationAuthorized ||
        [],
      selfCertifiedNonConvictionCertificate:
        data?.deletionOfStorageUnit?.requiredDocs
          ?.selfCertifiedNonConvictionCertificate || [],
      latestFormD: data?.deletionOfStorageUnit?.requiredDocs?.latestFormD || [],
      otherRelevantDocuments:
        data?.deletionOfStorageUnit?.requiredDocs?.otherRelevantDocuments || [],
    }),
    []
  );

  const [uploadDocuments, setUploadDocuments] =
    useState<RequiredDocsForDeletionOfStorageAddress>(() =>
      getInitialDocs(amendmentApplication?.amendmentData)
    );
    
  const { fields, replace } = useFieldArray({
    control,
    name: "addresses",
  });

  useEffect(() => {
    const storageAddresses = amendmentApplication?.formData?.storageAddresses;

    if (storageAddresses && Array.isArray(storageAddresses)) {
      form.reset({
        ...form.getValues(),
        deletionOfStorageUnit: {
          ...form.getValues("deletionOfStorageUnit"),
          addresses: storageAddresses.length ? storageAddresses : [{}],
        },
      });

      replace(storageAddresses.length ? storageAddresses : [{}]);
    }
  }, [amendmentApplication?.formData, form, replace]);


  useEffect(() => {
    const requiredDocs =
      amendmentApplication?.amendmentData?.deletionOfStorageUnit?.requiredDocs;
    if (requiredDocs) {
      setUploadDocuments(getInitialDocs(amendmentApplication?.amendmentData));
      form.reset({
        ...form.getValues(),
        deletionOfStorageUnit: {
          ...form.getValues("deletionOfStorageUnit"),
          addresses:
            amendmentApplication?.amendmentData?.deletionOfStorageUnit
              ?.addresses || {},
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
    fieldPrefix: "deletionOfStorageUnit.requiredDocs",
  });

  return (
    <div className="mb-4 mt-4">
      <div>
        <Text className="text-2xl font-semibold text-olms-primary-dark-blue">
          Existing Storage Addresses{" "}
          <span className="text-olms-secondary-red">*</span>
        </Text>
        <div className="border-2 border-[#C1C1C1] rounded-lg p-6 w-full bg-[#F4F4F4] mt-4">
          <Text className="font-semibold text-md text-black text-left mb-4">
          Storage Address to Delete
          </Text>
          <DynamicArrayInput
            form={form}
            name="deletionOfStorageUnit.addresses"
            defaultValue={{
              doorNo: "",
              location: "",
              vtc: "",
              mmc: "",
              district: "",
              pinCode: "",
            }}
            title="Storage Address"
            showAdd={true}
          >
            {(index) => (
              <div className="border-2 border-[#C1C1C1] rounded-lg p-6 w-full bg-[#F4F4F4] mt-4">
                <Text className="font-semibold text-md text-black text-left mb-4">
                  {formatTitleCase("Storage Address")} {index + 1}
                </Text>
                <AddressComponents control={control}
                  namePrefix={`deletionOfStorageUnit.addresses.${index}`} isGeolocation={true}
                  disable={true}
                />
              </div>
            )}
          </DynamicArrayInput>
        </div>
      </div>

      <div>
        <Text className="text-2xl font-semibold text-olms-primary-dark-blue mt-4">
          List of the Required Documents{" "}
          <span className="text-olms-secondary-red">*</span>
        </Text>
        <Text className="text-xs text-black font-semibold mt-1 mb-4">
          Deletion of storage unit
        </Text>
        <div className="grid gap-x-20 gap-y-6 mt-5">
          {requiredDocsFields.map((field) => (
            <OlmsFileUpload
              key={field}
              control={control}
              name={`deletionOfStorageUnit.requiredDocs.${field}`}
              label={field}
              text={fieldToEnumMap[field]}
              selectedFiles={
                uploadDocuments[field]?.map((doc) => doc.name) || []
              }
              onFileUpload={(files) => handleFilesUpload(files, field)}
              onRemove={(doc) => handleFilesRemove(doc, field,
                id,
                amendmentApplication
              )}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
