"use client";
import * as React from "react";
import { UseFormReturn } from "react-hook-form";
import { Text } from "@/components/ui/typography";
import { OlmsFileUpload } from "@/components/olmsFileUpload";
import { useCallback, useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import { RequiredDocsForSaleStockPoint } from "@/sharedinterfaces/pesticides/amendment/marketing/inclusionAndDeletionOfStoragePoint";
import { PesticidesMarketingApplication } from "@/sharedinterfaces/seeds/seedsTypes";
import { OlmsFormInput } from "@/components/olmsInputField";
import DynamicArrayInput from "@/components/shared/dynamic-array-input";
import { createDocumentHandlers } from "@/components/utils/document-utils";
import { useApiErrorHandler } from "@/components/utils/error-handles";
import { useLoading } from "@/hooks/use-loading";
import { MarketingAmendmentType } from "@/sharedinterfaces/pesticides/amendment/marketing/marketingAmendmentType";
import { DatePickerViews } from "@/components/DatePicker";
import { Document } from "@/sharedinterfaces/document/document.interface";
import { DistributorsDetails } from "../../../../applicant-form/marketing/pesticides-marketing-step-forms/DistributorsDetails";
import { RequiredDocsOfDistributors } from "@/sharedinterfaces/pesticides/amendment/marketing/inclusionAndDeletionOfDistributorsPrincipalCertificate";

type RequiredDocsFieldPaths = keyof RequiredDocsOfDistributors;
const requiredDocsFields: RequiredDocsFieldPaths[] = [
  "copyOfPrevious",
  "letterRequesting",
  "copyOfPesticide",
  "copiesOfPCs",
];

const fieldToEnumMap: Record<RequiredDocsFieldPaths, string> = {
  copyOfPrevious: "Copy of previous Endorsement",
  letterRequesting:
    "Letter requesting for approval of Amendment in the principal certificate",
  copyOfPesticide: "Copy of Pesticide License obtained in the District",
  copiesOfPCs:
    "Copies of P.Cs to each district indicating the source of supply in the District",
};

export function InclusionOfDistributorsPrincipalCertificateForm({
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
    reset,
    watch,
  } = form;

  // Initialize document state
  const getInitialDocs = useCallback(
    (data?: MarketingAmendmentType): RequiredDocsOfDistributors => ({
      copyOfPrevious:
        data?.inclusionOfDistributorsPrincipalCertificate?.requiredDocs
          ?.copyOfPrevious || [],
      letterRequesting:
        data?.inclusionOfDistributorsPrincipalCertificate?.requiredDocs
          ?.letterRequesting || [],
      copyOfPesticide:
        data?.inclusionOfDistributorsPrincipalCertificate?.requiredDocs
          ?.copyOfPesticide || [],
      copiesOfPCs:
        data?.inclusionOfDistributorsPrincipalCertificate?.requiredDocs
          ?.copiesOfPCs || [],
    }),
    []
  );

  const distributorsWatch =
    watch("inclusionOfDistributorsPrincipalCertificate.proposedDistributors") ||
    [];
  const distributorsIndex = distributorsWatch.length - 1;
  const distributorsEntry = distributorsWatch[distributorsIndex] || {};
  const isdistributorsEntryValid =
    distributorsEntry.distributorName?.trim() &&
    distributorsEntry.sourceAddress?.trim() &&
    distributorsEntry.licenseNo?.trim() &&
    distributorsEntry.validity?.trim() &&
    distributorsEntry.addressPremises?.trim() &&
    distributorsEntry.districtsForSupply?.length > 0;

  const [uploadDocuments, setUploadDocuments] =
    useState<RequiredDocsOfDistributors>(() =>
      getInitialDocs(amendmentApplication.amendmentData)
    );

  // Prefill form with amendmentApplication data
  useEffect(() => {
    const amendmentData =
      amendmentApplication.amendmentData
        ?.inclusionOfDistributorsPrincipalCertificate;
    const initialDocs = getInitialDocs(amendmentApplication.amendmentData);

    // Update document state
    setUploadDocuments(initialDocs);

    // Reset form with complete data
    form.reset(
      {
        ...form.getValues(),
        inclusionOfDistributorsPrincipalCertificate: {
          proposedDistributors:
            amendmentApplication?.amendmentData
              ?.inclusionOfDistributorsPrincipalCertificate
              ?.proposedDistributors || [],
          requiredDocs: initialDocs,
        },
      },
      { keepDirty: true, keepTouched: true }
    );
  }, [amendmentApplication, form, getInitialDocs, reset]);

  const { handleFilesUpload, handleFilesRemove } = createDocumentHandlers<any>({
    form,
    setUploadDocuments,
    id,
    authHeader,
    showLoading,
    hideLoading,
    handleApiError,
    fieldPrefix: "inclusionOfDistributorsPrincipalCertificate.requiredDocs",
  });

  return (
    <div className="mb-4 mt-4">
      <div className="mt-4">
        <Text className="text-lg font-semibold text-olms-primary-dark-blue">
          Proposed Distributors to be included in the Principal Certificate
        </Text>
        <div className="w-full rounded-lg border-2 border-olms-primary-argent bg-olms-primary-white p-6">
          <DynamicArrayInput
            form={form}
            name="inclusionOfDistributorsPrincipalCertificate.proposedDistributors"
            defaultValue={{
              distributorName: "",
              sourceAddress: "",
              licenseNo: "",
              validity: "",
              validUpto: "",
              addressPremises: "",
              districtsForSupply: [],
            }}
            addButton={<span className="text-white">+ Add Distributor</span>}
            disable={!isdistributorsEntryValid}
            title="Distributor"
          >
            {(index: number) => (
              <div className="mt-4 w-full rounded-lg border-2 border-olms-primary-argent p-6 bg-olms-white-smoke">
                <Text className="text-md mb-4 text-left font-semibold text-black">
                  Distributor {index + 1}
                </Text>
                <DistributorsDetails
                  namePrefix={`inclusionOfDistributorsPrincipalCertificate.proposedDistributors.${index}`}
                />
              </div>
            )}
          </DynamicArrayInput>
        </div>
      </div>

      <div>
        <Text className="text-2xl font-semibold text-olms-primary-dark-blue mt-4">
          List of Required Documents{" "}
          <span className="text-olms-secondary-red">*</span>
        </Text>
        <Text className="text-xs text-black font-semibold mt-1 mb-4">
          Inclusion of Distributor Principal Certificate
        </Text>
        <div className="grid gap-x-20 gap-y-6 mt-5">
          {requiredDocsFields.map((field) => (
            <OlmsFileUpload
              key={field}
              control={control}
              name={`inclusionOfDistributorsPrincipalCertificate.requiredDocs.${field}`}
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
