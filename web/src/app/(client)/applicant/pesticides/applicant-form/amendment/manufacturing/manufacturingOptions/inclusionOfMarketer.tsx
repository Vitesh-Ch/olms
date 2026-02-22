import { OlmsFileUpload } from "@/components/olmsFileUpload";
import { UseFormReturn } from "react-hook-form";
import { useCallback, useEffect, useState } from "react";
import { useApiErrorHandler } from "@/components/utils/error-handles";
import { useSession } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import { useLoading } from "@/hooks/use-loading";
import { Text } from "@/components/ui/typography";
import { createDocumentHandlers } from "@/components/utils/document-utils";
import { ManufacturingAmendmentType } from "@/sharedinterfaces/pesticides/amendment/manufacturing/manufacturingAmendmentType";
import DynamicArrayInput from "@/components/shared/dynamic-array-input";
import { useFileHandlers } from "@/components/utils/file-handlers";
import { OlmsFormInput } from "@/components/olmsInputField";
import {
  RequiredDocsForMarketer,
} from "@/sharedinterfaces/pesticides/amendment/manufacturing/inclusionOfMarketerLicenseFormulation";
import { BioPesticideTypes } from "@/sharedinterfaces/pesticides/amendment/bio-pesticide/bioPesticide.interface";
import { LeaveLicenseAmendmentType } from "@/sharedinterfaces/pesticides/amendment/leaveLicense/leaveLicense.interface";
import AddressComponents from "@/components/addressFields";
import { DatePickerViews } from "@/components/DatePicker";
import { OLMSMultiSelectDropdown } from "@/components/OLMSMultiSelectField";
import { CibrcDetails } from "@/sharedinterfaces/pesticides/cibrcDeatils.interface";
import { PesticidesManufacturingAmendmentApplicationtype } from "@/sharedinterfaces/seeds/seedsTypes";

type RequiredDocsFieldPaths = keyof RequiredDocsForMarketer; // Fixed: Was MarketerRequiredDocs (typo?)
const requiredDocsFields: RequiredDocsFieldPaths[] = [
  'requestLetter',
  'copyOfLicense',
  'marketingEndorsement',
  'marketingAgreement',
];

const fieldToEnumMap: Record<RequiredDocsFieldPaths, string> = {
  requestLetter: 'Request Letter',
  copyOfLicense: 'Copy of manufacturing license in Form-III',
  marketingAgreement: 'Marketing Agreement between two firms',
  marketingEndorsement: 'MSME of the marketer',
};

// Type guard to narrow amendmentData
const hasInclusionOfMarketer = (
  data: ManufacturingAmendmentType | BioPesticideTypes | LeaveLicenseAmendmentType | undefined
): data is ManufacturingAmendmentType => {
  return !!data && 'inclusionOfMarketerLicense' in data;
};

