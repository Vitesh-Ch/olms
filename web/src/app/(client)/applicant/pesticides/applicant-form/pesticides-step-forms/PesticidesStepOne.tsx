"use-client";
import { AddressComponents } from "@/components/addressFields";
import { OlmsDocsUpload } from "@/components/olmsDocUpload";
import { OlmsFormInput } from "@/components/olmsInputField";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/typography";
import { useFileHandlers } from "@/components/utils/file-handlers";
import { Applicant } from "@/sharedinterfaces/applicant/Applicant.interface";
import { BioPesticidesCheckList } from "@/sharedinterfaces/checkList/pestcides/bioPesticides/BioPesticidesCheckList";
import { ManufactureLicenseSeqList } from "@/sharedinterfaces/checkList/pestcides/manufacture/newManufactureCheckList";
import nocCheckList from "@/sharedinterfaces/checkList/pestcides/manufacture/nocCheckList";
import { CoMarketingDocList } from "@/sharedinterfaces/checkList/pestcides/marketing/coMarketingList";
import { NewMarketingOtherThanAPDocList } from "@/sharedinterfaces/checkList/pestcides/marketing/newMarketingOtherThanAPList";
import { NewMarketingOwnAPDocList } from "@/sharedinterfaces/checkList/pestcides/marketing/newMarketingOwnAPList";
import { Upload } from "@/sharedinterfaces/document/document.interface";
import { BioPesticidesApplication } from "@/sharedinterfaces/pesticides/bioPesticides/bioPesticidesApplication.interface";
import { BioPesticidesFormData } from "@/sharedinterfaces/pesticides/bioPesticides/bioPesticidesFormData.interface";
import { PesticidesFumigationApplication } from "@/sharedinterfaces/pesticides/Fumigation/PesticidesFumigationApplication";
import { PesticidesFumigationFormData } from "@/sharedinterfaces/pesticides/Fumigation/PesticidesFumigationFormData";
import { PesticidesBothApplication } from "@/sharedinterfaces/pesticides/manufacturing/pesticdesBothApplication.interface";
import { PesticidesBothFormData } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesBothFormData.interface";
import { PesticidesFormulationsApplication } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesFormulationsApplication.interface";
import { PesticidesFormulationsFormData } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesFormulationsFormData.interface";
import { PesticidesLeaveLicenseApplcation } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesLeaveLicenseApplcation.interface";
import { PesticidesLeaveLicenseFormData } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesLeaveLicenseFormData.interface";
import { PesticidesNocFormBApplication } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesNocFormBApplication.interface";
import { PesticidesNocFormBFormData } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesNocFormBFormData.interface";
import { PesticidesTechnicalApplication } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesTechnicalApplication.interface";
import { PesticidesTechnicalFormData } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesTechnicalFormData.interface";
import { PesticideCoMarketingApplication } from "@/sharedinterfaces/pesticides/marketing/co-marketing/PesticideCoMarketingApplication.interface";
import { PesticideCoMarketingFormData } from "@/sharedinterfaces/pesticides/marketing/co-marketing/PesticideCoMarketingFormData.interface";
import { ApPesticideMarketingOwnProductsApplication } from "@/sharedinterfaces/pesticides/marketing/own-products-AP/ApPesticideMarketingOwnProductsApplication.interface";
import { ApPesticideMarketingOwnProductsFormData } from "@/sharedinterfaces/pesticides/marketing/own-products-AP/ApPesticideMarketingOwnProductsFormData.interface";
import { PesticideMarketingByOthersApplication } from "@/sharedinterfaces/pesticides/marketing/own-products-marketing-by-others/PesticideMarketingByOthersApplication.interface";
import { PesticideMarketingByOthersFormData } from "@/sharedinterfaces/pesticides/marketing/own-products-marketing-by-others/PesticideMarketingByOthersFormData.interface";
import { NonApPesticidesMarketingOwnProductsApplication } from "@/sharedinterfaces/pesticides/marketing/own-products-non-AP/nonApPesticidesMarketingOwnProductsApplication.interface";
import { NonApPesticidesMarketingOwnProductsFormData } from "@/sharedinterfaces/pesticides/marketing/own-products-non-AP/nonApPesticidesMarketingOwnProductsFormData.interface";
import { InsecticideApplication } from "@/sharedinterfaces/pesticides/insecticide/insecticideApplication.interface";
import { InsecticideFormData } from "@/sharedinterfaces/pesticides/insecticide/insecticideFormData.interface";
import {
  pesticidesStepOnePcoSchema,
  pesticidesStepOneSchema,
  pesticidesStepOneSchemaWithoutAlternateNumber,
  pesticidesStepOneSchemaWithoutCompanyName,
} from "@/sharedvalidation/pesticides-schemas";
import { zodResolver } from "@hookform/resolvers/zod";
import { ChevronRight } from "lucide-react";
import { useSession } from "next-auth/react";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import Checklist from "../../../seeds/applicant-form/step-forms/checkList";
import { pcoDocList } from "@/sharedinterfaces/checkList/pestcides/pco/pcoList";
import { NonFumigationFormData } from "@/sharedinterfaces/pesticides/commericalNonFumigation/nonFumigationFormData.interface";
import { NonFumigationApplication } from "@/sharedinterfaces/pesticides/commericalNonFumigation/nonFumigationApplication.interface";
import { insecticideRequiredFinalDocsList } from "@/sharedinterfaces/checkList/pestcides/insecticide/InsecticideRequiredDocs";
import { NonFumigationLicenseChecklist } from "@/sharedinterfaces/checkList/pestcides/nonFumigation/NonFumigationLicenseChecklist";
import OlmsAadhaarField from "@/components/aadhaarNumberField";
import { encryptAadhaar } from "@/sharedutilities/crypto/aadhaarCrypto";
import { OlmsRadioField } from "@/components/OlmsRadioField";
import { leaveLicenseCheckList } from "@/sharedinterfaces/checkList/pestcides/manufacture/leaveLicenseCheckList";

