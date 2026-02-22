"use client";
import { UseFormReturn } from "react-hook-form";
import { AddressComponents } from "@/components/addressFields";
import { Text } from "@/components/ui/typography";
import DynamicArrayInput from "@/components/shared/dynamic-array-input";
import {
  InclusionOfPersonResponsibleDayToDay,
  InclusionOfStorageStockPointDoc,
  InclusionOfStorageUnit,
  updationOfPCBConsentFormulation,
} from "@/sharedutilities/enum/amendments";
import { OlmsFileUpload } from "@/components/olmsFileUpload";
import { useCallback, useEffect, useState } from "react";
import { useApiErrorHandler } from "@/components/utils/error-handles";
import { useSession } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import { useLoading } from "@/hooks/use-loading";
import { createDocumentHandlers } from "@/components/utils/document-utils";
import { PesticidesManufacturingAmendmentApplicationtype } from "@/sharedinterfaces/seeds/seedsTypes";
import { ManufacturingAmendmentType } from "@/sharedinterfaces/pesticides/amendment/manufacturing/manufacturingAmendmentType";
import { RequiredDocsForResponsiblePerson, RequiredDocsForStorageStockPoint } from "@/sharedinterfaces/pesticides/amendment/manufacturing/inclusionAndDeletion.interface";
import { OlmsFormInput } from "@/components/olmsInputField";
import { RequiredDocsForUpdationOfPCBConsent } from "@/sharedinterfaces/pesticides/amendment/manufacturing/updationOfPCBConsent.interface";
import { PesticidesFormulationsFormData } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesFormulationsFormData.interface";
import { OlmsDatePicker } from "@/components/olmsDatePicker";
import { BioPesticideTypes } from "@/sharedinterfaces/pesticides/amendment/bio-pesticide/bioPesticide.interface";
import { LeaveLicenseAmendmentType } from "@/sharedinterfaces/pesticides/amendment/leaveLicense/leaveLicense.interface";
import { DropdownItem, OlmsDropdownField } from "@/components/olmsDropdownSearch";
import { FormulationType } from '@/shared/utilities/enum/formulationType';
import { DatePickerViews } from "@/components/DatePicker";

import { OLMSMultiSelectDropdown } from "@/components/OLMSMultiSelectField";
type RequiredDocsFieldPaths = keyof RequiredDocsForUpdationOfPCBConsent;

const requiredDocsFields: RequiredDocsFieldPaths[] = [
  "manufacturingLicense",
  "requestLetter",
  "copyOfNewPCBConsentOrder",
  "copyOfPreviousPCBConsentOrder"
];

const fieldToEnumMap: Record<RequiredDocsFieldPaths, string> = {
  manufacturingLicense: updationOfPCBConsentFormulation.MANUFATURING_LICENSE,
  requestLetter: updationOfPCBConsentFormulation.REQUEST_LETTER,
  copyOfNewPCBConsentOrder: updationOfPCBConsentFormulation.COPY_OF_NEW_PCB,
  copyOfPreviousPCBConsentOrder: updationOfPCBConsentFormulation.COPY_OF_PREVIOUS,
};

