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
import { useParams, useSearchParams } from "next/navigation";
import { useLoading } from "@/hooks/use-loading";
import { createDocumentHandlers } from "@/components/utils/document-utils";
import { PesticidesManufacturingAmendmentApplicationtype } from "@/sharedinterfaces/seeds/seedsTypes";
import { ManufacturingAmendmentType } from "@/sharedinterfaces/pesticides/amendment/manufacturing/manufacturingAmendmentType";
import { RequiredDocsForResponsiblePerson, RequiredDocsForStorageStockPoint } from "@/sharedinterfaces/pesticides/amendment/manufacturing/inclusionAndDeletion.interface";
import { OlmsFormInput } from "@/components/olmsInputField";
import { RequiredDocsForUpdationOfPCBConsent } from "@/sharedinterfaces/pesticides/amendment/manufacturing/updationOfPCBConsent.interface";
import { PesticidesFormulationsFormData } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesFormulationsFormData.interface";
import { PesticidesTechnical } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesTechnical.interface";
import { PesticidesTechnicalFormData } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesTechnicalFormData.interface";
import { DatePickerViews } from '@/components/DatePicker';
import { PesticidesBothFormData } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesBothFormData.interface";
import { CibrcDetails } from "@/sharedinterfaces/pesticides/cibrcDeatils.interface";
import { DropdownItem, OlmsDropdownField } from '@/components/olmsDropdownSearch';
import { FormulationType } from '@/shared/utilities/enum/formulationType';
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

