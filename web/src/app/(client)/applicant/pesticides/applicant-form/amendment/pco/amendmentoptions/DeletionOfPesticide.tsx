import { OlmsFileUpload } from "@/components/olmsFileUpload";
import { useFormContext, UseFormReturn } from "react-hook-form";
import {
  PcoChangeOfPesticides,
} from "@/sharedutilities/enum/amendments";
import { useCallback, useEffect, useState } from "react";
import { useApiErrorHandler } from "@/components/utils/error-handles";
import { useSession } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import { useLoading } from "@/hooks/use-loading";
import { Text } from "@/components/ui/typography";
import { createDocumentHandlers } from "@/components/utils/document-utils";
import { PesticidesManufacturingAmendmentApplicationtype } from "@/sharedinterfaces/seeds/seedsTypes";
import { ManufacturingAmendmentType } from "@/sharedinterfaces/pesticides/amendment/manufacturing/manufacturingAmendmentType";
import { BioPesticideTypes } from "@/sharedinterfaces/pesticides/amendment/bio-pesticide/bioPesticide.interface";
import { PcoAmendmentType } from "@/sharedinterfaces/pesticides/amendment/pco/pcoAmendment.interface";
import { PesticidesFumigationFormData } from "@/sharedinterfaces/pesticides/Fumigation/PesticidesFumigationFormData";
import { RetailAmendmentType } from "@/sharedinterfaces/pesticides/amendment/retail/retailAmendmentType";
import { InclusionOrDeletionOfInsecticidesOrPesticidesDocs } from "@/sharedinterfaces/pesticides/amendment/pco/pcoAllAmendment.interface";
import { OLMSMultiSelectDropdown } from "@/components/OLMSMultiSelectField";
import { PesticidesFormDataType } from "@/sharedinterfaces/seeds/seedsTypes";

type RequiredDocsFieldPaths =
  keyof InclusionOrDeletionOfInsecticidesOrPesticidesDocs;

const requiredDocsFields: RequiredDocsFieldPaths[] = [
  "copyOfPrincipal",
  "pcOperations",
  "fumigationEquip",
];

const fieldToEnumMap: Record<RequiredDocsFieldPaths, string> = {
  copyOfPrincipal: PcoChangeOfPesticides.COPY_OF_PRINCIPAL,
  pcOperations: PcoChangeOfPesticides.PC_OPERATIONS,
  fumigationEquip: PcoChangeOfPesticides.FUMIGATION_EQUIP,
};

