import { OlmsFileUpload } from "@/components/olmsFileUpload";
import { useFormContext, UseFormReturn } from "react-hook-form";
import {
  CancellationAndSurrender,
  RentalAgreement,
} from "@/sharedutilities/enum/amendments";
import { useCallback, useEffect, useState } from "react";
import { useApiErrorHandler } from "@/components/utils/error-handles";
import { useSession } from "next-auth/react";
import { useParams } from "next/navigation";
import { useLoading } from "@/hooks/use-loading";
import { Text } from "@/components/ui/typography";
import { createDocumentHandlers } from "@/components/utils/document-utils";
import { PesticidesManufacturingAmendmentApplicationtype } from "@/sharedinterfaces/seeds/seedsTypes";
import { ManufacturingAmendmentType } from "@/sharedinterfaces/pesticides/amendment/manufacturing/manufacturingAmendmentType";
import { BioPesticideTypes } from "@/sharedinterfaces/pesticides/amendment/bio-pesticide/bioPesticide.interface";
import { PcoAmendmentType } from "@/sharedinterfaces/pesticides/amendment/pco/pcoAmendment.interface";
import { RetailAmendmentType } from "@/sharedinterfaces/pesticides/amendment/retail/retailAmendmentType";
import {
  RequiredDocsForSurrenderLicense,
  RequiredDocsRentalAgreement,
} from "@/sharedinterfaces/pesticides/amendment/retail/retailAllAmendments";

type RequiredDocsFieldPaths = keyof RequiredDocsForSurrenderLicense;

const requiredDocsFields: RequiredDocsFieldPaths[] = [
  "formII",
  "affidivateFirm",
  "originalLicense",
];

const fieldToEnumMap: Record<RequiredDocsFieldPaths, string> = {
  formII: CancellationAndSurrender.FORM_II,
  affidivateFirm: CancellationAndSurrender.AFFIDAVIT_FIRM,
  originalLicense: CancellationAndSurrender.ORIGINAL_LICENSE,
};

export function CancellationAndSurrenderInsecticide({
  amendmentApplication,
  form,
}: {
  amendmentApplication: PesticidesManufacturingAmendmentApplicationtype;
  form: UseFormReturn<any>;
}) {
  const { control, formState } = useFormContext();
  const { data: session } = useSession();
  const { showLoading, hideLoading } = useLoading();
  const accessToken = session?.accessToken ?? "";
  const { id } = useParams<{ id: string }>();
  const authHeader = `Bearer ${accessToken}`;
  const handleApiError = useApiErrorHandler();

  useEffect(() => {
    console.log("formstate.errors", JSON.stringify(formState.errors));
  }, [formState.errors]);

  const getInitialDocs = useCallback(
    (
      data?:
        | RetailAmendmentType
        | ManufacturingAmendmentType
        | BioPesticideTypes
        | PcoAmendmentType
    ): RequiredDocsForSurrenderLicense => ({
      formII:
        (data as RetailAmendmentType)?.cancellationAndSurrenderOfLicense
          ?.requiredDocs?.formII || [],
      affidivateFirm:
        (data as RetailAmendmentType)?.cancellationAndSurrenderOfLicense
          ?.requiredDocs?.affidivateFirm || [],
      originalLicense:
        (data as RetailAmendmentType)?.cancellationAndSurrenderOfLicense
          ?.requiredDocs?.originalLicense || [],
    }),
    []
  );

  const [uploadDocuments, setUploadDocuments] =
    useState<RequiredDocsForSurrenderLicense>(() =>
      getInitialDocs(amendmentApplication?.amendmentData)
    );

  useEffect(() => {
    const requiredDocs = (
      amendmentApplication?.amendmentData as RetailAmendmentType
    )?.cancellationAndSurrenderOfLicense?.requiredDocs;
    if (requiredDocs) {
      setUploadDocuments(
        getInitialDocs(
          amendmentApplication?.amendmentData as RetailAmendmentType
        )
      );
      form.reset({
        ...form.getValues(),
        cancellationAndSurrenderOfLicense: {
          ...form.getValues("changeOfFirmName"),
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
    fieldPrefix: "cancellationAndSurrenderOfLicense.requiredDocs",
  });

  return (
    <div className="mb-4 mt-4">
      <div>
        <Text className="text-2xl font-semibold text-olms-primary-dark-blue mt-4">
          List of Required Documents{" "}
          <span className="text-olms-secondary-red">*</span>
        </Text>
        <div className="grid gap-x-20 gap-y-6 mt-2">
          {requiredDocsFields.map((field) => (
            <OlmsFileUpload
              key={field}
              control={control}
              name={`cancellationAndSurrenderOfLicense.requiredDocs.${field}`}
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
          ))}
        </div>
      </div>
    </div>
  );
}
