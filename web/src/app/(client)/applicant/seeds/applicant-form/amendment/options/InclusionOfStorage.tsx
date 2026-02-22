"use client";

import { UseFormReturn } from "react-hook-form";
import { AddressComponents } from "@/components/addressFields";
import { Text } from "@/components/ui/typography";
import DynamicArrayInput from "@/components/shared/dynamic-array-input";
import {
  InclusionOfStorageUnit,
} from "@/sharedutilities/enum/amendments";
import { OlmsFileUpload } from "@/components/olmsFileUpload";
import { useCallback, useEffect, useState } from "react";
import {
  DistrictAmendmentType,
  RequiredDocsForInclusionOfStorageUnit,
  StateAmendmentType,
} from "@/sharedinterfaces/seeds/amendment/amendment.interface";
import { useApiErrorHandler } from "@/components/utils/error-handles";
import { useSession } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import { useLoading } from "@/hooks/use-loading";
import { createDocumentHandlers } from "@/components/utils/document-utils";
import { SeedsApplicationType } from "@/sharedinterfaces/seeds/seedsTypes";
import { ProcessingType } from '@/sharedinterfaces/additionalInterfaces/seedsShared.interface';
import { OlmsStringRadioField } from '@/components/OlmsStringRadioField';
import { DatePickerViews } from '@/components/DatePicker';

type RequiredDocsFieldPaths = keyof RequiredDocsForInclusionOfStorageUnit;
const requiredDocsFields: RequiredDocsFieldPaths[] = [
  "requestLetter",
  "originalSeedLicense",
  "validLeaseNonJudicialStamp",
  "detailsOfProcessing",
  "selfCertifiedNonConvictionCertificate",
  "latestFormD",
  "otherRelevantDocuments",
];

const fieldToEnumMap: Record<RequiredDocsFieldPaths, string> = {
  requestLetter: InclusionOfStorageUnit.REQUEST_LETTER,
  originalSeedLicense: InclusionOfStorageUnit.ORIGINAL_SEED_LICENSE,
  latestFormD: InclusionOfStorageUnit.LATEST_FORM_D,
  selfCertifiedNonConvictionCertificate: InclusionOfStorageUnit.SELF_CERTIFIED,
  validLeaseNonJudicialStamp: InclusionOfStorageUnit.LEASE_AGREEMENT,
  otherRelevantDocuments: InclusionOfStorageUnit.OTHER_DOCUMENTS,
  detailsOfProcessing: InclusionOfStorageUnit.DETAILS_OF_PROCESSING
};

