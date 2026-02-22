import { OlmsFileUpload } from "@/components/olmsFileUpload";
import { UseFormReturn } from "react-hook-form";
import { AddressComponents } from "@/components/addressFields";
import { useCallback, useEffect, useState } from "react";
import {
  DistrictAmendmentType,
  DocsForFirmSaleAddressChange,
  StateAmendmentType,
} from "@/sharedinterfaces/seeds/amendment/amendment.interface";
import { useApiErrorHandler } from "@/components/utils/error-handles";
import { useSession } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import { useLoading } from "@/hooks/use-loading";
import { Text } from "@/components/ui/typography";
import { createDocumentHandlers } from "@/components/utils/document-utils";
import {
  getDistrictName,
  getMandalName,
  getSubDivisionName,
  getVillageName,
  toTitleCase,
} from "@/components/utils/helpers";
import { FirmSaleAddressChange } from "@/sharedutilities/enum/amendments";
import { SeedsApplicationType } from "@/sharedinterfaces/seeds/seedsTypes";
import { ProcessingType } from '@/sharedinterfaces/additionalInterfaces/seedsShared.interface';
import { OlmsStringRadioField } from '@/components/OlmsStringRadioField';
import { DatePickerViews } from '@/components/DatePicker';

interface ExtendedAddress {
  coordinates?: string;
  doorNo?: string;
  location?: string;
  vtc?: string;
  mmc?: string;
  district?: string;
  subDivision?: string;
  pinCode?: string;
}

type RequiredDocsFieldPaths = keyof DocsForFirmSaleAddressChange;

const keyMappings: Record<string, string> = {
  mmc: "Mandal",
  vtc: "Village",
  district: "District",
};

const requiredDocsFields: RequiredDocsFieldPaths[] = [
  "requestLetter",
  "originalSeedLicense",
  "affidavit",
  "selfCertified",
  "latestFormD",
  "leaseAgreement",
  "otherDocuments",
];

const fieldToLabelMap: Record<RequiredDocsFieldPaths, string> = {
  requestLetter: FirmSaleAddressChange.REQUEST_LETTER,
  originalSeedLicense: FirmSaleAddressChange.ORIGINAL_SEED_LICENSE,
  affidavit: FirmSaleAddressChange.AFFIDAVIT,
  selfCertified: FirmSaleAddressChange.SELF_CERTIFIED,
  leaseAgreement: FirmSaleAddressChange.LEASE_AGREEMENT,
  latestFormD: FirmSaleAddressChange.LATEST_FORM_D,
  otherDocuments: FirmSaleAddressChange.OTHER_DOCUMENTS,
};

const addressFields: { key: keyof ExtendedAddress; label: string }[] = [
  { key: "coordinates", label: "Coordinates" },
  { key: "district", label: "District" },
  { key: "subDivision", label: "Sub Division" },
  { key: "mmc", label: "Mandal" },
  { key: "vtc", label: "Village/Town/City" },
  { key: "location", label: "Street/Area/Location" },
  { key: "doorNo", label: "Door No" },
  { key: "pinCode", label: "Pincode" },
];

