import { OlmsFileUpload } from "@/components/olmsFileUpload";
import { useFormContext, UseFormReturn } from "react-hook-form";
import { OlmsFormInput } from "@/components/olmsInputField";
import {
  ChangeOfFirmNameOrAddress,
  ChangeOfInsecticideFirmName,
  ChangeOfInsecticideOwnerShip,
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
  RequiredDocsForChangeOfFirmName,
  RequiredDocsForChangeOfOwnership,
} from "@/sharedinterfaces/pesticides/amendment/retail/retailAllAmendments";
import { InsecticideFormData } from "@/sharedinterfaces/pesticides/insecticide/insecticideFormData.interface";
import { OlmsDropdownField } from "@/components/olmsDropdownSearch";
import { InsecticidesFirmTypes } from "@/components/utils/dropdown-options";

interface ExtendedAddress {
  coordinates?: string;
  doorNo?: string;
  location?: string;
  vtc?: string;
  mmc?: string;
  district?: string;
  pinCode?: string;
}

type RequiredDocsFieldPaths = keyof RequiredDocsForChangeOfOwnership;

const requiredDocsFields: RequiredDocsFieldPaths[] = [
  "formII",
  "affidivateFirm",
  "autherizationDocument",
];

const fieldToEnumMap: Record<RequiredDocsFieldPaths, string> = {
  formII: ChangeOfInsecticideOwnerShip.FORM_II,
  affidivateFirm: ChangeOfInsecticideOwnerShip.AFFIDAVIT_FIRM,
  autherizationDocument: ChangeOfInsecticideOwnerShip.autherizationDocument,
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

export function ChangeOfOwnershipInsecticide({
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
    ): RequiredDocsForChangeOfOwnership => ({
      formII:
        (data as RetailAmendmentType)?.changeOfOwnership?.requiredDocs
          ?.formII || [],
      affidivateFirm:
        (data as RetailAmendmentType)?.changeOfOwnership?.requiredDocs
          ?.affidivateFirm || [],
      autherizationDocument:
        (data as RetailAmendmentType)?.changeOfOwnership?.requiredDocs
          ?.autherizationDocument || [],
    }),
    []
  );

  const [uploadDocuments, setUploadDocuments] =
    useState<RequiredDocsForChangeOfOwnership>(() =>
      getInitialDocs(amendmentApplication?.amendmentData)
    );

  useEffect(() => {
    const requiredDocs = (
      amendmentApplication?.amendmentData as RetailAmendmentType
    )?.changeOfOwnership?.requiredDocs;
    if (requiredDocs) {
      setUploadDocuments(
        getInitialDocs(
          amendmentApplication?.amendmentData as RetailAmendmentType
        )
      );
      form.reset({
        ...form.getValues(),
        changeOfOwnership: {
          ...form.getValues("changeOfOwnership"),
          proposedOwnerShipDetails:
            (amendmentApplication?.amendmentData as RetailAmendmentType)
              ?.changeOfOwnership?.proposedOwnerShipDetails || {},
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
    fieldPrefix: "changeOfOwnership.requiredDocs",
  });

  const saleAddress = (amendmentApplication?.formData as InsecticideFormData)
    ?.insecticideFirmDetails?.address as ExtendedAddress;

  return (
    <div className="mb-4 mt-4">
      <div>
        <Text className="text-2xl font-semibold text-olms-primary-dark-blue">
          Existing Firm Name <span className="text-olms-secondary-red">*</span>
        </Text>
        <div className="rounded-lg p-6 w-full bg-[#F4F4F4] mt-4">
          <Text className="font-semibold text-md text-black text-left mt-4">
            Name of the Concern:
          </Text>

          <Text className="text-gray-700">
            {
              (amendmentApplication?.formData as InsecticideFormData)
                ?.insecticideFirmDetails?.firmName
            }
          </Text>
          <Text className="font-semibold text-md text-black text-left mt-4">
            Adhar Card No:
          </Text>

          <Text className="text-gray-700">
            {
              (amendmentApplication?.formData as InsecticideFormData)
                ?.insecticideFirmDetails?.concernAdharNumber
            }
          </Text>
          <Text className="font-semibold text-md text-black text-left mt-4">
            Address of the concern:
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

      <div className="mt-4">
        <Text className="text-2xl font-semibold text-olms-primary-dark-blue mt-4 mb-3">
          Proposed ownership details{" "}
          <span className="text-olms-secondary-red">*</span>
        </Text>
        <div className="grid grid-cols-3 gap-x-11 gap-y-7">
          <OlmsFormInput
            control={control}
            name="changeOfOwnership.proposedOwnerShipDetails.firmName"
            label="New Firm Name"
            placeholder="Enter new firm name"
            type="text"
          />
          <OlmsFormInput
            control={control}
            name="changeOfOwnership.proposedOwnerShipDetails.concernName"
            label="Name of the concerned"
            placeholder="Name of the concerned"
          />
          <OlmsDropdownField
            control={control}
            name="changeOfOwnership.proposedOwnerShipDetails.dealerType"
            label="Ownership Type"
            items={InsecticidesFirmTypes}
            placeholder="Enter Ownership Type"
          />
          <OlmsFormInput
            control={control}
            name="changeOfOwnership.proposedOwnerShipDetails.concernAdharNumber"
            label="Aadhaar number "
            placeholder="Aadhaar number of the concerned"
            maxLength={12}
          />
        </div>
        <Text className="text-2xl font-semibold text-olms-primary-dark-blue mt-4 mb-3">
          Proposed address of concern{" "}
          <span className="text-olms-secondary-red">*</span>
        </Text>
        <div className="mt-4">
          <AddressComponents
            control={control}
            namePrefix="changeOfOwnership.proposedOwnerShipDetails.address"
            isGeolocation={true}
          />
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
              name={`changeOfOwnership.requiredDocs.${field}`}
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
