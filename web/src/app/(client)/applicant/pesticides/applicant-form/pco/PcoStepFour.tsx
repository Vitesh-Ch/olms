"use-client";
import React, { useCallback, useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, FormProvider } from "react-hook-form";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { OlmsFormInput } from "@/components/olmsInputField";
import { Text } from "@/components/ui/typography";
import { Button } from "@/components/ui/button";
import { Address } from "@/sharedinterfaces/address/address.interface";
import { pcoStepFourValidationSchema } from "@/sharedvalidation/pesticides-schemas";
import { OlmsDatePicker } from "@/components/olmsDatePicker";
import { PesticidesFumigationApplication } from "@/sharedinterfaces/pesticides/Fumigation/PesticidesFumigationApplication";
import { PesticidesFumigationFormData } from "@/sharedinterfaces/pesticides/Fumigation/PesticidesFumigationFormData";
import { OlmsFormTextarea } from "@/components/olms-textarea-field";
import { OLMSOperatorMultiSelectDropdown } from "@/components/utils/olmsOperatorMultiSelectDropdown";
import AddressComponents from "@/components/addressFields";
import { OlmsYesOrNoField } from "@/components/olmsYesOrNoField";
import { TechnicalExpertise } from "@/sharedinterfaces/pesticides/Fumigation/TechnicalExpertise";
import { OperatorTrainingDetails } from "@/sharedinterfaces/pesticides/Fumigation/OperatorTrainingDetails";
import { PreviewModal } from "@/components/shared/models/PreviewModal";
import { generatePesticidesManufacturingDeclarationPreview } from "@/actions/pdf-forms/pesticides/manufacturingDeclaration";
import { DeclarationDetails } from "@/sharedinterfaces/pesticides/manufacturing/declarationDetails.interface";
import OlmsPreviewModal from "@/components/olmsPreviewModal";
import { PesticideCategory } from "@/sharedinterfaces/pesticides/Fumigation/InsecticideDetails";
import { InsecticideDetails } from "@/sharedinterfaces/pesticides/Fumigation/InsecticideDetails";
import { DatePickerViews } from "@/components/DatePicker";

