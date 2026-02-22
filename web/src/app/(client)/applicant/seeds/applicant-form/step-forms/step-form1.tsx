import { Button } from "@/components/ui/button";
import React, { useEffect, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ChevronRight } from "lucide-react";
import { AddressComponents } from "@/components/addressFields";
import { OlmsFormInput } from "@/components/olmsInputField";
import { z } from "zod";
import {
  addressValidation,
} from "@/sharedvalidation/validation-schema";
import { Text } from "@/components/ui/typography";
import { SeedsDistrictApplication } from "@/sharedinterfaces/seeds/district/seedsDistrictApplication.interface";
import { SeedsDistrictFormData } from "@/sharedinterfaces/seeds/district/seedsDistrictFormData";
import { applicantDetailsSchema } from "@/sharedvalidation/schemas";
import { SeedsStateNotifiedApplication } from "@/sharedinterfaces/seeds/state/seedsStateNotifiedApplication.interface";
import DistrictNewLicense, { DistrictNewLicenseChecklist } from "@/sharedinterfaces/checkList/seeds/district/districtNewLicense";
import Checklist from "./checkList";
import {
  StateNewLicenseNotified,
  StateNewLicenseNonNotified,
  StateNewLicenseBoth,
  StateNewNotifiedChecklist,
  StateNewLicenseNonNotifiedChecklist,
  StateNewLicenseBothChecklist,
} from "@/sharedinterfaces/checkList/seeds/state/stateNewLicense";
import { OlmsDocsUpload } from "@/components/olmsDocUpload";
import { SeedsStateNotifiedFormData } from "@/sharedinterfaces/seeds/state/seedsStateNotifiedFormData";
import { SeedsStateNonNotifiedFormData } from "@/sharedinterfaces/seeds/state/seedsStateNonNotifiedFormData";
import { SeedsStateNonNotifiedApplication } from "@/sharedinterfaces/seeds/state/seedsStateNonNotifiedApplication";
import { SeedsStateBothApplication } from "@/sharedinterfaces/seeds/state/both/seedsStateBothApplication.interface";
import { SeedsStateBothFormData } from "@/sharedinterfaces/seeds/state/both/seedsStateBothFormData.interface";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Document,
  Upload,
} from "@/sharedinterfaces/document/document.interface";
import { useParams } from "next/navigation";
import { useFileHandlers } from "@/components/utils/file-handlers";
import { OlmsRadioField } from "@/components/OlmsRadioField";
import { License } from "../../../../../../../../mobile/shared/interfaces/checkList/checkListType";
import OlmsAadhaarField from "@/components/aadhaarNumberField";
import { encryptAadhaar } from "@/sharedutilities/crypto/aadhaarCrypto";

