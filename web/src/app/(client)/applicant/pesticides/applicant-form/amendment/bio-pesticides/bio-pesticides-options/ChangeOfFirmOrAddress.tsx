import { OlmsFileUpload } from "@/components/olmsFileUpload";
import { useFormContext, UseFormReturn } from "react-hook-form";
import { OlmsFormInput } from "@/components/olmsInputField";
import { ChangeOfFirmNameOrAddress } from "@/sharedutilities/enum/amendments";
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
import { LeaveLicenseAmendmentType } from "@/sharedinterfaces/pesticides/amendment/leaveLicense/leaveLicense.interface";
import { PesticidesLeaveLicenseFormData } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesLeaveLicenseFormData.interface";

interface ExtendedAddress {
  coordinates?: string;
  doorNo?: string;
  location?: string;
  vtc?: string;
  mmc?: string;
  district?: string;
  pinCode?: string;
}

type RequiredDocsFieldPaths = keyof RequiredDocsForFirmNameOrPremises;

const requiredDocsFields: RequiredDocsFieldPaths[] = [
  "requestLetter",
  "copyOfLicense",
  "chemistAffidavit",
  "certificateOfIndustries",
  "doctorLetter",
  "appcbOrder",
];

const fieldToEnumMap: Record<RequiredDocsFieldPaths, string> = {
  chemistAffidavit:
    ChangeOfFirmNameOrAddress.CHEMIST_AFFIDAVIT,
  certificateOfIndustries: ChangeOfFirmNameOrAddress.INDUSTIES_CERTIFICATE,
  appcbOrder: ChangeOfFirmNameOrAddress.APPCB_ORDER,
  doctorLetter: ChangeOfFirmNameOrAddress.DOCTOR_LETTER,
  copyOfLicense: ChangeOfFirmNameOrAddress.COPY_OF_LICENSE,
  requestLetter: ChangeOfFirmNameOrAddress.REQUEST_LETTER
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

export function BioPesticdesChangeOfFirmNameOrAddresss({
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
    console.log("formstate.errors", formState.errors);
  }, [formState.errors]);

  const getInitialDocs = useCallback(
    (
      data?:
        | RetailAmendmentType
        | PcoAmendmentType
        | ManufacturingAmendmentType
        | BioPesticideTypes
    ): RequiredDocsForFirmNameOrPremises => ({
      chemistAffidavit:
        (data as ManufacturingAmendmentType)?.changeOfFirmNameOrPremises
          ?.requiredDocs?.chemistAffidavit || [],
      certificateOfIndustries:
        (data as ManufacturingAmendmentType)?.changeOfFirmNameOrPremises
          ?.requiredDocs?.certificateOfIndustries || [],
      appcbOrder:
        (data as ManufacturingAmendmentType)?.changeOfFirmNameOrPremises
          ?.requiredDocs?.appcbOrder || [],
      doctorLetter:
        (data as ManufacturingAmendmentType)?.changeOfFirmNameOrPremises
          ?.requiredDocs?.doctorLetter || [],
      copyOfLicense:
        (data as ManufacturingAmendmentType)?.changeOfFirmNameOrPremises
          ?.requiredDocs?.copyOfLicense || [],
      requestLetter:
        (data as ManufacturingAmendmentType)?.changeOfFirmNameOrPremises
          ?.requiredDocs?.requestLetter || [],
    }),
    []
  );

  const [uploadDocuments, setUploadDocuments] =
    useState<RequiredDocsForFirmNameOrPremises>(() =>
      getInitialDocs(amendmentApplication?.amendmentData)
    );

  useEffect(() => {
    const requiredDocs = (
      amendmentApplication?.amendmentData as
        | BioPesticideTypes
        | LeaveLicenseAmendmentType
    )?.changeOfFirmNameOrPremises?.requiredDocs;
    if (requiredDocs) {
      setUploadDocuments(getInitialDocs(amendmentApplication?.amendmentData));
      form.reset({
        ...form.getValues(),
        changeOfFirmNameOrPremises: {
          ...form.getValues("changeOfFirmNameOrPremises"),
          oldFirmName:
            (
              amendmentApplication?.amendmentData as
                | BioPesticideTypes
                | LeaveLicenseAmendmentType
            )?.changeOfFirmNameOrPremises?.existedFirmName || "",
          firmName:
            (
              amendmentApplication?.amendmentData as
                | BioPesticideTypes
                | LeaveLicenseAmendmentType
            )?.changeOfFirmNameOrPremises?.proposedFirmName || "",
          proposedManufacturingAddress:
            (
              amendmentApplication?.amendmentData as
                | BioPesticideTypes
                | LeaveLicenseAmendmentType
            )?.changeOfFirmNameOrPremises?.proposedManufacturingAddress || {},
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
    fieldPrefix: "changeOfFirmNameOrPremises.requiredDocs",
  });

  const saleAddress = (
    amendmentApplication?.formData as
      | BioPesticidesFormData
      | PesticidesLeaveLicenseFormData
  )?.manufacturingAddress as ExtendedAddress;

  return (
    <div className="mb-4 mt-4">
      <div>
        <Text className="text-2xl font-semibold text-olms-primary-dark-blue">
          Existing Firm Name <span className="text-olms-secondary-red">*</span>
        </Text>
        <div className="rounded-lg p-6 w-full bg-[#F4F4F4] mt-4">
          <Text className="font-semibold text-md text-black text-left mt-4">
            Existing firm name
          </Text>

          <Text className="text-gray-700">
            {
              (
                amendmentApplication?.formData as
                  | BioPesticidesFormData
                  | PesticidesLeaveLicenseFormData
              )?.firmDetails?.firmName
            }
          </Text>
          <Text className="font-semibold text-md text-black text-left mt-4">
            Existing address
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
          Proposed firm name / address{" "}
          <span className="text-olms-secondary-red">*</span>
        </Text>
        <OlmsFormInput
          control={control}
          name="changeOfFirmNameOrPremises.proposedFirmName"
          label="New Firm Name"
          placeholder="Enter new firm name"
          type="text"
        />
        <div className="mt-4">
          <AddressComponents
            control={control}
            namePrefix="changeOfFirmNameOrPremises.proposedManufacturingAddress"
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
              name={`changeOfFirmNameOrPremises.requiredDocs.${field}`}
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
