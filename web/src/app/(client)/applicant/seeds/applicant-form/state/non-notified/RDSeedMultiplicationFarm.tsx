import React, { useState } from "react";
import { useFormContext, UseFormReturn } from "react-hook-form";
import { Text } from "@/components/ui/typography";
import DynamicArrayInput from "@/components/shared/dynamic-array-input";
import { OlmsFormInput } from "@/components/olmsInputField";
import { formatTitleCase } from "@/components/utils/helpers";
import { OlmsDropdownField } from "@/components/olmsDropdownSearch";
import { Ownership } from "@/components/utils/dropdown-options";
import { OlmsDocsUpload } from "@/components/olmsDocUpload";
import { OlmsDatePicker } from "@/components/olmsDatePicker";
import { useFileHandlers } from "@/components/utils/file-handlers";
import { SeedMulitplicationFarm } from "@/sharedinterfaces/additionalInterfaces/seedMultiplicationFarm.interface";
import { useParams } from "next/navigation";
import {
  Document,
  Upload,
} from "@/sharedinterfaces/document/document.interface";
import { AddressComponents } from "@/components/addressFields";
import { SeedsStateApplicationType } from "@/sharedinterfaces/seeds/seedsTypes";

export function RDSeedsMultiplicationFarm({
  namePrefix,
  form,
  isCropFieldRequired,
  buttonName,
  applicationData,
}: {
  namePrefix: string;
  form: UseFormReturn<any>;
  isCropFieldRequired: boolean;
  buttonName: string;
  applicationData?: SeedsStateApplicationType;
}) {
  const { control, watch } = useFormContext();
  const seedMultiplicationDetails = watch(namePrefix) || [];
  const lastIndex = seedMultiplicationDetails.length - 1;
  const lastEntry = seedMultiplicationDetails[lastIndex] || {};

  const isLastEntryValid =
    lastEntry.surveyNumber?.trim() &&
    lastEntry.address?.vtc?.trim() &&
    lastEntry?.address?.location?.trim() &&
    lastEntry.address?.mmc?.trim() &&
    lastEntry.address?.district?.trim() &&
    lastEntry.address?.subDivision?.trim() &&
    lastEntry.address?.pinCode?.trim() &&
    lastEntry.address?.state?.trim() &&
    lastEntry.areaInAcres &&
    lastEntry.irrigationFacility?.trim() &&
    (!isCropFieldRequired || lastEntry.crop?.trim()) &&
    lastEntry.mechanizationDetails?.trim() &&
    lastEntry.typeOfOwnership && 
    (lastEntry.taxDocument || (lastEntry.dateOfValidity && lastEntry.leaseDocument && lastEntry.lessorDocument));

  const { handleFileUpload, handleFileRemove } = useFileHandlers();
  const { id } = useParams<{ id: string }>();

  const handleFileUploadWrapper = async (
    files: Upload,
    fieldName: keyof SeedMulitplicationFarm,
    index: number
  ) => {
    const uploadedDoc = await handleFileUpload(files, fieldName, id);

    if (uploadedDoc) {
      const fieldPath = `${namePrefix}.${index}.${fieldName}`;

      form.clearErrors(fieldPath);
      form.setValue(fieldPath, uploadedDoc);
      console.log(form.getValues(fieldPath), "form");
    }
  };

  const handleRemoveWrapper = async (
    docUrl: string,
    fieldName: keyof SeedMulitplicationFarm,
    index: number
  ) => {
    await handleFileRemove(
      form,
      `${namePrefix}.${index}.${fieldName}`,
      docUrl,
      id,
      applicationData
    );
    const fieldPath = `${namePrefix}.${index}.${fieldName}`;
    form.setValue(fieldPath, {} as Document);
    form.trigger(fieldPath);
  };

  return (
    <div className="space-y-4">
      <DynamicArrayInput
        form={form}
        name={namePrefix}
        defaultValue={{
          surveyNumber: "",
          address: {
            vtc: "",
            location: "",
            mmc: "",
            district: "",
            subDivision: "",
            pinCode: "",
            state: "",
          },
          areaInAcres: undefined,
          irrigationFacility: "",
          crop: "",
          mechanizationDetails: "",
          typeOfOwnership: "",
          taxDocument: undefined,
          dateOfValidity: undefined,
          lessorDocument: undefined,
          leaseDocument: undefined,
        }}
        addButton={<span className="text-white">+ Add {buttonName}</span>}
        disable={!isLastEntryValid}
        title={buttonName}
      >
        {(index: number) => {
          const entry = seedMultiplicationDetails[index] || {};
          const typeOfOwnership = entry.typeOfOwnership;

          return (
            <div className="mt-4 w-full rounded-lg border border-[#C1C1C1] bg-[#F4F4F4] p-6 opacity-100">
              <Text className="text-md mb-4 text-left font-semibold text-black">
                {buttonName} {index + 1}
              </Text>
              <div className="mt-4 gap-x-12 gap-y-7">
                <AddressComponents
                  control={control}
                  isState={true}
                  isGeolocation={false}
                  isDoorNumber={false}
                  namePrefix={`${namePrefix}.${index}.address`}
                />
              </div>
              <div className="mt-4 grid grid-cols-3 gap-x-12 gap-y-7">
                <OlmsFormInput
                  control={control}
                  name={`${namePrefix}.${index}.surveyNumber`}
                  label="Survey Number"
                  placeholder="Survey Number"
                />
                <OlmsFormInput
                  control={control}
                  name={`${namePrefix}.${index}.areaInAcres`}
                  label="Area in Acres"
                  placeholder="Area in Acres"
                  type="number"
                />
                <OlmsFormInput
                  control={control}
                  name={`${namePrefix}.${index}.irrigationFacility`}
                  label="Irrigation Facility"
                  placeholder="Irrigation Facility"
                />
                {isCropFieldRequired && (
                  <OlmsFormInput
                    control={control}
                    name={`${namePrefix}.${index}.crop`}
                    label="Crop on which research being done"
                    placeholder="Crop on which research being done"
                  />
                )}
                <OlmsFormInput
                  control={control}
                  name={`${namePrefix}.${index}.mechanizationDetails`}
                  label="Mechanization Details"
                  placeholder="Mechanization Details"
                />
                <OlmsDropdownField
                  control={control}
                  name={`${namePrefix}.${index}.typeOfOwnership`}
                  label="Type of Ownership"
                  placeholder="Type of Ownership"
                  items={Ownership}
                />

                {typeOfOwnership === "Own" && (
                  <OlmsDocsUpload
                    isPDFAllowed={true}
                    control={control}
                    name={`${namePrefix}.${index}.taxDocument`}
                    label="taxDocument"
                    subLabel="Upload required document"
                    onFileUpload={(files: Upload) => {
                      handleFileUploadWrapper(files, "taxDocument", index);
                    }}
                    onRemove={(doc: string) =>
                      handleRemoveWrapper(doc, "taxDocument", index)
                    }
                  />
                )}
                {typeOfOwnership === "Rented" && (
                  <>
                    <OlmsDatePicker
                      control={control}
                      name={`${namePrefix}.${index}.dateOfValidity`}
                      label="Date of Validity"
                    />
                    <OlmsDocsUpload
                      isPDFAllowed={true}
                      control={control}
                      name={`${namePrefix}.${index}.lessorDocument`}
                      label="lessorDocument"
                      subLabel="Upload Lessor Proof"
                      onFileUpload={(files: Upload) => {
                        handleFileUploadWrapper(files, "lessorDocument", index);
                      }}
                      onRemove={(doc: string) =>
                        handleRemoveWrapper(doc, "lessorDocument", index)
                      }
                    />
                    <OlmsDocsUpload
                      isPDFAllowed={true}
                      control={control}
                      name={`${namePrefix}.${index}.leaseDocument`}
                      label="leaseDocument"
                      subLabel="Upload Lease Agreement"
                      onFileUpload={(files: Upload) => {
                        handleFileUploadWrapper(files, "leaseDocument", index);
                      }}
                      onRemove={(doc: string) =>
                        handleRemoveWrapper(doc, "leaseDocument", index)
                      }
                    />
                  </>
                )}
              </div>
            </div>
          );
        }}
      </DynamicArrayInput>
    </div>
  );
}
