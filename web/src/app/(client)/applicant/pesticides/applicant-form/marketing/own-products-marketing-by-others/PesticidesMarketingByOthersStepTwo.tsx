import React, { useEffect } from "react";
import { FormProvider, useForm, useFormContext } from "react-hook-form";
import { Text } from "@/components/ui/typography";
import {
  coMarketingOptionalManufacturingUnitSchema,
  marketingManufactureUnitSchema,
  otherMarketingManufactureUnitSchema,
  ownMarketingManufactureUnitSchema,
} from "@/sharedvalidation/pesticides-schemas";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import DynamicArrayInput from "@/components/shared/dynamic-array-input";
import { ManufacturingUnitDetails } from "@/sharedinterfaces/pesticides/marketing/manufacturingUnitDetails.interface";
import { z } from "zod";
import { MarketingManufacturingUnitDetails } from "../../marketing/pesticides-marketing-step-forms/MarketingManufacturingUnitDetails";
import { NonApPesticidesMarketingOwnProductsFormData } from "@/sharedinterfaces/pesticides/marketing/own-products-non-AP/nonApPesticidesMarketingOwnProductsFormData.interface";
import { PesticideMarketingByOthersFormData } from "@/sharedinterfaces/pesticides/marketing/own-products-marketing-by-others/PesticideMarketingByOthersFormData.interface";
import { PesticideMarketingByOthersApplication } from "@/sharedinterfaces/pesticides/marketing/own-products-marketing-by-others/PesticideMarketingByOthersApplication.interface";
import { error } from "console";
import { useShowErrorToast, useShowMessageToast, useShowSuccessToast } from "@/components/shared/toasts";