export function ChangeOfFirmSaleAddress({
  form,
  amendmentApplication,
  isRented,
}: {
  amendmentApplication: SeedsApplicationType;
  form: UseFormReturn<any>;
  isRented: (isRented: boolean) => void;
}) {
  const { control, watch } = form;
  const { data: session } = useSession();
  const { showLoading, hideLoading } = useLoading();
  const accessToken = session?.accessToken ?? "";
  const searchParams = useSearchParams();
  const id = searchParams.get("applicationId") ?? "";
  const authHeader = `Bearer ${accessToken}`;
  const handleApiError = useApiErrorHandler();

  const getInitialDocs = useCallback(
    (data?: DistrictAmendmentType | StateAmendmentType): DocsForFirmSaleAddressChange => ({
      requestLetter:
        data?.changeOfFirmSaleAddress?.requiredDocs?.requestLetter || [],
      originalSeedLicense:
        data?.changeOfFirmSaleAddress?.requiredDocs?.originalSeedLicense || [],
      affidavit: data?.changeOfFirmSaleAddress?.requiredDocs?.affidavit || [],
      selfCertified:
        data?.changeOfFirmSaleAddress?.requiredDocs?.selfCertified || [],
      leaseAgreement:
        data?.changeOfFirmSaleAddress?.requiredDocs?.leaseAgreement || [],
      latestFormD:
        data?.changeOfFirmSaleAddress?.requiredDocs?.latestFormD || [],
      otherDocuments:
        data?.changeOfFirmSaleAddress?.requiredDocs?.otherDocuments || [],
    }),
    []
  );

  const [uploadDocuments, setUploadDocuments] =
    useState<DocsForFirmSaleAddressChange>(() => getInitialDocs(amendmentApplication?.amendmentData));

  useEffect(() => {
    const requiredDocs = amendmentApplication?.amendmentData?.changeOfFirmSaleAddress?.requiredDocs;
    if (requiredDocs) {
      setUploadDocuments(getInitialDocs(amendmentApplication?.amendmentData));
      form.reset({
        ...form.getValues(),
        changeOfFirmSaleAddress: {
          ...form.getValues("changeOfFirmSaleAddress"),
          address: amendmentApplication?.amendmentData?.changeOfFirmSaleAddress?.address || {},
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
    fieldPrefix: "changeOfFirmSaleAddress.requiredDocs",
  });

  const saleAddress = amendmentApplication?.formData?.saleAddress as ExtendedAddress;
  const ownANDrented = [
    { label: 'Own', value: ProcessingType.OWN },
    { label: 'Rented', value: ProcessingType.RENTED },
  ];

  const isRentedd = watch('changeOfFirmSaleAddress.address.processingType');
  useEffect(() => {
    if (isRentedd === ProcessingType.RENTED) {
      isRented(isRentedd)
    }else if(isRentedd === ProcessingType.OWN){
      isRented(false)
    }
  }, [isRentedd])
  return (
    <div className="mb-4 mt-4">
      <div>
        <div className="rounded-lg p-6 w-full bg-[#F4F4F4] mt-4">
          <Text className="font-semibold text-md text-black text-left mt-4 mb-4">
            Existing Premises Address
          </Text>
          <div>
            <Text className="text-gray-700">{amendmentApplication?.formData?.firmDetails?.firmName}</Text>
          </div>

          {saleAddress && typeof saleAddress === "object" ? (
            <div>
              {addressFields.map(({ key, label }) => {
                const value = saleAddress[key];
                if (!value) return null;

                let displayValue = String(value);

                if (key === "district") {
                  displayValue = getDistrictName(value ?? "") || displayValue;
                } else if (key === "subDivision") {
                  displayValue =
                    toTitleCase(getSubDivisionName(saleAddress.district ?? "", value ?? "") || displayValue);
                } else if (key === "mmc") {
                  displayValue =
                    getMandalName(saleAddress.district ?? "", value ?? "") || displayValue;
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
        <Text className="text-2xl font-semibold text-olms-primary-dark-blue">
          Proposed Firm Sale Address{" "}
          <span className="text-olms-secondary-red">*</span>
        </Text>
        <div className="mt-4">
          <AddressComponents control={control} namePrefix="changeOfFirmSaleAddress.address" isGeolocation={true} />
          <OlmsStringRadioField
            control={control}
            name="changeOfFirmSaleAddress.address.processingType"
            options={ownANDrented}
            disabled={false}
          />
          {watch('changeOfFirmSaleAddress.address.processingType') === ProcessingType.RENTED && (
            <div className="mt-4 mb-4">
              <DatePickerViews
                control={control}
                name="changeOfFirmSaleAddress.address.dateOfProcessing"
                label="Date of Validity"
                placeHolder="Date of Validity"
                hidePastDates
              />
            </div>
          )}
        </div>
      </div>

      <div>
        <Text className="text-2xl font-semibold text-olms-primary-dark-blue mt-4">
          List of Required Documents{" "}
          <span className="text-olms-secondary-red">*</span>
        </Text>
        <Text className="text-xs text-black font-semibold mt-1 mb-4">
          Change of Firm Sale Address
        </Text>
        <div className="grid gap-x-20 gap-y-6 mt-5">
          {requiredDocsFields.map((field) => (
            <OlmsFileUpload
              key={field}
              control={control}
              name={`changeOfFirmSaleAddress.requiredDocs.${field}`}
              label={field}
              text={fieldToLabelMap[field]}
              selectedFiles={uploadDocuments[field]?.map((doc) => doc.name) || []}
              onFileUpload={(files) => handleFilesUpload(files, field)}
              onRemove={(doc) => handleFilesRemove(doc, field,
                id,
                amendmentApplication
              )}
            />
          ))}
        </div>
      </div>
    </div>
  );
}