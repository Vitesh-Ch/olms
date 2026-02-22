import { OlmsFileUpload } from "@/components/olmsFileUpload";
import { useFormContext, UseFormReturn } from "react-hook-form";
import { OperatorDocsEnum } from "@/sharedutilities/enum/amendments";
import { useCallback, useEffect, useState } from "react";
import { useApiErrorHandler } from "@/components/utils/error-handles";
import { useSession } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import { useLoading } from "@/hooks/use-loading";
import { Text } from "@/components/ui/typography";
import { createDocumentHandlers } from "@/components/utils/document-utils";
import { PesticidesManufacturingAmendmentApplicationtype } from "@/sharedinterfaces/seeds/seedsTypes";
import { PcoAmendmentType } from "@/sharedinterfaces/pesticides/amendment/pco/pcoAmendment.interface";
import { PesticidesFumigationFormData } from "@/sharedinterfaces/pesticides/Fumigation/PesticidesFumigationFormData";
import { OperatorDocs } from "@/sharedinterfaces/pesticides/amendment/pco/pcoAllAmendment.interface";
import { OLMSMultiSelectDropdown } from "@/components/OLMSMultiSelectField";

type RequiredDocsFieldPaths = keyof OperatorDocs;

const requiredDocsFields: RequiredDocsFieldPaths[] = [
  "copyOfAcademicCertificate",
  "fumigationRegistrationCertificate",
  "copyOfRecognitionCertificate",
];

const fieldToEnumMap: Record<RequiredDocsFieldPaths, string> = {
  copyOfAcademicCertificate: OperatorDocsEnum.COPY_OF_ACADEMIC_CERTIFICATE,
  fumigationRegistrationCertificate:
    OperatorDocsEnum.FUMIGATION_REGISTRATION_CERTIFICATE,
  copyOfRecognitionCertificate:
    OperatorDocsEnum.COPY_OF_RECOGNITION_CERTIFICATE,
};

export function PcoDeletionOfOperator({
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

  const operatorTrainingDetails =
    (amendmentApplication?.formData as PesticidesFumigationFormData)
      ?.operatorTrainingDetails || [];

  const items = operatorTrainingDetails.map((item) => ({
    label: `${item.nameOfOperator}`,
    value: item.nameOfOperator,
  }));

  const selectedLabel = watch("deletionOfOperator.nameOfOperator");

  useEffect(() => {
    let isMounted = true;

    const fetch = () => {
      if (isMounted) {
        if (Array.isArray(selectedLabel)) {
          const selectedOperators = selectedLabel;
          const filteredOperators = operatorTrainingDetails.filter((operator) =>
            selectedOperators.includes(operator.nameOfOperator)
          );
          form.setValue(
            "deletionOfOperator.existedOperator",
            filteredOperators
          );
        }
      }
    };

    fetch();

    return () => {
      isMounted = false;
    };
  }, [selectedLabel, form, operatorTrainingDetails]);

  const getInitialDocs = useCallback(
    (data?: PcoAmendmentType): OperatorDocs => ({
      copyOfAcademicCertificate: Array.isArray(
        data?.deletionOfOperator?.requiredDocs?.copyOfAcademicCertificate
      )
        ? data?.deletionOfOperator?.requiredDocs?.copyOfAcademicCertificate || []
        : data?.deletionOfOperator?.requiredDocs?.copyOfAcademicCertificate
          ? [data.deletionOfOperator.requiredDocs.copyOfAcademicCertificate]
          : [],
      fumigationRegistrationCertificate: Array.isArray(
        data?.deletionOfOperator?.requiredDocs?.fumigationRegistrationCertificate
      )
        ? data?.deletionOfOperator?.requiredDocs
            ?.fumigationRegistrationCertificate || []
        : data?.deletionOfOperator?.requiredDocs
            ?.fumigationRegistrationCertificate
          ? [data.deletionOfOperator.requiredDocs.fumigationRegistrationCertificate]
          : [],
      copyOfRecognitionCertificate: Array.isArray(
        data?.deletionOfOperator?.requiredDocs?.copyOfRecognitionCertificate
      )
        ? data?.deletionOfOperator?.requiredDocs?.copyOfRecognitionCertificate ||
          []
        : data?.deletionOfOperator?.requiredDocs?.copyOfRecognitionCertificate
          ? [data.deletionOfOperator.requiredDocs.copyOfRecognitionCertificate]
          : [],
    }),
    []
  );

  const [uploadDocuments, setUploadDocuments] = useState<OperatorDocs>(() =>
    getInitialDocs(amendmentApplication?.amendmentData as PcoAmendmentType)
  );

  useEffect(() => {
    const requiredDocs = (
      amendmentApplication?.amendmentData as PcoAmendmentType
    )?.deletionOfOperator?.requiredDocs;
    if (requiredDocs) {
      setUploadDocuments(getInitialDocs(amendmentApplication?.amendmentData as PcoAmendmentType));
      form.reset({
        ...form.getValues(),
        deletionOfOperator: {
          ...form.getValues("deletionOfOperator"),
          nameOfOperator:
            (amendmentApplication?.amendmentData as PcoAmendmentType)
              ?.deletionOfOperator?.nameOfOperator || [],
          existedOperator:
            (amendmentApplication?.amendmentData as PcoAmendmentType)
              ?.deletionOfOperator?.existedOperator || {},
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
    fieldPrefix: "deletionOfOperator.requiredDocs",
  });

  return (
    <div className="mb-4 mt-4">
      <div className="mb-4">
        <Text className="text-2xl font-semibold text-olms-primary-dark-blue mb-2">
          Operator details<span className="text-olms-secondary-red">*</span>
        </Text>
        <OLMSMultiSelectDropdown
          control={control}
          name="deletionOfOperator.nameOfOperator"
          label={"Choose particular of the insecticide "}
          items={items}
          placeholder="Choose the operator"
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
              name={`deletionOfOperator.requiredDocs.${field}`}
              label={field}
              text={fieldToEnumMap[field]}
              selectedFiles={uploadDocuments[field].map((doc: any) => doc.name)}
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