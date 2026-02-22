"use-client";
import React, { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, FormProvider, useFieldArray } from "react-hook-form";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { OlmsFormInput } from "@/components/olmsInputField";
import { OlmsDropdownField } from "@/components/olmsDropdownSearch";
import { Text } from "@/components/ui/typography";
import { Button } from "@/components/ui/button";
import { RegistrationCategoryTypes } from "@/components/utils/dropdown-options";
import { stepThreeNocValidationWeb } from "@/sharedvalidation/pesticides-schemas";
import { useParams } from "next/navigation";
import { PreviewModal } from "@/components/shared/models/PreviewModal";
import { PesticidesNocFormBFormData } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesNocFormBFormData.interface";
import { PesticidesNocFormBApplication } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesNocFormBApplication.interface";
import DynamicArrayInput from "@/components/shared/dynamic-array-input";

export function NocStepThree({
  onNext,
  onPrevious,
  applicationData,
}: {
  onNext: (data: Partial<PesticidesNocFormBFormData>) => void;
  onPrevious: () => void;
  applicationData?: PesticidesNocFormBApplication;
}) {
  const form = useForm({
    resolver: zodResolver(stepThreeNocValidationWeb),
    mode: "all",
  });

  const { control, handleSubmit, reset } = form;
  const { id } = useParams<{ id: string }>();

  useEffect(() => {
    if (applicationData && applicationData?.formData) {
      reset({
        companyDetails:
          applicationData.formData.companyDetails?.map((company) => ({
            productName: company?.productName || "",
            categoryofRegistration: company?.categoryofRegistration || "",
            registrationNo: company?.registrationNo || "",
          })) || [],
      });
    }
  }, [applicationData, reset]);

  const onSubmit = (data: Partial<PesticidesNocFormBFormData>) => {
    onNext(data);
  };

 

  return (
    <FormProvider {...form}>
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="mt-6 mb-12"
      >
        <Text className="text-olms-primary-dark-blue text-2xl font-semibold">
          Endorsement company details{" "}
          <span className="text-olms-secondary-red">*</span>
        </Text>
        <div className="grid  gap-x-12 gap-y-7 mt-6">
          <div className="border-2 border-[#C1C1C1] rounded-lg p-6 w-full  mt-4">
            <DynamicArrayInput
              form={form}
              name="companyDetails"
              defaultValue={{
                productName: "",
                categoryofRegistration: "",
                registrationNo: "",
              }}
              addButton={<span className="text-white">+ Add new company</span>}
              title="Registered company"
            >
              {(index: number) => (
                <div className="border-2 border-[#C1C1C1] rounded-lg p-6 w-full  mt-4">
                  <Text className="font-semibold text-md text-black text-left mb-4">
                    Registered company {index + 1}
                  </Text>
                  <div className="mt-6 grid grid-cols-3 gap-x-12 gap-y-7">
                    <OlmsFormInput
                      control={control}
                      name={`companyDetails.${index}.productName`}
                      label="Product Name"
                      placeholder="Name of Product"
                    />

                    <OlmsDropdownField
                      control={control}
                      name={`companyDetails.${index}.categoryofRegistration`}
                      label="ID Type"
                      items={RegistrationCategoryTypes}
                      placeholder="Select ID Type"
                    />
                    <OlmsFormInput
                      control={control}
                      name={`companyDetails.${index}.registrationNo`}
                      label="Certificate of Registration No."
                      placeholder="Certificate of Registration No."
                    />
                  </div>
                </div>
              )}
            </DynamicArrayInput>
          </div>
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