export function PcoDeletionPesticide({
  amendmentApplication,
  form,
}: {
  amendmentApplication: PesticidesManufacturingAmendmentApplicationtype;
  form: UseFormReturn<any>;
}) {
  const { control, formState, watch } = useFormContext();
  const { data: session } = useSession();
  const { showLoading, hideLoading } = useLoading();
  const accessToken = session?.accessToken ?? "";
  const searchParams = useSearchParams();
  const id = searchParams.get("applicationId") ?? "";
  const authHeader = `Bearer ${accessToken}`;
  const handleApiError = useApiErrorHandler();

  const items = [];
  const insecticideDetails = (
    amendmentApplication?.formData as PesticidesFumigationFormData
  )?.insecticideDetails;
  
 if (amendmentApplication?.formData?.legacyId) {
  const legacyInsecticideDetails =
    (amendmentApplication?.formData as PesticidesFumigationFormData)?.approvalOfTechnicalExpertise;

  console.log("legacyInsecticideDetails", legacyInsecticideDetails);

  if (legacyInsecticideDetails?.methylBromide) {
    items.push({
      label: "Methyl Bromide",
      value: "Methyl Bromide",
    });
  }

  if (legacyInsecticideDetails?.aluminumPhosphine) {
    items.push({
      label: "Aluminium Phosphide",
      value: "Aluminium Phosphide",
    });
  }
}


  if (insecticideDetails?.insecticideAluminumPhosphine) {
    items.push({
      label: "Aluminium Phosphide",
      value: "Aluminium Phosphide",
    });
  }

  if (insecticideDetails?.insecticideMethylBromide) {
    items.push({
      label: "Methyl Bromide",
      value: "Methyl Bromide",
    });
  }

  const selectedLabel = watch("DeletionOfInsecticides.nameOfInsecticides");

  useEffect(() => {
    let isMounted = true;

    const fetch = () => {
      if (isMounted) {
        if (Array.isArray(selectedLabel)) {
          if (!selectedLabel.includes("Methyl Bromide")) {
            form.setValue("DeletionOfInsecticides.existedMethylBromide", {});
          } else {
            try {
              const parsedValue =
                typeof insecticideDetails.insecticideMethylBromide === "string"
                  ? JSON.parse(insecticideDetails.insecticideMethylBromide)
                  : insecticideDetails.insecticideMethylBromide;
              form.setValue(
                "DeletionOfInsecticides.existedMethylBromide",
                parsedValue
              );
            } catch (error) {
              console.error("Failed to parse existedMethylBromide", error);
            }
          }

          if (!selectedLabel.includes("Aluminium Phosphide")) {
            form.setValue(
              "DeletionOfInsecticides.existedAluminumPhosphine",
              {}
            );
          } else {
            try {
              const parsedValue =
                typeof insecticideDetails?.insecticideAluminumPhosphine ===
                  "string"
                  ? JSON.parse(insecticideDetails?.insecticideAluminumPhosphine)
                  : insecticideDetails?.insecticideAluminumPhosphine;
              form.setValue(
                "DeletionOfInsecticides.existedAluminumPhosphine",
                parsedValue
              );
            } catch (error) {
              console.error("Failed to parse existedAluminumPhosphine", error);
            }
          }
        }
      }
    };

    fetch();

    return () => {
      isMounted = false;
    };
  }, [selectedLabel, form, insecticideDetails]);

  const getInitialDocs = useCallback(
    (
      data?:
        | PcoAmendmentType
        | ManufacturingAmendmentType
        | BioPesticideTypes
        | RetailAmendmentType
    ): InclusionOrDeletionOfInsecticidesOrPesticidesDocs => ({
      copyOfPrincipal:
        (data as PcoAmendmentType)?.inclusionOfInsecticides?.requiredDocs
          ?.copyOfPrincipal || [],
      pcOperations:
        (data as PcoAmendmentType)?.inclusionOfInsecticides?.requiredDocs
          ?.pcOperations || [],
      fumigationEquip:
        (data as PcoAmendmentType)?.inclusionOfInsecticides?.requiredDocs
          ?.fumigationEquip || [],
    }),
    []
  );

  const [uploadDocuments, setUploadDocuments] =
    useState<InclusionOrDeletionOfInsecticidesOrPesticidesDocs>(() =>
      getInitialDocs(
        amendmentApplication?.amendmentData as
        | PcoAmendmentType
        | ManufacturingAmendmentType
        | BioPesticideTypes
        | RetailAmendmentType
        | undefined
      )
    );

  useEffect(() => {
    const requiredDocs = (
      amendmentApplication?.amendmentData as PcoAmendmentType
    )?.DeletionOfInsecticides?.requiredDocs;
    if (requiredDocs) {
      setUploadDocuments(getInitialDocs(
        amendmentApplication?.amendmentData as
        | PcoAmendmentType
        | ManufacturingAmendmentType
        | BioPesticideTypes
        | RetailAmendmentType
        | undefined
      ));
      form.reset({
        ...form.getValues(),
        DeletionOfInsecticides: {
          ...form.getValues("DeletionOfInsecticides"),
          nameOfInsecticides:
            (amendmentApplication?.amendmentData as PcoAmendmentType)
              ?.DeletionOfInsecticides?.nameOfInsecticides || [],
          existedMethylBromide:
            (amendmentApplication?.amendmentData as PcoAmendmentType)
              ?.DeletionOfInsecticides?.existedMethylBromide || {},
          existedAluminumPhosphine:
            (amendmentApplication?.amendmentData as PcoAmendmentType)
              ?.DeletionOfInsecticides?.existedAluminumPhosphine || {},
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
    fieldPrefix: "DeletionOfInsecticides.requiredDocs",
  });

  return (
    <div className="mb-4 mt-4">
      <div className="mb-4">
        <Text className="text-2xl font-semibold text-olms-primary-dark-blue">
          Pesticide details<span className="text-olms-secondary-red">*</span>
        </Text>
        <OLMSMultiSelectDropdown
          control={control}
          name="DeletionOfInsecticides.nameOfInsecticides"
          label={"Choose particular of the insecticide "}
          items={items}
          placeholder="Choose particular of the insecticide"
        />
      </div>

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
              name={`DeletionOfInsecticides.requiredDocs.${field}`}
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
