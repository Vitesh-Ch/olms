import { useFormContext, UseFormReturn } from "react-hook-form";
import { useCallback, useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { Text } from "@/components/ui/typography";
import { PesticidesManufacturingAmendmentApplicationtype } from "@/sharedinterfaces/seeds/seedsTypes";
import DynamicArrayInput from "@/components/shared/dynamic-array-input";
import { OlmsDocsUpload } from "@/components/olmsDocUpload";
import { Upload } from "@/sharedinterfaces/document/document.interface";
import { OlmsYesOrNoField } from "@/components/olmsYesOrNoField";
import { QualificationFields } from "../../../manufacturing/QualificationFields";
import { useFileHandlers } from "@/components/utils/file-handlers";
import {
  ChemistDocs,
  Qualification,
} from "@/sharedinterfaces/pesticides/qualification.interface";
import { ManufacturingAmendmentType } from "@/sharedinterfaces/pesticides/amendment/manufacturing/manufacturingAmendmentType";
import { BioPesticideTypes } from "@/sharedinterfaces/pesticides/amendment/bio-pesticide/bioPesticide.interface";
import { LeaveLicenseAmendmentType } from "@/sharedinterfaces/pesticides/amendment/leaveLicense/leaveLicense.interface";
import { InclusionOrDeletionOfChemist } from "@/sharedinterfaces/pesticides/amendment/manufacturing/inclusionAndDeletion.interface";
import { OlmsFileUpload } from "@/components/olmsFileUpload";
import { useSearchParams } from "next/navigation";
import { createDocumentHandlers } from "@/components/utils/document-utils";
import { useApiErrorHandler } from "@/components/utils/error-handles";
import { useLoading } from "@/hooks/use-loading";
import { request } from "http";

export function ManufactureInclusionOfChemist({
  amendmentApplication,
  form,
}: {
  amendmentApplication: PesticidesManufacturingAmendmentApplicationtype;
  form: UseFormReturn<any>;
}) {
  const { control, formState, watch } = useFormContext();

    const { data: session } = useSession();
    const { showLoading, hideLoading } = useLoading();
    const accessToken = session?.accessToken ?? '';
    const searchParams = useSearchParams();
    const id = searchParams.get('applicationId') || '';
    const authHeader = `Bearer ${accessToken}`;
    const handleApiError = useApiErrorHandler();


  const { handleFileUpload, handleFileRemove } = useFileHandlers();

  const chemistQualificationWatch =
    watch("inclusionOfChemist.chemistDetails") || [];
  const chemistQualificationIndex = chemistQualificationWatch.length - 1;
  const chemistQualificationEntry =
    chemistQualificationWatch[chemistQualificationIndex] || {};
  console.log("chemistQualificationEntry", chemistQualificationEntry);

  const ischemistQualificationEntryValid =
    !!chemistQualificationEntry.name?.trim() &&
    !!chemistQualificationEntry.designation?.trim() &&
    !!chemistQualificationEntry.qualification?.trim() &&
    !!chemistQualificationEntry.experience?.trim() &&
    !!chemistQualificationEntry.isQualified !== undefined &&
    !!chemistQualificationEntry.chemistDocs?.qualificationDoc?.url &&
    !!chemistQualificationEntry.chemistDocs?.photo?.url &&
    !!chemistQualificationEntry.chemistDocs?.aadhar?.url &&
    !!chemistQualificationEntry.chemistDocs?.bioData?.url &&
    !!chemistQualificationEntry.chemistDocs?.authorizationLetter?.url &&
    !!chemistQualificationEntry.chemistDocs?.affidavitChemist?.url;

  const handleFileUploadWrapper = async (
    files: Upload,
    fieldName: keyof ChemistDocs,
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
        const currentChemistDocs =
          form.getValues(
            `inclusionOfChemist.chemistDetails.${index}.chemistDocs`
          ) || {};
        const updatedChemistDocs = {
          ...currentChemistDocs,
          [fieldName]: uploadedDocument,
        };
        form.setValue(
          `inclusionOfChemist.chemistDetails.${index}.chemistDocs`,
          updatedChemistDocs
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
        ? `inclusionOfChemist.chemistDetails..${index}.chemistDocs.${fieldName}`
        : index !== undefined
          ? `inclusionOfChemist.chemistDetails..${index}.${fieldName}`
          : `inclusionOfChemist.chemistDetails..${fieldName}`;
    await handleFileRemove(form, fieldPath, docUrl, id, amendmentApplication);
    form.setValue(fieldPath, {} as Document);
  };

  useEffect(() => {
    const requiredDocs = (
      amendmentApplication?.amendmentData as
      | ManufacturingAmendmentType| BioPesticideTypes | LeaveLicenseAmendmentType)?.inclusionOfChemist?.requestLetter
    const defaultChemistDetails =
      (
        amendmentApplication?.amendmentData as
        | ManufacturingAmendmentType
        | BioPesticideTypes
        | LeaveLicenseAmendmentType
      )?.inclusionOfChemist?.chemistDetails?.map((chemist: Qualification) => ({
        name: chemist?.name || "",
        designation: chemist?.designation || "",
        qualification: chemist?.qualification || "",
        experience: chemist?.experience || "",
        isQualified:
          chemist?.isQualified !== undefined ? chemist.isQualified : undefined,
        chemistDocs: {
          photo: chemist?.chemistDocs?.photo || {},
          aadhar: chemist?.chemistDocs?.aadhar || {},
          bioData: chemist?.chemistDocs?.bioData || {},
          qualificationDoc: chemist?.chemistDocs?.qualificationDoc || {},
          affidavitChemist: chemist?.chemistDocs?.affidavitChemist || {},
          authorizationLetter: chemist?.chemistDocs?.authorizationLetter || {},
        },
      })) || [];

    form.reset({
      ...form.getValues(),
      inclusionOfChemist: {
        ...form.getValues("inclusionOfChemist"),
        chemistDetails: defaultChemistDetails,
        requestLetter: requiredDocs
      },
    });
  }, [amendmentApplication, form]);

        const getInitialDocs = useCallback(
            (data?: ManufacturingAmendmentType
        | BioPesticideTypes
        | LeaveLicenseAmendmentType): InclusionOrDeletionOfChemist => ({
                requestLetter: data?.inclusionOfChemist?.requestLetter || [],
            }),
            []
        );
        
          const [uploadDocuments, setUploadDocuments] = useState<InclusionOrDeletionOfChemist>(() =>
              getInitialDocs(amendmentApplication?.amendmentData as ManufacturingAmendmentType
          | BioPesticideTypes
          | LeaveLicenseAmendmentType)
          );

              const { handleFilesUpload, handleFilesRemove } = createDocumentHandlers<any>({
                  form,
                  setUploadDocuments,
                  id,
                  authHeader,
                  showLoading,
                  hideLoading,
                  handleApiError,
                  fieldPrefix: 'inclusionOfChemist',
              });
  

  return (
    <div className="mb-4 mt-4">
      <div className="mt-4">
        <Text className="text-2xl font-semibold text-olms-primary-dark-blue mt-4">
          Details of chemist&nbsp;
          <span className="text-olms-secondary-red">*</span>
        </Text>
      </div>
      <div className="mt-2">
        <Text className="text-sm font-medium text-olms-primary-black">
          Qualification of the Chemist technical Personnel under Employment of the Applicant
        </Text>
      </div>
      <div className="border-2 border-[#C1C1C1] rounded-lg p-6 w-full bg-[#F4F4F4] mt-4">
        <DynamicArrayInput
          form={form}
          name="inclusionOfChemist.chemistDetails"
          defaultValue={{
            name: "",
            designation: "",
            qualification: "",
            experience: "",
            isQualified: undefined,
            chemistDocs: {
              photo: {},
              aadhar: {},
              bioData: {},
              qualificationDoc: {},
              affidavitChemist: {},
              authorizationLetter: {},
            },
          }}
          addButton={<span className="text-white">+ Add chemist</span>}
          disable={!ischemistQualificationEntryValid}
          title="Chemist"
        >
          {(index: number) => (
            <div className="border-2 border-[#C1C1C1] rounded-lg p-6 w-full bg-[#ffffff] mt-4">
              <Text className="text-md font-semibold text-olms-primary-black mt-4 mb-4">
                Chemist {index + 1}
              </Text>
              <QualificationFields
                namePrefix={`inclusionOfChemist.chemistDetails.${index}`}
              />
              <Text className="text-md font-semibold text-olms-primary-black mt-4 mb-4">
                Whether fulfilled minimum qualification as per the Insecticide
                Rules, 1971
                <span className="text-olms-secondary-red">*</span>
              </Text>
              <OlmsYesOrNoField
                control={control}
                name={`inclusionOfChemist.chemistDetails.${index}.isQualified`}
              />
              <Text className="text-md font-semibold text-olms-primary-black mt-4 mb-4">
                List of the required documents&nbsp;
                <span className="text-olms-secondary-red">*</span>
              </Text>
              <div className="grid grid-cols-2 gap-x-12 gap-y-7">
                <OlmsDocsUpload
                  isPDFAllowed={false}
                  control={form.control}
                  name={`inclusionOfChemist.chemistDetails.${index}.chemistDocs.photo`}
                  subLabel="Upload Chemist Photo"
                  label="photo"
                  onFileUpload={(files: Upload) =>
                    handleFileUploadWrapper(
                      files,
                      "photo",
                      amendmentApplication?.id || "",
                      index,
                      true
                    )
                  }
                  onRemove={(doc: string) =>
                    handleRemoveWrapper(
                      doc,
                      "photo",
                      amendmentApplication?.id || "",
                      index,
                      true
                    )
                  }
                />
                <OlmsDocsUpload
                  isPDFAllowed={true}
                  control={form.control}
                  name={`inclusionOfChemist.chemistDetails.${index}.chemistDocs.authorizationLetter`}
                  subLabel="Authorization Letter"
                  label="authorizationLetter"
                  onFileUpload={(files: Upload) =>
                    handleFileUploadWrapper(
                      files,
                      "authorizationLetter",
                      amendmentApplication?.id || "",
                      index,
                      true
                    )
                  }
                  onRemove={(doc: string) =>
                    handleRemoveWrapper(
                      doc,
                      "authorizationLetter",
                      amendmentApplication?.id || "",
                      index,
                      true
                    )
                  }
                />
                <OlmsDocsUpload
                  isPDFAllowed={true}
                  control={form.control}
                  name={`inclusionOfChemist.chemistDetails.${index}.chemistDocs.bioData`}
                  subLabel="Upload Biodata"
                  label="bioData"
                  onFileUpload={(files: Upload) =>
                    handleFileUploadWrapper(
                      files,
                      "bioData",
                      amendmentApplication?.id || "",
                      index,
                      true
                    )
                  }
                  onRemove={(doc: string) =>
                    handleRemoveWrapper(
                      doc,
                      "bioData",
                      amendmentApplication?.id || "",
                      index,
                      true
                    )
                  }
                />
                <OlmsDocsUpload
                  isPDFAllowed={true}
                  control={form.control}
                  name={`inclusionOfChemist.chemistDetails.${index}.chemistDocs.qualificationDoc`}
                  subLabel="Qualification Certificate"
                  label="qualificationDoc"
                  onFileUpload={(files: Upload) =>
                    handleFileUploadWrapper(
                      files,
                      "qualificationDoc",
                      amendmentApplication?.id || "",
                      index,
                      true
                    )
                  }
                  onRemove={(doc: string) =>
                    handleRemoveWrapper(
                      doc,
                      "qualificationDoc",
                      amendmentApplication?.id || "",
                      index,
                      true
                    )
                  }
                />
                <OlmsDocsUpload
                  isPDFAllowed={true}
                  control={form.control}
                  name={`inclusionOfChemist.chemistDetails.${index}.chemistDocs.affidavitChemist`}
                  subLabel="Affidavit of Expert Staff (Chemist) on NJS on worth of Rs.20/-"
                  label="affidavitChemist"
                  onFileUpload={(files: Upload) =>
                    handleFileUploadWrapper(
                      files,
                      "affidavitChemist",
                      amendmentApplication?.id || "",
                      index,
                      true
                    )
                  }
                  onRemove={(doc: string) =>
                    handleRemoveWrapper(
                      doc,
                      "affidavitChemist",
                      amendmentApplication?.id || "",
                      index,
                      true
                    )
                  }
                />
                <OlmsDocsUpload
                  isPDFAllowed={true}
                  control={form.control}
                  name={`inclusionOfChemist.chemistDetails.${index}.chemistDocs.aadhar`}
                  subLabel="Copy of Aadhaar Card"
                  label="aadhar"
                  onFileUpload={(files: Upload) =>
                    handleFileUploadWrapper(
                      files,
                      "aadhar",
                      amendmentApplication?.id || "",
                      index,
                      true
                    )
                  }
                  onRemove={(doc: string) =>
                    handleRemoveWrapper(
                      doc,
                      "aadhar",
                      amendmentApplication?.id || "",
                      index,
                      true
                    )
                  }
                />
              </div>
            </div>
          )}
        </DynamicArrayInput>
                    <div className="my-5">
                        <OlmsFileUpload
                            control={control}
                            name="inclusionOfChemist.requestLetter"
                            label="requestLetter"
                            text="Request Letter"
                            selectedFiles={uploadDocuments.requestLetter?.map((doc) => doc.name) || []}
                            onFileUpload={(files) => handleFilesUpload(files, 'requestLetter')}
                            onRemove={(doc) => handleFilesRemove(doc, 'requestLetter', id, amendmentApplication)}
                        />
                    </div>
      </div>
    </div>
  );
}
