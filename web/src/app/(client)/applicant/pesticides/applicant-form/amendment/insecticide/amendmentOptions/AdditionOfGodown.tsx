import AddressComponents from "@/components/addressFields";
import { Text } from "@/components/ui/typography";
import { createDocumentHandlers } from "@/components/utils/document-utils";
import { useApiErrorHandler } from "@/components/utils/error-handles";
import { useLoading } from "@/hooks/use-loading";
import { BioPesticideTypes } from "@/sharedinterfaces/pesticides/amendment/bio-pesticide/bioPesticide.interface";
import { ManufacturingAmendmentType } from "@/sharedinterfaces/pesticides/amendment/manufacturing/manufacturingAmendmentType";
import { PcoAmendmentType } from "@/sharedinterfaces/pesticides/amendment/pco/pcoAmendment.interface";
import { RequiredDocsForAdditionGodown } from "@/sharedinterfaces/pesticides/amendment/retail/retailAllAmendments";
import { RetailAmendmentType } from "@/sharedinterfaces/pesticides/amendment/retail/retailAmendmentType";
import { InsecticideFormData } from "@/sharedinterfaces/pesticides/insecticide/insecticideFormData.interface";
import { PesticidesManufacturingAmendmentApplicationtype } from "@/sharedinterfaces/seeds/seedsTypes";
import { ChangeOfInsecticideFirmName } from "@/sharedutilities/enum/amendments";
import { useSession } from "next-auth/react";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { useFormContext, UseFormReturn } from "react-hook-form";

import { OlmsDocsUpload } from "@/components/olmsDocUpload";
import { OlmsDropdownField } from "@/components/olmsDropdownSearch";
import { OlmsFileUpload } from "@/components/olmsFileUpload";
import { OlmsRadioField } from "@/components/OlmsRadioField";
import DynamicArrayInput from "@/components/shared/dynamic-array-input";
import { SalePointTypes } from "@/components/utils/dropdown-options";
import { Address } from "@/sharedinterfaces/address/address.interface";
import { Upload } from "@/sharedinterfaces/document/document.interface";
import { useFileHandlers } from "@/components/utils/file-handlers";
import { OlmsYesOrNoField } from "@/components/olmsYesOrNoField";
import { DatePickerViews } from "@/components/DatePicker";

type RequiredDocsFieldPaths = keyof RequiredDocsForAdditionGodown;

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

