import { OlmsDatePicker } from "@/components/olmsDatePicker";
import { OlmsDocsUpload } from "@/components/olmsDocUpload";
import { OlmsFileUpload } from "@/components/olmsFileUpload";
import { OlmsFormInput } from "@/components/olmsInputField";
import DynamicArrayInput from "@/components/shared/dynamic-array-input";
import { PreviewModal } from "@/components/shared/models/PreviewModal";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/typography";
import { useFileHandlers } from "@/components/utils/file-handlers";
import {
  Document,
  Upload,
} from "@/sharedinterfaces/document/document.interface";
import OlmsPreviewModal from "@/components/olmsPreviewModal";
import { generatePesticidesManufacturingDeclarationPreview } from "@/actions/pdf-forms/pesticides/manufacturingDeclaration";
import { NonFumigationApplication } from "@/sharedinterfaces/pesticides/commericalNonFumigation/nonFumigationApplication.interface";
import { NonFumigationFormData } from "@/sharedinterfaces/pesticides/commericalNonFumigation/nonFumigationFormData.interface";
import { pesticideHouseholdStepFourSchema } from "@/sharedvalidation/pesticides-schemas";
import { zodResolver } from "@hookform/resolvers/zod";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useParams } from "next/navigation";
import { FormProvider, useForm } from "react-hook-form";
import { useEffect, useState, useCallback } from "react";
import PesticidesStatementPreviewModal from "@/components/pesticidesStatementPreviewModel";
import { createDocumentHandlers } from "@/components/utils/document-utils";
import { useSession } from "next-auth/react";
import { useLoading } from "@/hooks/use-loading";
import { useApiErrorHandler } from "@/components/utils/error-handles";
import {DatePickerViews} from "@/components/DatePicker";
import { OlmsDropdownField } from "@/components/olmsDropdownSearch";

