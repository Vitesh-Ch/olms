"use-client";
import React, { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, FormProvider } from "react-hook-form";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { OlmsFormInput } from "@/components/olmsInputField";
import { OlmsDropdownField } from "@/components/olmsDropdownSearch";
import { Text } from "@/components/ui/typography";
import { AddressComponents } from "@/components/addressFields";
import { Button } from "@/components/ui/button";
import {
  IDtypes,
  PesticidesFirmTypes,
} from "@/components/utils/dropdown-options";
import { Checkbox } from "@/components/ui/checkbox";
import { FirmType } from "@/sharedutilities/enum/firmType";
import { IdType } from "@/sharedutilities/enum/idType";
import { Address } from "@/sharedinterfaces/address/address.interface";
import { pesticidesStepTwoSchema } from "@/sharedvalidation/pesticides-schemas";
import { OlmsDocsUpload } from "@/components/olmsDocUpload";
import { useFileHandlers } from "@/components/utils/file-handlers";
import {
  Document,
  Upload,
} from "@/sharedinterfaces/document/document.interface";
import { PesticidesManufactureFirmDetails } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesManfactureFirmDetails.interface";
import { useParams } from "next/navigation";
import { PesticidesBothFormData } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesBothFormData.interface";
import { PesticidesBothApplication } from "@/sharedinterfaces/pesticides/manufacturing/pesticdesBothApplication.interface";
import { PesticidesTechnicalFormData } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesTechnicalFormData.interface";
import { PesticidesTechnicalApplication } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesTechnicalApplication.interface";
import { CIBRCDetailsForm } from "../manufacturing/CIBRCDetailsForm";
import { CibrcDetails } from "@/sharedinterfaces/pesticides/cibrcDeatils.interface";
import { PesticidesFormulationsFormData } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesFormulationsFormData.interface";
import { PesticidesLeaveLicenseFormData } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesLeaveLicenseFormData.interface";
import { PesticidesLeaveLicenseApplcation } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesLeaveLicenseApplcation.interface";
import { PesticidesFormulationsApplication } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesFormulationsApplication.interface";
import { BioPesticidesFormData } from "@/sharedinterfaces/pesticides/bioPesticides/bioPesticidesFormData.interface";
import { BioPesticidesApplication } from "@/sharedinterfaces/pesticides/bioPesticides/bioPesticidesApplication.interface";

