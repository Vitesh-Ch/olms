import React, { useEffect } from "react";
import { FormProvider, useForm, useFormContext } from "react-hook-form";
import { OlmsFormInput } from "@/components/olmsInputField";
import { OlmsYesOrNoField } from "@/components/olmsYesOrNoField";
import { Text } from "@/components/ui/typography";
import { ApPesticideMarketingOwnProductsFormData } from "@/sharedinterfaces/pesticides/marketing/own-products-AP/ApPesticideMarketingOwnProductsFormData.interface";
import { coMarketingManufactureUnitSchema, coMarketingOptionalManufacturingUnitSchema, marketingManufactureUnitSchema, otherMarketingManufactureUnitSchema, ownMarketingManufactureUnitSchema } from "@/sharedvalidation/pesticides-schemas";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import DynamicArrayInput from "@/components/shared/dynamic-array-input";
import { ManufacturingUnitDetails } from "@/sharedinterfaces/pesticides/marketing/manufacturingUnitDetails.interface";
import { z } from "zod";
import { MarketingManufacturingUnitDetails } from "../pesticides-marketing-step-forms/MarketingManufacturingUnitDetails";
import { NonApPesticidesMarketingOwnProductsFormData } from "@/sharedinterfaces/pesticides/marketing/own-products-non-AP/nonApPesticidesMarketingOwnProductsFormData.interface";
import { Pesticide } from "@/sharedinterfaces/pesticides/pesticide.interface";
import { PesticideCoMarketingApplication } from "@/sharedinterfaces/pesticides/marketing/co-marketing/PesticideCoMarketingApplication.interface";
import { PesticideCoMarketingFormData } from "@/sharedinterfaces/pesticides/marketing/co-marketing/PesticideCoMarketingFormData.interface";

