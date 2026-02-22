"use-client";
import React, { useEffect, useState, useMemo } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, FormProvider, Path } from "react-hook-form";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { OlmsFormInput } from "@/components/olmsInputField";
import { Text } from "@/components/ui/typography";
import { Button } from "@/components/ui/button";
import { pcoStepThreeValidationSchema } from "@/sharedvalidation/pesticides-schemas";
import { OlmsDocsUpload } from "@/components/olmsDocUpload";
import { useFileHandlers } from "@/components/utils/file-handlers";
import {
  Document,
  Upload,
} from "@/sharedinterfaces/document/document.interface";
import { useParams } from "next/navigation";
import { OlmsYesOrNoField } from "@/components/olmsYesOrNoField";
import { OlmsDatePicker } from "@/components/olmsDatePicker";
import { PesticidesFumigationApplication } from "@/sharedinterfaces/pesticides/Fumigation/PesticidesFumigationApplication";
import { PesticidesFumigationFormData } from "@/sharedinterfaces/pesticides/Fumigation/PesticidesFumigationFormData";
import { RestrictedInsecticidePossession } from "@/sharedinterfaces/pesticides/Fumigation/RestrictedInsecticidePossession";
import { OperatorTrainingDetails } from "@/sharedinterfaces/pesticides/Fumigation/OperatorTrainingDetails";
import {
  InsecticideDetails,
  InsecticideLicenseFumigation,
  PesticideCategory,
} from "@/sharedinterfaces/pesticides/Fumigation/InsecticideDetails";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { DatePickerViews } from "@/components/DatePicker";

