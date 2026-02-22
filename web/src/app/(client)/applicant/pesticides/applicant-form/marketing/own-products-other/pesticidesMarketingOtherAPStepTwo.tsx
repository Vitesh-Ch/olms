import React, { useEffect } from "react";
import { FormProvider, useForm, useFormContext } from "react-hook-form";
import { Text } from "@/components/ui/typography";
import { ApPesticideMarketingOwnProductsFormData } from "@/sharedinterfaces/pesticides/marketing/own-products-AP/ApPesticideMarketingOwnProductsFormData.interface";
import { marketingManufactureUnitSchema, ownMarketingManufactureUnitSchema } from "@/sharedvalidation/pesticides-schemas";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import DynamicArrayInput from "@/components/shared/dynamic-array-input";
import { ManufacturingUnitDetails } from "@/sharedinterfaces/pesticides/marketing/manufacturingUnitDetails.interface";
import { z } from "zod";
import { MarketingManufacturingUnitDetails } from "../pesticides-marketing-step-forms/MarketingManufacturingUnitDetails";
import { NonApPesticidesMarketingOwnProductsApplication } from "@/sharedinterfaces/pesticides/marketing/own-products-non-AP/nonApPesticidesMarketingOwnProductsApplication.interface";
import { NonApPesticidesMarketingOwnProductsFormData } from "@/sharedinterfaces/pesticides/marketing/own-products-non-AP/nonApPesticidesMarketingOwnProductsFormData.interface";

export function PesticidesMarketingOtherAPStepTwo({
  onNext,
  onPrevious,
  selectedType,
  applicationData,
}: {
  onNext: (data: Partial<NonApPesticidesMarketingOwnProductsFormData>) => void;
  onPrevious: () => void;
  selectedType: string;
  applicationData?: NonApPesticidesMarketingOwnProductsApplication;
}) {
  const validationSchema = z.object({
    mainManufactureUnitDetails: marketingManufactureUnitSchema,
    manufactureUnitDetails: z.array(ownMarketingManufactureUnitSchema),
  });

  const form = useForm({
    resolver: zodResolver(validationSchema),
    mode: "all",
  });
  const { handleSubmit, formState, reset, watch } = form;

  useEffect(() => {
    if (applicationData?.formData) {
      const marketingManufactureUnitDetails: ManufacturingUnitDetails[] =
        Array.isArray(applicationData.formData.manufactureUnitDetails)
          ? applicationData.formData.manufactureUnitDetails
          : (Object.values(
              applicationData.formData.manufactureUnitDetails
            ) as ManufacturingUnitDetails[]);

      reset({
        mainManufactureUnitDetails:
          applicationData.formData?.mainManufactureUnitDetails,
        manufactureUnitDetails: marketingManufactureUnitDetails.map((unit) => ({
          ...unit,
          pesticides: unit.pesticides ?? [],
        })),
      });
    }
  }, [applicationData, reset]);

  const onSubmit = (
    data: Partial<NonApPesticidesMarketingOwnProductsFormData>
  ) => {
    onNext(data);
  };

  const handlePrevious = () => {
    onPrevious();
  };

  const ownManufactureUnit = watch("manufactureUnitDetails") || [];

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
          <div className="w-full rounded-lg border-2 border-olms-primary-argent bg-olms-white-smoke p-6">
            <MarketingManufacturingUnitDetails namePrefix="mainManufactureUnitDetails" />
          </div>
          <div>
            <h3 className="my-5 text-2xl font-semibold text-olms-primary-dark-blue">
            Own Manufacturing unit(s) details other than AP 
              <span className="text-olms-secondary-red">*</span>
            </h3>
          </div>
          <div className="w-full rounded-lg border-2 border-olms-primary-argent bg-olms-primary-white p-6">
            <DynamicArrayInput
              form={form}
              name="manufactureUnitDetails"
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
                licensingAuthorityAddress: "",
                pesticides: [],
              }}
              addButton={
                <span className="text-white">+ Add Manufacture Unit</span>
              }
              disable={!isLastownManufactureEntryValid}
              title="Own Manufacturing unit"
            >
              {(index: number) => (
                <div className="mt-4 w-full rounded-lg border-2 border-olms-primary-argent p-6 bg-olms-white-smoke">
                  <Text className="text-md mb-4 text-left font-semibold text-black">
                    Own Manufacture unit {index + 1}
                  </Text>
                  <MarketingManufacturingUnitDetails
                    namePrefix={`manufactureUnitDetails.${index}`}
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