export function AdditionOfGodown({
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
  const { id } = useParams<{ id: string }>();
  const authHeader = `Bearer ${accessToken}`;
  const handleApiError = useApiErrorHandler();

  const { handleFileUpload, handleFileRemove } = useFileHandlers();

  useEffect(() => {
    console.log("formstate.errors", formState.errors);
  }, [formState.errors]);

  const getInitialDocs = useCallback(
    (
      data?:
        | RetailAmendmentType
        | ManufacturingAmendmentType
        | BioPesticideTypes
        | PcoAmendmentType
    ): RequiredDocsForAdditionGodown => ({
      formII:
        (data as RetailAmendmentType)?.additionOfGodown?.requiredDocs?.formII ||
        [],
      affidivateFirm:
        (data as RetailAmendmentType)?.additionOfGodown?.requiredDocs
          ?.affidivateFirm || [],
      ownershipDoc:
        (data as RetailAmendmentType)?.additionOfGodown?.requiredDocs
          ?.ownershipDoc || [],
    }),
    []
  );

  const [uploadDocuments, setUploadDocuments] =
    useState<RequiredDocsForAdditionGodown>(() =>
      getInitialDocs(amendmentApplication?.amendmentData)
    );

  console.log("godDown Adress values", watch("additionOfGodown.godownAddress"));

  useEffect(() => {
    const retailData = amendmentApplication?.amendmentData as RetailAmendmentType;
    const existingDocs = retailData?.additionOfGodown?.requiredDocs;
    const existingGodownAddress =
    watch("additionOfGodown.godownAddress") ||
      [];

    if (existingDocs || existingGodownAddress.length > 0) {
      const currentValues = form.getValues();

      form.reset({
        ...currentValues,
        additionOfGodown: {
          ...currentValues.additionOfGodown,
          godownAddress: existingGodownAddress,
          requiredDocs: existingDocs || {
            formII: [],
            affidivateFirm: [],
            ownershipDoc: [],
          },
        },
      });

      // Also sync local state
      setUploadDocuments(getInitialDocs(retailData));
    }
  }, [amendmentApplication, form, getInitialDocs]);

  const handleFileUploadWrapper = async (
    files: Upload,
    fieldName: string,
    id: string,
    index?: number,
    isChemistDocs: boolean = false
  ) => {
    try {
      const uploadedDocument = (await handleFileUpload(
        files,
        fieldName,
        id
      )) as unknown as Document;
      if (index !== undefined && isChemistDocs) {
        const currentGodown =
          form.getValues(`additionOfGodown.godownAddress.${index}`) || {};
        const updatedGodown = {
          ...currentGodown,
          [fieldName]: uploadedDocument,
        };
        form.setValue(
          `additionOfGodown.godownAddress.${index}`,
          updatedGodown
        );

      }
    } catch (error) {
      console.error("Error during file upload:", error);
    }
  };
  

  const handleRemoveWrapper = async (
    docUrl: string,
    fieldName: string,
    id: string,
    index?: number,
    isChemistDocs?: boolean
  ) => {
    const fieldPath =
      index !== undefined && isChemistDocs
        ? `additionOfGodown.godownAddress..${index}.${fieldName}`
        : index !== undefined
          ? `additionOfGodown.godownAddress..${index}.${fieldName}`
          : `additionOfGodown.godownAddress..${fieldName}`;
    await handleFileRemove(form, fieldPath, docUrl, id, amendmentApplication);
    form.setValue(fieldPath, {} as Document);
  };

  const { handleFilesUpload, handleFilesRemove } = createDocumentHandlers<any>({
    form,
    setUploadDocuments,
    id: id ?? amendmentApplication?.id ?? '',
    authHeader,
    showLoading,
    hideLoading,
    handleApiError,
    fieldPrefix: "additionOfGodown.requiredDocs",
  });  

  return (
    <div className="mb-4 mt-4">
      <h3 className="mb-7 text-2xl font-semibold text-olms-primary-dark-blue">
        Godown Address(es)
        <span className="text-olms-secondary-red">*</span>
      </h3>

      <div className="rounded-lg border-2 border-olms-primary-argent bg-olms-primary-white p-6">
        <DynamicArrayInput
          name="additionOfGodown.godownAddress"
          form={form}
          defaultValue={{
            goDownType: "",
            address: {
              doorNo: "",
              location: "",
              vtc: "",
              mmc: "",
              district: "",
              state: "",
              pinCode: "",
            } as Address,
            salePointPhoto: {} as Upload,
            isAddressInResidentialArea: undefined,
            isFoodArticalsStored: undefined,
          }}
          addButton={<span className="text-white">+ Add New</span>}
          disable={false}
          title="godownAddress"
        >
          {(index: number) => {
            const salePointType = watch(
              `additionOfGodown.godownAddress.${index}.goDownType`
            )
            return (
              <>
                <div
                  key={index}
                  className="mt-4 w-full rounded-lg border-2 border-olms-primary-argent p-6 bg-olms-white-smoke space-y-4"
                >
                  <Text className="text-olms-primary-dark text-lg font-semibold mb-2">
                    {`Godown Address ${index + 1}`}
                  </Text>

                  <OlmsDropdownField
                    name={`additionOfGodown.godownAddress.${index}.goDownType`}
                    control={control}
                    label="GoDownType"
                    items={SalePointTypes}
                    placeholder="Select GoDown Type"
                  />

                  <div className="mb-16 mt-8 w-full">
                    <AddressComponents
                      namePrefix={`additionOfGodown.godownAddress.${index}.address`}
                      control={control}
                      isGeolocation={true}
                    />
                    {salePointType === 'LEASE' &&
                      <div className="my-4">
                        <DatePickerViews
                          control={control}
                          name={`additionOfGodown.godownAddress.${index}.goDownleaseDate`}
                          label="Rental Agreement Validity Date"
                          placeHolder={"Rental Agreement Validity Date"}
                        />
                      </div>
                    }
                  </div>

                  <h3 className="mb-7 text-2xl font-semibold text-olms-primary-dark">
                    Whether any of above premises is situated in residential area
                    <span className="text-olms-secondary-red">*</span>
                  </h3>
                  <OlmsRadioField
                    control={control}
                    name={`additionOfGodown.godownAddress.${index}.isAddressInResidentialArea`}
                    options={[
                      { label: "Yes", value: true },
                      { label: "No", value: false },
                    ]}
                  />
                  <h3 className="mb-7 text-2xl font-semibold text-olms-primary-dark">
                    Whether food articles are also stored in any of the above
                    premises isFoodArticalsStored
                    <span className="text-olms-secondary-red">*</span>
                  </h3>
                  <OlmsRadioField
                    control={control}
                    name={`additionOfGodown.godownAddress.${index}.isFoodArticalsStored`}
                    options={[
                      { label: "Yes", value: true },
                      { label: "No", value: false },
                    ]}
                  />

                  <OlmsDocsUpload
                    name={`additionOfGodown.godownAddress.${index}.salePointPhoto`}
                    control={control}
                    label="salePointPhoto"
                    subLabel="Upload Godown(S) photo"
                    onFileUpload={(files: Upload) =>
                      handleFileUploadWrapper(
                        files,
                        "salePointPhoto",
                        amendmentApplication?.id || "",
                        index,
                        true
                      )
                    }
                    onRemove={(doc: string) =>
                      handleRemoveWrapper(
                        doc,
                        "salePointPhoto",
                        amendmentApplication?.id || "",
                        index,
                        true
                      )
                    }
                    isPDFAllowed={false}
                  />
                </div>
              </>
            )
          }}
        </DynamicArrayInput>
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
              name={`additionOfGodown.requiredDocs.${field}`}
              label={field}
              text={fieldToEnumMap[field]}
              selectedFiles={
                uploadDocuments[field]?.map((doc) => doc.name) || []
              }
              onFileUpload={(files) => handleFilesUpload(files, field)}
              onRemove={(doc) =>
                handleFilesRemove(doc, field, amendmentApplication?.id || "", amendmentApplication)
              }
            />
          ))}
        </div>
      </div>
    </div>
  );
}