export function PcoStepThree({
  onNext,
  onPrevious,
  applicationData,
}: {
  onNext: (data: Partial<PesticidesFumigationFormData>) => void;
  onPrevious: () => void;
  applicationData: PesticidesFumigationApplication;
}) {
  const insecticideDetails =
    applicationData?.formData?.insecticideDetails || ({} as InsecticideDetails);
  const restrictedInsecticidePosssession =
    applicationData?.formData?.restrictedInsecticidePosssession ||
    ({} as RestrictedInsecticidePossession);
  const safteyEpquipmemtDoc =
    applicationData?.formData?.safteyEpquipmemtDoc || ({} as Document);

  const _defaultValues: Partial<PesticidesFumigationFormData> = {
    insecticideDetails: {
      pesticideCategory: insecticideDetails.pesticideCategory || "",
      insecticideMethylBromide:
        insecticideDetails.insecticideMethylBromide ?? undefined,
      insecticideAluminumPhosphine:
        insecticideDetails.insecticideAluminumPhosphine ?? undefined,
    },
    restrictedInsecticidePosssession: {
      IsrestrictedInsecticides:
        restrictedInsecticidePosssession.IsrestrictedInsecticides ?? undefined,
      quantityOfRestrictedInsecticide:
        restrictedInsecticidePosssession.quantityOfRestrictedInsecticide || "",
      copyOfStatementInsecticides:
        restrictedInsecticidePosssession.copyOfStatementInsecticides ||
        ({} as Document),
    },
    safteyEpquipmemtDoc: safteyEpquipmemtDoc,
  };

  const form = useForm({
    resolver: zodResolver(pcoStepThreeValidationSchema),
    mode: "all",
    defaultValues: _defaultValues,
  });

  const { control, handleSubmit, reset, watch, setValue, getValues } = form;
  const { id } = useParams<{ id: string }>();

  const [operators, setOperators] = useState<OperatorTrainingDetails[]>([]);

  const IsrestrictedInsecticides  = watch("restrictedInsecticidePosssession.IsrestrictedInsecticides")

  useEffect(() => {
    const operatorList =
      applicationData?.formData?.operatorTrainingDetails || [];
    setOperators(operatorList);
  }, [applicationData]);

  useEffect(() => {
    if (
      applicationData &&
      applicationData.formData &&
      !form.formState.isDirty
    ) {
      if (
        JSON.stringify(_defaultValues) !==
        JSON.stringify(control._defaultValues)
      ) {
        reset(_defaultValues);
      }
    }
  }, [
    applicationData,
    insecticideDetails,
    restrictedInsecticidePosssession,
    safteyEpquipmemtDoc,
    reset,
  ]);

  const onSubmit = (data: Partial<PesticidesFumigationFormData>) => {
    if (
      data?.insecticideDetails?.pesticideCategory ===
      PesticideCategory.ALUMINIUM_PHOSPHINE
    ) {
      data.insecticideDetails.insecticideMethylBromide = undefined;
    } else if (
      data?.insecticideDetails?.pesticideCategory ===
      PesticideCategory.METHYL_BROMIDE
    ) {
      data.insecticideDetails.insecticideAluminumPhosphine = undefined;
    }
    onNext(data);
  };
  const onError = (error: unknown) => {
    console.log("Form submission error:", error);
  };

  const { handleFileUpload, handleFileRemove } = useFileHandlers();

  const handleFileUploadWrapper = async (
    files: Upload,
    fieldName: string,
    path: Path<PesticidesFumigationFormData>
  ) => {
    const uploadedDoc = await handleFileUpload(files, fieldName, id);
    if (uploadedDoc) {
      form.clearErrors(path);
      form.setValue(path, uploadedDoc);
    }
  };

  const handleRemoveWrapper = async (
    docUrl: string,
    path: Path<PesticidesFumigationFormData>
  ) => {
    await handleFileRemove(form, path, docUrl, id, applicationData);
    form.setValue(path, {} as Document);
  };

  const insecticideType = watch("insecticideDetails.pesticideCategory");

  // Memoize insecticideDetails to prevent unnecessary useEffect triggers
  const memoizedInsecticideDetails = useMemo(
    () => ({
      insecticideMethylBromide: insecticideDetails.insecticideMethylBromide,
      insecticideAluminumPhosphine:
        insecticideDetails.insecticideAluminumPhosphine,
    }),
    [
      insecticideDetails.insecticideMethylBromide,
      insecticideDetails.insecticideAluminumPhosphine,
    ]
  );

  useEffect(() => {
    // Skip if insecticideType is unchanged or empty
    if (!insecticideType) return;

    const currentMethyl = getValues("insecticideDetails.insecticideMethylBromide");
    const currentAluminum = getValues(
      "insecticideDetails.insecticideAluminumPhosphine"
    );

    if (insecticideType === PesticideCategory.METHYL_BROMIDE) {
      if (!currentMethyl) {
        setValue(
          "insecticideDetails.insecticideMethylBromide",
          memoizedInsecticideDetails.insecticideMethylBromide ??
          ({} as InsecticideLicenseFumigation),
          { shouldValidate: false }
        );
      }
      setValue("insecticideDetails.insecticideAluminumPhosphine", undefined, {
        shouldValidate: false,
      });
    } else if (insecticideType === PesticideCategory.ALUMINIUM_PHOSPHINE) {
      if (!currentAluminum) {
        setValue(
          "insecticideDetails.insecticideAluminumPhosphine",
          memoizedInsecticideDetails.insecticideAluminumPhosphine ??
          ({} as InsecticideLicenseFumigation),
          { shouldValidate: false }
        );
      }
      setValue("insecticideDetails.insecticideMethylBromide", undefined, {
        shouldValidate: false,
      });
    } else if (
      insecticideType ===
      PesticideCategory.BOTH_METHYLBROMIDE_AND_ALUMINIUMPHOSPHINE
    ) {
      if (!currentMethyl) {
        setValue(
          "insecticideDetails.insecticideMethylBromide",
          memoizedInsecticideDetails.insecticideMethylBromide ??
          ({} as InsecticideLicenseFumigation),
          { shouldValidate: false }
        );
      }
      if (!currentAluminum) {
        setValue(
          "insecticideDetails.insecticideAluminumPhosphine",
          memoizedInsecticideDetails.insecticideAluminumPhosphine ??
          ({} as InsecticideLicenseFumigation),
          { shouldValidate: false }
        );
      }
    }
  }, [insecticideType, memoizedInsecticideDetails, setValue, getValues]);

  const handleRemoveWrappers = async (
    docUrl: string,
    label: "insecticideMethylBromide" | "insecticideAluminumPhosphine"
  ) => {
    await handleFileRemove(
      form,
      `insecticideDetails.${label}.uploadDoc`,
      docUrl,
      id,
      applicationData
    );
    form.setValue(`insecticideDetails.${label}.uploadDoc`, {} as Document);
  };

  const handleFileUploadWrappers = async (
    files: Upload,
    label: "insecticideMethylBromide" | "insecticideAluminumPhosphine"
  ) => {
    const uploadedDoc = await handleFileUpload(files, "uploadDoc", id);
    if (uploadedDoc) {
      form.clearErrors(`insecticideDetails.${label}.uploadDoc`);
      form.setValue(`insecticideDetails.${label}.uploadDoc`, uploadedDoc);
    }
  };

  const handleFields = (
    label: "insecticideMethylBromide" | "insecticideAluminumPhosphine"
  ) => {
    return (
      <>
        <OlmsFormInput
          control={control}
          name={`insecticideDetails.${label}.nameOfInsecticide`}
          label="Name of the Insecticide Formulation"
          placeholder="Name of the Insecticide Formulation"
        />
        <OlmsFormInput
          control={control}
          name={`insecticideDetails.${label}.nameOfManufacturer`}
          label="Name of the Manufacturer/Importer"
          placeholder="Name of the Manufacturer/Importer"
        />
        <OlmsFormInput
          control={control}
          name={`insecticideDetails.${label}.CIBNumber`}
          label="CIB & RC Number"
          placeholder="CIB & RC Number"
        />
        <OlmsFormInput
          control={control}
          name={`insecticideDetails.${label}.principalCertificateNumber`}
          label="Prinicipal certificate number"
          placeholder="Prinicipal certificate number"
        />
        <DatePickerViews
          control={control}
          name={`insecticideDetails.${label}.dateOfIssue`}
          label="Date of issue"
          placeHolder="Date of issue"
          views={["year", "month", "day"]}
          // hideFutureDates
        />
        <DatePickerViews
          control={control}
          name={`insecticideDetails.${label}.dateOfValidity`}
          label="Date of validity"
          placeHolder="Date of validity"
          views={["year", "month", "day"]}
          // hidePastDates
        />
        <div className="grid gap-x-12 mt-5">
          <OlmsDocsUpload
            control={form.control}
            isPDFAllowed={true}
            name={`insecticideDetails.${label}.uploadDoc`}
            label="uploadDoc"
            onFileUpload={(files: Upload) => {
              handleFileUploadWrappers(files, label);
            }}
            onRemove={(doc: string) => handleRemoveWrappers(doc, label)}
            subLabel="Upload the Copy of pricipal certificates"
          />
        </div>
      </>
    );
  };

  return (
    <FormProvider {...form}>
      <form onSubmit={handleSubmit(onSubmit, onError)} className="mt-6 mb-12">
        <Text className="text-olms-primary-dark-blue text-2xl font-semibold">
          Insecticide(s) details in case of license to fumigation{" "}
          <span className="text-olms-secondary-red">*</span>
        </Text>
        <Text className="text-xl font-semibold text-olms-primary-dark-blue mt-6 mb-4">
          Select Insecticide Type
          <span className="text-olms-secondary-red">*</span>
        </Text>
        <RadioGroup
          value={insecticideType}
          onValueChange={(value) => {
            form.setValue(
              "insecticideDetails.pesticideCategory",
              value as PesticideCategory,
              { shouldValidate: true }
            );
            form.clearErrors("insecticideDetails.pesticideCategory");
          }}
          className="grid grid-cols-3 gap-4 mb-4"
        >
          <label htmlFor="methylBromide" className="block">
            <div className="flex h-[50px] w-full cursor-pointer items-center justify-center gap-8 rounded-[5px] border border-[#008F83] hover:bg-green-100">
              <RadioGroupItem
                value={PesticideCategory.METHYL_BROMIDE}
                id="methylBromide"
                className="hover:bg-green-100 cursor-pointer relative appearance-none w-5 h-5 border-2 border-[#008F83] rounded-full"
              />
              <Text className="text-left text-[10px] font-bold leading-[20px] text-[#0B5F72] opacity-100">
                Methyl Bromide
              </Text>
            </div>
          </label>
          <label htmlFor="aluminumPhosphine" className="block">
            <div className="flex h-[50px] w-full cursor-pointer items-center justify-center gap-8 rounded-[5px] border border-[#008F83] hover-raybg-green-100">
              <RadioGroupItem
                value={PesticideCategory.ALUMINIUM_PHOSPHINE}
                id="aluminumPhosphine"
                className="hover:bg-green-100 cursor-pointer relative appearance-none w-5 h-5 border-2 border-[#008F83] rounded-full"
              />
              <Text className="text-left text-[10px] font-bold leading-[20px] text-[#0B5F72] opacity-100">
                Aluminium Phosphide
              </Text>
            </div>
          </label>
          <label htmlFor="both" className="block">
            <div className="flex h-[50px] w-full cursor-pointer items-center justify-center gap-8 rounded-[5px] border border-[#008F83] hover:bg-green-100">
              <RadioGroupItem
                value={PesticideCategory.BOTH_METHYLBROMIDE_AND_ALUMINIUMPHOSPHINE}
                id="both"
                className="hover:bg-green-100 cursor-pointer relative appearance-none w-5 h-5 border-2 border-[#008F83] rounded-full"
              />
              <Text className="text-left text-[10px] font-bold leading-[20px] text-[#0B5F72] opacity-100">
                Both
              </Text>
            </div>
          </label>
        </RadioGroup>
        {form.formState.errors?.insecticideDetails?.pesticideCategory?.message && (
          <p className="text-olms-secondary-red text-sm mt-1">
            {form.formState.errors.insecticideDetails.pesticideCategory.message}
          </p>
        )}

        {(insecticideType ===
          PesticideCategory.BOTH_METHYLBROMIDE_AND_ALUMINIUMPHOSPHINE ||
          insecticideType === PesticideCategory.METHYL_BROMIDE) && (
            <div className="bg-[#F4F4F4] border-2 border-[#C1C1C1] rounded-[8px] mt-6 mb-6 p-6">
              <Text className="text-md mb-4 text-left font-semibold text-black">
                Methyl Bromide
              </Text>
              <div className="w-full mt-2 grid grid-cols-3 gap-y-3 gap-x-3">
                {handleFields("insecticideMethylBromide")}
              </div>
            </div>
          )}

        {(insecticideType ===
          PesticideCategory.BOTH_METHYLBROMIDE_AND_ALUMINIUMPHOSPHINE ||
          insecticideType === PesticideCategory.ALUMINIUM_PHOSPHINE) && (
            <div className="bg-[#F4F4F4] border-2 border-[#C1C1C1] rounded-[8px] mt-6 mb-6 p-6">
              <Text className="text-md mb-4 text-left font-semibold text-black">
                Aluminium Phosphide
              </Text>
              <div className="w-full mt-2 grid grid-cols-3 gap-y-3 gap-x-3">
                {handleFields("insecticideAluminumPhosphine")}
              </div>
            </div>
          )}

        <Text className="text-md font-semibold text-olms-primary-black mt-4 mb-4">
          Whether any quantity of restricted insecticide in possession as on the
          date of application?
          <span className="text-olms-secondary-red">*</span>
        </Text>

        <OlmsYesOrNoField
          control={control}
          name="restrictedInsecticidePosssession.IsrestrictedInsecticides"
        />

        {IsrestrictedInsecticides && (
          <>

        <div className="w-full mt-6">
          <OlmsFormInput
            control={control}
            name="restrictedInsecticidePosssession.quantityOfRestrictedInsecticide"
            label="Quantity of resticted insceticides in possessions"
            placeholder="Quantity of resticted insceticides in possessions"
          />
        </div>
        <div className="grid gap-x-12 mt-5">
          <OlmsDocsUpload
            control={control}
            isPDFAllowed={true}
            name="restrictedInsecticidePosssession.copyOfStatementInsecticides"
            label="copyOfStatementInsecticides"
            onFileUpload={(files: Upload) => {
              handleFileUploadWrapper(
                files,
                "copyOfStatementInsecticides",
                "restrictedInsecticidePosssession.copyOfStatementInsecticides"
              );
            }}
            onRemove={(doc: string) =>
              handleRemoveWrapper(
                doc,
                "restrictedInsecticidePosssession.copyOfStatementInsecticides"
              )
            }
            subLabel="Upload the Copy of Statement showing existing stock particulars of insecticides used for Pest Control Operations"
          />
        </div>
        </>
        )}


        <Text className="text-olms-primary-dark-blue text-2xl font-semibold mt-7">
          Details of the safety equipment, antidotes and all other essential
          facilities
          <span className="text-olms-secondary-red">*</span>
        </Text>

        <div className="grid gap-x-12 mt-5">
          <OlmsDocsUpload
            control={control}
            isPDFAllowed={true}
            name="safteyEpquipmemtDoc"
            label="safteyEpquipmemtDoc"
            onFileUpload={(files: Upload) => {
              handleFileUploadWrapper(
                files,
                "safteyEpquipmemtDoc",
                "safteyEpquipmemtDoc"
              );
            }}
            onRemove={(doc: string) =>
              handleRemoveWrapper(doc, "safteyEpquipmemtDoc")
            }
            subLabel="Upload the Copy of Statement on essential fumigation/safety equipments, inspection and sampling kits for restricted insecticides"
          />
        </div>

        <div className="flex justify-between mb-52 items-center">
          <Button
            type="button"
            onClick={onPrevious}
            className="w-48 h-14 mt-7 mr-5 text-olms-primary-green bg-olms-primary-white text-xl py-5 px-4 rounded-md hover:opacity-90 focus:outline-none border-2 border-olms-primary-green flex justify-between items-center"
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
  );
}