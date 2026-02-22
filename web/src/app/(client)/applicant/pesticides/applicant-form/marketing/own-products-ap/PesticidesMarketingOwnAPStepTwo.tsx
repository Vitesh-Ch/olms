
import { ApPesticideMarketingOwnProductsApplication } from "@/sharedinterfaces/pesticides/marketing/own-products-AP/ApPesticideMarketingOwnProductsApplication.interface";
import { ApPesticideMarketingOwnProductsFormData } from "@/sharedinterfaces/pesticides/marketing/own-products-AP/ApPesticideMarketingOwnProductsFormData.interface";
import { zodResolver } from "@hookform/resolvers/zod";
import React, { useEffect } from "react";
import {  ownMarketingManufactureUnitSchema } from "@/sharedvalidation/pesticides-schemas";
import { FormProvider, useForm, useFormContext } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Text } from "@/components/ui/typography"; 
import DynamicArrayInput from "@/components/shared/dynamic-array-input";
import { MarketingManufacturingUnitDetails } from "../pesticides-marketing-step-forms/MarketingManufacturingUnitDetails";
import { ManufacturingUnitDetails } from "@/sharedinterfaces/pesticides/marketing/manufacturingUnitDetails.interface";

export function PesticidesMarketingOwnAPStepTwo({
  onNext,
  onPrevious,
  selectedType,
  applicationData,
}: {
  onNext: (data: Partial<ApPesticideMarketingOwnProductsFormData>) => void;
  onPrevious: () => void;
  selectedType: string;
  applicationData?: ApPesticideMarketingOwnProductsApplication;
}) {
  const validationSchema = z.object({
    ownManufactureUnitDetails: z.array(ownMarketingManufactureUnitSchema),
  });

  const manufactureDetailsForm = useForm({
    resolver: zodResolver(validationSchema),
    mode: "all",
  });
  
  const { handleSubmit, reset, watch } = manufactureDetailsForm;

  const onSubmit = (data: Partial<ApPesticideMarketingOwnProductsFormData>) => {
    onNext(data);
  };

  const handlePrevious = () => {
    onPrevious();
  };

  const onerror = (errors: any) => {
    console.log(errors);
  };


  useEffect(() => {
    if (applicationData && applicationData.formData) {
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
                  reset({
                    ownManufactureUnitDetails: ownMarketingManufactureUnitDetails.map(
                      (unit) => ({
                        ...unit,
                        pesticides: unit.pesticides?.length ? unit.pesticides : [],
                      })
                    ),
                  });
    }
  }, [applicationData, manufactureDetailsForm, reset]);


  
  const ownMarketingManufactureUnit = watch("ownManufactureUnitDetails") || [];

  const lastCoMarketingManufactureIndex = ownMarketingManufactureUnit.length - 1;
  const lastCoMarketingManufactureEntry =
  ownMarketingManufactureUnit[lastCoMarketingManufactureIndex] || {};
  const islastMarketingManufactureIndexEntryValid =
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
      <div>
        <FormProvider {...manufactureDetailsForm}>
          <div>
            <h3 className="mb-7 text-2xl font-semibold text-olms-primary-dark-blue">
            Manufacturing unit details 
              <span className="text-olms-secondary-red">*</span>
            </h3>
          </div>
          <form
            onSubmit={manufactureDetailsForm.handleSubmit(onSubmit, onerror)}
          >
                      <div className="w-full rounded-lg border-2 border-olms-primary-argent bg-olms-primary-white p-6 my-5">
                        <DynamicArrayInput
                          form={manufactureDetailsForm}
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
                          disable={!islastMarketingManufactureIndexEntryValid}
                          title="ownManufactureUnitDetails"
                        >
                          {(index: number) => (
                            <div className="mt-4 w-full rounded-lg border-2 border-olms-primary-argent bg-olms-white-smoke p-6">
                              <Text className="text-md mb-4 text-left font-semibold text-black">
                               Own Manufacturing unit in AP {index + 1}
                              </Text>
                              <MarketingManufacturingUnitDetails
                                namePrefix={`ownManufactureUnitDetails.${index}`}
                              />
                            </div>
                          )}
                        </DynamicArrayInput>
                      </div>
            <div className="flex justify-between mb-60 items-center mt-8">
              <Button
                type="button"
                onClick={handlePrevious}
                className="w-48 h-14 text-olms-primary-green bg-olms-primary-white text-xl py-5 px-4 rounded-md hover:opacity-90 focus:outline-none border-2 border-olms-primary-green flex justify-between items-center"
              >
                <ChevronLeft style={{ width: "30px", height: "30px" }} />
                <span className="flex-grow text-center">Prev</span>
              </Button>

              <Button
                type="submit"
                className="w-48 h-14 bg-olms-linear-gradient text-white text-xl py-4 px-4 rounded-md hover:opacity-90 focus:outline-none disabled:opacity-50"
                style={{
                  background:
                    "linear-gradient(207deg, #4BBA5C 0%, #008F83 100%)",
                }}
              >
                <span className="flex-grow text-center">Next</span>
                <ChevronRight style={{ width: "30px", height: "30px" }} />
              </Button>
            </div>
          </form>
        </FormProvider>
      </div>
    </div>
  );
}
