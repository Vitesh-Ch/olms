import { OlmsFileUpload } from "@/components/olmsFileUpload";
import { useFormContext, UseFormReturn } from "react-hook-form";
import { PcoChangeOfPesticides } from "@/sharedutilities/enum/amendments";
import { useCallback, useEffect, useState } from "react";
import { useApiErrorHandler } from "@/components/utils/error-handles";
import { useSession } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import { useLoading } from "@/hooks/use-loading";
import { Text } from "@/components/ui/typography";
import { createDocumentHandlers } from "@/components/utils/document-utils";
import { PesticidesManufacturingAmendmentApplicationtype } from "@/sharedinterfaces/seeds/seedsTypes";
import { ManufacturingAmendmentType } from "@/sharedinterfaces/pesticides/amendment/manufacturing/manufacturingAmendmentType";
import { BioPesticideTypes } from "@/sharedinterfaces/pesticides/amendment/bio-pesticide/bioPesticide.interface";
import { PcoAmendmentType } from "@/sharedinterfaces/pesticides/amendment/pco/pcoAmendment.interface";
import { PesticidesFumigationFormData } from "@/sharedinterfaces/pesticides/Fumigation/PesticidesFumigationFormData";
import { InclusionOrDeletionOfInsecticidesOrPesticidesDocs } from "@/sharedinterfaces/pesticides/amendment/pco/pcoAllAmendment.interface";
import { RetailAmendmentType } from "@/sharedinterfaces/pesticides/amendment/retail/retailAmendmentType";
import { OlmsDropdownField } from "@/components/olmsDropdownSearch";
import DynamicArrayInput from "@/components/shared/dynamic-array-input";
import { OlmsDatePicker } from "@/components/olmsDatePicker";
import { formattedDate } from "@/components/utils/helpers";
import { DatePickerViews } from "@/components/DatePicker";
type RequiredDocsFieldPaths =
  keyof InclusionOrDeletionOfInsecticidesOrPesticidesDocs;

const requiredDocsFields: RequiredDocsFieldPaths[] = [
  "copyOfPrincipal",
  "registrationCertificate",
  "accreditationCertificate",
];

const fieldToEnumMap: Record<RequiredDocsFieldPaths, string> = {
  copyOfPrincipal: PcoChangeOfPesticides.COPY_OF_PRINCIPAL,
  registrationCertificate: PcoChangeOfPesticides.Registration_Certificate,
  accreditationCertificate: PcoChangeOfPesticides.Accreditation_Certificate,
};

