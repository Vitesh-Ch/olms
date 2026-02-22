import React, { useCallback, useEffect, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ChevronLeft, ChevronRight, Eye } from "lucide-react";
import { Text } from "@/components/ui/typography";
import { Button } from "@/components/ui/button";
import { declarationDetailsSchema } from "@/sharedvalidation/pesticides-schemas";
import { PreviewModal } from "@/components/shared/models/PreviewModal";
import { OlmsFormInput } from "@/components/olmsInputField";
import { PesticidesBothFormData } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesBothFormData.interface";
import { PesticidesBothApplication } from "@/sharedinterfaces/pesticides/manufacturing/pesticdesBothApplication.interface";
import { PesticidesTechnicalFormData } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesTechnicalFormData.interface";
import { PesticidesTechnicalApplication } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesTechnicalApplication.interface";
import { PesticidesFormulationsFormData } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesFormulationsFormData.interface";
import { PesticidesFormulationsApplication } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesFormulationsApplication.interface";
import { PesticidesLeaveLicenseFormData } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesLeaveLicenseFormData.interface";
import { PesticidesLeaveLicenseApplcation } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesLeaveLicenseApplcation.interface";
import OlmsPreviewModal from "@/components/olmsPreviewModal";
import { generatePesticidesManufacturingDeclarationPreview } from "@/actions/pdf-forms/pesticides/manufacturingDeclaration";
import { DeclarationDetails } from "@/sharedinterfaces/pesticides/manufacturing/declarationDetails.interface";
import { BioPesticidesFormData } from "@/sharedinterfaces/pesticides/bioPesticides/bioPesticidesFormData.interface";
import { BioPesticidesApplication } from "@/sharedinterfaces/pesticides/bioPesticides/bioPesticidesApplication.interface";

export function PesticidesStepSeven({
  onNext,
  applicationData,
  onPrevious,
}: {
  onNext: (
    data:
      | Partial<PesticidesBothFormData>
      | Partial<PesticidesTechnicalFormData>
      | Partial<PesticidesFormulationsFormData>
      | Partial<PesticidesLeaveLicenseFormData>
      | Partial<BioPesticidesFormData>
  ) => void;
  selectedType?: string;
  applicationData?:
  | PesticidesBothApplication
  | PesticidesTechnicalApplication
  | PesticidesFormulationsApplication
  | PesticidesLeaveLicenseApplcation
  | BioPesticidesApplication;
  onPrevious: () => void;
}) {
  const [showModal, setShowModal] = useState(false);
  const [declarationDetails, setDeclarationDetails] =
    useState<DeclarationDetails[] | null>(null);

  const form = useForm({
    resolver: zodResolver(declarationDetailsSchema),
    mode: "all",
    defaultValues: {
      declarationDetails: {
        name: "",
        fatherName: "",
        capacity: "",
        attestedBy: "",
      },
    },
  });

  const {
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isValid },
  } = form;

  const Details = watch("declarationDetails");

  useEffect(() => {
    if (applicationData?.formData?.declarationDetails) {
      reset({
        declarationDetails: applicationData?.formData?.declarationDetails || {},
      });
    }
  }, [applicationData, reset]);

  const onSubmit = async (
    data:
      | Partial<PesticidesBothFormData>
      | Partial<PesticidesLeaveLicenseFormData>
      | Partial<BioPesticidesFormData>
  ) => {
    onNext(data);
  };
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
          <Text className="text-xl font-semibold text-[#0B5F72]">
            Details of the Declaration Form
            <span className="text-olms-secondary-red">*</span>
          </Text>
          <Text className="text-sm text-[#000000] mb-4 mt-4">
            Fill the details, download, and scan on company letterhead with
            respective signature and seal and upload it in the checklist.
            <span className="text-olms-secondary-red">*</span>
          </Text>
          <div className="grid grid-cols-2 gap-x-12 gap-y-7">
            <OlmsFormInput
              control={control}
              name={"declarationDetails.name"}
              label="Name of the person"
              placeholder="Name of the person"
            />
            <OlmsFormInput
              control={control}
              name={"declarationDetails.fatherName"}
              label="Person father’s name"
              placeholder="Person father’s name"
            />
            <OlmsFormInput
              control={control}
              name={"declarationDetails.capacity"}
              label="Capacity as"
              placeholder="Capacity as"
            />
            <OlmsFormInput
              control={control}
              name={"declarationDetails.attestedBy"}
              label="Verified or attested by"
              placeholder="Verified or attested by"
            />
          </div>

          <Text className="text-xl font-semibold text-[#0B5F72] mt-6 mb-6">
            Must download declaration document
            <span className="text-olms-secondary-red">*</span>
          </Text>

          <div className="mr-96 mt-6">
            <PreviewModal
              label="Download declaration doc."
              onPreview={() => handlePreview("Download declaration doc")}
            />
          </div>

          <div
            className="flex justify-between items-center mt-8
          mb-52"
          >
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