export function NonFumigationLicenseStepFour({
  onNext,
  onPrevious,
  applicationData,
}: {
  onNext: (data: Partial<NonFumigationFormData>) => void;
  onPrevious: () => void;
  applicationData?: NonFumigationApplication;
}) {
  const form = useForm<NonFumigationFormData>({
    resolver: zodResolver(pesticideHouseholdStepFourSchema),
    mode: "all",
  });

  const { handleSubmit, reset, control, formState, watch, trigger } = form;
  const [showModal, setShowModal] = useState(false);
  const { data: session } = useSession();
  const accessToken = session?.accessToken ?? "";
  const authHeader = `Bearer ${accessToken}`;
  const { showLoading, hideLoading } = useLoading();
  const handleApiError = useApiErrorHandler();
  const [declarationDetails, setDeclarationDetails] = useState<
    DeclarationDetails[] | null
  >(null);
  const Details = watch("declarationDetailsnonFumigation");
  const handlePrevious = () => {
    onPrevious();
  };

  const insecticideDetails = watch("nonFumigationInsecticideDetails") || [];
  const lastInsecticideIndex = insecticideDetails.length - 1;
  const lastInsecticideEntry = insecticideDetails[lastInsecticideIndex] || {};
  const isLastInsecticideEntryValid =
    lastInsecticideEntry.nameOfInsecticide?.trim() &&
    lastInsecticideEntry.nameOfManufacturer?.trim() &&
    lastInsecticideEntry.licenseNumber?.trim() &&
    lastInsecticideEntry.EndorsementCertificate?.trim() &&
    lastInsecticideEntry.dateOfIssue &&
    lastInsecticideEntry.validityType;
  
  const onSubmit = (data: NonFumigationFormData) => {
    onNext(data);
  };

  const { id } = useParams<{ id: string }>();
  const { handleFileUpload, handleFileRemove } = useFileHandlers();

  useEffect(() => {
    if (applicationData && applicationData.formData) {
      const insecticideDetailsData = Array.isArray(
        applicationData.formData?.nonFumigationInsecticideDetails
      )
        ? applicationData.formData?.nonFumigationInsecticideDetails
        : applicationData.formData.nonFumigationInsecticideDetails
          ? (Object.values(
            applicationData.formData.nonFumigationInsecticideDetails
          ) as NonFumigationFormData["nonFumigationInsecticideDetails"])
          : [];

      const mappedInsecticideDetails = insecticideDetailsData.map((item) => ({
        ...item,
        licenseNumber: item.licenseNumber || "",
      }));

      form.reset({
        nonFumigationInsecticideDetails: mappedInsecticideDetails,
        nonFumigationExistingStockParticulars:
          applicationData.formData?.nonFumigationExistingStockParticulars || {},
        declarationDetailsnonFumigation: {
          name:
            applicationData.formData?.declarationDetailsnonFumigation?.name ||
            "",
          fatherName:
            applicationData.formData?.declarationDetailsnonFumigation
              ?.fatherName || "",
          capacity:
            applicationData.formData?.declarationDetailsnonFumigation
              ?.capacity || "",
          attestedBy:
            applicationData.formData?.declarationDetailsnonFumigation
              ?.attestedBy || "",
        },
      });
    }
  }, [applicationData, reset]);


  // const handleFileUploadWrapper = async (
  //   files: Upload,
  //   fieldName: keyof InsecticideLicenseHousehold,
  //   index: number
  // ) => {
  //   const uploadedDoc = await handleFileUpload(files, fieldName, id);
  //   if (uploadedDoc) {
  //     form.clearErrors(`nonFumigationInsecticideDetails.${index}.${fieldName}`);
  //     form.setValue(
  //       `nonFumigationInsecticideDetails.${index}.${fieldName}`,
  //       uploadedDoc
  //     );
  //     trigger(`nonFumigationInsecticideDetails.${index}.${fieldName}`); // Trigger validation
  //   }
  // };

  // const handleRemoveWrapper = async (
  //   docUrl: string,
  //   fieldName: keyof InsecticideLicenseHousehold,
  //   index: number
  // ) => {
  //   await handleFileRemove(
  //     form,
  //     `nonFumigationInsecticideDetails.${index}.${fieldName}`,
  //     docUrl,
  //     id,
  //     applicationData
  //   );
  //   form.setValue(
  //     `nonFumigationInsecticideDetails.${index}.${fieldName}`,
  //     {} as Document
  //   );
  //   trigger(`nonFumigationInsecticideDetails.${index}.${fieldName}`); // Trigger validation
  // };

  // const handleFileUploadDocs = async (
  //   files: Upload,
  //   fieldName: string
  // ) => {
  //   const uploadedDoc = await handleFileUpload(files, fieldName, id);
  //   if (uploadedDoc) {
  //     form.clearErrors('nonFumigationExistingStockParticulars');
  //     form.setValue(`nonFumigationExistingStockParticulars`, uploadedDoc);
  //   }
  // };

  // const handleRemoveDocs = async (
  //   docUrl: string,
  //   fieldName: string
  // ) => {
  //   await handleFileRemove(form, `nonFumigationExistingStockParticulars`, docUrl, id, applicationData);
  //   form.setValue(`nonFumigationExistingStockParticulars`, {} as Document);
  // };

  const generateDeclarationPdf = useCallback(
    (declarationDetails: DeclarationDetails[]) => {
      return generatePesticidesManufacturingDeclarationPreview(
        declarationDetails
      );
    },
    [applicationData, declarationDetails]
  );

  const memoizedGeneratePdf = useCallback(
    () => generateDeclarationPdf(declarationDetails as DeclarationDetails[]),
    [generateDeclarationPdf]
  );

  let Label = "";
  const handlePreview = (label: string) => {
    Label = label;
    setShowModal(true);
    setDeclarationDetails([Details]);
  };

    const validtypes: DropdownItem[] = [
          { value: "date", label: "Date" },
          { value: "permanent", label: "Permanent" },
        ];
       
  return (
    <div>
      {showModal && (
        <OlmsPreviewModal
          isOpen={showModal}
          onClose={() => setShowModal(false)}
          generatePdfFunction={memoizedGeneratePdf}
          fileName={"Declaration Document"}
        />
      )}

      <FormProvider {...form}>
        <form onSubmit={handleSubmit(onSubmit)}>
          <div>
            <h3 className="mb-7 text-2xl font-semibold text-olms-primary-dark-blue">
              Insecticide(s) Details
              <span className="text-olms-secondary-red">*</span>
            </h3>
          </div>

          <div className="rounded-lg border-2 border-olms-primary-argent bg-olms-primary-white p-6">
            <DynamicArrayInput
              name="nonFumigationInsecticideDetails"
              form={form}
              defaultValue={{
                nameOfInsecticide: "",
                nameOfManufacturer: "",
                licenseNumber: "",
                EndorsementCertificate: "",
                dateOfIssue: "",
                validityType: "",
                dateOfValidity: undefined,
              }}
              // defaultValue={[]}
              addButton={<span className="text-white">+ Add New</span>}
              disable={!isLastInsecticideEntryValid}
              title="Insecticides/Pesticides Details"
            >
              {(index: number) => {
                const selectedTypeValidity = watch(`nonFumigationInsecticideDetails.${index}.validityType`);
                return (

                <div
                  key={index}
                  className="mt-4 w-full rounded-lg border-2 border-olms-primary-argent px-6 pt-8 pb-6 bg-olms-white-smoke space-y-4"
                >
                  <Text className="text-[#000000] text-lg font-semibold mb-4">
                  Insecticides/Pesticides {index + 1}
                  </Text>
                  <div className="grid grid-cols-3 gap-4">
                    <OlmsFormInput
                      control={form.control}
                      name={`nonFumigationInsecticideDetails.${index}.nameOfInsecticide`}
                      label="Name of Insecticide"
                      placeholder="Enter the name of the insecticide"
                    />
                    <OlmsFormInput
                      control={form.control}
                      name={`nonFumigationInsecticideDetails.${index}.nameOfManufacturer`}
                      label="Name of Manufacturer"
                      placeholder="Enter the name of the manufacturer/importer"
                    />
                    <OlmsFormInput
                      control={form.control}
                      name={`nonFumigationInsecticideDetails.${index}.licenseNumber`}
                      label="License Number"
                      placeholder="Enter License Number"
                    />
                    <OlmsFormInput
                      control={form.control}
                      name={`nonFumigationInsecticideDetails.${index}.EndorsementCertificate`}
                      label="Endorsement Certificate"
                      placeholder="Enter endorsement certificate number"
                    />
                    <DatePickerViews
                      control={form.control}
                      name={`nonFumigationInsecticideDetails.${index}.dateOfIssue`}
                      label="Date of Issue"
                      placeHolder="Date of Issue"
                      hideFutureDates
                      views={["year", "month", "day"]}
                    />
                    <OlmsDropdownField
                              control={control}
                              name={`nonFumigationInsecticideDetails.${index}.validityType`}
                              items={validtypes}
                              label="Validity"
                              placeholder="Select Validity"
                            />
                    {selectedTypeValidity === "date" && (
                    <DatePickerViews
                      control={form.control}
                      name={`nonFumigationInsecticideDetails.${index}.dateOfValidity`}
                      label="Date of Validity"
                      placeHolder="Date of Validity"
                      hidePastDates
                     
                    />
                    )}
                  </div>
                  {/* <div className="w-full mt-4">
                    <OlmsDocsUpload
                      control={form.control}
                      name={`nonFumigationInsecticideDetails.${index}.uploadDoc`}
                      label="uploadDoc"
                      subLabel="Upload the Copy of the principal certificates"
                      isPDFAllowed={true}
                      onFileUpload={(files) =>
                        handleFileUploadWrapper(files, "uploadDoc", index)
                      }
                      onRemove={(doc: string) =>
                        handleRemoveWrapper(doc, "uploadDoc", index)
                      }
                    />
                  </div> */}
                </div>
              )}}
            </DynamicArrayInput>
          </div>

          {/* <div className="mt-4">
            <OlmsDocsUpload
              control={form.control}
              isPDFAllowed={true}
              name="nonFumigationExistingStockParticulars"
              label="nonFumigationExistingStockParticulars"
              onFileUpload={(files: Upload) => {
                handleFileUploadDocs(files, "nonFumigationExistingStockParticulars");
              }}
              onRemove={(doc: string) =>
                handleRemoveDocs(doc, "nonFumigationExistingStockParticulars")
              }
              subLabel="Copy of Statement showing existing stock particulars of insecticides used for Pest Control Operations"
            />
          </div> */}

          <div className="mt-4">
            <h3 className="mb-7 text-2xl font-semibold text-olms-primary-dark-blue">
              Details of Declaration Form
              <span className="text-olms-secondary-red">*</span>
            </h3>
            <Text className="text-sm font-semibold text-olms-primary-black mt-4 mb-4">
              Fill the details, download, and scan on company letterhead with
              respective signature and seal, and upload it in the checklist.
            </Text>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <OlmsFormInput
              control={form.control}
              name="declarationDetailsnonFumigation.name"
              label="Person Name"
              placeholder="Name of the person"
            />
            <OlmsFormInput
              control={form.control}
              name="declarationDetailsnonFumigation.fatherName"
              label="Person Father's Name"
              placeholder="Father's Name"
            />
          </div>
          <div className="grid grid-cols-2 gap-4 mt-4">
            <OlmsFormInput
              control={form.control}
              name="declarationDetailsnonFumigation.capacity"
              label="Capacity As"
              placeholder="Capacity"
            />
            <OlmsFormInput
              control={form.control}
              name="declarationDetailsnonFumigation.attestedBy"
              label="Verified/Attested By"
              placeholder="Verified or Attested By"
            />
          </div>

          <div className="mt-6">
            <h3 className="mb-7 text-2xl font-semibold text-olms-primary-dark-blue">
              Must download declaration document
              <span className="text-olms-secondary-red">* </span>
            </h3>
            <div className="mt-6 w-full">
              <PreviewModal
                label="Download Declaration Document"
                onPreview={() => handlePreview("Download declaration doc")}
              />
            </div>
          </div>

          <div className="flex justify-between mb-52 items-center">
            <Button
              onClick={handlePrevious}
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
    </div>
  );
}
