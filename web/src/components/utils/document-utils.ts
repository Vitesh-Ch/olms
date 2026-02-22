import { UseFormReturn } from "react-hook-form";
import { Upload, DocumentUpload, Document } from "@/sharedinterfaces/document/document.interface";
import { FertilizerApplicationDataType, PesticidesApplication, RenewalApplicationType, SeedsApplicationType } from "@/sharedinterfaces/seeds/seedsTypes";
import { SeedsReportsApplication } from "@/sharedinterfaces/seeds/reports/SeedsReportsApplication.interface";
import { PesticidesReportApplication } from "@/sharedinterfaces/pesticides/reports/pesticidesReportApplication.interface";
import { ApplicationStatus } from "@/sharedinterfaces/applicationStatus/applicationStatus.interface";
import { FertilizerRetailApplication } from "@/sharedinterfaces/fertilizers/retail/fertilizersRetailApplication.interface";
import { FertilizersWholesaleApplication } from "@/sharedinterfaces/fertilizers/wholesale/fertilizersWholesaleApplication.interface";
import { LegacyFertilizerDetails } from "@/sharedinterfaces/legacy/legacy.interface";

type DocumentState = Record<string, { name: string; id: string; url: string }[]>;

interface DocumentHandlersProps<T extends DocumentState> {
  form: UseFormReturn<any, undefined>;
  setUploadDocuments: React.Dispatch<React.SetStateAction<T>>;
  id: string;
  authHeader: string;
  showLoading: () => void;
  hideLoading: () => void;
  handleApiError: (error: unknown) => void;
  fieldPrefix: string;
}

export function createDocumentHandlers<T extends DocumentState>({
  form,
  setUploadDocuments,
  id,
  authHeader,
  showLoading,
  hideLoading,
  handleApiError,
  fieldPrefix,
}: DocumentHandlersProps<T>) {
  const handleFilesUpload = async (files: Upload, fieldName: string, text?: string) => {
    try {
      showLoading();
      const response = await fetch(`/api/documents/${id}`, {
        method: "PUT",
        body: JSON.stringify(files),
        headers: {
          Authorization: authHeader,
          "Content-Type": "application/json",
        },
      });

      if (response.status === 500) {
        handleApiError("Unable to upload the file. It may be corrupted or contain unsupported content. Please try again or try uploading a different file.");
      }

      const result = (await response.json()) as DocumentUpload;
      const fieldResult = (result as any)[fieldName as string] as
        | { name: string; id?: string; url?: string; base64Url?: string }[]
        | undefined;

      if (!fieldResult?.length) return;

      const newDocuments = fieldResult
        .map((doc) => {
          const matchingFile = files[fieldName]?.find((f) => f.name === doc.name);
          return {
            name: doc.name,
            id: doc.id,
            url: doc.url,
            base64Url: doc.base64Url,
            label: matchingFile?.text || '',
            key: fieldName
          };
        })
        .filter((doc) => doc.name);

      const fieldPath = `${fieldPrefix}.${String(fieldName)}` as const;
      const existingDocuments = form.getValues(fieldPath) ?? [];
      const mergedDocuments = [...existingDocuments, ...newDocuments].filter(
        (doc, index, self) => self.findIndex((d) => d.name === doc.name) === index
      );

      form.setValue(fieldPath, mergedDocuments, { shouldValidate: true });
      form.clearErrors(fieldPath);
      await form.trigger(fieldPath);

      setUploadDocuments((prev) => ({
        ...prev,
        [fieldName]: mergedDocuments.length ? mergedDocuments : undefined,
      }));
    } catch (error) {
      handleApiError(error);
    } finally {
      hideLoading();
    }
  };

  const handleFilesRemove = async (
    docUrl: string,
    label: string,
    applicationId: string,
    applicationData?: SeedsApplicationType | FertilizerRetailApplication | FertilizersWholesaleApplication | LegacyFertilizerDetails | PesticidesApplication | RenewalApplicationType | SeedsReportsApplication | FertilizerApplicationDataType | PesticidesReportApplication | ApplicationStatus,
    isReportsApplication?: boolean,
  ): Promise<void> => {
    if (!docUrl) return;
    console.log("applicationId", applicationId, applicationData);
    try {
      showLoading();
      const fieldName = isReportsApplication ? label : (`${fieldPrefix}.${String(label)}` as const);
      const currentValue = form.getValues(fieldName);
      const newValue = Array.isArray(currentValue)
        ? currentValue.filter((doc) => doc.url !== docUrl)
        : [];

      form.setValue(fieldName, newValue);

      if (applicationData) {
        if (isReportsApplication) {
          (applicationData as SeedsReportsApplication).reportsData.uploadSignedFormD = [] as Document[];
        } else {
          updateNestedObject((applicationData as any).formData, fieldName, newValue);
        }
      }

      const response = await fetch(`/api/documents/${docUrl}`, {
        method: "DELETE",
        headers: {
          Authorization: authHeader,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          applicationId,
          applicationData,
        }),
      });

      if (!response.ok) throw new Error("Failed to delete document");

      setUploadDocuments((prev) => ({
        ...prev,
        [label]: newValue.length ? newValue : ([] as Document[]),
      }));

      form.trigger(fieldName);
    } catch (error) {
      handleApiError(error);
    } finally {
      hideLoading();
    }
  };


  return { handleFilesUpload, handleFilesRemove };
}


export const updateNestedObject = (obj: Record<string, any>, path: string, value: any) => {
  const keys = path.split(".");
  let current = obj;

  for (let i = 0; i < keys.length - 1; i++) {
    const key = keys[i];

    if (!(key in current)) {
      current[key] = {};
    }
    current = current[key];
  }

  current[keys[keys.length - 1]] = value;
};