export function UpdationOfPCBConsentFormulationForm({ form, amendmentApplication }: {
  form: UseFormReturn<any>, amendmentApplication: PesticidesManufacturingAmendmentApplicationtype & { // Fixed: Union to allow broader amendmentData
    amendmentData: ManufacturingAmendmentType;
  };
}) {
  const { data: session } = useSession();
  const { showLoading, hideLoading } = useLoading();
  const accessToken = session?.accessToken ?? "";
  const searchParams = useSearchParams();
  const id = searchParams.get("applicationId") ?? "";;
  const authHeader = `Bearer ${accessToken}`;
  const handleApiError = useApiErrorHandler();

  const { control, watch } = form;

  const getInitialDocs = useCallback(
    (data?: ManufacturingAmendmentType): RequiredDocsForUpdationOfPCBConsent => ({
      manufacturingLicense: data?.updationOfPCBConsentFormulation?.requiredDocs?.manufacturingLicense || [],
      requestLetter: data?.updationOfPCBConsentFormulation?.requiredDocs?.requestLetter || [],
      copyOfNewPCBConsentOrder: data?.updationOfPCBConsentFormulation?.requiredDocs?.copyOfNewPCBConsentOrder || [],
      copyOfPreviousPCBConsentOrder: data?.updationOfPCBConsentFormulation?.requiredDocs?.copyOfPreviousPCBConsentOrder || [],
    }),
    []
  );

  const [uploadDocuments, setUploadDocuments] = useState<RequiredDocsForUpdationOfPCBConsent>(
    () => getInitialDocs(amendmentApplication?.amendmentData)
  );

  useEffect(() => {
    const amendmentData = amendmentApplication?.amendmentData as ManufacturingAmendmentType;
    if (amendmentData?.updationOfPCBConsentFormulation) {
      const { requiredDocs } = amendmentData?.updationOfPCBConsentFormulation;
      setUploadDocuments(getInitialDocs(amendmentData));
      form.reset(
        {
          ...form.getValues(),
          updationOfPCBConsentFormulation: {
            proposedAppcbDetails: amendmentData?.updationOfPCBConsentFormulation?.proposedappcbDetails,
            requiredDocs: requiredDocs || getInitialDocs(amendmentData),
          },
        },
        { keepDirty: true, keepTouched: true }
      );
    }
  }, [amendmentApplication?.amendmentData, form]);

  const { handleFilesUpload, handleFilesRemove } = createDocumentHandlers<any>({
    form,
    setUploadDocuments,
    id,
    authHeader,
    showLoading,
    hideLoading,
    handleApiError,
    fieldPrefix: "updationOfPCBConsentFormulation.requiredDocs",
  });

  const validtypes: DropdownItem[] = [
    { value: "date", label: "Date" },
    { value: "permanent", label: "Permanent" },
  ];
  const dropDown :DropdownItem[] = [
    { value: FormulationType.GRANULES, label: "GRANULES" },
    { value: FormulationType.LIQUIDS, label: "LIQUIDS"},
    { value: FormulationType.WETTABLE_GRANULES, label: "WETTABLE GRANULES"},
    { value: FormulationType.POWDER, label: "POWDER"},
  ];

  const estalishmentValidity = watch("updationOfPCBConsentFormulation.proposedappcbDetails.establishment.validityType");
  const operationsValidity = watch("updationOfPCBConsentFormulation.proposedappcbDetails.operations.validityType");

  return (
    <div className="mb-4 mt-4">
      <div>
        <Text className="text-2xl font-semibold text-olms-primary-dark-blue">
          Existing Installed Capacity and APPCB Consent
        </Text>
      </div>
      <div className="border-2 border-[#C1C1C1] rounded-lg p-6 w-full bg-[#F4F4F4] mt-4 flex flex-col gap-y-4">
        <Text className="text-[14px] leading-[18px] font-bold text-black">
          APPCB Establishment
        </Text>
        <Text className="text-sm leading-[18px] font-bold text-black">
          Formulation Type
        </Text>
        <Text className="text-sm leading-[18px] text-gray-700 mb-4">
          {(amendmentApplication.formData as PesticidesFormulationsFormData)?.pesticidesFormulations?.appcbConsentCapacity?.establishment?.formulationType}
        </Text>
        <Text className="text-sm leading-[18px] font-bold text-black">
          Installed Capacity(KL/MTs):
        </Text>
        <Text className="text-[14px] leading-[18px] text-gray-700 mb-4">
          {(amendmentApplication.formData as PesticidesFormulationsFormData)?.pesticidesFormulations?.appcbConsentCapacity?.establishment?.capacity}
        </Text>
        <Text className="text-sm leading-[18px] font-bold text-black">
          APPCB Consent Capacity(KL/MTs):
        </Text>
        <Text className="text-[14px] leading-[18px] text-gray-700 mb-4">
          {(amendmentApplication.formData as PesticidesFormulationsFormData)?.pesticidesFormulations?.appcbConsentCapacity?.establishment?.appcbCapacity}
        </Text>
        <Text className="text-sm leading-[18px] font-bold text-black">
          Valid Upto:
        </Text>
        <Text className="text-[14px] leading-[18px] text-gray-700 mb-4">
          {(amendmentApplication.formData as PesticidesFormulationsFormData)?.pesticidesFormulations?.appcbConsentCapacity?.establishment?.validity?.toString()}
        </Text>
        <Text className="text-[14px] leading-[18px] font-bold text-black">
          APPCB Operations
        </Text>
        <Text className="text-sm leading-[18px] font-bold text-black">
          Formulation Type
        </Text>
        <Text className="text-[14px] leading-[18px] text-gray-700 mb-4">
          {(amendmentApplication.formData as PesticidesFormulationsFormData)?.pesticidesFormulations?.appcbConsentCapacity?.operations?.formulationType}
        </Text>
        <Text className="text-sm leading-[18px] font-bold text-black">
          Installed Capacity(KL/MTs):
        </Text>
        <Text className="text-[14px] leading-[18px] text-gray-700 mb-4">
          {(amendmentApplication.formData as PesticidesFormulationsFormData)?.pesticidesFormulations?.appcbConsentCapacity?.operations?.capacity}
        </Text>
        <Text className="text-sm leading-[18px] font-bold text-black">
          APPCB Consent Capacity(KL/MTs):
        </Text>
        <Text className="text-[14px] leading-[18px] text-gray-700 mb-4">
          {(amendmentApplication.formData as PesticidesFormulationsFormData)?.pesticidesFormulations?.appcbConsentCapacity?.operations?.appcbCapacity}
        </Text>
        <Text className="text-sm leading-[18px] font-bold text-black">
          Valid Upto:
        </Text>
        <Text className="text-[14px] leading-[18px] text-gray-700 mb-4">
          {(() => {
            const validity = (amendmentApplication.formData as PesticidesFormulationsFormData)
              ?.pesticidesFormulations?.appcbConsentCapacity?.operations?.validityType  === 'Permanent'? 'Permanent' :
              (amendmentApplication.formData as PesticidesFormulationsFormData)
              ?.pesticidesFormulations?.appcbConsentCapacity?.operations?.validity;
            return validity
              ? new Date(validity).toLocaleDateString('en-GB', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
                timeZone: 'UTC',
              })
              : '';
          })()}
        </Text>
      </div>
      <br />
      <Text className="text-2xl font-semibold text-olms-primary-dark-blue">
        Proposed Additional Capacity as per the New PCB Consent Order
      </Text>
      <div className="border-2 border-[#C1C1C1] rounded-lg p-6 w-full bg-[#F4F4F4] mt-4 flex flex-col gap-y-4">
        <Text className="text-[14px] leading-[18px] font-bold text-black">
          APPCB Establishments
        </Text>
        <div className='grid grid-cols-2 gap-4 mt-2'>
        <OlmsFormInput
          control={control}
          name="updationOfPCBConsentFormulation.proposedappcbDetails.establishment.formulationType"
          label="Formulation Type"
          placeholder="Formulation Type"
        />
        <OlmsFormInput
          control={control}
          name="updationOfPCBConsentFormulation.proposedappcbDetails.establishment.capacity"
          label="Installed Capacity"
          placeholder="Installed Capacity(KL/MTs):"
        />
        <OlmsFormInput
          control={control}
          name="updationOfPCBConsentFormulation.proposedappcbDetails.establishment.appcbCapacity"
          label=" APPCB Consent Capacity"
          placeholder=" APPCB Consent Capacity(KL/MTs)"
        />
        <OlmsDropdownField
          control={control}
          name="updationOfPCBConsentFormulation.proposedappcbDetails.establishment.validityType"
          items={validtypes}
          label="Validity"
          placeholder="Validity Type"
        />
        {estalishmentValidity === 'date' && (
          <DatePickerViews
            control={control}
            name="updationOfPCBConsentFormulation.proposedappcbDetails.establishment.validity"
            label="Validity"
            placeHolder="Validity"
            hidePastDates
          />
        )
        }
        </div>
        <Text className="text-[14px] leading-[18px] font-bold text-black">
          APPCB Operations
        </Text>
        <div className='grid grid-cols-2 gap-4 mt-2'>
        <OLMSMultiSelectDropdown
          control={control}
          items={dropDown}
          name="updationOfPCBConsentFormulation.proposedappcbDetails.operations.formulationType"
          label="Formulation Type"
          placeholder="Formulation Type"
         />
        <OlmsFormInput
          control={control}
          name="updationOfPCBConsentFormulation.proposedappcbDetails.operations.capacity"
          label="Installed Capacity"
          placeholder="Installed Capacity(KL/MTs):"
        />
        <OlmsFormInput
          control={control}
          name="updationOfPCBConsentFormulation.proposedappcbDetails.operations.appcbCapacity"
          label=" APPCB Consent Capacity"
          placeholder=" APPCB Consent Capacity(KL/MTs)"
        />
        <OlmsDropdownField
          control={control}
          name='updationOfPCBConsentFormulation.proposedappcbDetails.operations.validityType'
          items={validtypes}
          label="Validity"
          placeholder="Validity Type"
        />
        {
          operationsValidity === 'date' && (
            <DatePickerViews
              control={control}
              name="updationOfPCBConsentFormulation.proposedappcbDetails.operations.validity"
              label="Validity"
              placeHolder="Validity"
              hidePastDates
            />
          )
        }
        </div>
      </div>
      <div>
        <Text className="text-2xl font-semibold text-olms-primary-dark-blue mt-4">
          List of the Required Documents{" "}
          <span className="text-olms-secondary-red">*</span>
        </Text>
        <Text className="text-xs text-black font-semibold mt-1 mb-4">
          Updation of PCB Consent Formulation
        </Text>
        <div className="grid gap-x-20 gap-y-6 mt-5">
          {requiredDocsFields.map((field) => (
            <OlmsFileUpload
              key={field}
              control={control}
              name={`updationOfPCBConsentFormulation.requiredDocs.${field}`}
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
    </div >
  );
}