export function InclusionOfMarketerInTheLicense({
  amendmentApplication,
  form, // Renamed mentally to formMethods for clarity
}: {
  amendmentApplication: PesticidesManufacturingAmendmentApplicationtype & { // Fixed: Union to allow broader amendmentData
    amendmentData: ManufacturingAmendmentType | BioPesticideTypes | LeaveLicenseAmendmentType;
  };
  form: UseFormReturn<any>;
}) {
  const { control, formState, watch } = form; // Unified: Use prop instead of useFormContext() to avoid mismatch
  const { data: session } = useSession();
  const { showLoading, hideLoading } = useLoading();
  const accessToken = session?.accessToken ?? "";
  const searchParams = useSearchParams();
  const id = searchParams.get("applicationId") ?? "";
  const authHeader = `Bearer ${accessToken}`;
  const handleApiError = useApiErrorHandler();

  const getInitialDocs = useCallback(
          (
              data?:
                  | ManufacturingAmendmentType
                  | BioPesticideTypes
                  | LeaveLicenseAmendmentType
          ): RequiredDocsForMarketer => ({
              copyOfLicense:
                  (data as ManufacturingAmendmentType | BioPesticideTypes | LeaveLicenseAmendmentType)?.inclusionOfMarketerLicense
                      ?.requiredDocs?.copyOfLicense || [],
              marketingEndorsement:
                  (data as ManufacturingAmendmentType | BioPesticideTypes | LeaveLicenseAmendmentType)?.inclusionOfMarketerLicense
                      ?.requiredDocs?.marketingEndorsement || [],
              pesticideLicence:
                  (data as ManufacturingAmendmentType | BioPesticideTypes | LeaveLicenseAmendmentType)?.inclusionOfMarketerLicense
                      ?.requiredDocs?.pesticideLicence || [],
              marketingAgreement:
                  (data as ManufacturingAmendmentType | BioPesticideTypes | LeaveLicenseAmendmentType)?.inclusionOfMarketerLicense
                      ?.requiredDocs?.marketingAgreement || [],
              requestLetter:
                  (data as ManufacturingAmendmentType | BioPesticideTypes | LeaveLicenseAmendmentType)?.inclusionOfMarketerLicense
                      ?.requiredDocs?.requestLetter || [],
              labelsOfOtherMarketers:
                  (data as ManufacturingAmendmentType | BioPesticideTypes | LeaveLicenseAmendmentType)?.inclusionOfMarketerLicense
                      ?.requiredDocs?.labelsOfOtherMarketers || [],
          }),
          []
      );
  
      const [uploadDocuments, setUploadDocuments] = useState<RequiredDocsForMarketer>(() =>
          getInitialDocs(amendmentApplication?.amendmentData)
      );

  useEffect(() => {
    const amendmentData = amendmentApplication?.amendmentData as ManufacturingAmendmentType | BioPesticideTypes | LeaveLicenseAmendmentType;
    if (amendmentData?.inclusionOfMarketerLicense) {
      const { requiredDocs } = amendmentData?.inclusionOfMarketerLicense;
      console.log('calling');
      setUploadDocuments(getInitialDocs(amendmentData));
      form.reset(
        {
          ...form.getValues(),
          inclusionOfMarketerLicense: {
            proposedMarketers: amendmentData.inclusionOfMarketerLicense.proposedMarketerDetails || [],
            requiredDocs: requiredDocs || getInitialDocs(amendmentData),
          },
        },
        { keepDirty: true, keepTouched: true }
      );
    }
  }, [amendmentApplication?.amendmentData, form]);

  const isValidPesticide = (pesticide: CibrcDetails): pesticide is CibrcDetails & { name: string } => {
    return !!pesticide.name;
  };

  const hasCibrcDetails = (formData: any): formData is { cibrcDetails: CibrcDetails[] } => {
    return formData && Array.isArray(formData.cibrcDetails);
  };

  const pesticidesOptions = useCallback(() => {
    if (!amendmentApplication?.formData || !hasCibrcDetails(amendmentApplication.formData)) {
      return [];
    }

    const pesticides = amendmentApplication.formData.cibrcDetails;
    return pesticides
      .filter(isValidPesticide)
      .map((pesticide: { name: any; }) => ({
        label: pesticide.name,
        value: pesticide.name,
      }));
  }, [amendmentApplication?.formData]);

  const { handleFilesUpload, handleFilesRemove } = createDocumentHandlers<any>({
    form,
    setUploadDocuments,
    id,
    authHeader,
    showLoading,
    hideLoading,
    handleApiError,
    fieldPrefix: 'inclusionOfMarketerLicense.requiredDocs',
  });

  return (
    <div className="mb-4 mt-4">
      <div className="mt-4">
        <Text className="text-2xl font-semibold text-olms-primary-dark-blue mt-4">
          Details of Marketer
          <span className="text-olms-secondary-red">*</span>
        </Text>
      </div>
      <div className="border-2 border-[#C1C1C1] rounded-lg p-6 w-full bg-[#F4F4F4] mt-4">
        <DynamicArrayInput
          form={form}
          name="inclusionOfMarketerLicense.proposedMarketerDetails"
          defaultValue={{
            nameOfMarketer: "",
            marketerAddress: '',
            marketerPesticides: [],
            validUpto: '',
          }}
          // disable={!isLegalMarketerValid} // Commented: Var not defined/used
          addButton={<span className="text-white">+ Add marketer</span>}
          title="Marketer"
        >
          {(index: number) => (
            <div className="border-2 border-[#C1C1C1] rounded-lg p-6 w-full bg-[#ffffff] mt-4">
              <Text className="text-md font-semibold text-olms-primary-black mt-4 mb-4">
                Marketer {index + 1}
              </Text>
              <div className="grid grid-cols-2 gap-x-12 gap-y-7 my-5">
                <OlmsFormInput
                  control={control}
                  name={`inclusionOfMarketerLicense.proposedMarketerDetails.${index}.nameOfMarketer`}
                  label="Name of Marketer"
                  placeholder="Enter Name of Marketer"
                />
                <OLMSMultiSelectDropdown
                  control={control}
                  label="Grades and Composition"
                  name={`inclusionOfMarketerLicense.proposedMarketerDetails.${index}.marketerPesticides`}
                  items={pesticidesOptions()}
                  placeholder="Select pesticides"
                />
                <DatePickerViews
                  control={control}
                  name={`inclusionOfMarketerLicense.proposedMarketerDetails.${index}.validUpto`}
                  label="Date of Validity"
                  placeHolder="Date of Validity"
                />
              </div>
              <AddressComponents
                control={control}
                namePrefix={`inclusionOfMarketerLicense.proposedMarketerDetails.${index}.marketerAddress`}
                isState={true}
                isTextFields={true}
              />
            </div>
          )}
        </DynamicArrayInput>

        {/* Global required docs section (based on requiredDocsFields) */}
        <Text className="text-md font-semibold text-olms-primary-black mt-4 mb-4">
          List of the required documents
          <span className="text-olms-secondary-red">*</span>
        </Text>
        <div className="grid grid-cols-1 gap-4">
          {requiredDocsFields.map((field) => (
            <OlmsFileUpload
              key={field}
              control={control}
              name={`inclusionOfMarketerLicense.requiredDocs.${field}` as keyof RequiredDocsForMarketer}
              label={field}
              text={fieldToEnumMap[field]}
              selectedFiles={uploadDocuments[field]?.map((doc: Document) => doc.name) || []}
              onFileUpload={(files) => handleFilesUpload(files, field)}
              onRemove={(doc) => handleFilesRemove(doc, field, id, amendmentApplication)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}