"use-client";
import React, { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, FormProvider } from "react-hook-form";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { OlmsFormInput } from "@/components/olmsInputField";
import { OlmsDropdownField } from "@/components/olmsDropdownSearch";
import { Text } from "@/components/ui/typography";
import { AddressComponents } from "@/components/addressFields";
import { Button } from "@/components/ui/button";
import { PesticidesFirmTypes } from "@/components/utils/dropdown-options";
import { pcoStepTwoValidationSchema } from "@/sharedvalidation/pesticides-schemas";
import { OlmsDocsUpload } from "@/components/olmsDocUpload";
import { useParams } from "next/navigation";
import { PesticidesFumigationFormData } from "@/sharedinterfaces/pesticides/Fumigation/PesticidesFumigationFormData";
import { PesticidesFumigationApplication } from "@/sharedinterfaces/pesticides/Fumigation/PesticidesFumigationApplication";
import { OperatorTrainingDetailsForm } from "./OperatorTrainingDetailsForm";
import { OperatorTrainingDetails } from "@/sharedinterfaces/pesticides/Fumigation/OperatorTrainingDetails";
import { FirmStatus } from "@/sharedinterfaces/pesticides/Fumigation/FumigationFirmDetails";
import { useSession } from "next-auth/react";
import { useLoading } from "@/hooks/use-loading";
import { useApiErrorHandler } from "@/components/utils/error-handles";
import { useFileHandlers } from "@/components/utils/file-handlers";
import {
  Document,
  Upload,
} from "@/sharedinterfaces/document/document.interface";

export function PcoStepTwo({
  onNext,
  onPrevious,
  applicationData,
}: {
  onNext: (data: Partial<PesticidesFumigationFormData>) => void;
  onPrevious: () => void;
  applicationData?: PesticidesFumigationApplication;
}) {
  const form = useForm({
    resolver: zodResolver(pcoStepTwoValidationSchema),
    mode: "all",
    defaultValues: {
      fumigationFirmDetails: {
        firmName: "",
        firmStatus: "" as FirmStatus,
      },
      premisesAddress: {
        doorNo: "",
        location: "",
        vtc: "",
        mmc: "",
        district: "",
        subDivision: "",
        pinCode: "",
        coordinates: "",
      },
      premisesDoc: {} as Document,
      operatorTrainingDetails: [] as OperatorTrainingDetails[],
    },
  });

  const {
    control,
    handleSubmit,
    reset,
  } = form;
  const { id } = useParams<{ id: string }>();

  useEffect(() => {
    if (applicationData && applicationData.formData) {
      const operatorTrainingDetails = Array.isArray(
        applicationData.formData?.operatorTrainingDetails
      )
        ? applicationData.formData.operatorTrainingDetails
        : [];

      reset({
        fumigationFirmDetails: {
          firmName:
            applicationData.formData?.fumigationFirmDetails?.firmName || "",
          firmStatus:
            applicationData.formData?.fumigationFirmDetails?.firmStatus || "",
        },
        premisesAddress: {
          doorNo: applicationData.formData?.premisesAddress?.doorNo || "",
          location: applicationData.formData?.premisesAddress?.location || "",
          vtc: applicationData.formData?.premisesAddress?.vtc || "",
          mmc: applicationData.formData?.premisesAddress?.mmc || "",
          district: applicationData.formData?.premisesAddress?.district || "",
          subDivision:
            applicationData.formData?.premisesAddress?.subDivision || "",
          pinCode: applicationData.formData?.premisesAddress?.pinCode || "",
        },
        premisesDoc: applicationData.formData?.premisesDoc || ({} as Document),
        operatorTrainingDetails: operatorTrainingDetails,
      });
    }
  }, [applicationData, reset]);

  const onSubmit = (data: Partial<PesticidesFumigationFormData>) => {
    onNext(data);
  };

  const onError = (errors: any) => {
    console.log("Validation errors:", errors);
  };

  const { handleFileUpload, handleFileRemove } = useFileHandlers();

  const handleFileUploadWrapper = async (files: Upload) => {
    const uploadedDoc = await handleFileUpload(files, "premisesDoc", id);
    if (uploadedDoc) {
      form.clearErrors("premisesDoc");
      form.setValue("premisesDoc", uploadedDoc);
      form.trigger("premisesDoc"); // Trigger validation
    }
  };

  const handleRemoveWrapper = async (docUrl: string) => {
    await handleFileRemove(form, "premisesDoc", docUrl, id, applicationData);
    form.setValue("premisesDoc", {} as Document);
    form.trigger("premisesDoc"); // Trigger validation
  };

  return (
    <FormProvider {...form}>
      <form onSubmit={handleSubmit(onSubmit, onError)} className="mt-6 mb-12">
        <Text className="text-olms-primary-dark-blue text-2xl font-semibold">
          Firm Details <span className="text-olms-secondary-red">*</span>
        </Text>
        <div className="grid grid-cols-3 gap-x-12 gap-y-7 mt-6">
          <OlmsFormInput
            control={control}
            name="fumigationFirmDetails.firmName"
            label="Firm Name"
            placeholder="Name of the firm"
          />
          <OlmsDropdownField
            control={control}
            name="fumigationFirmDetails.firmStatus"
            label="Firm Status"
            items={PesticidesFirmTypes}
            placeholder="Select firm Status"
          />
        </div>

        <Text className="text-olms-primary-dark-blue text-2xl font-semibold mt-7">
          Completed address of the premises where the Insecticides shall be
          stored/stocked/issued for use in case of Commercial Pest Control
          Operations - Fumigation
          <span className="text-olms-secondary-red">*</span>
        </Text>
        <div className="mb-16 mt-8 w-full">
          <AddressComponents
            control={control}
            namePrefix="premisesAddress"
            isGeolocation={false}
          />
        </div>

        <div className="grid gap-x-12 mt-5">
          <OlmsDocsUpload
            control={control}
            isPDFAllowed={true}
            name="premisesDoc"
            label="premisesDoc"
            onFileUpload={handleFileUploadWrapper}
            onRemove={handleRemoveWrapper}
            subLabel="Upload the Copy of the store room plan & route map of the unit premises"
          />
        </div>

        <Text className="text-xl font-semibold text-[#0B5F72] mt-6 mb-6">
          Operator Training details{" "}
          <span className="text-olms-secondary-red">*</span>
        </Text>

        <OperatorTrainingDetailsForm
          form={form}
          applicationData={applicationData}
          namePrefix="operatorTrainingDetails"
        />

        <div className="flex justify-between mb-52 items-center">
          <Button
            type="button"
            onClick={onPrevious}
            className="w-48 h-14 mt-7 mr-5 text-olms-primary-green bg-olms-primary-white text-xl py-5 px-4 rounded-md hover:opacity-90 focus:outline-none border-2 border-olms-primary-green flex justify-between items-center"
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