interface License {
  id: string;
  text: string;
  key: string;
}
export function PesticidesStepOne({
  onNext,
  applicationData,
  selectedType,
  subCategory,
}: {
  onNext: (
    data: Partial<
      | PesticidesTechnicalFormData
      | PesticidesFormulationsFormData
      | PesticidesBothFormData
      | ApPesticideMarketingOwnProductsFormData
      | PesticideCoMarketingFormData
      | NonApPesticidesMarketingOwnProductsFormData
      | PesticidesNocFormBFormData
      | PesticidesLeaveLicenseFormData
      | PesticideMarketingByOthersFormData
      | BioPesticidesFormData
      | PesticidesFumigationFormData
      | NonFumigationFormData
      | InsecticideFormData
    >
  ) => void;
  selectedType: string;
  subCategory: string;
  applicationData?:
    | PesticideMarketingByOthersApplication
    | PesticidesTechnicalApplication
    | PesticidesFormulationsApplication
    | PesticidesBothApplication
    | ApPesticideMarketingOwnProductsApplication
    | PesticideCoMarketingApplication
    | NonApPesticidesMarketingOwnProductsApplication
    | PesticidesLeaveLicenseApplcation
    | PesticidesNocFormBApplication
    | BioPesticidesApplication
    | PesticidesFumigationApplication
    | NonFumigationApplication
    | InsecticideApplication;
}) {
  const selectedSchema =
    selectedType === "manufacturing" || selectedType === "bio-pesticides"
      ? pesticidesStepOneSchemaWithoutAlternateNumber
      : selectedType === "insecticide" || selectedType === "nonFumigation"
        ? pesticidesStepOneSchemaWithoutCompanyName
        : selectedType === "pco"
          ? pesticidesStepOnePcoSchema
          : pesticidesStepOneSchema;

  const form = useForm({
    resolver: zodResolver(selectedSchema),
    mode: "all",
  });

  const { control, handleSubmit, reset } = form;

  useEffect(() => {
    if (applicationData) {
      reset({
        applicantDetails: {
          fullName: applicationData.formData?.applicantDetails?.fullName || "",
          fatherName:
            applicationData.formData?.applicantDetails?.fatherName || "",
          age: applicationData.formData?.applicantDetails?.age || undefined,
          mobileNumber:
            applicationData.formData?.applicantDetails?.mobileNumber || "",
          alternateMobileNumber:
            applicationData.formData?.applicantDetails?.alternateMobileNumber ||
            "",
          aadharNumber:
            applicationData.formData?.applicantDetails?.aadharNumber || "",
          companyName:
            applicationData.formData?.applicantDetails?.companyName || "",
          gstNumber:
            applicationData.formData?.applicantDetails?.gstNumber || "",
          landLineNumber:
            applicationData.formData?.applicantDetails?.landLineNumber || "",
          panNumber:
            applicationData.formData?.applicantDetails?.panNumber || "",
          emailID: applicationData.formData?.applicantDetails?.emailID || "",
          photo: applicationData.formData?.applicantDetails?.photo || undefined,
          signature:
            applicationData.formData?.applicantDetails?.signature || undefined,
          addressProof:
            applicationData.formData?.applicantDetails?.addressProof ||
            undefined,
        },
        applicantAddress: {
          doorNo: applicationData.formData?.applicantAddress?.doorNo || "",
          location: applicationData.formData?.applicantAddress?.location || "",
          vtc: applicationData.formData?.applicantAddress?.vtc || "",
          mmc: applicationData.formData?.applicantAddress?.mmc || "",
          district: applicationData.formData?.applicantAddress?.district || "",
          subDivision:
            applicationData.formData?.applicantAddress?.subDivision || "",
          pinCode: applicationData.formData?.applicantAddress?.pinCode || "",
          state: applicationData.formData?.applicantAddress?.isOutsideAp
            ? applicationData.formData?.applicantAddress?.state || ""
            : "Andhra Pradesh",
          isOutsideAp: applicationData.formData?.applicantAddress?.isOutsideAp || false,
        },
      });
    }
  }, [applicationData, reset]);

  const onSubmit = async (
    data: Partial<
      | PesticidesTechnicalFormData
      | PesticidesFormulationsFormData
      | PesticidesBothFormData
      | ApPesticideMarketingOwnProductsFormData
      | PesticideCoMarketingFormData
      | NonApPesticidesMarketingOwnProductsFormData
      | PesticidesNocFormBFormData
      | PesticidesLeaveLicenseFormData
      | PesticideMarketingByOthersFormData
      | PesticidesFumigationFormData
      | BioPesticidesFormData
      | NonFumigationFormData
      | InsecticideFormData
    >
  ) => {
    if(data.applicantDetails?.aadharNumber) {
      data.applicantDetails.aadharNumber = encryptAadhaar(data.applicantDetails?.aadharNumber)
    }
    onNext(data);
  };

  const { data } = useSession();
  const accesstoken = data?.accessToken;
  const { id } = useParams<{ id: string }>();

  const { handleFileUpload, handleFileRemove } = useFileHandlers();

  const handleFileUploadWrapper = async (
    files: Upload,
    fieldName: keyof Applicant
  ) => {
    const uploadedDoc = await handleFileUpload(files, fieldName, id);
    if (uploadedDoc) {
      form.clearErrors(`applicantDetails.${fieldName}`);
      form.setValue(`applicantDetails.${fieldName}`, uploadedDoc);
    }
  };

  const handleRemoveWrapper = async (
    docUrl: string,
    fieldName: keyof Applicant
  ) => {
    await handleFileRemove(
      form,
      `applicantDetails.${fieldName}`,
      docUrl,
      id,
      applicationData
    );
    form.setValue(`applicantDetails.${fieldName}`, {} as Document);
  };

  const [isInsecticide, setIsInsecticide] = useState(false);

  useEffect(() => {
    setIsInsecticide(selectedType === "insecticide");
    if (selectedType === "insecticide") {
      reset((formValues) => ({
        ...formValues,
        applicantDetails: {
          ...formValues.applicantDetails,
          landLineNumber: undefined,
          signature: undefined,
        },
      }));
    }
  }, [selectedType, reset]);

  useEffect(() => {
    setIsInsecticide(selectedType === "insecticide");
    if (selectedType === "insecticide") {
      reset((formValues) => ({
        ...formValues,
        applicantDetails: {
          ...formValues.applicantDetails,
          companyName: undefined,
          landLineNumber: undefined,
        },
      }));
    }
  }, [selectedType, reset]);

  const [isCheckListOpen, setIsCheckListOpen] = useState(false);
const getDocumentsData = (
  selectedType: string,
  subCategory: string
): License[] => {
  if (selectedType === "manufacturing" && subCategory === "noc") {
    return [...nocCheckList[0].nocCheckList];
  } else if (
    selectedType === "manufacturing" &&
    subCategory === "leaveLicense"
  ) {
    // Fixed: Access via [0] and add optional chaining for safety
    return [...(leaveLicenseCheckList?.[0]?.items ?? [])];
  } else if (selectedType === "manufacturing") {
    return [...ManufactureLicenseSeqList[0].newManufactureLicense];
  } else if (selectedType === "marketingOwnAP") {
    return [...NewMarketingOwnAPDocList[0].newMarketingOwnAPLicense];
  } else if (selectedType === "own-and-co-marketing") {
    return [...CoMarketingDocList[0].items];
  } else if (selectedType === "marketing-non-ap") {
    return [...NewMarketingOtherThanAPDocList[0].otherthanAPItems];
  } else if (selectedType === "marketingByOthers") {
    return [...CoMarketingDocList[0].items];
  } else if (selectedType === "bio-pesticides") {
    return [...BioPesticidesCheckList[0].bioPesticidesList];
  } else if (selectedType === "pco") {
    return [...pcoDocList[0].items];
  } else if (selectedType === "insecticide") {
    return [...insecticideRequiredFinalDocsList[0].insecticidesList];
  } else if (selectedType === "nonFumigation") {
    return [...NonFumigationLicenseChecklist[0].householdLicenseList];
  }
  return [];
};

  const onerror = (errors: any) => {
    console.log("new errors", errors);
  };

  const stateStatus = form.watch("applicantAddress.isOutsideAp");

  return (
    <div>
      <div className="mt-7 flex flex-row content-center items-center justify-between">
        <Text className="text-2xl font-semibold text-olms-primary-dark-blue">
          Applicant Details <span className="text-olms-secondary-red">*</span>
        </Text>
        <Button
          className="h-10 w-40 rounded-[5px] px-4 py-5 text-sm text-white hover:opacity-90 focus:outline-none"
          style={{
            background: "linear-gradient(244deg, #4BBA5C 0%, #008F83 100%)",
          }}
          onClick={() => setIsCheckListOpen(true)}
        >
          Required Documents
        </Button>
        <Checklist
          docList={getDocumentsData(selectedType, subCategory)}
          open={isCheckListOpen}
          onClose={() => setIsCheckListOpen(false)}
        />
      </div>
      <FormProvider {...form}>
        <form onSubmit={handleSubmit(onSubmit, onerror)}>
          <div className="mb-16 mt-8 grid grid-cols-3 gap-x-12 gap-y-7">
            <OlmsFormInput
              control={control}
              name="applicantDetails.fullName"
              label="Full name"
              placeholder="Full name of the applicant"
              maxLength={35}
            />
            <OlmsFormInput
              control={control}
              name="applicantDetails.fatherName"
              label="Father's name"
              placeholder="Father's name of the applicant"
            />
            <OlmsFormInput
              control={control}
              name="applicantDetails.age"
              label="Age"
              placeholder="Age of the applicant"
              type="number"
            />
            <OlmsFormInput
              control={control}
              name="applicantDetails.mobileNumber"
              label="Mobile no"
              placeholder="Enter Mobile Number"
              maxLength={10}
            />
            {selectedType !== "manufacturing" && (
              <OlmsFormInput
                control={control}
                name="applicantDetails.alternateMobileNumber"
                label="Alternate Mobile no"
                placeholder="Enter Alternate Mobile Number"
                maxLength={10}
              />
            )}
            <OlmsAadhaarField form={form} name="applicantDetails.aadharNumber"/>
            {!["insecticide", "nonFumigation"].includes(selectedType) && (
              <OlmsFormInput
                control={control}
                name="applicantDetails.companyName"
                label="Company name"
                placeholder="Enter Company Name"
              />
            )}

            <OlmsFormInput
              control={control}
              name="applicantDetails.gstNumber"
              label="GST no"
              placeholder="Enter GST Number"
              maxLength={15}
            />

            {!isInsecticide && (
              <OlmsFormInput
                control={control}
                name="applicantDetails.landLineNumber"
                label="Landline no"
                placeholder="Enter Landline Number"
                maxLength={11}
                minLength={8}
              />
            )}

            <OlmsFormInput
              control={control}
              name="applicantDetails.panNumber"
              label="PAN no"
              placeholder="Enter PAN Number"
              maxLength={10}
            />
            <OlmsFormInput
              control={control}
              name="applicantDetails.emailID"
              label="Email id"
              placeholder="Enter Email Id"
            />
          </div>
          <div className="grid grid-cols-2 gap-x-12 gap-y-7 mb-16"></div>
          <div className="grid grid-cols-2 gap-x-12 gap-y-7 mb-16">
            <OlmsDocsUpload
              isPDFAllowed={false}
              control={control}
              name="applicantDetails.photo"
              label="photo"
              onFileUpload={(files: Upload) => {
                handleFileUploadWrapper(files, "photo");
              }}
              onRemove={(doc: string) => handleRemoveWrapper(doc, "photo")}
              subLabel="Applicant Photo"
              customText="passport size photo is preferable"
            />
              <OlmsDocsUpload
                isPDFAllowed={false}
                control={control}
                name="applicantDetails.signature"
                label="signature"
                customText="on a plain white paper"
                onFileUpload={(files: Upload) => {
                  handleFileUploadWrapper(files, "signature");
                }}
                onRemove={(doc: string) =>
                  handleRemoveWrapper(doc, "signature")
                }
                subLabel="Applicant Signature"
              />
          </div>

          <div>
            <Text className="text-2xl font-semibold text-olms-primary-dark-blue mb-4">
              Applicant Address{" "}
              <span className="text-olms-secondary-red">*</span>
            </Text>
          </div>
          {/* <div className="mb-16 mt-8 w-full">
            <AddressComponents
              control={control}
              namePrefix="applicantAddress"
              isGeolocation={false}
            />
          </div> */}

          <OlmsRadioField
            control={form.control}
            name="applicantAddress.isOutsideAp"
            options={[
              { label: "Inside AP", value: false },
              { label: "Outside AP", value: true },
            ]}
          />
          <div className="mb-16 mt-8 w-full">
            <AddressComponents
              control={form.control}
              namePrefix="applicantAddress"
              isState={true}
              isStateDisabled={!stateStatus}
            />
          </div>

          <div className="flex flex-row items-center justify-end">
            <Button
              type="submit"
              className="w-48 h-14 bg-olms-linear-gradient mt-7 text-white text-xl py-4 px-4 rounded-md hover:opacity-90 focus:outline-none"
              style={{
                background: "linear-gradient(207deg, #4BBA5C 0%, #008F83 100%)",
              }}
            >
              Next
              <ChevronRight />
            </Button>
          </div>
        </form>
      </FormProvider>
    </div>
  );
}