export function PesticidesMarketingByOthersStepTwo({
  onNext,
  onPrevious,
  selectedType,
  applicationData,
}: {
  onNext: (data: Partial<PesticideMarketingByOthersFormData>) => void;
  onPrevious: () => void;
  selectedType: string;
  applicationData?: PesticideMarketingByOthersApplication;
}) {
  const validationSchema = z.object({
    mainManufacturingUnitWithinAp: marketingManufactureUnitSchema,
    manufacturingUnitWithinAp: z.array(
      coMarketingOptionalManufacturingUnitSchema
    ),
    manufacturingUnitsOtherThanAp: z.array(
      coMarketingOptionalManufacturingUnitSchema
    ),
    coMarketingbyOthersManufacturingUnit: z.array(
      coMarketingOptionalManufacturingUnitSchema
    ),
  });

  const form = useForm({
    resolver: zodResolver(validationSchema),
    mode: "all",
  });
  const { handleSubmit, reset, watch } = form;
    const { showMessageToast } = useShowMessageToast();

  useEffect(() => {
    if (applicationData?.formData) {
      // Prepare ownManufactureUnitDetails
      const ownManufactureUnitDetails =
        applicationData.formData.manufacturingUnitWithinAp;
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
        applicationData.formData.manufacturingUnitsOtherThanAp;
      const otherMarketingManufacturingUnitDetails: ManufacturingUnitDetails[] =
        Array.isArray(otherManufactureUnitDetails)
          ? otherManufactureUnitDetails
          : otherManufactureUnitDetails // Check if it exists and is not null/undefined
            ? (Object.values(
                otherManufactureUnitDetails
              ) as ManufacturingUnitDetails[])
            : [];

      const coMarketingbyOthersManufactureUnitDetails =
        applicationData.formData.coMarketingbyOthersManufacturingUnit;
      const coMarketingManufacturingUnitDetails: ManufacturingUnitDetails[] =
        Array.isArray(coMarketingbyOthersManufactureUnitDetails)
          ? coMarketingbyOthersManufactureUnitDetails
          : coMarketingbyOthersManufactureUnitDetails // Check if it exists and is not null/undefined
            ? (Object.values(
                coMarketingbyOthersManufactureUnitDetails
              ) as ManufacturingUnitDetails[])
            : [];

      // Single reset call with both fields
      reset({
        mainManufacturingUnitWithinAp:
          applicationData.formData?.mainManufacturingUnitWithinAp,
        manufacturingUnitWithinAp: ownMarketingManufactureUnitDetails.map(
          (unit) => ({
            ...unit,
            pesticides: unit.pesticides?.length ? unit.pesticides : [],
          })
        ),
        manufacturingUnitsOtherThanAp:
          otherMarketingManufacturingUnitDetails.map((unit) => ({
            ...unit,
            pesticides: unit.pesticides?.length ? unit.pesticides : [],
          })),
        coMarketingbyOthersManufacturingUnit:
          coMarketingManufacturingUnitDetails.map((unit) => ({
            ...unit,
            pesticides: unit.pesticides?.length ? unit.pesticides : [],
          })),
      });
    }
  }, [applicationData?.formData, reset]);

  const handlePrevious = () => {
    onPrevious();
  };

  const ownManufactureUnit = watch("manufacturingUnitWithinAp") || [];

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

  const otherManufactureUnit = watch("manufacturingUnitsOtherThanAp") || [];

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

  const coMarketingManufactureUnit =
    watch("coMarketingbyOthersManufacturingUnit") || [];

  const lastcoMarketingManufactureIndex = coMarketingManufactureUnit.length - 1;
  const lastCoMarketingManufactureEntry =
    coMarketingManufactureUnit[lastcoMarketingManufactureIndex] || {};
  const isLastCoMarketingManufactureEntryValid =
    lastCoMarketingManufactureEntry.firmName?.trim() &&
    lastCoMarketingManufactureEntry.firmStatus?.trim() &&
    lastCoMarketingManufactureEntry.name?.trim() &&
    lastCoMarketingManufactureEntry.address?.trim() &&
    lastCoMarketingManufactureEntry.licenseNo?.trim() &&
    lastCoMarketingManufactureEntry.dateofIssue &&
    lastCoMarketingManufactureEntry.validity &&
    lastCoMarketingManufactureEntry.licenseAuthority?.trim() &&
    lastCoMarketingManufactureEntry.licenseAuthorityAddress?.trim();

  const onerror = (errors: any) => {
    console.log(errors, "onerror");
  };

  const onSubmit = (data: Partial<PesticideMarketingByOthersFormData>) => {
    console.log("data onsubmit", data);
    if (isLastownManufactureEntryValid || isLastOtherManufactureEntryValid || isLastCoMarketingManufactureEntryValid) {
      onNext(data);
    } else {
      showMessageToast("Enter atleast one Manufacturing unit details");
    }
  };

  return (
    <div>
      <FormProvider {...form}>
        <div>
          <h3 className="mb-7 text-2xl font-semibold text-olms-primary-dark-blue">
            Manufacturing unit details (as per endorsement)
            <span className="text-olms-secondary-red">*</span>
          </h3>
        </div>
        <form onSubmit={handleSubmit(onSubmit, onerror)}>
          <div className="w-full rounded-lg border-2 border-olms-primary-argent bg-olms-white-smoke p-6 my-5">
            <MarketingManufacturingUnitDetails namePrefix="mainManufacturingUnitWithinAp" />
          </div>
          <div>
            <h3 className="my-5 text-2xl font-semibold text-olms-primary-dark-blue">
              Own manufacturing unit details for pesticides
              <span className="text-olms-secondary-red">*</span>
            </h3>
          </div>

          <div className="w-full rounded-lg border-2 border-olms-primary-argent bg-olms-primary-white p-6 my-5">
            <Text className="mb-5 text-lg font-semibold text-olms-primary-black">
              Own Manufacturing Unit Details Within A.P
            </Text>
            <DynamicArrayInput
              form={form}
              name="manufacturingUnitWithinAp"
              defaultValue={{
                firmName: "",
                firmStatus: "",
                name: "",
                address: "",
                licenseNo: "",
                dateofIssue: "",
                validity: "",
                validUpto: "",
                licenseAuthority: "",
                licenseAuthorityAddress: "",
              }}
              addButton={<span className="text-white">+ Add new unit</span>}
              disable={!isLastownManufactureEntryValid}
              title="ownManufactured unit"
            >
              {(index: number) => (
                <div className="mt-4 w-full rounded-lg border-2 border-olms-primary-argent bg-olms-white-smoke p-6">
                  <Text className="text-md mb-4 text-left font-semibold text-black">
                    own Manufacturing unit {index + 1}
                  </Text>
                  <MarketingManufacturingUnitDetails
                    namePrefix={`manufacturingUnitWithinAp.${index}`}
                  />
                </div>
              )}
            </DynamicArrayInput>
          </div>

          <div className="w-full rounded-lg border-2 border-olms-primary-argent bg-olms-primary-white p-6 my-2">
            <div>
              <Text className="my-2 text-xl font-semibold text-olms-primary-black">
                Own Manufacturing Unit Other than A.P
              </Text>
            </div>
            <DynamicArrayInput
              form={form}
              name="manufacturingUnitsOtherThanAp"
              defaultValue={{
                firmName: "",
                firmStatus: "",
                name: "",
                address: "",
                licenseNo: "",
                dateofIssue: "",
                validity: "",
                validUpto: "",
                licenseAuthority: "",
                licenseAuthorityAddress: "",
              }}
              addButton={<span className="text-white">+ Add new unit</span>}
              disable={!isLastOtherManufactureEntryValid}
              title="otherManufactured unit"
            >
              {(index: number) => (
                <div className="mt-4 w-full rounded-lg border-2 border-olms-primary-argent bg-olms-white-smoke p-6">
                  <Text className="text-md mb-4 text-left font-semibold text-black">
                    Other than AP Manufacturing unit {index + 1}
                  </Text>
                  <MarketingManufacturingUnitDetails
                    namePrefix={`manufacturingUnitsOtherThanAp.${index}`}
                  />
                </div>
              )}
            </DynamicArrayInput>
          </div>
          <div className="w-full rounded-lg border-2 border-olms-primary-argent bg-olms-primary-white p-6 my-5">
            <Text className="text-md text-left font-semibold text-black">
              Other Manufacturing unit address (Co-Marketing)
            </Text>
            <DynamicArrayInput
              form={form}
              name="coMarketingbyOthersManufacturingUnit"
              defaultValue={{
                firmName: "",
                firmStatus: "",
                name: "",
                address: "",
                licenseNo: "",
                dateofIssue: "",
                validity: "",
                validUpto: "",
                licenseAuthority: "",
                licenseAuthorityAddress: "",
              }}
              addButton={
                <span className="text-white">+ Add Manufacturing unit</span>
              }
              disable={!isLastCoMarketingManufactureEntryValid}
              title="coMarketing ManufactureUnit Details"
            >
              {(index: number) => (
                <div className="mt-4 w-full rounded-lg border-2 border-olms-primary-argent bg-olms-white-smoke p-6">
                  <Text className="text-md mb-4 text-left font-semibold text-black">
                    Other Manufacturing Unit {index + 1}
                  </Text>
                  <MarketingManufacturingUnitDetails
                    namePrefix={`coMarketingbyOthersManufacturingUnit.${index}`}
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