export function UpdationOfPCBConsentTechnicalsForm({ form, amendmentApplication }: {
  form: UseFormReturn<any>, amendmentApplication: PesticidesManufacturingAmendmentApplicationtype & { // Fixed: Union to allow broader amendmentData
    amendmentData: ManufacturingAmendmentType;
  }
}) {
  const { data: session } = useSession();
  const { showLoading, hideLoading } = useLoading();
  const accessToken = session?.accessToken ?? "";
  const searchParams = useSearchParams();
  const id = searchParams.get("applicationId") ?? "";
  const authHeader = `Bearer ${accessToken}`;
  const handleApiError = useApiErrorHandler();

  const { control, watch } = form;

  const getInitialDocs = useCallback(
    (data?: ManufacturingAmendmentType): RequiredDocsForUpdationOfPCBConsent => ({
      copyOfPreviousPCBConsentOrder: data?.updationOfPCBConsentFormulation?.requiredDocs?.copyOfPreviousPCBConsentOrder || [],
      copyOfNewPCBConsentOrder: data?.updationOfPCBConsentFormulation?.requiredDocs.copyOfNewPCBConsentOrder || [],
      manufacturingLicense: data?.updationOfPCBConsentFormulation?.requiredDocs.manufacturingLicense || [],
      requestLetter: data?.updationOfPCBConsentFormulation?.requiredDocs?.requestLetter || [],
    }),
    []
  );

  const [uploadDocuments, setUploadDocuments] = useState<RequiredDocsForUpdationOfPCBConsent>(
    () => getInitialDocs(amendmentApplication?.amendmentData)
  );

  useEffect(() => {
    const requiredDocs = amendmentApplication?.amendmentData?.updationOfPCBConsentTechnicals?.requiredDocs;
    if (requiredDocs) {
      setUploadDocuments(getInitialDocs(amendmentApplication?.amendmentData));
      form.reset({
        ...form.getValues(),
        updationOfPCBConsentTechnicals: {
          ...form.getValues("updationOfPCBConsentTechnicals"),
          requiredDocs: requiredDocs || {},
          proposedappcbEstablishment: {
            ...amendmentApplication?.amendmentData?.updationOfPCBConsentTechnicals.proposedappcbEstablishment || {},
          },
          proposedappcbOperations: {
            ...amendmentApplication?.amendmentData?.updationOfPCBConsentTechnicals.proposedappcbOperations || {},

          },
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
    fieldPrefix: "updationOfPCBConsentTechnicals.requiredDocs",
  });

  const cibrcList = (amendmentApplication?.formData as PesticidesFormulationsFormData | PesticidesTechnicalFormData | PesticidesBothFormData)?.cibrcDetails;
  const [selectedName, setSelectedName] = useState<string | null>(null);

  const selectedCibrc = cibrcList.find((c: CibrcDetails) => c.name === selectedName);
  const dropDown :DropdownItem[] = [
    { value: FormulationType.GRANULES, label: "GRANULES" },
    { value: FormulationType.LIQUIDS, label: "LIQUIDS"},
    { value: FormulationType.WETTABLE_GRANULES, label: "WETTABLE GRANULES"},
    { value: FormulationType.POWDER, label: "POWDER"},
  ];
  return (
    <div className="mb-4 mt-4">
      <div>
        <Text className="text-2xl font-semibold text-olms-primary-dark-blue">
          Existing Installed Capacity and APPCB establishment
        </Text>
      </div>
      <div className="border-2 border-[#C1C1C1] rounded-lg p-6 w-full bg-[#F4F4F4] mt-4 flex flex-col gap-y-4">
        <Text className="text-sm leading-[18px] font-bold text-black">
          Formulation Type
        </Text>
        <Text className="text-sm leading-[18px] text-gray-700 mb-4">
          {(amendmentApplication.formData as PesticidesTechnicalFormData)?.pesticidesTechnical?.appcbEstablishment?.formulationType}
        </Text>
        <Text className="text-sm leading-[18px] font-bold text-black">
          Installed Capacity(KL/MTs):
        </Text>
        <Text className="text-[14px] leading-[18px] text-gray-700 mb-4">
          {(amendmentApplication.formData as PesticidesTechnicalFormData)?.pesticidesTechnical?.appcbEstablishment?.capacity}
        </Text>
        <Text className="text-sm leading-[18px] font-bold text-black">
          APPCB Consent Capacity(KL/MTs):
        </Text>
        <Text className="text-[14px] leading-[18px] text-gray-700 mb-4">
          {(amendmentApplication.formData as PesticidesTechnicalFormData)?.pesticidesTechnical?.appcbEstablishment?.appcbCapacity}
        </Text>
        <Text className="text-sm leading-[18px] font-bold text-black">
          Valid Upto:
        </Text>
        <Text className="text-[14px] leading-[18px] text-gray-700 mb-4">
          {(amendmentApplication.formData as PesticidesTechnicalFormData)?.pesticidesTechnical?.appcbEstablishment?.validity?.toString()}
        </Text>
      </div>

      {/* Proposed Establishment */}
      <div className="border-2 border-[#C1C1C1] rounded-lg p-6 w-full bg-[#F4F4F4] mt-4 gap-y-4">
        <Text className="text-2xl font-semibold text-olms-primary-dark-blue">
          Proposed Installed Capacity and APPCB establishment
        </Text>
        <div className='grid grid-cols-2 gap-4 mt-2'>
        <OlmsFormInput
          control={control}
          name="updationOfPCBConsentTechnicals.proposedappcbEstablishment.formulationType"
          label="Formulation Type"
          placeholder="Formulation Type"
        />
        <OlmsFormInput
          control={control}
          name="updationOfPCBConsentTechnicals.proposedappcbEstablishment.capacity"
          label="Installed Capacity"
          placeholder="Installed Capacity (KL/MTs)"
        />
        <OlmsFormInput
          control={control}
          name="updationOfPCBConsentTechnicals.proposedappcbEstablishment.appcbCapacity"
          label="APPCB Consent Capacity"
          placeholder="APPCB Consent Capacity (KL/MTs)"
        />
        <DatePickerViews
          control={control}
          name="updationOfPCBConsentTechnicals.proposedappcbEstablishment.validity"
          label="Validity"
          placeHolder="Validity"
        />
        </div>
      </div>

      {/* Proposed Operations (Dynamic Array) */}
      <div className="mt-6">
        <DynamicArrayInput
          form={form}
          name="updationOfPCBConsentTechnicals.proposedappcbOperations"
          defaultValue={{
            dropDownPCB: "",
            proposedOperations: {
              appcbDetailsSchema: {
                formulationType: "",
                capacity: "",
                appcbCapacity: "",
                validity: "",
              },
            },
          }}
          addButton={<span className="text-white">+ Add Pesticide</span>}
          title="pesticide"
        >
          {(index: number) => {
            const dropDownValue = watch(
              `updationOfPCBConsentTechnicals.proposedappcbOperations[${index}].dropDownPCB`
            );

            return (
              <div className="border-2 border-[#C1C1C1] rounded-lg p-6 w-full bg-[#ffffff] mt-4">
                <Text className="text-2xl font-semibold text-olms-primary-dark-blue mb-4">
                  Proposed Installed Capacity and APPCB operations
                </Text>
                <OlmsDropdownField
                  control={control}
                  name={`updationOfPCBConsentTechnicals.proposedappcbOperations[${index}].dropDownPCB`}
                  label="Pesticide"
                  placeholder="Choose Pesticide"
                  items={cibrcList
                    .filter((item): item is CibrcDetails & { name: string } => Boolean(item?.name))
                    .map((item) => ({
                      label: item.name,
                      value: item.name,
                    }))}
                  onChange={(e) => setSelectedName(e.target.value)}
                />

                {dropDownValue && selectedCibrc?.appcbOperations && (
                  <>
                    <Text className="text-2xl font-semibold text-olms-primary-dark-blue mt-6">
                      Existing Installed Capacity and APPCB operations
                    </Text>
                    <Text className="text-sm font-bold text-black">Formulation Type:</Text>
                    <Text className="text-[14px] text-gray-700 mb-4">
                      {selectedCibrc.appcbOperations.formulationType || "-"}
                    </Text>
                    <Text className="text-sm font-bold text-black">Installed Capacity(KL/MTs):</Text>
                    <Text className="text-[14px] text-gray-700 mb-4">
                      {selectedCibrc.appcbOperations.capacity || "-"}
                    </Text>
                    <Text className="text-sm font-bold text-black">APPCB Consent Capacity(KL/MTs):</Text>
                    <Text className="text-[14px] text-gray-700 mb-4">
                      {selectedCibrc.appcbOperations.appcbCapacity || "-"}
                    </Text>
                    <Text className="text-sm font-bold text-black">Valid Upto:</Text>
                    <Text className="text-[14px] text-gray-700 mb-4">
                      {selectedCibrc.appcbOperations.validity
                        ? new Date(selectedCibrc.appcbOperations.validity)
                          .toLocaleDateString("en-GB", {
                            day: "2-digit",
                            month: "2-digit",
                            year: "numeric",
                          })
                        : "-"}
                    </Text>
                  </>
                )}

                {dropDownValue && (
                  <>
                    <div className="border-2 border-white rounded-lg p-6 w-full bg-[#F4F4F4] mt-4 flex flex-col grid grid-cols-2 gap-4 gap-y-4">  
                      <OLMSMultiSelectDropdown
                        control={control}
                        items={dropDown}
                        name={`updationOfPCBConsentTechnicals.proposedappcbOperations[${index}].proposedOperations.formulationType`}
                        label="Formulation Type"
                        placeholder="Formulation Type"
                      />
                      <OlmsFormInput
                        control={control}
                        name={`updationOfPCBConsentTechnicals.proposedappcbOperations[${index}].proposedOperations.capacity`}
                        label="Installed Capacity"
                        placeholder="Installed Capacity (KL/MTs)"
                      />
                      <OlmsFormInput
                        control={control}
                        name={`updationOfPCBConsentTechnicals.proposedappcbOperations[${index}].proposedOperations.appcbCapacity`}
                        label="APPCB Consent Capacity"
                        placeholder="APPCB Consent Capacity (KL/MTs)"
                      />
                      <DatePickerViews
                        control={control}
                        name={`updationOfPCBConsentTechnicals.proposedappcbOperations[${index}].proposedOperations.validity`}
                        label="Validity"
                        placeHolder="Enter validity period"
                      />
                    </div>
                  </>
                )}
              </div>
            );
          }}
        </DynamicArrayInput>
      </div>

      {/* Required Documents */}
      <div className="mt-6">
        <Text className="text-2xl font-semibold text-olms-primary-dark-blue">
          List of the Required Documents <span className="text-olms-secondary-red">*</span>
        </Text>
        <Text className="text-xs text-black font-semibold mt-1 mb-4">
          Updation of PCB Consent Technicals
        </Text>
        <div className="grid gap-x-20 gap-y-6 mt-5">
          {requiredDocsFields.map((field) => (
            <OlmsFileUpload
              key={field}
              control={control}
              name={`updationOfPCBConsentTechnicals.requiredDocs.${field}`}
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