export function PesticidesStepTwo({
  onNext,
  onPrevious,
  applicationData,
}: {
  onNext: (
    data:
      | Partial<PesticidesBothFormData>
      | Partial<PesticidesTechnicalFormData>
      | Partial<PesticidesFormulationsFormData>
      | Partial<PesticidesLeaveLicenseFormData>
      | Partial<BioPesticidesFormData>
  ) => void;
  onPrevious: () => void;
  applicationData?:
    | PesticidesBothApplication
    | PesticidesTechnicalApplication
    | PesticidesFormulationsApplication
    | PesticidesLeaveLicenseApplcation
    | BioPesticidesApplication;
}) {
  const form = useForm({
    resolver: zodResolver(pesticidesStepTwoSchema),
    mode: "all",
    defaultValues: {
      firmDetails: {
        firmName: "",
        firmType: "" as FirmType,
        idType: "" as IdType,
        idNumber: "",
        // uploadDocs: {} as Document,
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
      storageAddress: {
        doorNo: "",
        location: "",
        vtc: "",
        mmc: "",
        district: "",
        subDivision: "",
        pinCode: "",
        coordinates: "",
      },
      cibrcDetails: [] as CibrcDetails[],
    },
  });

  const { control, handleSubmit, getValues, reset, watch, setValue } = form;
  const { id } = useParams<{ id: string }>();
  const [sameAsManufacturing, setSameAsManufacturing] = useState(false);
  const manufacturingAddress = watch("manufacturingAddress");
  const areAddressesEqual = (addr1: Address, addr2: Address): boolean => {
    return (
      addr1.doorNo === addr2.doorNo &&
      addr1.location === addr2.location &&
      addr1.vtc === addr2.vtc &&
      addr1.mmc === addr2.mmc &&
      addr1.district === addr2.district &&
      addr1.pinCode === addr2.pinCode &&
      addr1.coordinates === addr2.coordinates
    );
  };

  useEffect(() => {
    if (applicationData && applicationData.formData) {
      const manufacturing: Address = {
        doorNo: applicationData.formData.manufacturingAddress?.doorNo || "",
        location: applicationData.formData.manufacturingAddress?.location || "",
        subDivision:
          applicationData.formData.manufacturingAddress?.subDivision || "",
        vtc: applicationData.formData.manufacturingAddress?.vtc || "",
        mmc: applicationData.formData.manufacturingAddress?.mmc || "",
        district: applicationData.formData.manufacturingAddress?.district || "",
        pinCode: applicationData.formData.manufacturingAddress?.pinCode || "",
        coordinates:
          applicationData.formData.manufacturingAddress?.coordinates || "",
      };
      const storage: Address = {
        doorNo: applicationData.formData.storageAddress?.doorNo || "",
        location: applicationData.formData.storageAddress?.location || "",
        vtc: applicationData.formData.storageAddress?.vtc || "",
        mmc: applicationData.formData.storageAddress?.mmc || "",
        district: applicationData.formData.storageAddress?.district || "",
        pinCode: applicationData.formData.storageAddress?.pinCode || "",
        coordinates: applicationData.formData.storageAddress?.coordinates || "",
      };

      reset({
        firmDetails: {
          firmName: applicationData.formData.firmDetails?.firmName || "",
          firmType: applicationData.formData.firmDetails?.firmType || "",
          idType:
            applicationData.formData.firmDetails?.idType || ("" as IdType),
          idNumber: applicationData.formData.firmDetails?.idNumber || "",
          // uploadDocs:
          //   applicationData.formData.firmDetails?.uploadDocs ||
          //   ({} as Document),
        },
        manufacturingAddress: manufacturing,
        storageAddress: storage,
        cibrcDetails:
          applicationData?.formData?.cibrcDetails || ([] as CibrcDetails[]),
      });

      const isComplete: boolean = isManufacturingAddressComplete(manufacturing);
      const isSame: boolean = areAddressesEqual(manufacturing, storage);
      setSameAsManufacturing(isComplete && isSame);
    }
  }, [applicationData, reset]);

  useEffect(() => {
    if (
      sameAsManufacturing &&
      isManufacturingAddressComplete(manufacturingAddress)
    ) {
      setValue("storageAddress", manufacturingAddress, {
        shouldValidate: true,
      });
    }
  }, [sameAsManufacturing, manufacturingAddress, setValue]);

  const [prevSameAsManufacturing, setPrevSameAsManufacturing] =
    useState(sameAsManufacturing);
  useEffect(() => {
    if (prevSameAsManufacturing && !sameAsManufacturing) {
      setValue(
        "storageAddress",
        {
          doorNo: "",
          location: "",
          vtc: "",
          mmc: "",
          district: "",
          subDivision: "",
          pinCode: "",
          coordinates: "",
        },
        { shouldValidate: true }
      );
    }
    setPrevSameAsManufacturing(sameAsManufacturing);
  }, [sameAsManufacturing, setValue]);

  const onerror = (errors: any) => {
    console.log(errors);
  };

  const onSubmit = (
    data:
      | Partial<PesticidesBothFormData>
      | Partial<PesticidesTechnicalFormData>
      | Partial<PesticidesLeaveLicenseFormData>
      | Partial<BioPesticidesFormData>
      | Partial<PesticidesFormulationsFormData>
  ) => {
    onNext(data);
  };

  const isManufacturingAddressComplete = (
    addr: Address = getValues("manufacturingAddress") as Address
  ): boolean => {
    return (
      !!addr?.doorNo?.trim() &&
      !!addr?.location?.trim() &&
      !!addr?.subDivision?.trim() &&
      !!addr?.vtc?.trim() &&
      !!addr?.mmc?.trim() &&
      !!addr?.district?.trim() &&
      !!addr?.pinCode?.trim() &&
      !!addr?.coordinates?.trim()
    );
  };

  const { handleFileUpload, handleFileRemove } = useFileHandlers();

  // const handleFileUploadWrapper = async (
  //   files: Upload,
  //   fieldName: keyof PesticidesManufactureFirmDetails
  // ) => {
  //   const uploadedDoc = await handleFileUpload(files, fieldName, id);
  //   if (uploadedDoc) {
  //     form.clearErrors("firmDetails.uploadDocs");
  //     form.setValue(`firmDetails.uploadDocs`, uploadedDoc);
  //   }
  // };

  // const handleRemoveWrapper = async (
  //   docUrl: string,
  //   fieldName: keyof PesticidesManufactureFirmDetails
  // ) => {
  //   await handleFileRemove(
  //     form,
  //     `firmDetails.uploadDocs`,
  //     docUrl,
  //     id,
  //     applicationData
  //   );
  //   form.setValue(`firmDetails.uploadDocs`, {} as Document);
  // };

  return (
    <FormProvider {...form}>
      <form onSubmit={handleSubmit(onSubmit, onerror)} className="mt-6 mb-12">
        <Text className="text-olms-primary-dark-blue text-2xl font-semibold">
          Firm Details <span className="text-olms-secondary-red">*</span>
        </Text>
        <div className="grid grid-cols-3 gap-x-12 gap-y-7 mt-6">
          <OlmsFormInput
            control={control}
            name="firmDetails.firmName"
            label="Firm Name"
            placeholder="Name of the firm"
          />
          <OlmsDropdownField
            control={control}
            name="firmDetails.firmType"
            label="Firm Type"
            items={PesticidesFirmTypes}
            placeholder="Select firm type"
          />
          <OlmsDropdownField
            control={control}
            name="firmDetails.idType"
            label="ID Type"
            items={IDtypes}
            placeholder="ID Type"
          />
          <OlmsFormInput
            control={control}
            name="firmDetails.idNumber"
            label="ID No"
            placeholder="ID No"
          />
        </div>
        {/* <div className="grid gap-x-12 mt-5">
          <OlmsDocsUpload
            control={control}
            isPDFAllowed={true}
            name="firmDetails.uploadDocs"
            label="uploadDocs"
            onFileUpload={(files: Upload) => {
              handleFileUploadWrapper(files, "uploadDocs");
            }}
            onRemove={(doc: string) => handleRemoveWrapper(doc, "uploadDocs")}
            subLabel="Upload Copy of SSI/MSME/Certificate Of Incorporation (COC) / Memorandum of Articles of Association (MoA)/Partneship Deed / Resolution of the Board of Directors or Partners by authorizing a person to represent on behalf of the firm with complete address"
          />
        </div> */}
        <Text className="text-olms-primary-dark-blue text-2xl font-semibold mt-7">
          Place of Manufacturing Address{" "}
          <span className="text-olms-secondary-red">*</span>
        </Text>
        <div className="mb-16 mt-8 w-full">
          <AddressComponents
            control={control}
            namePrefix="manufacturingAddress"
            isGeolocation={true}
          />
        </div>

        <Text className="text-olms-primary-dark-blue text-2xl font-semibold mt-7">
          Place of Insecticides Storage Address{" "}
          <span className="text-olms-secondary-red">*</span>
        </Text>
        <div className="mt-4 flex items-center space-x-2">
          <Checkbox
            id="sameAsManufacturing"
            checked={sameAsManufacturing}
            className="h-5 w-5"
            onCheckedChange={(checked) =>
              setSameAsManufacturing(checked === true)
            }
            disabled={!isManufacturingAddressComplete()}
          />
          <Text className="text-sm font-semibold text-olms-primary-dark-blue">
            Same as Manufacturing Address
          </Text>
        </div>
        <div className="mb-16 mt-8 w-full">
          <AddressComponents
            control={control}
            namePrefix="storageAddress"
            isGeolocation={true}
          />
        </div>

        <Text className="text-xl font-semibold text-[#0B5F72] mt-6 mb-6">
          CIB & RC details <span className="text-olms-secondary-red">*</span>
        </Text>

        <CIBRCDetailsForm form={form} namePrefix="cibrcDetails" />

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
