import React, { useCallback, useEffect, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ChevronLeft, ChevronRight, Eye } from "lucide-react";
import { Text } from "@/components/ui/typography";
import { Button } from "@/components/ui/button";
import { pesticidesMarketingStepFiveSchema } from "@/sharedvalidation/pesticides-schemas";
import { PreviewModal } from "@/components/shared/models/PreviewModal";
import { ApPesticideMarketingOwnProductsFormData } from "@/sharedinterfaces/pesticides/marketing/own-products-AP/ApPesticideMarketingOwnProductsFormData.interface";
import { NonApPesticidesMarketingOwnProductsFormData } from "@/sharedinterfaces/pesticides/marketing/own-products-non-AP/nonApPesticidesMarketingOwnProductsFormData.interface";
import { ApPesticideMarketingOwnProductsApplication } from "@/sharedinterfaces/pesticides/marketing/own-products-AP/ApPesticideMarketingOwnProductsApplication.interface";
import { NonApPesticidesMarketingOwnProductsApplication } from "@/sharedinterfaces/pesticides/marketing/own-products-non-AP/nonApPesticidesMarketingOwnProductsApplication.interface";
import DynamicArrayInput from "@/components/shared/dynamic-array-input";
import { AddressComponents } from "@/components/addressFields";
import { PesticideCoMarketingApplication } from "@/sharedinterfaces/pesticides/marketing/co-marketing/PesticideCoMarketingApplication.interface";
import { PesticideCoMarketingFormData } from "@/sharedinterfaces/pesticides/marketing/co-marketing/PesticideCoMarketingFormData.interface";
import DocumentPreview from "./DownloadDocumentPreview";
import { PesticideMarketingByOthersFormData } from "@/sharedinterfaces/pesticides/marketing/own-products-marketing-by-others/PesticideMarketingByOthersFormData.interface";
import { PesticideMarketingByOthersApplication } from "@/sharedinterfaces/pesticides/marketing/own-products-marketing-by-others/PesticideMarketingByOthersApplication.interface";
import { Address } from "@/sharedinterfaces/address/address.interface";

export function PesticidesMarketingStepSix({
  onNext,
  applicationData,
  onPrevious,
}: {
  onNext: (
    data:
      | Partial<PesticideCoMarketingFormData>
      | Partial<ApPesticideMarketingOwnProductsFormData>
      | Partial<NonApPesticidesMarketingOwnProductsFormData>
      | Partial<PesticideMarketingByOthersFormData>
  ) => void;
  selectedType?: string;
  applicationData?:
    | PesticideCoMarketingApplication
    | ApPesticideMarketingOwnProductsApplication
    | NonApPesticidesMarketingOwnProductsApplication
    | PesticideMarketingByOthersApplication;
  onPrevious: () => void;
}) {
  
  const form = useForm({
    resolver: zodResolver(pesticidesMarketingStepFiveSchema),
    mode: "all",
  });

  const {
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isValid },
  } = form;

  useEffect(() => {
    if (applicationData?.formData?.saleAddress) {
      reset({
        saleAddress: applicationData.formData?.saleAddress || [] as Address[],
      });
    }
  }, [applicationData, reset]);

  const onSubmit = async (
    data:
      | Partial<PesticideCoMarketingFormData>
      | Partial<ApPesticideMarketingOwnProductsFormData>
      | Partial<NonApPesticidesMarketingOwnProductsFormData>
      | Partial<PesticideMarketingByOthersFormData>
  ) => {
    onNext(data);
  };

  const SaleAddresses = watch("saleAddress") || [];

  const lastSaleIndex = SaleAddresses.length - 1;
  const lastSaleEntry = SaleAddresses[lastSaleIndex] || {};
  const isLastSaleEntryValid =
    lastSaleEntry.doorNo?.trim() &&
    lastSaleEntry.location?.trim() &&
    lastSaleEntry.vtc?.trim() &&
    lastSaleEntry.mmc?.trim() &&
    lastSaleEntry.subDivision?.trim() &&
    lastSaleEntry.district?.trim() &&
    lastSaleEntry.pinCode?.length === 6;  
    
  return (
    <div>
      <FormProvider {...form}>
        <form onSubmit={handleSubmit(onSubmit)}>
          <h3 className="text-2xl font-semibold text-[#0B5F72]">
            Sale Point / Stock Point Address Details in AP
            <span className="text-olms-secondary-red">*</span>
          </h3>
          <div className="bg-white border-2 border-[#C1C1C1] rounded-[8px] mt-6 mb-6 p-6">
            <DynamicArrayInput
              form={form}
              name="saleAddress"
              defaultValue={{
                doorNo: "",
                location: "",
                vtc: "",
                mmc: "",
                subDivision: "",
                district: "",
                pinCode: "",
              }}
              addButton={<span className="text-white">+ Add Address</span>}
              title="Sale Point address"
              disable={!isLastSaleEntryValid}
            >
              {(index: number) => (
                <div className="border-2 border-[#C1C1C1] rounded-lg p-6 w-full bg-[#F4F4F4] mt-4">
                  <Text className="font-semibold text-md text-black text-left mb-4">
                    Sale address {index + 1}
                  </Text>
                  <AddressComponents
                  control={control}
                    namePrefix={`saleAddress.${index}`}
                    isGeolocation={false}
                  />
                </div>
              )}
            </DynamicArrayInput>
          </div>
          <Text className="text-xl font-semibold text-[#0B5F72] mt-6 mb-6">
            Must download document(s)
            <span className="text-olms-secondary-red">*</span>
          </Text>
          <Text className="text-md   text-olms-secondary-red mt-6 mb-6">
            CHECK THE DETAILS, DOWNLOAD, AND SCAN ON COMPANY LETTER HEAD WITH RESPECTIVE SIGNATURE AND SEAL, AND UPLOAD IT IN THE STEP 6.
          </Text>
          <div className="mt-6">
              <DocumentPreview/>
          </div>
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
      <div>
      </div>
    </div>
  );
}