export function PcoUpdateOfValidity({
  amendmentApplication,
  form,
}: {
  amendmentApplication: PesticidesManufacturingAmendmentApplicationtype;
  form: UseFormReturn<any>;
}) {
  const { control, formState, watch } = useFormContext();
  const { data: session } = useSession();
  const { showLoading, hideLoading } = useLoading();
  const accessToken = session?.accessToken ?? "";
  const searchParams = useSearchParams();
  const id = searchParams.get("applicationId") ?? "";
  const authHeader = `Bearer ${accessToken}`;
  const handleApiError = useApiErrorHandler();
  const [selectedNames, setSelectedNames] = useState<Record<number, any>>({});
console.log("selectedNames",selectedNames)
  const getInitialDocs = useCallback(
    (
      data?:
        | PcoAmendmentType
        | ManufacturingAmendmentType
        | BioPesticideTypes
        | RetailAmendmentType
    ): InclusionOrDeletionOfInsecticidesOrPesticidesDocs => ({
      copyOfPrincipal:
        (data as PcoAmendmentType)?.updateOfPesticideValidity?.requiredDocs
          ?.copyOfPrincipal || [],
      registrationCertificate:
        (data as PcoAmendmentType)?.updateOfPesticideValidity?.requiredDocs
          ?.registrationCertificate || [],
      accreditationCertificate:
        (data as PcoAmendmentType)?.updateOfPesticideValidity?.requiredDocs
          ?.accreditationCertificate || [],
    }),
    []
  );
  const insecticideDetails = (
    amendmentApplication?.formData as PesticidesFumigationFormData
  )?.insecticideDetails;

  const items: { label: string; value: string }[] = [];

  if (amendmentApplication?.formData?.legacyId) {
    const legacyInsecticideDetails =
      (amendmentApplication?.formData as PesticidesFumigationFormData)?.approvalOfTechnicalExpertise;
    console.log("legacyInsecticideDetails", legacyInsecticideDetails)
    if (legacyInsecticideDetails?.methylBromide) {
      items.push({
        label: "Methyl Bromide",
        value: JSON.stringify(legacyInsecticideDetails?.methylBromide),
      });
    } else if (legacyInsecticideDetails?.aluminumPhosphine) {
      items.push({
        label: "Aluminium Phosphide",
        value: JSON.stringify(legacyInsecticideDetails?.aluminumPhosphine),
      });
    }
  }

  if (insecticideDetails?.insecticideAluminumPhosphine) {
    items.push({
      label: "Aluminium Phosphide",
      value: JSON.stringify(insecticideDetails?.insecticideAluminumPhosphine),
    });
  }

  if (insecticideDetails?.insecticideMethylBromide) {
    items.push({
      label: "Methyl Bromide",
      value: JSON.stringify(insecticideDetails?.insecticideMethylBromide),
    });
  }

  console.log("items", items)

  const [uploadDocuments, setUploadDocuments] =
    useState<InclusionOrDeletionOfInsecticidesOrPesticidesDocs>(() =>
      getInitialDocs(
        amendmentApplication?.amendmentData as
        | PcoAmendmentType
        | ManufacturingAmendmentType
        | BioPesticideTypes
        | RetailAmendmentType
        | undefined
      )
    );

  const watchedData = watch("updateOfPesticideValidity.pesticideDetails");
  const data = Array.isArray(watchedData) ? watchedData : [];
  const dataIndex = data.length - 1;
  const entry = data[dataIndex] || {};

  const isData =
    typeof entry.dropDownValue === "string" &&
    entry.dropDownValue.trim() !== "" &&
    entry.newValidity;

  useEffect(() => {
    const requiredDocs = (
      amendmentApplication?.amendmentData as PcoAmendmentType
    )?.updateOfPesticideValidity?.requiredDocs;
    if (requiredDocs) {
      setUploadDocuments(getInitialDocs(
        amendmentApplication?.amendmentData as
        | PcoAmendmentType
        | ManufacturingAmendmentType
        | BioPesticideTypes
        | RetailAmendmentType
        | undefined
      ));
      form.reset({
        ...form.getValues(),
        updateOfPesticideValidity: {
          ...form.getValues("updateOfPesticideValidity"),
          pesticideDetails:
            (amendmentApplication?.amendmentData as PcoAmendmentType)
              ?.updateOfPesticideValidity?.pesticideDetails || [],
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
    fieldPrefix: "updateOfPesticideValidity.requiredDocs",
  });

  return (
    <div className="mb-4 mt-4">
      <div>
        <Text className="text-2xl font-semibold text-olms-primary-dark-blue">
          Pesticide details <span className="text-olms-secondary-red">*</span>
        </Text>
        <div className="space-y-4 rounded-lg border border-[#C1C1C1] bg-[#F4F4F4] p-6 opacity-100">
          <DynamicArrayInput
            form={form}
            name={"updateOfPesticideValidity.pesticideDetails"}
            defaultValue={{
              dropDownValue: "",
              newValidity: undefined,
            }}
            addButton={<span className="text-white">+ Add New</span>}
            title="Operator"
            disable={!isData}
          >
            {(index: number) => {
              const dropDownName = watch(
                `updateOfPesticideValidity.pesticideDetails.${index}.dropDownValue`
              );
              const selectedPerson =
                selectedNames[index] ??
                (dropDownName ? JSON.parse(dropDownName) : null);
              return (
                <div className="mt-4 w-full">
                  <Text className="text-md mb-4 text-left font-semibold text-black">
                    {"Pesticide"} {index + 1}
                  </Text>
                  {dropDownName && selectedPerson && (
                    <div className="mt-4">
                      <Text className="text-sm font-bold text-black">
                        Pesticide registration number
                      </Text>
                      <Text className="text-[14px] text-gray-700 mb-4">
                        {(selectedPerson.CIBNumber) || (selectedPerson.stateReferenceNumber)}
                      </Text>
                      <Text className="text-sm font-bold text-black">
                        Old Validity
                      </Text>
                      <Text className="text-[14px] text-gray-700 mb-4">
                        {formattedDate(selectedPerson.dateOfValidity)}
                      </Text>
                    </div>
                  )}
                  <div className="mt-4 grid grid-cols-2 gap-10">
                    <OlmsDropdownField
                      control={control}
                      name={`updateOfPesticideValidity.pesticideDetails.${index}.dropDownValue`}
                      label="Name of Insecticide"
                      items={items.map((item) => ({
                        label: item.label,
                        value: item.value,
                      }))}
                      onChange={(e) => {
                        const value = e.target.value;
                        if (value) {
                          const parsedValue = JSON?.parse(value);
                          setSelectedNames((prev) => ({
                            ...prev,
                            [index]: parsedValue,
                          }));
                        }
                      }}
                    />
                    {/* <div className="mt-4"> */}
                    <DatePickerViews
                      control={control}
                      name={`updateOfPesticideValidity.pesticideDetails.${index}.newValidity`}
                      label="Date of Validity"
                      placeHolder="Date of Validity"
                      hidePastDates
                    />
                    {/* </div> */}
                  </div>
                </div>
              );
            }}
          </DynamicArrayInput>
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
              name={`updateOfPesticideValidity.requiredDocs.${field}`}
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
