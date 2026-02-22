import { OlmsFileUpload } from "@/components/olmsFileUpload";
import { useFormContext, UseFormReturn } from "react-hook-form";
import { OlmsFormInput } from "@/components/olmsInputField";
import {
  PcoInclusionOfInseciticde,
} from "@/sharedutilities/enum/amendments";
import { useCallback, useEffect, useState } from "react";
import { useApiErrorHandler } from "@/components/utils/error-handles";
import { useSession } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import { useLoading } from "@/hooks/use-loading";
import { Text } from "@/components/ui/typography";
import { createDocumentHandlers } from "@/components/utils/document-utils";
import { PesticidesManufacturingAmendmentApplicationtype } from "@/sharedinterfaces/seeds/seedsTypes";
import { PcoAmendmentType } from "@/sharedinterfaces/pesticides/amendment/pco/pcoAmendment.interface";
import { InclusionOfInsecticideDocs } from "@/sharedinterfaces/pesticides/amendment/pco/pcoAllAmendment.interface";
import { OlmsDatePicker } from "@/components/olmsDatePicker";
import { OlmsDocsUpload } from "@/components/olmsDocUpload";
import { Upload } from "@/sharedinterfaces/document/document.interface";
import { useFileHandlers } from "@/components/utils/file-handlers";
import { OlmsDropdownField } from "@/components/olmsDropdownSearch";
import { DatePickerViews } from "@/components/DatePicker";
import { OperatorTrainingDetailsForm } from '../../../pco/OperatorTrainingDetailsForm';
import { PesticidesFumigationApplication } from '@/sharedinterfaces/pesticides/Fumigation/PesticidesFumigationApplication'
import { ManufacturingAmendmentType } from "@/sharedinterfaces/pesticides/amendment/manufacturing/manufacturingAmendmentType";
import { BioPesticideTypes } from "@/sharedinterfaces/pesticides/amendment/bio-pesticide/bioPesticide.interface";
import { RetailAmendmentType } from "@/sharedinterfaces/pesticides/amendment/retail/retailAmendmentType";

type RequiredDocsFieldPaths =
  keyof InclusionOfInsecticideDocs;

  const requiredDocsFields: RequiredDocsFieldPaths[] = [
    "requestLetter",
    "manufacturingLicense",
    "formII",
    'fumigationMBR',
    'accrediationMBR',
    "educational",
    "invoice",
    "accessories",
  ];

  const fieldToEnumMap: Record<RequiredDocsFieldPaths, string> = {
    requestLetter: PcoInclusionOfInseciticde.REQUEST_LETTER,
    manufacturingLicense: PcoInclusionOfInseciticde.COPY_OF_MANUFACTURING_LICENSE,
    formII: PcoInclusionOfInseciticde.COPY_OF_FOMII,
  
    fumigationMBR: PcoInclusionOfInseciticde.FUMIGATION_MBR,
    accrediationMBR: PcoInclusionOfInseciticde.ACCREDIATION_MBR,
  
    educational: PcoInclusionOfInseciticde.EDUCATIONAL,
    invoice: PcoInclusionOfInseciticde.INVOICE,
    accessories: PcoInclusionOfInseciticde.ACCESSORIES,
  };

