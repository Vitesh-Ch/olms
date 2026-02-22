import { OlmsFileUpload } from "@/components/olmsFileUpload";
import { useFormContext, UseFormReturn } from "react-hook-form";
import { OlmsFormInput } from "@/components/olmsInputField";
import {
  ChangeOfFirmNameOrAddress,
  ChangeOfInsecticideFirmName,
} from "@/sharedutilities/enum/amendments";
import { useCallback, useEffect, useState } from "react";
import { useApiErrorHandler } from "@/components/utils/error-handles";
import { useSession } from "next-auth/react";
import { useParams, useSearchParams } from "next/navigation";
import { useLoading } from "@/hooks/use-loading";
import { Text } from "@/components/ui/typography";
import { createDocumentHandlers } from "@/components/utils/document-utils";
import { PesticidesManufacturingAmendmentApplicationtype } from "@/sharedinterfaces/seeds/seedsTypes";
import { RequiredDocsForFirmNameOrPremises } from "@/sharedinterfaces/pesticides/amendment/manufacturing/changeOfFirmName.interface";
import { ManufacturingAmendmentType } from "@/sharedinterfaces/pesticides/amendment/manufacturing/manufacturingAmendmentType";
import {
  getDistrictName,
  getMandalName,
  getVillageName,
} from "@/components/utils/helpers";
import AddressComponents from "@/components/addressFields";
import { BioPesticideTypes } from "@/sharedinterfaces/pesticides/amendment/bio-pesticide/bioPesticide.interface";
import { PcoAmendmentType } from "@/sharedinterfaces/pesticides/amendment/pco/pcoAmendment.interface";
import { BioPesticidesFormData } from "@/sharedinterfaces/pesticides/bioPesticides/bioPesticidesFormData.interface";
import { RetailAmendmentType } from "@/sharedinterfaces/pesticides/amendment/retail/retailAmendmentType";
import {
  RequiredDocsChangeOfSalePoint,
  RequiredDocsForChangeOfFirmName,
} from "@/sharedinterfaces/pesticides/amendment/retail/retailAllAmendments";
import { InsecticideFormData } from "@/sharedinterfaces/pesticides/insecticide/insecticideFormData.interface";
import { OlmsYesOrNoField } from "@/components/olmsYesOrNoField";
import { truncate } from "fs";

interface ExtendedAddress {
  coordinates?: string;
  doorNo?: string;
  location?: string;
  vtc?: string;
  mmc?: string;
  district?: string;
  pinCode?: string;
}

type RequiredDocsFieldPaths = keyof RequiredDocsChangeOfSalePoint;

const requiredDocsFields: RequiredDocsFieldPaths[] = [
  "formII",
  "affidivateFirm",
  "ownershipDoc",
];

const fieldToEnumMap: Record<RequiredDocsFieldPaths, string> = {
  formII: ChangeOfInsecticideFirmName.FORM_II,
  affidivateFirm: ChangeOfInsecticideFirmName.AFFIDAVIT_FIRM,
  ownershipDoc: ChangeOfInsecticideFirmName.OWNERSHIP_DOC,
};

const addressFields: { key: keyof ExtendedAddress; label: string }[] = [
  { key: "coordinates", label: "Coordinates" },
  { key: "doorNo", label: "Door No" },
  { key: "location", label: "Street/Area/Location" },
  { key: "vtc", label: "Village/Town/City" },
  { key: "mmc", label: "Mandal" },
  { key: "district", label: "District" },
  { key: "pinCode", label: "Pincode" },
];

export function DeletionOfSalePointInsecticide({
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
  const searchParams = useSearchParams();
  const id = searchParams.get("applicationId") ?? "";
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
    ): RequiredDocsChangeOfSalePoint => ({
      formII:
        (data as RetailAmendmentType)?.deletionOfSalePoint?.requiredDocs
          ?.formII || [],
      affidivateFirm:
        (data as RetailAmendmentType)?.deletionOfSalePoint?.requiredDocs
          ?.affidivateFirm || [],
      ownershipDoc:
        (data as RetailAmendmentType)?.deletionOfSalePoint?.requiredDocs
          ?.ownershipDoc || [],
    }),
    []
  );

  const [uploadDocuments, setUploadDocuments] =
    useState<RequiredDocsChangeOfSalePoint>(() =>
      getInitialDocs(amendmentApplication?.amendmentData)
    );

  useEffect(() => {
    const requiredDocs = (
      amendmentApplication?.amendmentData as RetailAmendmentType
    )?.deletionOfSalePoint?.requiredDocs;
    if (requiredDocs) {
      setUploadDocuments(
        getInitialDocs(
          amendmentApplication?.amendmentData as RetailAmendmentType
        )
      );
      form.reset({
        ...form.getValues(),
        deletionOfSalePoint: {
          ...form.getValues("changeOfSalePoint"),
          existingSalePointAddress:
            (amendmentApplication?.formData as InsecticideFormData)
              ?.salePointAddress?.address || {},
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
    fieldPrefix: "deletionOfSalePoint.requiredDocs",
  });

  const saleAddress = (amendmentApplication?.formData as InsecticideFormData)
    ?.salePointAddress?.address as ExtendedAddress;

  return (
    <div className="mb-4 mt-4">
      <div>
        <Text className="text-2xl font-semibold text-olms-primary-dark-blue">
          Existing Sale Point Address Details{" "}
          <span className="text-olms-secondary-red">*</span>
        </Text>
        <div className="rounded-lg p-6 w-full bg-[#F4F4F4]">
          <Text className="font-semibold text-md text-black text-left mb-4">
            Address of the Sale Point:
          </Text>
          {saleAddress && typeof saleAddress === "object" ? (
            <div>
              {addressFields.map(({ key, label }) => {
                const value = saleAddress[key];
                if (!value) return null;

                let displayValue = String(value);

                if (key === "district") {
                  displayValue = getDistrictName(value ?? "") || displayValue;
                } else if (key === "mmc") {
                  displayValue =
                    getMandalName(saleAddress.district ?? "", value ?? "") ||
                    displayValue;
                } else if (key === "vtc") {
                  displayValue =
                    getVillageName(
                      saleAddress.district ?? "",
                      saleAddress.mmc ?? "",
                      value ?? ""
                    ) || displayValue;
                }
                return (
                  <div key={key}>
                    <strong>{label}:</strong> {displayValue}
                  </div>
                );
              })}
            </div>
          ) : (
            <p>No Address Data Available</p>
          )}
        </div>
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
              name={`deletionOfSalePoint.requiredDocs.${field}`}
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
