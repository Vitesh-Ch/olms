import React from "react";
import { useFormContext, UseFormReturn } from "react-hook-form";
import { Text } from "../../../../../../components/ui/typography";
import DynamicArrayInput from "../../../../../../components/shared/dynamic-array-input";
import { OlmsFormInput } from "../../../../../../components/olmsInputField";
import { OlmsDatePicker } from "@/components/olmsDatePicker";
import { OlmsDocsUpload } from "@/components/olmsDocUpload";
import { OlmsFileUpload } from "@/components/olmsFileUpload";
import {
  Upload,
  Document,
} from "@/sharedinterfaces/document/document.interface";
import { OperatorTrainingDetails } from "@/sharedinterfaces/pesticides/Fumigation/OperatorTrainingDetails";
import { PesticidesFumigationApplication } from "@/sharedinterfaces/pesticides/Fumigation/PesticidesFumigationApplication";
import { useParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { useLoading } from "@/hooks/use-loading";
import { useApiErrorHandler } from "@/components/utils/error-handles";
import { createDocumentHandlers } from "@/components/utils/document-utils";
import { useFileHandlers } from "@/components/utils/file-handlers";
import { OlmsDropdownField } from "@/components/olmsDropdownSearch";
import { DatePickerViews } from '@/components/DatePicker';

interface DropdownItem {
  value: string;
  label: string;
}

export function OperatorTrainingDetailsForm({
  namePrefix,
  form,
  applicationData,
  isAmendment,
  nameOfInsecticideOptions,
  applicationId,
}: {
  namePrefix: string;
  form: UseFormReturn<any>;
  applicationData?: PesticidesFumigationApplication;
  isAmendment?: boolean;
  nameOfInsecticideOptions?: DropdownItem[];
  applicationId?: string;
}) {
  const { control, watch, trigger } = useFormContext();
  const operatorTrainingDetails = watch(namePrefix) || [];
  const lastIndex = operatorTrainingDetails.length - 1;
  const lastEntry = operatorTrainingDetails[lastIndex] || {};
  const isLastEntryValid =
    lastEntry.nameOfOperator?.trim() &&
    lastEntry.nameOfTraining?.trim() && // Corrected typo
    lastEntry.durationOfTraining?.trim() &&
    lastEntry.certificateAwardedDate &&
    lastEntry.designation?.trim() &&
    lastEntry.qualification?.trim() &&
    lastEntry.copyOfAcademicCertificate &&
    Object.keys(lastEntry.copyOfAcademicCertificate).length > 0;


  const { id } = useParams<{ id: string }>();
  const { data: session } = useSession();
  const { showLoading, hideLoading } = useLoading();
  const accessToken = session?.accessToken ?? "";
  const authHeader = `Bearer ${accessToken}`;
  const handleApiError = useApiErrorHandler();

  const createHandlersForIndex = (index: number) => {
    return createDocumentHandlers<any>({
      form,
      setUploadDocuments: (docs) => {
        form.setValue(`${namePrefix}.${index}`, {
          ...form.getValues(`${namePrefix}.${index}`),
          ...docs,
        });
        trigger(`${namePrefix}.${index}`); // Trigger validation
      },
      id,
      authHeader,
      showLoading,
      hideLoading,
      handleApiError,
      fieldPrefix: `${namePrefix}.${index}`,
    });
  };

  const { handleFileUpload, handleFileRemove } = useFileHandlers();

  const handleFileUploadWrapper = async (
    files: Upload,
    fieldName: keyof OperatorTrainingDetails,
    index: number
  ) => {
    console.log("handleFileUploadWrapper =>", {
      files,
      fieldName,
      index,
      id: id ?? applicationData?.existingLicenseId,
      applicationId: applicationId ?? applicationData?.id,
    });
    const uploadedDoc = await handleFileUpload(
      files,
      fieldName,
      id ?? applicationId ?? applicationData?.id
    );    
    if (uploadedDoc) {
      form.clearErrors(`${namePrefix}.${index}.${fieldName}`);
      form.setValue(`${namePrefix}.${index}.${fieldName}`, uploadedDoc);
      trigger(`${namePrefix}.${index}.${fieldName}`); // Trigger validation
    }
  };

  const handleRemoveWrapper = async (
    docUrl: string,
    fieldName: keyof OperatorTrainingDetails,
    index: number
  ) => {
    await handleFileRemove(
      form,
      `${namePrefix}.${index}.${fieldName}`,
      docUrl,
      id ?? applicationId ?? applicationData?.id,
      applicationData
    );
    form.setValue(
      `${namePrefix}.${index}.${fieldName}`,
      fieldName === "copyOfAcademicCertificate" ? ({} as Document) : []
    );
    trigger(`${namePrefix}.${index}.${fieldName}`); // Trigger validation
  };

  return (
    <div className="space-y-4 rounded-lg border border-[#C1C1C1] bg-[#F4F4F4] p-6 opacity-100">
      <DynamicArrayInput
        form={form}
        name={namePrefix}
        defaultValue={{
          nameOfOperator: "",
          nameOfTraining: "", // Corrected typo
          durationOfTraining: "",
          certificateAwardedDate: "",
          designation: "",
          qualification: "",
          copyOfAcademicCertificate: {} as Document,
        }}
        addButton={<span className="text-white">+ Add New</span>}
        disable={!isLastEntryValid}
        title="Operator"
      >
        {(index: number) => {
          const { handleFilesUpload, handleFilesRemove } =
            createHandlersForIndex(index);
          return (
            <div className="mt-4 w-full">
              <Text className="text-md mb-4 text-left font-semibold text-black">
                {"Operator"} {index + 1}
              </Text>
              <div className="mt-4 grid grid-cols-3 gap-x-12 gap-y-7">
                <OlmsFormInput
                  control={control}
                  name={`${namePrefix}.${index}.nameOfOperator`}
                  label="Name of the Operator"
                  placeholder="Name of the Operator"
                />
                <OlmsFormInput
                  control={control}
                  name={`${namePrefix}.${index}.nameOfTraining`}
                  label="Name of the training/course"
                  placeholder="Name of the training/course"
                />
                <OlmsFormInput
                  control={control}
                  name={`${namePrefix}.${index}.durationOfTraining`}
                  label="Duration of the training/course"
                  placeholder="Duration of the training/course"
                />
                <DatePickerViews
                  control={control}
                  name={`${namePrefix}.${index}.certificateAwardedDate`}
                  label="Certificate awarded date"
                  placeHolder="Certificate awarded date"
                  views={['day', 'month', 'year']}
                  hideFutureDates
                />
                <OlmsFormInput
                  control={control}
                  name={`${namePrefix}.${index}.designation`}
                  label="Designation"
                  placeholder="Designation"
                />
                <OlmsFormInput
                  control={control}
                  name={`${namePrefix}.${index}.qualification`}
                  label="Qualification"
                  placeholder="Qualification"
                />
                {isAmendment && (
                  <OlmsDropdownField
                    control={control}
                    name={`${namePrefix}.${index}.nameOfInsecticide`}
                    label="Name of Insecticide"
                    items={nameOfInsecticideOptions ?? []}
                    placeholder="Choose Pesticide"
                  />
                )}
              </div>
              <div className="grid mt-5 gap-x-12 gap-y-7">
                <OlmsDocsUpload
                  control={control}
                  isPDFAllowed={true}
                  name={`${namePrefix}.${index}.copyOfAcademicCertificate`}
                  label="copyOfAcademicCertificate"
                  subLabel="Upload the Copy of the academic certificate"
                  onFileUpload={(files: Upload) =>
                    handleFileUploadWrapper(
                      files,
                      "copyOfAcademicCertificate",
                      index
                    )
                  }
                  onRemove={(doc: string) =>
                    handleRemoveWrapper(doc, "copyOfAcademicCertificate", index)
                  }
                />
                {/* <OlmsFileUpload
                  control={control}
                  name={`${namePrefix}.${index}.fumigationRegistrationCertificate`}
                  label="fumigationRegistrationCertificate"
                  text="Upload the copy of certificate of approval & registration of fumigation agency by PPA to GOI"
                  selectedFiles={
                    form
                      .getValues(
                        `${namePrefix}.${index}.fumigationRegistrationCertificate`
                      )
                      ?.map((doc: Document) => doc.name) || []
                  }
                  onFileUpload={(files: Upload) =>
                    handleFilesUpload(
                      files,
                      "fumigationRegistrationCertificate"
                    )
                  }
                  onRemove={(doc: string) =>
                    handleFilesRemove(
                      doc,
                      "fumigationRegistrationCertificate",
                      applicationId || "",
                      applicationData
                    )
                  }
                /> */}
                {/* <OlmsFileUpload
                  control={control}
                  name={`${namePrefix}.${index}.copyOfRecognitionCertificate`}
                  label="copyOfRecognitionCertificate"
                  text="Upload the copy of certificate of recognition & Accreditation of Fumigation Operator(s) along with verification & accreditation card by PPA to GOI"
                  selectedFiles={
                    form
                      .getValues(
                        `${namePrefix}.${index}.copyOfRecognitionCertificate`
                      )
                      ?.map((doc: Document) => doc.name) || []
                  }
                  onFileUpload={(files: Upload) =>
                    handleFilesUpload(files, "copyOfRecognitionCertificate")
                  }
                  onRemove={(doc: string) =>
                    handleFilesRemove(
                      doc,
                      "copyOfRecognitionCertificate",
                      applicationId || "",
                      applicationData
                    )
                  }
                /> */}
              </div>
            </div>
          );
        }}
      </DynamicArrayInput>
    </div>
  );
}
