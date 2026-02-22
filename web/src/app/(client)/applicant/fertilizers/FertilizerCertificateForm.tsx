import React, { useState } from "react";
import { useFormContext, UseFormReturn } from "react-hook-form";
import { OlmsFileUpload } from "@/components/olmsFileUpload";
import { createDocumentHandlers } from "@/components/utils/document-utils";
import { useSession } from "next-auth/react";
import { useLoading } from "@/hooks/use-loading";
import { useParams } from "next/navigation";
import { useApiErrorHandler } from "@/components/utils/error-handles";
import { FertilizersManufacturingFLicenseApplication } from "@/sharedinterfaces/fertilizers/manufacturing/manufacturingFLicenseApplication.interface";
import {
  Certificate,
  FertilizersManufacturingFLicenseFormData,
} from "@/sharedinterfaces/fertilizers/manufacturing/fertilizerManufacturingFLicenseFormData";
import { OlmsFormInput } from "@/components/olmsInputField";
import { FertilizerFileUpload } from "@/components/utils/fertilizerFileUpload";
import { OlmsDropdownField } from "@/components/olmsDropdownSearch";
import states from "@/sharedlocations/states.json";

export function FertilizerCertificateForm({
  namePrefix,
  applicationData,
  form,
}: {
  form: UseFormReturn<any>;
  namePrefix: string;
  applicationData: FertilizersManufacturingFLicenseApplication;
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
    data?: FertilizersManufacturingFLicenseFormData
  ): Partial<Certificate> => ({
    sourceCertificate: Array.isArray(data?.registrationAuthority?.certificate)
      ? data.registrationAuthority.certificate.flatMap(
          (certificate: Certificate) => certificate.sourceCertificate || []
        )
      : undefined,
  });

  const [uploadDocuments, setUploadDocuments] = useState<Partial<Certificate>>(
    () => getInitialDocs(applicationData.formData)
  );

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

  const stateData = states.states.map((state) => ({
    label: state.label,
    value: state.value,
  }));

  return (
    <div>
      <div className="grid grid-cols-4 gap-x-12 gap-y-7">
        <OlmsDropdownField
          control={control}
          name={`${namePrefix}.state`}
          label="Select state"
          items={stateData}
          placeholder="Select state"
        />

        <OlmsFormInput
          control={control}
          name={`${namePrefix}.resgistringAuthority`}
          label="Registering authority"
          placeholder="Registering authority"
        />
        <OlmsFormInput
          control={control}
          name={`${namePrefix}.typeOfLicense`}
          label="Type of license"
          placeholder="Type of license"
        />
        <OlmsFormInput
          control={control}
          name={`${namePrefix}.licenseNumber`}
          label="License number"
          placeholder="License number"
        />
        <OlmsFormInput
          control={control}
          name={`${namePrefix}.firmDetails`}
          label="Firm details"
          placeholder="Firm details"
        />
        <OlmsFormInput
          control={control}
          name={`${namePrefix}.productDetails`}
          label="Product details"
          placeholder="Product details"
        />
      </div>
      <div className="mt-6 grid grid-cols-2  gap-x-12 gap-y-7">
        <FertilizerFileUpload
          control={control}
          name={`${namePrefix}.sourceCertificate`}
          label="sourceCertificate"
          text="Upload certificate"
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