export function StepForm1({
  onNext,
  selectedType,
  applicationData,
}: {
  onNext: (
    data:
      | Partial<SeedsDistrictFormData>
      | Partial<SeedsStateNotifiedFormData>
      | Partial<SeedsStateNonNotifiedFormData>
      | Partial<SeedsStateBothFormData>
  ) => void;
  selectedType: string;
  applicationData:
    | SeedsDistrictApplication
    | SeedsStateNotifiedApplication
    | SeedsStateNonNotifiedApplication
    | SeedsStateBothApplication;
}) {

  const stepOneValidationSchema = z.object({
    applicantDetails: applicantDetailsSchema,
    postalAddress: addressValidation(false, true, true, true, true, true),
    permanentAddress: addressValidation(false, true, true, true, true, true),
  });
  
  const [sameAsPostal, setSameAsPostal] = useState(false);
  const [isCheckboxDisabled, setIsCheckboxDisabled] = useState(true);
  const { id } = useParams<{ id: string }>();

  const form = useForm({
    resolver: zodResolver(stepOneValidationSchema),
    mode: "all",
    defaultValues: {
      applicantDetails: {
        fullName: applicationData.formData?.applicantDetails?.fullName || "",
        fatherName: applicationData.formData?.applicantDetails?.fatherName || "",
        age: applicationData.formData?.applicantDetails?.age || undefined,
        landLineNumber: applicationData.formData?.applicantDetails?.landLineNumber || "",
        mobileNumber: applicationData.formData?.applicantDetails?.mobileNumber || "",
        emailID: applicationData.formData?.applicantDetails?.emailID || "",
        aadharNumber: applicationData.formData?.applicantDetails?.aadharNumber || "",
        panNumber: applicationData.formData?.applicantDetails?.panNumber || "",
        gstNumber: applicationData.formData?.applicantDetails?.gstNumber || "",
        photo: applicationData.formData?.applicantDetails?.photo || ({} as Document),
        addressProof: applicationData.formData?.applicantDetails?.addressProof || ({} as Document),
      },
      postalAddress: {
        doorNo: applicationData.formData?.postalAddress?.doorNo || "",
        location: applicationData.formData?.postalAddress?.location || "",
        district: applicationData.formData?.postalAddress?.district || "",
        subDivision: applicationData.formData?.postalAddress?.subDivision || "",
        mmc: applicationData.formData?.postalAddress?.mmc || "",
        vtc: applicationData.formData?.postalAddress?.vtc || "",
        pinCode: applicationData.formData?.postalAddress?.pinCode || "",
        state: applicationData.formData?.postalAddress?.isOutsideAp
          ? applicationData.formData?.postalAddress?.state || ""
          : "Andhra Pradesh",
        isOutsideAp: applicationData.formData?.postalAddress?.isOutsideAp || false,
      },
      permanentAddress: {
        doorNo: applicationData.formData?.permanentAddress?.doorNo || "",
        location: applicationData.formData?.permanentAddress?.location || "",
        district: applicationData.formData?.permanentAddress?.district || "",
        subDivision: applicationData.formData?.permanentAddress?.subDivision || "",
        mmc: applicationData.formData?.permanentAddress?.mmc || "",
        vtc: applicationData.formData?.permanentAddress?.vtc || "",
        pinCode: applicationData.formData?.permanentAddress?.pinCode || "",
        state: applicationData.formData?.permanentAddress?.isOutsideAp
          ? applicationData.formData?.permanentAddress?.state || ""
          : "Andhra Pradesh",
        isOutsideAp: applicationData.formData?.permanentAddress?.isOutsideAp || false,
      },
    },
  });
  const stateStatus = form.watch("postalAddress.isOutsideAp");
  const setStatus = form.watch("permanentAddress.isOutsideAp");


  useEffect(() => {
    form.reset({
      applicantDetails: {
        fullName: applicationData.formData?.applicantDetails?.fullName || "",
        fatherName: applicationData.formData?.applicantDetails?.fatherName || "",
        age: applicationData.formData?.applicantDetails?.age || undefined,
        landLineNumber: applicationData.formData?.applicantDetails?.landLineNumber || "",
        mobileNumber: applicationData.formData?.applicantDetails?.mobileNumber || "",
        emailID: applicationData.formData?.applicantDetails?.emailID || "",
        aadharNumber: applicationData.formData?.applicantDetails?.aadharNumber || "",
        panNumber: applicationData.formData?.applicantDetails?.panNumber || "",
        gstNumber: applicationData.formData?.applicantDetails?.gstNumber || "",
        photo: applicationData.formData?.applicantDetails?.photo || ({} as Document),
        addressProof: applicationData.formData?.applicantDetails?.addressProof || ({} as Document),
      },
      postalAddress: {
        doorNo: applicationData.formData?.postalAddress?.doorNo || "",
        location: applicationData.formData?.postalAddress?.location || "",
        district: applicationData.formData?.postalAddress?.district || "",
        subDivision: applicationData.formData?.postalAddress?.subDivision || "",
        mmc: applicationData.formData?.postalAddress?.mmc || "",
        vtc: applicationData.formData?.postalAddress?.vtc || "",
        pinCode: applicationData.formData?.postalAddress?.pinCode || "",
        state: applicationData.formData?.postalAddress?.isOutsideAp
          ? applicationData.formData?.postalAddress?.state || ""
          : "Andhra Pradesh",
        isOutsideAp: applicationData.formData?.postalAddress?.isOutsideAp || false,
      },
      permanentAddress: {
        doorNo: applicationData.formData?.permanentAddress?.doorNo || "",
        location: applicationData.formData?.permanentAddress?.location || "",
        district: applicationData.formData?.permanentAddress?.district || "",
        subDivision: applicationData.formData?.permanentAddress?.subDivision || "",
        mmc: applicationData.formData?.permanentAddress?.mmc || "",
        vtc: applicationData.formData?.permanentAddress?.vtc || "",
        pinCode: applicationData.formData?.permanentAddress?.pinCode || "",
        state: applicationData.formData?.permanentAddress?.isOutsideAp
          ? applicationData.formData?.permanentAddress?.state || ""
          : "Andhra Pradesh",
        isOutsideAp: applicationData.formData?.permanentAddress?.isOutsideAp || false,
      },
    });
    if (applicationData.formData?.postalAddress) {
      const isSame =
        JSON.stringify(applicationData.formData.postalAddress) ===
        JSON.stringify(applicationData.formData.permanentAddress);
      setSameAsPostal(isSame);
    }
  }, [applicationData]);

  const { handleFileUpload, handleFileRemove } = useFileHandlers();

  const handleFileUploadWrapper = async (
    files: Upload,
    fieldName: "photo" | "addressProof"
  ) => {
    const uploadedDoc = await handleFileUpload(files, fieldName, id);
    if (uploadedDoc) {
      form.clearErrors(`applicantDetails.${fieldName}`);
      form.setValue(`applicantDetails.${fieldName}`, uploadedDoc);
    }
  };

  const handleRemoveWrapper = async (
    docUrl: string,
    fieldName: "photo" | "addressProof"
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

  const onSubmit = async (
    data:
      | Partial<SeedsDistrictFormData>
      | Partial<SeedsStateNotifiedFormData>
      | Partial<SeedsStateNonNotifiedFormData>
      | Partial<SeedsStateBothFormData>
  ) => {
    if(data.applicantDetails?.aadharNumber) {
      data.applicantDetails.aadharNumber = encryptAadhaar(data.applicantDetails?.aadharNumber) ?? "";
    }
    onNext(data);
  };
  const [isCheckListOpen, setIsCheckListOpen] = useState(false);
  const getDocumentsData = (selectedType: string): License[] => {
    if (selectedType === "district"){
    return DistrictNewLicenseChecklist
    }
    if (selectedType === "State_Notified")
      return StateNewNotifiedChecklist
    if (selectedType === "State_Non_Notified")
      return StateNewLicenseNonNotifiedChecklist;
    if (selectedType === "State_Both")
      return StateNewLicenseBothChecklist;
    return [];
  };


  useEffect(() => {
  if (sameAsPostal) {
    const postal = form.getValues("postalAddress");
    form.setValue("permanentAddress", postal, { shouldValidate: true });
  }
}, [sameAsPostal, form]);



useEffect(() => {
  if (stateStatus === setStatus) {
    setIsCheckboxDisabled(false);
  } else {
    setIsCheckboxDisabled(true);
    setSameAsPostal(false);
  }
}, [stateStatus, setStatus]);


  return (
    <div>
      <div className="mt-7 flex flex-row content-center items-center justify-between">
        <Text className="text-2xl font-semibold text-olms-primary-dark-blue">
          Applicant Details <span className="text-olms-secondary-red">*</span>
        </Text>
        <Button
          className="h-10 w-40 rounded-[5px] px-4 py-5 text-sm text-white hover:opacity-90 focus:outline-none mt-4"
          style={{
            background: "linear-gradient(244deg, #4BBA5C 0%, #008F83 100%)",
          }}
          onClick={() => setIsCheckListOpen(true)}
        >
          Required Documents
        </Button>
        <Checklist
          docList={getDocumentsData(selectedType)}
          open={isCheckListOpen}
          onClose={() => setIsCheckListOpen(false)}
        />
      </div>
      <FormProvider {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <div className="mb-16 mt-8 grid grid-cols-3 gap-x-12 gap-y-7">
            <OlmsFormInput
              control={form.control}
              name="applicantDetails.fullName"
              label="Full Name"
              placeholder="Full Name of the applicant"
              maxLength={35}
            />
            <OlmsFormInput
              control={form.control}
              name="applicantDetails.fatherName"
              label="Father's Name"
              placeholder="Father Name of the applicant"
            />
            <OlmsFormInput
              control={form.control}
              name="applicantDetails.age"
              label="Age of the applicant"
              placeholder="Age of the applicant"
              type="number"
            />
            <OlmsFormInput
              control={form.control}
              name="applicantDetails.landLineNumber"
              label="Landline No"
              placeholder="Enter Landline Number"
              maxLength={11}
              minLength={8}
            />
            <OlmsFormInput
              control={form.control}
              name="applicantDetails.mobileNumber"
              label="Mobile No"
              placeholder="Enter Mobile Number"
              maxLength={10}
            />
            <OlmsFormInput
              control={form.control}
              name="applicantDetails.emailID"
              label="Email Id"
              placeholder="Enter Email Id"
            />
            <OlmsAadhaarField form={form} name="applicantDetails.aadharNumber"/>
            <OlmsFormInput
              control={form.control}
              name="applicantDetails.panNumber"
              label="PAN No"
              placeholder="Enter PAN Number"
              maxLength={10}
            />
            <OlmsFormInput
              control={form.control}
              name="applicantDetails.gstNumber"
              label="GST No"
              placeholder="Enter GST Number"
              maxLength={15}
            />
            <OlmsDocsUpload
              isPDFAllowed={false}
              control={form.control}
              name="applicantDetails.photo"
              label="photo"
              onFileUpload={(files: Upload) => {
                handleFileUploadWrapper(files, "photo");
              }}
              onRemove={(doc: string) => handleRemoveWrapper(doc, "photo")}
              subLabel="Upload Applicant Photo"
              customText="passport size photo is preferable"
            />
            <OlmsDocsUpload
              isPDFAllowed={true}
              control={form.control}
              name="applicantDetails.addressProof"
              label="addressProof"
              onFileUpload={(files: Upload) => {
                handleFileUploadWrapper(files, "addressProof");
              }}
              onRemove={(doc: string) =>
                handleRemoveWrapper(doc, "addressProof")
              }
              subLabel="Upload Address proof"
            />
          </div>

          <div>
            <Text className="text-2xl font-semibold text-olms-primary-dark-blue my-2">
              Postal Address of the Applicant{" "}
              <span className="text-olms-secondary-red">*</span>
            </Text>
          </div>
          <OlmsRadioField
            control={form.control}
            name="postalAddress.isOutsideAp"
            options={[
              { label: "Inside AP", value: false },
              { label: "Outside AP", value: true },
            ]}
          />
          <div className="mb-16 mt-8 w-full">
            <AddressComponents
              control={form.control}
              namePrefix="postalAddress"
              isState={true}
              isStateDisabled={!stateStatus}
            />
          </div>

          <div>
            <Text className="text-2xl font-semibold text-olms-primary-dark-blue my-2">
              Permanent Address of the Applicant{" "}
              <span className="text-olms-secondary-red">*</span>
            </Text>
            <div>
              <OlmsRadioField
                control={form.control}
                name="permanentAddress.isOutsideAp"
                options={[
                  { label: "Inside AP", value: false },
                  { label: "Outside AP", value: true },
                ]}
              />
            </div>
            <div className="mt-4 flex items-center space-x-2 ">
              <Checkbox
                id="sameAsPostal"
                checked={sameAsPostal}
                className="h-5 w-5"
                onCheckedChange={(checked) => setSameAsPostal(checked === true)}
                disabled={isCheckboxDisabled}
              />
              <Text className="text-sm font-semibold text-olms-primary-dark-blue">
                Same as Postal Address
              </Text>
            </div>
          </div>
          <div className="mb-16 mt-8">
            <AddressComponents
              control={form.control}
              namePrefix="permanentAddress"
              isState={true}
              isStateDisabled={!setStatus}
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
              <span className="flex-grow text-center">Next</span>
              <ChevronRight style={{ width: "30px", height: "30px" }} />
            </Button>
          </div>
        </form>
      </FormProvider>
    </div>
  );
}