export function PesticidesComarketingStepTwo({
  onNext,
  onPrevious,
  selectedType,
  applicationData,
}: {
  onNext: (data: Partial<PesticideCoMarketingFormData>) => void;
  onPrevious: () => void;
  selectedType: string;
  applicationData?: PesticideCoMarketingApplication;
}) {
  const validationSchema = z.object({
    mainManufactureUnitDetails: marketingManufactureUnitSchema,
    ownManufactureUnitDetails: z.array(coMarketingOptionalManufacturingUnitSchema),
    otherManufactureUnitDetails: z.array(coMarketingOptionalManufacturingUnitSchema),
    coMarketingManufactureUnitDetails: z.array(coMarketingManufactureUnitSchema
    ),
  });

  const form = useForm({
    resolver: zodResolver(validationSchema),
    mode: "all",
  });
  const { handleSubmit, formState, reset, watch } = form;

  useEffect(() => {
    if (applicationData?.formData) {
      // Prepare ownManufactureUnitDetails
      const ownManufactureUnitDetails =
        applicationData.formData.ownManufactureUnitDetails;
      const ownMarketingManufactureUnitDetails: ManufacturingUnitDetails[] =
        Array.isArray(ownManufactureUnitDetails)
          ? ownManufactureUnitDetails
          : ownManufactureUnitDetails // Check if it exists and is not null/undefined
            ? (Object.values(
                ownManufactureUnitDetails
              ) as ManufacturingUnitDetails[])
            : [];

      // Prepare otherManufactureUnitDetails
      const otherManufactureUnitDetails =
        applicationData.formData.otherManufactureUnitDetails;
      const otherMarketingManufacturingUnitDetails: ManufacturingUnitDetails[] =
        Array.isArray(otherManufactureUnitDetails)
          ? otherManufactureUnitDetails
          : otherManufactureUnitDetails // Check if it exists and is not null/undefined
            ? (Object.values(
                otherManufactureUnitDetails
              ) as ManufacturingUnitDetails[])
            : [];

            const coMarketingManufactureUnitDetails = applicationData.formData.coMarketingManufactureUnitDetails
            const coMarketingMarketingManufacturingUnitDetails: ManufacturingUnitDetails[] =
              Array.isArray(coMarketingManufactureUnitDetails)
                ? coMarketingManufactureUnitDetails
                : coMarketingManufactureUnitDetails // Check if it exists and is not null/undefined
                  ? (Object.values(
                      coMarketingManufactureUnitDetails
                    ) as ManufacturingUnitDetails[])
                  : [];

      // Single reset call with both fields
      reset({
        mainManufactureUnitDetails: applicationData.formData?.mainManufactureUnitDetails,
        ownManufactureUnitDetails: ownMarketingManufactureUnitDetails.map(
          (unit) => ({
            ...unit,
            pesticides: unit.pesticides?.length ? unit.pesticides : [],
          })
        ),
        otherManufactureUnitDetails: otherMarketingManufacturingUnitDetails.map(
          (unit) => ({
            ...unit,
            pesticides: unit.pesticides?.length ? unit.pesticides : [],
          })
        ),
        coMarketingManufactureUnitDetails: coMarketingMarketingManufacturingUnitDetails.map(
          (unit) => ({
            ...unit,
            pesticides: unit.pesticides?.length ? unit.pesticides : [],
          })
        ),
      });
    }
  }, [applicationData?.formData, reset]);
  const onSubmit = (
    data: Partial<PesticideCoMarketingFormData>
  ) => {
    onNext(data);
  };

  const handlePrevious = () => {
    onPrevious();
  };

  const ownManufactureUnit = watch("ownManufactureUnitDetails") || [];

  const lastownManufactureIndex = ownManufactureUnit.length - 1;
  const lastownManufactureEntry =
    ownManufactureUnit[lastownManufactureIndex] || {};
  const isLastownManufactureEntryValid =
    lastownManufactureEntry.firmName?.trim() &&
    lastownManufactureEntry.firmStatus?.trim() &&
    lastownManufactureEntry.name?.trim() &&
    lastownManufactureEntry.address?.trim() &&
    lastownManufactureEntry.licenseNo?.trim() &&
    lastownManufactureEntry.dateofIssue &&
    lastownManufactureEntry.validity &&
    lastownManufactureEntry.licenseAuthority?.trim() &&
    lastownManufactureEntry.licenseAuthorityAddress?.trim();

  const otherManufactureUnit = watch("otherManufactureUnitDetails") || [];

  const lastotherManufactureIndex = otherManufactureUnit.length - 1;
  const lastOtherManufactureEntry =
    otherManufactureUnit[lastotherManufactureIndex] || {};
  const isLastOtherManufactureEntryValid =
    lastOtherManufactureEntry.firmName?.trim() &&
    lastOtherManufactureEntry.firmStatus?.trim() &&
    lastOtherManufactureEntry.name?.trim() &&
    lastOtherManufactureEntry.address?.trim() &&
    lastOtherManufactureEntry.licenseNo?.trim() &&
    lastOtherManufactureEntry.dateofIssue &&
    lastOtherManufactureEntry.validity &&
    lastOtherManufactureEntry.licenseAuthority?.trim() &&
    lastOtherManufactureEntry.licenseAuthorityAddress?.trim();

    const coMarketingManufactureUnit = watch("coMarketingManufactureUnitDetails") || [];

    const lastCoMarketingManufactureIndex = coMarketingManufactureUnit.length - 1;
    const lastCoMarketingManufactureEntry =
    coMarketingManufactureUnit[lastCoMarketingManufactureIndex] || {};
    const islastCoMarketingManufactureIndexEntryValid =
      lastCoMarketingManufactureEntry.firmName?.trim() &&
      lastCoMarketingManufactureEntry.firmStatus?.trim() &&
      lastCoMarketingManufactureEntry.name?.trim() &&
      lastCoMarketingManufactureEntry.address?.trim() &&
      lastCoMarketingManufactureEntry.licenseNo?.trim() &&
      lastCoMarketingManufactureEntry.dateofIssue &&
      lastCoMarketingManufactureEntry.validity &&
      lastCoMarketingManufactureEntry.licenseAuthority?.trim() &&
      lastCoMarketingManufactureEntry.licenseAuthorityAddress?.trim();

  return (
    <div>
      <FormProvider {...form}>
        <div>
          <h3 className="mb-7 text-2xl font-semibold text-olms-primary-dark-blue">
          Manufacturing unit details (as per endorsement) 
            <span className="text-olms-secondary-red">*</span>
          </h3>
        </div>
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="w-full rounded-lg border-2 border-olms-primary-argent bg-olms-white-smoke p-6 ">
                     <MarketingManufacturingUnitDetails namePrefix="mainManufactureUnitDetails"/>
                    </div>
                    <div>
          <h3 className="my-5 text-2xl font-semibold text-olms-primary-dark-blue">
          Own manufacturing unit details for pesticides
            <span className="text-olms-secondary-red">*</span>
          </h3>
        </div>
          <div className="w-full rounded-lg border-2 border-olms-primary-argent bg-olms-primary-white p-6 ">
            <Text className="text-md text-left font-semibold text-black">
            Self Manufacturing unit address in AP
            </Text>

            <DynamicArrayInput
              form={form}
              name="ownManufactureUnitDetails"
              defaultValue={{
                firmName: "",
                firmStatus: "",
                name: "",
                address: "",
                licenseNo: "",
                dateofIssue: "",
                validity: "",
                licenseAuthority: "",
                licenseAuthorityAddress: "",
              }}
              addButton={
                <span className="text-white">+ Add Manufacturing unit</span>
              }
              disable={!isLastownManufactureEntryValid}
              title="own Manufactured unit"
            >
              {(index: number) => (
                <div className="mt-4 w-full rounded-lg border-2 border-olms-primary-argent bg-olms-white-smoke p-6">
                  <Text className="text-md mb-4 text-left font-semibold text-black">
                   Own Manufacturing Unit {index + 1}
                  </Text>
                  <MarketingManufacturingUnitDetails
                    namePrefix={`ownManufactureUnitDetails.${index}`}
                  />
                </div>
              )}
            </DynamicArrayInput>
          </div>

          <div className="w-full rounded-lg border-2 border-olms-primary-argent bg-olms-primary-white p-6 my-5">
            <Text className="text-md text-left font-semibold text-black">
            Self Manufacturing unit address in other thanAP
            </Text>
            <DynamicArrayInput
              form={form}
              name="otherManufactureUnitDetails"
              defaultValue={{
                firmName: "",
                firmStatus: "",
                name: "",
                address: "",
                licenseNo: "",
                dateofIssue: "",
                validity: "",
                licenseAuthority: "",
                licenseAuthorityAddress: "",
              }}
              addButton={
                <span className="text-white">+ Add Manufacturing unit</span>
              }
              disable={!isLastOtherManufactureEntryValid}
              title="otherManufactured unit"
            >
              {(index: number) => (
                <div className="mt-4 w-full rounded-lg border-2 border-olms-primary-argent bg-olms-white-smoke p-6">
                  <Text className="text-md mb-4 text-left font-semibold text-black">
                   Other Manufacturing Unit {index + 1}
                  </Text>
                  <MarketingManufacturingUnitDetails
                    namePrefix={`otherManufactureUnitDetails.${index}`}
                  />
                </div>
              )}
            </DynamicArrayInput>
          </div>
          <div>
          <h3 className="my-5 text-2xl font-semibold text-olms-primary-dark-blue">
          Other manufacturing unit details for pesticides 
            <span className="text-olms-secondary-red">*</span>
          </h3>
          </div>
          <div className="w-full rounded-lg border-2 border-olms-primary-argent bg-olms-primary-white p-6 my-5">
            <Text className="text-md text-left font-semibold text-black">
            Other Manufacturing unit address (Co-Marketing)
            </Text>
            <DynamicArrayInput
              form={form}
              name="coMarketingManufactureUnitDetails"
              defaultValue={{
                firmName: "",
                firmStatus: "",
                name: "",
                address: "",
                licenseNo: "",
                dateofIssue: "",
                validity: "",
                licenseAuthority: "",
                licenseAuthorityAddress: "",
              }}
              addButton={
                <span className="text-white">+ Add Manufacturing unit</span>
              }
              disable={!islastCoMarketingManufactureIndexEntryValid}
              title="coMarketing ManufactureUnit Details"
            >
              {(index: number) => (
                <div className="mt-4 w-full rounded-lg border-2 border-olms-primary-argent bg-olms-white-smoke p-6">
                  <Text className="text-md mb-4 text-left font-semibold text-black">
                   Other Manufacturing Unit {index + 1}
                  </Text>
                  <MarketingManufacturingUnitDetails
                    namePrefix={`coMarketingManufactureUnitDetails.${index}`}
                  />
                </div>
              )}
            </DynamicArrayInput>
          </div>

          <div className="flex justify-between mb-52 items-center">
            <Button
              type="button"
              onClick={handlePrevious}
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
    </div>
  );
}
