"use-client";
import React, { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, FormProvider } from "react-hook-form";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { OlmsFormInput } from "@/components/olmsInputField";
import { Text } from "@/components/ui/typography";
import { AddressComponents } from "@/components/addressFields";
import { Button } from "@/components/ui/button";
import { Address } from "@/sharedinterfaces/address/address.interface";
import { stepTwoNocValidation } from "@/sharedvalidation/pesticides-schemas";
import { useParams } from "next/navigation";
import { PesticidesNocFormBFormData } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesNocFormBFormData.interface";
import { PesticidesNocFormBApplication } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesNocFormBApplication.interface";

export function NocStepTwo({
  onNext,
  onPrevious,
  applicationData,
}: {
  onNext: (data: Partial<PesticidesNocFormBFormData>) => void;
  onPrevious: () => void;
  applicationData?: PesticidesNocFormBApplication;
}) {
  const form = useForm({
    resolver: zodResolver(stepTwoNocValidation),
    mode: "all",
    defaultValues: {
      nocDetails: {
        appliedPersonName: "",
        premisesProviderName: "",
        manufacturingUnitName: "",
      },
      manufacturingAddress: {
        doorNo: "",
        location: "",
        vtc: "",
        mmc: "",
        district: "",
        subDivision: "",
        pinCode: "",
        coordinates: "",
      },
    },
  });

  const { control, handleSubmit, getValues, reset, watch, setValue } = form;
  const { id } = useParams<{ id: string }>();

  const manufacturingAddress = watch("manufacturingAddress");

  useEffect(() => {
    if (applicationData && applicationData.formData) {
      const manufacturing: Address = {
        doorNo: applicationData.formData.manufacturingAddress?.doorNo || "",
        location: applicationData.formData.manufacturingAddress?.location || "",
        vtc: applicationData.formData.manufacturingAddress?.vtc || "",
        mmc: applicationData.formData.manufacturingAddress?.mmc || "",
        district: applicationData.formData.manufacturingAddress?.district || "",
        subDivision:
          applicationData.formData.manufacturingAddress?.subDivision || "",
        pinCode: applicationData.formData.manufacturingAddress?.pinCode || "",
      };
      reset({
        nocDetails: {
          appliedPersonName:
            applicationData.formData.nocDetails?.appliedPersonName || "",
          manufacturingUnitName:
            applicationData.formData.nocDetails?.manufacturingUnitName || "",
          premisesProviderName:
            applicationData.formData.nocDetails?.premisesProviderName || "",
        },
        manufacturingAddress: manufacturing,
      });
    }
  }, [applicationData, reset]);

  const onSubmit = (data: Partial<PesticidesNocFormBFormData>) => {
    onNext(data);
  };

  return (
    <FormProvider {...form}>
      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 mb-12">
        <Text className="text-olms-primary-dark-blue text-2xl font-semibold">
          NOC Details <span className="text-olms-secondary-red">*</span>
        </Text>
        <div className="grid grid-cols-3 gap-x-12 gap-y-7 mt-6">
          <OlmsFormInput
            control={control}
            name="nocDetails.appliedPersonName"
            label="Name of Person"
            placeholder="Name of person who are applied"
          />
          <OlmsFormInput
            control={control}
            name="nocDetails.premisesProviderName"
            label="Name of person who are providing premises"
            placeholder="Name of person who are providing premises"
          />
          <OlmsFormInput
            control={control}
            name="nocDetails.manufacturingUnitName"
            label="Manufacturing Unit (as per RC)"
            placeholder="Manufacturing Unit (as per RC)"
          />
        </div>

        <Text className="text-olms-primary-dark-blue text-2xl font-semibold mt-7">
          Additional Manufacturing Address{" "}
          <span className="text-olms-secondary-red">*</span>
        </Text>

        <div className="mb-16 mt-8 w-full">
          <AddressComponents
            control={control}
            namePrefix="manufacturingAddress"
            isGeolocation={false}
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
  );
}