export function PcoStepFour({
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
  const insecticidesRelevantInfo =
    applicationData?.formData?.insecticidesRelevantInfo || "";
  const detailsOfDeclarationForm =
    applicationData?.formData?.detailsOfDeclarationForm ||
    ({} as DeclarationDetails);
  const registeredAddress =
    applicationData?.formData?.addressOfRegisteredOffice || ({} as Address);
  const premisesAddress =
    applicationData?.formData?.addressOfPremises || ({} as Address);
  const approvalOfTechnicalExpertise =
    applicationData?.formData?.approvalOfTechnicalExpertise ||
    ({} as TechnicalExpertise);
  const [showModal, setShowModal] = useState(false);
  
  const [isTechnicalExpertise, setIsTechnicalExpertise] = useState(false);
  const [declarationDetails, setDeclarationDetails] = useState<
    DeclarationDetails[] | null
  >(null);
  const _defaultValues: Partial<PesticidesFumigationFormData> = {
    addressOfRegisteredOffice: registeredAddress || ({} as Address),
    addressOfPremises: premisesAddress || ({} as Address),
    approvalOfTechnicalExpertise:
      approvalOfTechnicalExpertise || ({} as TechnicalExpertise),
    insecticidesRelevantInfo: insecticidesRelevantInfo || "",
    detailsOfDeclarationForm: {
      name: detailsOfDeclarationForm?.name || "",
      fatherName: detailsOfDeclarationForm?.fatherName || "",
      capacity: detailsOfDeclarationForm?.capacity || "",
      attestedBy: detailsOfDeclarationForm?.attestedBy || "",
    },
  };

  const form = useForm({
    resolver: zodResolver(pcoStepFourValidationSchema(isTechnicalExpertise)),
    mode: "all",
    defaultValues: _defaultValues,
  });

  const { control, handleSubmit, reset, watch } = form;
  const [operators, setOperators] = useState<OperatorTrainingDetails[]>([]);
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
    approvalOfTechnicalExpertise,
    premisesAddress,
    registeredAddress,
    applicationData,
    insecticidesRelevantInfo,
    detailsOfDeclarationForm,
    reset,
  ]);

  const onSubmit = (data: Partial<PesticidesFumigationFormData>) => {
    onNext(data);
  };

  const handleValidation = (error: unknown) => {
    console.log("error", error);
  };
  const generateDeclarationPdf = useCallback(
    (declarationDetails: DeclarationDetails[]) => {
      return generatePesticidesManufacturingDeclarationPreview(
        declarationDetails
      );
    },
    [applicationData, declarationDetails]
  );

  const memoizedGeneratePdf = useCallback(
    () =>
      generateDeclarationPdf(
        declarationDetails as unknown as DeclarationDetails[]
      ),
    [generateDeclarationPdf]
  );
  let Label: string = "";
  const Details = watch("detailsOfDeclarationForm");
  const declarationDetailss = [Details];

  const handlePreview = (label: string) => {
    Label = label;
    setShowModal(true);
    setDeclarationDetails(declarationDetailss as DeclarationDetails[]);
    console.log("declaration details", declarationDetails);
  };
  const technicalExpertiseType = watch(
    "approvalOfTechnicalExpertise.technicalExpertiseType"
  );
  
  useEffect(() => {
    setIsTechnicalExpertise(technicalExpertiseType);
  }, [technicalExpertiseType]);

  return (
    <>
      {showModal && (
        <OlmsPreviewModal
          isOpen={showModal}
          onClose={() => setShowModal(false)}
          generatePdfFunction={memoizedGeneratePdf}
          fileName={"Declaration Document"}
        />
      )}
      <FormProvider {...form}>
        <form
          onSubmit={handleSubmit(onSubmit, handleValidation)}
          className="mt-6 mb-12"
        >
          <Text className="text-olms-primary-dark-blue text-2xl font-semibold">
            Address of the Registered/Zonal/Branch Office{" "}
            <span className="text-olms-secondary-red">*</span>
          </Text>
          <div className="mb-16 mt-8 w-full">
            <AddressComponents
              control={control}
              namePrefix="addressOfRegisteredOffice"
              isGeolocation={false}
            />
          </div>
          <Text className="text-olms-primary-dark-blue text-2xl font-semibold">
            Address of the premises for which the license is applied for{" "}
            <span className="text-olms-secondary-red">*</span>
          </Text>
          <div className="mb-16 mt-8 w-full">
            <AddressComponents
              control={control}
              namePrefix="addressOfPremises"
              isGeolocation={false}
            />
          </div>
          <Text className="text-md font-semibold text-olms-primary-black mt-4 mb-4">
            Whether approval of technical Expertise obtained{" "}
            <span className="text-olms-secondary-red">*</span>
          </Text>

          <OlmsYesOrNoField
            control={control}
            name="approvalOfTechnicalExpertise.technicalExpertiseType"
          />
          {technicalExpertiseType === true &&
            insecticideDetails?.pesticideCategory ===
            PesticideCategory.METHYL_BROMIDE && (
              <div className="mt-6 space-y-4 rounded-lg border border-[#C1C1C1] bg-[#F4F4F4] p-6 opacity-100">
                <div className="mt-2 w-full ">
                  <Text className="text-md mb-4 text-left font-semibold text-black">
                    Methyl Bromide
                  </Text>
                  <div className="mt-4 grid grid-cols-3 gap-x-12 gap-y-7">
                    <OlmsFormInput
                      control={control}
                      name="approvalOfTechnicalExpertise.methylBromide.stateReferenceNumber"
                      label="State Reference Number of Approval"
                      placeholder="State Reference Number of Approval"
                    />
                    <OlmsFormInput
                      control={control}
                      name="approvalOfTechnicalExpertise.methylBromide.nameOfRestrictedInsecticides"
                      label="Name of restricted insecticides approved"
                      placeholder="Name of restricted insecticides approved"
                    />
                    <DatePickerViews
                      control={control}
                      name="approvalOfTechnicalExpertise.methylBromide.dateOfIssue"
                      label="Date of issue"
                      placeHolder="Date of issue"
                      views={["year", "month", "day"]}
                    />
                    <DatePickerViews
                      control={control}
                      name="approvalOfTechnicalExpertise.methylBromide.dateOfValidity"
                      label="Date of validity"
                      placeHolder="Date of validity"
                      views={["year", "month", "day"]}
                    />
                    <div className="col-span-2">
                      <div className="col-span-2">
                        <OLMSOperatorMultiSelectDropdown
                          control={control}
                          name="approvalOfTechnicalExpertise.methylBromide.operatorDetails"
                          items={operators}
                          label="Responsible technical person or Fumigation Operator"
                          placeholder="Responsible technical person or Fumigation Operator"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

          {technicalExpertiseType === true &&
            insecticideDetails?.pesticideCategory ===
            PesticideCategory.ALUMINIUM_PHOSPHINE && (
              <div className="mt-6 space-y-4 rounded-lg border border-[#C1C1C1] bg-[#F4F4F4] p-6 opacity-100">
                <div className="mt-2 w-full">
                  <Text className="text-md mb-4 text-left font-semibold text-black">
                    Aluminium Phospine
                  </Text>
                  <div className="mt-4 grid grid-cols-3 gap-x-12 gap-y-7">
                    <OlmsFormInput
                      control={control}
                      name="approvalOfTechnicalExpertise.aluminumPhosphine.stateReferenceNumber"
                      label="State Reference Number of Approval"
                      placeholder="State Reference Number of Approval"
                    />
                    <OlmsFormInput
                      control={control}
                      name="approvalOfTechnicalExpertise.aluminumPhosphine.nameOfRestrictedInsecticides"
                      label="Name of restricted insecticides approved"
                      placeholder="Name of restricted insecticides approved"
                    />
                    <DatePickerViews
                      control={control}
                      name="approvalOfTechnicalExpertise.aluminumPhosphine.dateOfIssue"
                      label="Date of issue"
                      placeHolder="Date of issue"
                      views={["year", "month", "day"]}
                    />
                    <DatePickerViews
                      control={control}
                      name="approvalOfTechnicalExpertise.aluminumPhosphine.dateOfValidity"
                      label="Date of validity"
                      placeHolder="Date of validity"
                      views={["year", "month", "day"]}
                    />
                    <div className="col-span-2">
                      <div className="col-span-2">
                        <OLMSOperatorMultiSelectDropdown
                          control={control}
                          name="approvalOfTechnicalExpertise.aluminumPhosphine.operatorDetails"
                          items={operators}
                          label="Responsible technical person or Fumigation Operator"
                          placeholder="Responsible technical person or Fumigation Operator"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

          {technicalExpertiseType === true &&
            insecticideDetails?.pesticideCategory ===
            PesticideCategory.BOTH_METHYLBROMIDE_AND_ALUMINIUMPHOSPHINE && (
              <>
                <div className="mt-6 space-y-4 rounded-lg border border-[#C1C1C1] bg-[#F4F4F4] p-6 opacity-100">
                  <div className="mt-2 w-full ">
                    <Text className="text-md mb-4 text-left font-semibold text-black">
                      Methyl Bromide
                    </Text>
                    <div className="mt-4 grid grid-cols-3 gap-x-12 gap-y-7">
                      <OlmsFormInput
                        control={control}
                        name="approvalOfTechnicalExpertise.methylBromide.stateReferenceNumber"
                        label="State Reference Number of Approval"
                        placeholder="State Reference Number of Approval"
                      />
                      <OlmsFormInput
                        control={control}
                        name="approvalOfTechnicalExpertise.methylBromide.nameOfRestrictedInsecticides"
                        label="Name of restricted insecticides approved"
                        placeholder="Name of restricted insecticides approved"
                      />
                      <DatePickerViews
                        control={control}
                        name="approvalOfTechnicalExpertise.methylBromide.dateOfIssue"
                        label="Date of issue"
                        placeHolder="Date of issue"
                        views={["year", "month", "day"]}
                      />
                      <DatePickerViews
                        control={control}
                        name="approvalOfTechnicalExpertise.methylBromide.dateOfValidity"
                        label="Date of validity"
                        placeHolder="Date of validity"
                        views={["year", "month", "day"]}
                      />
                      <div className="col-span-2">
                        <div className="col-span-2">
                          <OLMSOperatorMultiSelectDropdown
                            control={control}
                            name="approvalOfTechnicalExpertise.methylBromide.operatorDetails"
                            items={operators}
                            label="Responsible technical person or Fumigation Operator"
                            placeholder="Responsible technical person or Fumigation Operator"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="mt-6 space-y-4 rounded-lg border border-[#C1C1C1] bg-[#F4F4F4] p-6 opacity-100">
                  <div className="mt-2 w-full">
                    <Text className="text-md mb-4 text-left font-semibold text-black">
                      Aluminium Phospine
                    </Text>
                    <div className="mt-4 grid grid-cols-3 gap-x-12 gap-y-7">
                      <OlmsFormInput
                        control={control}
                        name="approvalOfTechnicalExpertise.aluminumPhosphine.stateReferenceNumber"
                        label="State Reference Number of Approval"
                        placeholder="State Reference Number of Approval"
                      />
                      <OlmsFormInput
                        control={control}
                        name="approvalOfTechnicalExpertise.aluminumPhosphine.nameOfRestrictedInsecticides"
                        label="Name of restricted insecticides approved"
                        placeholder="Name of restricted insecticides approved"
                      />
                      <DatePickerViews
                        control={control}
                        name="approvalOfTechnicalExpertise.aluminumPhosphine.dateOfIssue"
                        label="Date of issue"
                        placeHolder="Date of issue"
                        views={["year", "month", "day"]}
                      />
                      <DatePickerViews
                        control={control}
                        name="approvalOfTechnicalExpertise.aluminumPhosphine.dateOfValidity"
                        label="Date of validity"
                        placeHolder="Date of validity"
                        views={["year", "month", "day"]}
                      />
                      <div className="col-span-2">
                        <div className="col-span-2">
                          <OLMSOperatorMultiSelectDropdown
                            control={control}
                            name="approvalOfTechnicalExpertise.aluminumPhosphine.operatorDetails"
                            items={operators}
                            label="Responsible technical person or Fumigation Operator"
                            placeholder="Responsible technical person or Fumigation Operator"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}

          <Text className="text-md font-semibold text-olms-primary-dark-blue mt-4 mb-4">
            Any Relavant information
          </Text>

          <OlmsFormTextarea
            control={control}
            name="insecticidesRelevantInfo"
            label="Description"
          />

          <Text className="text-md font-semibold text-olms-primary-dark-blue mt-6 mb-2">
            Details of declaration form{" "}
            <span className="text-olms-secondary-red">*</span>
          </Text>
          <Text className="text-sm font-semibold text-olms-primary-black mt-1 mb-2">
            Fill the details, download, and scan on company letter head with
            respective signature and seal, and upload it in the checklist.
          </Text>

          <div className="w-full mt-6 grid grid-cols-3 gap-y-3 gap-x-3">
            <OlmsFormInput
              control={control}
              name="detailsOfDeclarationForm.name"
              label="Name of the person"
              placeholder="Name of the person"
            />
            <OlmsFormInput
              control={control}
              name="detailsOfDeclarationForm.fatherName"
              label={`Person father's name`}
              placeholder={`Person father's name`}
            />
            <OlmsFormInput
              control={control}
              name="detailsOfDeclarationForm.capacity"
              label="Capacity as"
              placeholder="Capacity as"
            />
            <OlmsFormInput
              control={control}
              name="detailsOfDeclarationForm.attestedBy"
              label="Verified or attested by"
              placeholder="Verified or attested by"
            />
          </div>

          <Text className="text-md font-semibold text-olms-primary-dark-blue mt-6 mb-2">
            Must download declaration document{" "}
            <span className="text-olms-secondary-red">*</span>
          </Text>

          <div className="mr-96 mt-6">
            <PreviewModal
              label="Download declaration doc."
              onPreview={() => handlePreview("Download declaration doc")}
            />
          </div>

          <div className="flex justify-between mb-52 items-center">
            <Button
              type="button"
              onClick={onPrevious}
              className="w-48 h-14 mt-7 mr-5  text-olms-primary-green bg-olms-primary-white text-xl py-5 px-4 rounded-md hover:opacity-90 focus:outline-none border-2 border-olms-primary-green flex justify-between items-center"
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
    </>
  );
}
