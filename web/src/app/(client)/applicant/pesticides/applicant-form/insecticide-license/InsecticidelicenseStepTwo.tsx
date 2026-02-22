import AddressComponents from "@/components/addressFields";
import { OlmsDropdownField } from "@/components/olmsDropdownSearch";
import { OlmsFormInput } from "@/components/olmsInputField";
import { OlmsYesOrNoField } from "@/components/olmsYesOrNoField";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/typography";
import {
  InsecticidesFirmTypes,
  Retailertypes,
} from "@/components/utils/dropdown-options";
import { Address } from "@/sharedinterfaces/address/address.interface";
import { InsecticideApplication } from "@/sharedinterfaces/pesticides/insecticide/insecticideApplication.interface";
import { InsecticideFormData } from "@/sharedinterfaces/pesticides/insecticide/insecticideFormData.interface";
import {
  insecticideFirmSchema,
  stockedAddressSchema,
} from "@/sharedvalidation/pesticides-schemas";
import { addressValidation } from "@/sharedvalidation/validation-schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { z } from "zod";
import { OlmsRadioField } from "@/components/OlmsRadioField";
import OlmsAadhaarField from '@/components/aadhaarNumberField';
import { encryptAadhaar } from "@/sharedutilities/crypto/aadhaarCrypto";

export function InsecticidelicenseStepTwo({
  onNext,
  onPrevious,
  applicationData,
}: {
  onNext: (data: Partial<InsecticideFormData>) => void;
  onPrevious: () => void;
  applicationData: InsecticideApplication;
}) {
  const validationSchema = z.object({
    insecticideFirmDetails: insecticideFirmSchema,
    stockedAddress: stockedAddressSchema,
  });

  const form = useForm({
    resolver: zodResolver(validationSchema),
    mode: "all",
  });

const onSubmit = (data: Partial<InsecticideFormData>) => {
  const firmDetails = data?.insecticideFirmDetails;
  
  if (firmDetails?.concernAdharNumber) {
    firmDetails.concernAdharNumber = encryptAadhaar(firmDetails.concernAdharNumber) ?? '';
  }

  onNext(data);
};

  const handlePrevious = () => {
    onPrevious();
  };

  const onerror = (error: any) => {
    console.log(error, "errors");
  };
  const { handleSubmit, control, reset } = form;

  useEffect(() => {
    if (applicationData) {
      reset({
        insecticideFirmDetails: {
          firmName:
            applicationData.formData?.insecticideFirmDetails?.firmName || "",
          concernName:
            applicationData.formData?.insecticideFirmDetails?.concernName || "",
          dealerType:
            applicationData.formData?.insecticideFirmDetails?.dealerType || "",
          concernAdharNumber:
            applicationData.formData?.insecticideFirmDetails
              ?.concernAdharNumber || "",
          address:
            applicationData.formData?.insecticideFirmDetails?.address ??
            ({
              doorNo: "",
              location: "",
              vtc: "",
              mmc: "",
              district: "",
              pinCode: "",
            } as Address),
        },
        stockedAddress: {
          ...applicationData.formData?.stockedAddress,
          address: applicationData.formData?.stockedAddress?.address ?? {
            doorNo: "",
            location: "",
            vtc: "",
            mmc: "",
            district: "",
            pinCode: "",
          },
          isAddressInResidentialArea:
            applicationData.formData?.stockedAddress
              ?.isAddressInResidentialArea,
          isFoodArticalsStored:
            applicationData.formData?.stockedAddress?.isFoodArticalsStored,
        },
      });
    }
  }, [applicationData, reset]);

  return (
    <div>
      <FormProvider {...form}>
        <div>
          <h3 className="mb-7 text-2xl font-semibold text-olms-primary-dark-blue">
            Firm (Ownership) details
            <span className="text-olms-secondary-red">*</span>
          </h3>
        </div>
        <form onSubmit={handleSubmit(onSubmit, onerror)}>
          <div className="grid grid-cols-3 gap-x-11 gap-y-7">
            <OlmsFormInput
              control={control}
              name="insecticideFirmDetails.firmName"
              label="Name of the firm"
              placeholder="Enter Firm Name"
            />
            <OlmsFormInput
              control={control}
              name="insecticideFirmDetails.concernName"
              label="Name of the concerned"
              placeholder="Name of the concerned"
            />
            <OlmsDropdownField
              control={control}
              name="insecticideFirmDetails.dealerType"
              label="Ownership Type"
              items={InsecticidesFirmTypes}
              placeholder="Enter Ownership Type"
            />
            <OlmsAadhaarField form={form} name="insecticideFirmDetails.concernAdharNumber" label ="Aadhaar number of the concerned" />
          </div>
          <div>
            <h3 className="my-5 text-2xl font-semibold text-olms-primary-dark-blue">
              Address of concerned
              <span className="text-olms-secondary-red">*</span>
            </h3>

            <div>
              <AddressComponents
                namePrefix={`insecticideFirmDetails.address`}
                control={control}
              />
            </div>
          </div>

          <div>
            <h3 className="my-5 text-2xl font-semibold text-olms-primary-dark-blue">
              Firm address
              <span className="text-olms-secondary-red">*</span>
            </h3>

            <div>
              <AddressComponents
                control={control}
                namePrefix={`stockedAddress.address`}
              />

              <Text className="text-md font-semibold text-olms-primary-black mt-4 mb-4">
                Whether any of above premises is situated in residential area{" "}
                <span className="text-olms-secondary-red">*</span>
              </Text>

              <OlmsRadioField
                control={form.control}
                name={`stockedAddress.isAddressInResidentialArea`}
                options={[
                  { label: "Yes", value: true },
                  { label: "No", value: false },
                ]}
              />
              <Text className="text-md font-semibold text-olms-primary-black mt-4 mb-4">
                Whether food articles are also stored in any of the above
                premises <span className="text-olms-secondary-red">*</span>
              </Text>

              <OlmsRadioField
                control={form.control}
                name={`stockedAddress.isFoodArticalsStored`}
                options={[
                  { label: "Yes", value: true },
                  { label: "No", value: false },
                ]}
              />
            </div>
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