export function InclusionOfStorage({ form, amendmentApplication, isRented }: { form: UseFormReturn<any>, amendmentApplication: SeedsApplicationType, isRented: (isRented: boolean) => void; }) {
  const { data: session } = useSession();
  const { showLoading, hideLoading } = useLoading();
  const accessToken = session?.accessToken ?? "";
  const searchParams = useSearchParams();
  const id = searchParams.get("applicationId") ?? "";
  const authHeader = `Bearer ${accessToken}`;
  const handleApiError = useApiErrorHandler();

  const { control, watch } = form;

  const getInitialDocs = useCallback(
    (data?: DistrictAmendmentType | StateAmendmentType): RequiredDocsForInclusionOfStorageUnit => ({
      requestLetter: data?.inclusionOfStorageUnit?.requiredDocs?.requestLetter || [],
      originalSeedLicense: data?.inclusionOfStorageUnit?.requiredDocs?.originalSeedLicense || [],
      latestFormD: data?.inclusionOfStorageUnit?.requiredDocs?.latestFormD || [],
      selfCertifiedNonConvictionCertificate: data?.inclusionOfStorageUnit?.requiredDocs?.selfCertifiedNonConvictionCertificate || [],
      validLeaseNonJudicialStamp: data?.inclusionOfStorageUnit?.requiredDocs?.validLeaseNonJudicialStamp || [],
      otherRelevantDocuments: data?.inclusionOfStorageUnit?.requiredDocs?.otherRelevantDocuments || [],
      detailsOfProcessing: data?.inclusionOfStorageUnit?.requiredDocs?.detailsOfProcessing || []
    }),
    []
  );

  const [uploadDocuments, setUploadDocuments] = useState<RequiredDocsForInclusionOfStorageUnit>(
    () => getInitialDocs(amendmentApplication?.amendmentData)
  );

  useEffect(() => {
    const requiredDocs = amendmentApplication?.amendmentData?.inclusionOfStorageUnit?.requiredDocs;
    if (requiredDocs) {
      setUploadDocuments(getInitialDocs(amendmentApplication?.amendmentData));
      form.reset({
        ...form.getValues(),
        inclusionOfStorageUnit: {
          ...form.getValues("inclusionOfStorageUnit"),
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
    fieldPrefix: "inclusionOfStorageUnit.requiredDocs",
  });

  const seedAddresses = watch("inclusionOfStorageUnit.storageAddresses") || [];
  const processingTypes = seedAddresses.map((_: any, index: number) => watch(`inclusionOfStorageUnit.storageAddresses.${index}.processingType`) as ProcessingType);

  useEffect(() => {
    const hasRented = processingTypes.some(
      (type: ProcessingType) => type === ProcessingType.RENTED
    );

    const hasOwn = processingTypes.some(
      (type: ProcessingType) => type === ProcessingType.OWN
    );

    if (hasRented) {
      isRented(hasRented);
    } else if (hasOwn) {
      isRented(false);
    }
  }, [processingTypes, isRented]);

  const lastseedIndex = seedAddresses.length - 1;
  const lastseedEntry = seedAddresses[lastseedIndex] || {};
  const isLastseedEntryValid =
    lastseedEntry.doorNo?.trim() &&
    lastseedEntry.location?.trim() &&
    lastseedEntry.vtc?.trim() &&
    lastseedEntry.mmc?.trim() &&
    lastseedEntry.subDivision?.trim() &&
    lastseedEntry.district?.trim() &&
    lastseedEntry.coordinates?.trim() &&
    lastseedEntry.pinCode?.length === 6;
  const ownANDrented = [
    { label: 'Own', value: ProcessingType.OWN },
    { label: 'Rented', value: ProcessingType.RENTED },
  ];

  return (
    <div className="mb-4 mt-4">
      <div>
        <Text className="text-2xl font-semibold text-olms-primary-dark-blue">
          Included Firm Storage Unit Address{" "}
          <span className="text-olms-secondary-red">*</span>
        </Text>
      </div>
      <DynamicArrayInput
        form={form}
        name="inclusionOfStorageUnit.storageAddresses"
        defaultValue={{
          doorNo: "",
          location: "",
          vtc: "",
          mmc: "",
          district: "",
          pinCode: "",
          coordinates: "",
          processingType: '',
          dateOfProcessing: undefined,
        }}
        addButton={<span className="text-white">+ Add storage address</span>}
        disable={!isLastseedEntryValid}
        title="New Storage Address"
      >
        {(index) => {
          return (
            <div className="border-2 border-[#C1C1C1] rounded-lg p-6 w-full bg-[#F4F4F4] mt-4">
              <Text className="font-semibold text-md text-black text-left mb-4">
                New Storage Address {index + 1}
              </Text>
              <AddressComponents
                control={control} namePrefix={`inclusionOfStorageUnit.storageAddresses.${index}`} isGeolocation={true}
              />
              <OlmsStringRadioField
                control={control}
                name={`inclusionOfStorageUnit.storageAddresses.${index}.processingType`}
                options={ownANDrented}
                disabled={false}
              />
              {watch(`inclusionOfStorageUnit.storageAddresses.${index}.processingType`) === ProcessingType.RENTED && (
                <div className="mt-4 mb-4">
                  <DatePickerViews
                    control={control}
                    name={`inclusionOfStorageUnit.storageAddresses.${index}.dateOfProcessing`}
                    label="Date of Validity"
                    placeHolder="Date of Validity"
                    hidePastDates
                  />
                </div>
              )}
            </div>
          );
        }}
      </DynamicArrayInput>
      <div>
        <Text className="text-2xl font-semibold text-olms-primary-dark-blue mt-4">
          List of the Required Documents{" "}
          <span className="text-olms-secondary-red">*</span>
        </Text>
        <Text className="text-xs text-black font-semibold mt-1 mb-4">
          Inclusion of storage unit
        </Text>
        <div className="grid gap-x-20 gap-y-6 mt-5">
          {requiredDocsFields.map((field) => (
            <OlmsFileUpload
              key={field}
              control={control}
              name={`inclusionOfStorageUnit.requiredDocs.${field}`}
              label={field}
              text={fieldToEnumMap[field]}
              selectedFiles={
                uploadDocuments[field]?.map((doc) => doc.name) || []
              }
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
