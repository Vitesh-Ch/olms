"use-client";
import React, { useEffect,useState, useCallback } from "react";
import { FormProvider, useForm,useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Text } from "@/components/ui/typography";
import { OlmsDocsUpload } from "@/components/olmsDocUpload";
import { Button } from "@/components/ui/button";
import { QualificationFields } from "../manufacturing/QualificationFields";
import { OlmsYesOrNoField } from "@/components/olmsYesOrNoField";
import DynamicArrayInput from "@/components/shared/dynamic-array-input";
import { pesticidesStepThreeSchema } from "@/sharedvalidation/pesticides-schemas";
import {
  Document,
  Upload,
} from "@/sharedinterfaces/document/document.interface";
import { useFileHandlers } from "@/components/utils/file-handlers";
import { useParams } from "next/navigation";
import { useApiErrorHandler } from "@/components/utils/error-handles";
import { PesticidesTechnicalFormData } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesTechnicalFormData.interface";
import { PesticidesBothFormData } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesBothFormData.interface";
import { PesticidesBothApplication } from "@/sharedinterfaces/pesticides/manufacturing/pesticdesBothApplication.interface";
import { PesticidesTechnicalApplication } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesTechnicalApplication.interface";
import { PesticidesFormulationsFormData } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesFormulationsFormData.interface";
import { PesticidesFormulationsApplication } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesFormulationsApplication.interface";
import { PesticidesLeaveLicenseFormData } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesLeaveLicenseFormData.interface";
import { PesticidesLeaveLicenseApplcation } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesLeaveLicenseApplcation.interface";
import { BioPesticidesFormData } from "@/sharedinterfaces/pesticides/bioPesticides/bioPesticidesFormData.interface";
import { BioPesticidesApplication } from "@/sharedinterfaces/pesticides/bioPesticides/bioPesticidesApplication.interface";
import ResponsiblePersonTypeSelector from '@/app/(client)/applicant/seeds/applicant-form/district/ResponsiblePersonTypeSelector';
import { ResponsiblePersonType } from "@/sharedutilities/enum/responsiblePersonType";
import { Qualification} from "@/sharedinterfaces/pesticides/qualification.interface";

