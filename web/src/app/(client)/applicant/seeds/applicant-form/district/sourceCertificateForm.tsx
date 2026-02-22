import React, { useState } from "react";
import { useFormContext, UseFormReturn } from "react-hook-form";
import { OlmsFormInput } from "../../../../../../components/olmsInputField";
import { cropData } from "@/components/utils/dropdown-options";
import { OlmsDatePicker } from "@/components/olmsDatePicker";
import { OLMSMultiSelectDropdown } from "@/components/OLMSMultiSelectField";
import { OlmsFileUpload } from "@/components/olmsFileUpload";
import { SeedsDistrictFormData } from "@/sharedinterfaces/seeds/district/seedsDistrictFormData";
import { SourceCertificate } from "@/sharedinterfaces/additionalInterfaces/sourceCertificate.interface";
import { SeedsDistrictApplication } from "@/sharedinterfaces/seeds/district/seedsDistrictApplication.interface";
import { createDocumentHandlers } from "@/components/utils/document-utils";
import { useSession } from "next-auth/react";
import { useLoading } from "@/hooks/use-loading";
import { useParams } from "next/navigation";
import { useApiErrorHandler } from "@/components/utils/error-handles";
import { Document } from "@/sharedinterfaces/document/document.interface";
import {DatePickerViews} from "@/components/DatePicker";

export function SourceCertificateForm({
  namePrefix,
  applicationData,
  form,
}: {
  form: UseFormReturn<any>;
  namePrefix: string;
  applicationData: SeedsDistrictApplication;
}) {
  const { data: session } = useSession();
  const accessToken = session?.accessToken ?? "";
  const { id } = useParams<{ id: string }>();
  const authHeader = `Bearer ${accessToken}`;
  const { showLoading, hideLoading } = useLoading();
  const handleApiError = useApiErrorHandler();

  const {
    control,
    formState: { errors },
  } = useFormContext();

  const getInitialDocs = (
    data?: SeedsDistrictFormData
  ): Partial<SourceCertificate> => ({
    sourceCertificate:
      data?.sourceCertificateDetails?.flatMap(
        (sourceCertificate: SourceCertificate) =>
          sourceCertificate.sourceCertificate || []
      ) || undefined,
  });

  const [uploadDocuments, setUploadDocuments] = useState<
    Partial<SourceCertificate>
  >(() => getInitialDocs(applicationData.formData));

  const { handleFilesUpload, handleFilesRemove } = createDocumentHandlers<any>({
    form,
    setUploadDocuments,
    id,
    authHeader,
    showLoading,
    hideLoading,
    handleApiError,
    fieldPrefix: namePrefix,
  });

  return (
    <div>
      <div className="grid grid-cols-4 gap-x-12 gap-y-7">
        <OlmsFormInput
          control={control}
          name={`${namePrefix}.firmName`}
          label="Name of firm"
          placeholder="Name of firm"
        />
        <OlmsFormInput
          control={control}
          name={`${namePrefix}.firmAddress`}
          label="Address of the firm"
          placeholder="Address of the firm"
        />
        <OlmsFormInput
          control={control}
          name={`${namePrefix}.licenseNumber`}
          label="Seed License No"
          placeholder="Seed License Number"
        />
        <DatePickerViews
          control={control}
          name={`${namePrefix}.expiryDate`}
          placeHolder="Valid Upto"
          label="Valid Upto"
          hidePastDates
        />
      </div>
      <div className="mt-6 grid grid-cols-2  gap-x-12 gap-y-7">
        <OLMSMultiSelectDropdown
          control={control}
          name={`${namePrefix}.cropKind`}
          label="Name of the crop"
          items={cropData}
          placeholder="Name of the crop"
        />
         <OlmsFileUpload
          control={control}
          name={`${namePrefix}.sourceCertificate`}
          label="sourceCertificate"
          text="Certificate of Source of seed from Seed Producer Companies."
          onFileUpload={(files) =>
            handleFilesUpload(files, "sourceCertificate")
          }
          onRemove={(doc) =>
            handleFilesRemove(doc, "sourceCertificate", id, applicationData)
          }
        />
      </div>
    </div>
  );
}