export function PcoAluminumPhosphine({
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

  const items = [{ label: "Methyl Bromide", value: "Methyl Bromide" }];

  const { handleFileUpload, handleFileRemove } = useFileHandlers();

  const getInitialDocs = useCallback(
    (
      data?:
        | PcoAmendmentType
        | ManufacturingAmendmentType
        | BioPesticideTypes
        | RetailAmendmentType
    ): InclusionOfInsecticideDocs => ({
      requestLetter:
        (data as PcoAmendmentType)?.inclusionOfInsecticides?.requiredDocs
          ?.requestLetter || [],
  
      manufacturingLicense:
        (data as PcoAmendmentType)?.inclusionOfInsecticides?.requiredDocs
          ?.manufacturingLicense || [],
  
      formII:
        (data as PcoAmendmentType)?.inclusionOfInsecticides?.requiredDocs
          ?.formII || [],
  
      fumigationMBR:
        (data as PcoAmendmentType)?.inclusionOfInsecticides?.requiredDocs
          ?.fumigationMBR || [],
  
      accrediationMBR:
        (data as PcoAmendmentType)?.inclusionOfInsecticides?.requiredDocs
          ?.accrediationMBR || [],
  
      educational:
        (data as PcoAmendmentType)?.inclusionOfInsecticides?.requiredDocs
          ?.educational || [],
  
      invoice:
        (data as PcoAmendmentType)?.inclusionOfInsecticides?.requiredDocs
          ?.invoice || [],
  
      accessories:
        (data as PcoAmendmentType)?.inclusionOfInsecticides?.requiredDocs
          ?.accessories || [],
    }),
    []
  );

  const [uploadDocuments, setUploadDocuments] =
    useState<InclusionOfInsecticideDocs>(() =>
      getInitialDocs(amendmentApplication?.amendmentData as PcoAmendmentType)
    );

  useEffect(() => {
    const requiredDocs = (amendmentApplication?.amendmentData as PcoAmendmentType)
      ?.inclusionOfInsecticides?.requiredDocs;
    if (requiredDocs) {
      setUploadDocuments(getInitialDocs(amendmentApplication?.amendmentData as PcoAmendmentType));
      form.reset({
        ...form.getValues(),
        inclusionOfInsecticides: {
          ...form.getValues("inclusionOfInsecticides"),
          nameOfInsecticides:
            (amendmentApplication?.amendmentData as PcoAmendmentType)
              ?.inclusionOfInsecticides?.nameOfInsecticides || "",
          proposedMethylBromide:
            (amendmentApplication?.amendmentData as PcoAmendmentType)
              ?.inclusionOfInsecticides?.proposedMethylBromide || {},
          requiredDocs: requiredDocs || {},
        },
      });
    }
  }, [amendmentApplication?.amendmentData, form, getInitialDocs]);

  const handleRemoveWrappers = async (
    docUrl: string,
    label: "proposedMethylBromide"
  ) => {
    await handleFileRemove(
      form,
      `inclusionOfInsecticides.${label}.uploadDoc`,
      docUrl,
      amendmentApplication?.id || "",
      amendmentApplication
    );
    form.setValue(`inclusionOfInsecticides.${label}.uploadDoc`, {} as Document);
  };

  const handleFileUploadWrappers = async (
    files: Upload,
    label: "proposedMethylBromide"
  ) => {
    const uploadedDoc = await handleFileUpload(files, "uploadDoc", id);
    if (uploadedDoc) {
      form.clearErrors(`inclusionOfInsecticides.${label}.uploadDoc`);
      form.setValue(`inclusionOfInsecticides.${label}.uploadDoc`, uploadedDoc);
    }
  };

  const { handleFilesUpload, handleFilesRemove } = createDocumentHandlers<any>({
    form,
    setUploadDocuments,
    id,
    authHeader,
    showLoading,
    hideLoading,
    handleApiError,
    fieldPrefix: "inclusionOfInsecticides.requiredDocs",
  });

  const selected = watch("inclusionOfInsecticides.nameOfInsecticides");

  return (
    <div className="mb-4 mt-4">
      <div className="mb-4">
        <Text className="text-2xl font-semibold text-olms-primary-dark-blue">
          Pesticide details<span className="text-olms-secondary-red">*</span>
        </Text>
        <OlmsDropdownField
          control={control}
          name="inclusionOfInsecticides.nameOfInsecticides"
          label={"Choose particular of the insecticide "}
          items={items}
          placeholder="Choose particular of the insecticide"
        />
      </div>
      {selected && (
        <>
          <div>
            <Text className="text-2xl font-semibold text-olms-primary-dark-blue">
              Methyl Bromide <span className="text-olms-secondary-red">*</span>
            </Text>
          </div>

          <div className="mt-4">
            <div className="w-full mt-2 grid grid-cols-3 gap-y-3 gap-x-3">
              <OlmsFormInput
                control={control}
                name={`inclusionOfInsecticides.proposedMethylBromide.nameOfInsecticide`}
                label="Name of the Insecticide Formulation"
                placeholder="Name of the Insecticide Formulation"
              />
              <OlmsFormInput
                control={control}
                name={`inclusionOfInsecticides.proposedMethylBromide.nameOfManufacturer`}
                label="Name of the Manufacturer/Importer"
                placeholder="Name of the Manufacturer/Importer"
              />
              <OlmsFormInput
                control={control}
                name={`inclusionOfInsecticides.proposedMethylBromide.CIBNumber`}
                label="CIB & RC Number"
                placeholder="CIB & RC Number"
              />
              <OlmsFormInput
                control={control}
                name={`inclusionOfInsecticides.proposedMethylBromide.principalCertificateNumber`}
                label="Principal certificate number"
                placeholder="Principal certificate number"
              />
              <DatePickerViews
                control={control}
                name={`inclusionOfInsecticides.proposedMethylBromide.dateOfIssue`}
                label="Date of issue"
                placeHolder="Date of issue"
                views={['year', 'month', 'day']}
              />
              <DatePickerViews
                control={control}
                name={`inclusionOfInsecticides.proposedMethylBromide.dateOfValidity`}
                label="Date of validity"
                placeHolder="Date of validity"
                views={['year', 'month', 'day']}
              />
            </div>
            <div className="grid gap-x-12 mt-5">
              <OlmsDocsUpload
                control={form.control}
                isPDFAllowed={true}
                name={`inclusionOfInsecticides.proposedMethylBromide.uploadDoc`}
                label="uploadDoc"
                onFileUpload={(files: Upload) => {
                  handleFileUploadWrappers(files, "proposedMethylBromide");
                }}
                onRemove={(doc: string) =>
                  handleRemoveWrappers(doc, "proposedMethylBromide")
                }
                subLabel="Upload the Copy of principal certificates"
              />
            </div>
          </div>
          <Text className="text-xl font-semibold text-[#0B5F72] mt-6 mb-6">
          Operator Training details{" "}
          <span className="text-olms-secondary-red">*</span>
        </Text>

        <OperatorTrainingDetailsForm
          form={form}
          applicationData={amendmentApplication as PesticidesFumigationApplication}
          namePrefix="inclusionOfInsecticides.operatorTrainingDetails"
        />
        </>
      )}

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
              name={`inclusionOfInsecticides.requiredDocs.${field}`}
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