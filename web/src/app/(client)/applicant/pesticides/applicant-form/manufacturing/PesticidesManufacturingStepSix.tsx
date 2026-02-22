import React, { useEffect } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/typography";
import { OlmsYesOrNoField } from "@/components/olmsYesOrNoField";
import DynamicArrayInput from "@/components/shared/dynamic-array-input";
import { ManufacturingLicenseForm } from "./ManufacturingLicenseForm";
import { pesticideStepSixSchema } from "@/sharedvalidation/pesticides-schemas";
import { PesticidesBothFormData } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesBothFormData.interface";
import { PesticidesBothApplication } from "@/sharedinterfaces/pesticides/manufacturing/pesticdesBothApplication.interface";
import { PesticidesTechnicalFormData } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesTechnicalFormData.interface";
import { PesticidesTechnicalApplication } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesTechnicalApplication.interface";
import { PesticidesFormulationsFormData } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesFormulationsFormData.interface";
import { PesticidesFormulationsApplication } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesFormulationsApplication.interface";
import { PesticidesLeaveLicenseFormData } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesLeaveLicenseFormData.interface";
import { PesticidesLeaveLicenseApplcation } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesLeaveLicenseApplcation.interface";
import { BioPesticidesFormData } from "@/sharedinterfaces/pesticides/bioPesticides/bioPesticidesFormData.interface";
import { BioPesticidesApplication } from "@/sharedinterfaces/pesticides/bioPesticides/bioPesticidesApplication.interface";

export function PesticidesManufacturingStepSix({
  onNext,
  onPrevious,
  selectedType,
  applicationData,
}: {
  onNext: (data: Partial<PesticidesBothFormData> | Partial<PesticidesTechnicalFormData> | Partial<PesticidesFormulationsFormData> | Partial<PesticidesLeaveLicenseFormData>| Partial<BioPesticidesFormData>) => void;
  onPrevious: () => void;
  selectedType: string;
  applicationData?: PesticidesBothApplication | PesticidesTechnicalApplication | PesticidesFormulationsApplication | PesticidesLeaveLicenseApplcation | BioPesticidesApplication;
}) {
  const form = useForm({
    resolver: zodResolver(pesticideStepSixSchema
    ),
    mode: "all",

  });
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isValid },
    watch,
  } = form;
  const manufactureStatus = watch("otherStateLicense.hasLicense");

  const onSubmit = async (data: Partial<PesticidesBothFormData> | Partial<PesticidesTechnicalFormData> | Partial<PesticidesLeaveLicenseFormData>| Partial<BioPesticidesFormData>) => {
    onNext(data);
  };
  useEffect(() => {
    if (applicationData?.formData?.otherStateLicense) {
      reset({
        otherStateLicense: {
          hasLicense: applicationData.formData.otherStateLicense.hasLicense ?? undefined,
          licenses: applicationData.formData.otherStateLicense.licenses ?? [],
        }
      });
    }
  }, [applicationData, reset]);

  useEffect(() => {
    if (!manufactureStatus) {
    form.setValue('otherStateLicense.licenses',[]);
    }
  },[manufactureStatus])

  const pesticideLicense = watch('otherStateLicense.licenses') || []
  const lastManufactureIndex = pesticideLicense.length - 1;
  const lastManufactureEntry =
  pesticideLicense[lastManufactureIndex] || {};
  const isLastManufactureEntryValid =
    lastManufactureEntry.state?.trim() &&
    lastManufactureEntry.licenseNo?.trim() &&
    lastManufactureEntry.address?.trim() 
    
  return (
    <div>
      <FormProvider {...form}>
        <form onSubmit={handleSubmit(onSubmit)}>
          <Text className="text-xl font-semibold text-[#0B5F72]">
            Details for Pesticides Manufacturing License(s) in other than AP
            <span className="text-olms-secondary-red">*</span>
          </Text>
          <Text className="text-md font-semibold text-[#000000] mt-4">
            If you have Pesticide Manufacturing License(s) in other States?
          </Text>
          <div className="mt-4 mb-4">

            <OlmsYesOrNoField
              control={control}
              name="otherStateLicense.hasLicense"
            />
          </div>
          {manufactureStatus && (
            <div className="bg-white border-2 border-[#C1C1C1] rounded-[8px] mt-6 mb-6 p-6">
              <DynamicArrayInput
                form={form}
                defaultValue={{
                  state: "",
                  licenseNo: "",
                  address: "",
                }}
                name="otherStateLicense.licenses"
                addButton={<span className="text-white">+ Add License</span>}
                title="Pesticides Manufacturing License"
                disable={!isLastManufactureEntryValid}
              >
                {(index: number) => (
                  <div className="border-2 border-[#C1C1C1] rounded-lg p-6 w-full bg-[#F4F4F4] mt-4">
                    <Text className="font-semibold text-md text-black text-left mb-4">
                      Pesticide Manufacturing License {index + 1}
                    </Text>
                    <ManufacturingLicenseForm
                      namePrefix={`otherStateLicense.licenses.${index}`}
                    />
                  </div>
                )}
              </DynamicArrayInput>
            </div>
          )}

          <div className="flex justify-between items-center mt-8">
            <Button
              type="button"
              onClick={onPrevious}
              className="w-48 h-14 text-olms-primary-green bg-olms-primary-white text-xl py-5 px-4 rounded-md hover:opacity-90 focus:outline-none border-2 border-olms-primary-green flex justify-between items-center"
            >
              <ChevronLeft style={{ width: "30px", height: "30px" }} />
              <span className="flex-grow text-center">Prev</span>
            </Button>

            <Button
              type="submit"
              className="w-48 h-14 bg-olms-linear-gradient text-white text-xl py-4 px-4 rounded-md hover:opacity-90 focus:outline-none disabled:opacity-50"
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