export function PesticidesStepThree({
  onNext,
  applicationData,
  onPrevious,
}: {
  onNext: (
    data:
      | Partial<PesticidesBothFormData>
      | Partial<PesticidesTechnicalFormData>
      | Partial<PesticidesFormulationsFormData>
      | Partial<PesticidesLeaveLicenseFormData>
      | Partial<BioPesticidesFormData>
  ) => void;
  selectedType: string;
  applicationData?:
  | PesticidesBothApplication
  | PesticidesTechnicalApplication
  | PesticidesFormulationsApplication
  | PesticidesLeaveLicenseApplcation
  | BioPesticidesApplication;
  onPrevious: () => void;
}) {
  const form = useForm({
    resolver: zodResolver(pesticidesStepThreeSchema),
    mode: "all",
  });
  const [selectedOption, setSelectedOption] = useState<
  "legalAndDayToDay" | "both" | undefined
>();
const [optionError, setOptionError] = useState<string | null>(null);
const [show, setShow] = useState<boolean>(false);
const { control, handleSubmit, reset, watch } = form;
const { fields, replace } = useFieldArray({
  control,
  name: "responsiblePersonQualification",
});
  useEffect(() => {
    if (applicationData?.formData) {
      reset({
        applicantQualification: {
          name: applicationData.formData.applicantQualification?.name || "",
          designation:
            applicationData.formData.applicantQualification?.designation || "",
          qualification:
            applicationData.formData.applicantQualification?.qualification ||
            "",
          experience:
            applicationData?.formData.applicantQualification?.experience || "",
          isQualified:
            applicationData.formData.applicantQualification?.isQualified ??
            undefined,
          // qualificationDocs:
          //   applicationData.formData.applicantQualification
          //     ?.qualificationDocs || ({} as Document),
        },
        chemistQualification:
          applicationData?.formData?.chemistQualification?.map((chemist) => ({
            name: chemist?.name || "",
            designation: chemist?.designation || "",
            qualification: chemist?.qualification || "",
            experience: chemist?.experience || "",
            isQualified: chemist?.isQualified ?? undefined,
            qualificationDocs: chemist?.qualificationDocs || ({} as Document),
            chemistDocs: {
              photo: chemist?.chemistDocs?.photo || ({} as Document),
              aadhar: chemist?.chemistDocs?.aadhar || ({} as Document),
            },
          })) || [],
          responsiblePersonQualification: Array.isArray(
            applicationData.formData.responsiblePersonQualification
          )
            ? applicationData.formData.responsiblePersonQualification.map((person: any) => ({
                responsibleFor: person.responsibleFor, // This was missing!
                name: person?.name || "",
                designation: person?.designation || "",
                qualification: person?.qualification || "",
                experience: person?.experience || "",
                isQualified: person?.isQualified ?? undefined,
              }))
            : [],
        });
    }
  }, [applicationData, reset]);

  const getDefaultPerson = (type: ResponsiblePersonType): Qualification & { responsibleFor: ResponsiblePersonType } => {
    const existing = applicationData?.formData?.responsiblePersonQualification?.find(
      (p: any) => p.responsibleFor === type
    );
  
    return {
      responsibleFor: type,
      name: existing?.name || "",
      designation: existing?.designation || "",
      qualification: existing?.qualification || "",
      experience: existing?.experience || "",
    };
  };
  const persons = watch("responsiblePersonQualification") as ResponsiblePersonQualification[];

 const handleOptionChange = (value: "legalAndDayToDay" | "both") => {
  setSelectedOption(value);
  setOptionError(null);

  const newFields =
    value === "legalAndDayToDay"
      ? [
          getDefaultPerson(ResponsiblePersonType.LEGAL_MATTERS),
          getDefaultPerson(ResponsiblePersonType.DAY_TO_DAY_ACTIVITIES),
        ]
      : [getDefaultPerson(ResponsiblePersonType.BOTH)];

  replace(newFields);
};
useEffect(() => {
  if (persons?.length > 0 && !selectedOption) {
    const hasLegal = persons.some(p => p.responsibleFor === ResponsiblePersonType.LEGAL_MATTERS);
    const hasDayToDay = persons.some(p => p.responsibleFor === ResponsiblePersonType.DAY_TO_DAY_ACTIVITIES);
    const hasBoth = persons.some(p => p.responsibleFor === ResponsiblePersonType.BOTH);

    if (hasLegal && hasDayToDay) {
      setSelectedOption("legalAndDayToDay");
    } else if (hasBoth) {
      setSelectedOption("both");
    } else if (hasLegal || hasDayToDay) {
      setSelectedOption("legalAndDayToDay");
    }
  }
}, [persons, selectedOption]);

  const validateOptions = useCallback(() => {
    if (selectedOption === undefined) {
      setOptionError("Please select at least one responsible person type.");
      return false;
    }
    setOptionError(null);
    return true;
  }, [selectedOption]);

  useEffect(() => {
    if (selectedOption !== undefined) {
      setOptionError(null);
    }
  }, [selectedOption])

  const onSubmit = async (data: Partial<PesticidesBothFormData> | Partial<BioPesticidesFormData>) => {
    if (!selectedOption) {
      setOptionError("Please select responsible person type.");
      return;
    }
    setOptionError(null);
    onNext(data);
  };
  const isQualifiedSelected = watch("applicantQualification.isQualified");
  const getIsChemistQualifiedSelected = (index: number) =>
    watch(`chemistQualification.${index}.isQualified`);

  const chemistQualificationWatch = watch("chemistQualification") || [];
  const chemistQualificationIndex = chemistQualificationWatch.length - 1;
  const chemistQualificationEntry =
    chemistQualificationWatch[chemistQualificationIndex] || {};
  const ischemistQualificationEntryValid =
    chemistQualificationEntry.name?.trim() &&
    chemistQualificationEntry.designation?.trim() &&
    chemistQualificationEntry.qualification?.trim() &&
    chemistQualificationEntry.experience?.trim() &&
    chemistQualificationEntry.chemistDocs?.photo?.url &&
    chemistQualificationEntry.chemistDocs?.aadhar?.url

  const { id } = useParams<{ id: string }>();
  const { handleFileUpload, handleFileRemove } = useFileHandlers();
  const handleApiError = useApiErrorHandler();
  const handleFileUploadWrapper = async (
    files: Upload,
    fieldName: string,
    mainFiledName: keyof PesticidesBothFormData,
    index?: number,
    isChemistDocs: boolean = false
  ) => {
    const uploadedDoc = await handleFileUpload(files, fieldName, id);

    const fieldPath =
      index !== undefined && isChemistDocs
        ? `${mainFiledName}.${index}.chemistDocs.${fieldName}`
        : index !== undefined
          ? `responsiblePersonQualification.${index}.${fieldName}`
          : `applicantQualification.${fieldName}`;

    if (uploadedDoc) {
      form.setValue(fieldPath, uploadedDoc);
    } else {
      handleApiError(`No document uploaded for ${fieldPath}`);
    }
  };

  const handleRemoveWrapper = async (
    docUrl: string,
    fieldName: string,
    mainFiledName: keyof PesticidesBothFormData,
    index?: number,
    isChemistDocs?: boolean
  ) => {
    const fieldPath =
      index !== undefined && isChemistDocs
        ? `${mainFiledName}.${index}.chemistDocs.${fieldName}`
        : index !== undefined
          ? `responsiblePersonQualification.${index}.${fieldName}`
          : `applicantQualification.${fieldName}`;
    await handleFileRemove(form, fieldPath, docUrl, id, applicationData);
    form.setValue(fieldPath, {} as Document);
  };

  return (
    <div>
      <Text className="text-xl font-semibold text-olms-primary-dark-blue">
        Applicant Qualification
      </Text>

      <FormProvider {...form}>
        <form onSubmit={handleSubmit(onSubmit)}>
          <div>
            <QualificationFields namePrefix="applicantQualification" />

            {/* <div className="mt-4">
              <Text className="text-md font-semibold text-olms-primary-black mt-4 mb-4">
                Upload Qualification Certificate
              </Text>
              <OlmsDocsUpload
                isPDFAllowed={true}
                control={form.control}
                name="applicantQualification.qualificationDocs"
                subLabel="Upload Qualification Certificate"
                label="qualificationDocs"
                onFileUpload={(files: Upload) => {
                  handleFileUploadWrapper(
                    files,
                    "qualificationDocs",
                    "applicantQualification"
                  );
                }}
                onRemove={(doc: string) =>
                  handleRemoveWrapper(
                    doc,
                    "qualificationDocs",
                    "applicantQualification"
                  )
                }
              />
            </div> */}

            <Text className="text-xl font-semibold text-olms-primary-dark-blue my-4">
              Chemist / Expert Staff/  Technical Person Qualification 
              <span className="text-olms-secondary-red">*</span>
            </Text>


            <div className="border-2 border-[#C1C1C1] rounded-lg p-6 w-full bg-[#F4F4F4] mt-4">
              <DynamicArrayInput
                form={form}
                name="chemistQualification"
                defaultValue={{
                  name: "",
                  designation: "",
                  qualification: "",
                  experience: "",
                  isQualified: undefined,
                  qualificationDocs: {},
                  chemistDocs: {
                    photo: {},
                    aadhar: {},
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
                      namePrefix={`chemistQualification.${index}`}
                    />

                    <Text className="text-md font-semibold text-olms-primary-black mt-4 mb-4">
                      Upload Aadhar Card, Photo
                    </Text>
                    <div className="grid grid-cols-2 gap-x-12 gap-y-7">
                      <OlmsDocsUpload
                        isPDFAllowed={false}
                        control={form.control}
                        name={`chemistQualification.${index}.chemistDocs.photo`}
                        subLabel="Chemist Photo"
                        label="photo"
                        onFileUpload={(files: Upload) =>
                          handleFileUploadWrapper(
                            files,
                            "photo",
                            "chemistQualification",
                            index,
                            true
                          )
                        }
                        onRemove={(doc: string) =>
                          handleRemoveWrapper(
                            doc,
                            "photo",
                            "chemistQualification",
                            index,
                            true
                          )
                        }
                      />
                      <OlmsDocsUpload
                        isPDFAllowed={true}
                        control={form.control}
                        name={`chemistQualification.${index}.chemistDocs.aadhar`}
                        subLabel="Chemist Aadhar Card"
                        label="aadhar"
                        onFileUpload={(files: Upload) =>
                          handleFileUploadWrapper(
                            files,
                            "aadhar",
                            "chemistQualification",
                            index,
                            true
                          )
                        }
                        onRemove={(doc: string) =>
                          handleRemoveWrapper(
                            doc,
                            "aadhar",
                            "chemistQualification",
                            index,
                            true
                          )
                        }
                      />
                    </div>
                  </div>
                )}
              </DynamicArrayInput>
            </div>

            <Text className="text-xl font-semibold text-olms-primary-dark-blue mt-4">
              Responsible & Legal Person Qualification
              <span className="text-olms-secondary-red">*</span>
            </Text>
            <Text className="text-sm font-semibold text-olms-primary-black mt-4 mb-4">
              Qualification of the Person responsible for Day-to-Day Administration and Person responsible for Legal Matters
            </Text>
            <ResponsiblePersonTypeSelector
            selectedOption={selectedOption}
            onOptionChange={handleOptionChange}
            error={optionError}
            responsiblePerson1={"Legal & Day to Day"}
            responsiblePerson2={"If both are same"}
          />
            {selectedOption && (
              <div className="w-full mt-4 mb-4 space-y-6">
                {fields.map((field, index) => {
                  const person = persons[index];
                  const label =
                    selectedOption === "both"
                      ? "Person Responsible for Both Legal & Day-to-Day Activities"
                      : person?.responsibleFor === ResponsiblePersonType.LEGAL_MATTERS
                      ? "Person Responsible for Legal Matters"
                      : "Person Responsible for Day-to-Day Activities";

                  return (
                    <div
                      key={field.id}
                      className="border-2 border-[#C1C1C1] rounded-lg p-6 bg-white"
                    >
                      <Text className="text-lg font-semibold text-olms-primary-black mb-4">
                        {label}
                      </Text>
                      <QualificationFields
                        namePrefix={`responsiblePersonQualification.${index}`}
                      />
                    </div>
                  );
                })}
              </div>
            )}
          </div>
          <div className="flex justify-between items-center">
            <Button
              type="button"
              onClick={onPrevious}
              className="w-48 h-14 mt-7 text-olms-primary-green bg-olms-primary-white text-xl py-5 px-4 rounded-md hover:opacity-90 focus:outline-none border-2 border-olms-primary-green flex justify-between items-center"
            >
              <ChevronLeft style={{ width: "30px", height: "30px" }} />
              <span className="flex-grow text-center">Prev</span>
            </Button>

            <Button
              type="submit"
              className="w-48 h-14 bg-olms-linear-gradient mt-7 text-white text-xl py-4 px-4 rounded-md hover:opacity-90 focus:outline-none disabled:opacity-50"
              style={{
                background: "linear-gradient(207deg, #4BBA5C 0%, #008F83 100%)",
              }}
            >
              <span className="flex-grow text-center">Next</span>
              <ChevronRight style={{ width: "30px", height: "30px" }} />
            </Button>
          </div>
        </form>
      </FormProvider>
    </div>
  );
}
