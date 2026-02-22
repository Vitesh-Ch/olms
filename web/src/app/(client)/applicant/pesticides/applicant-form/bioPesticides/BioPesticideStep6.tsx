import React, { useCallback, useEffect, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ChevronLeft, ChevronRight, Eye } from "lucide-react";
import { Text } from "@/components/ui/typography";
import { Button } from "@/components/ui/button";
import { Qcdetails } from "@/sharedinterfaces/pesticides/manufacturing/manPowerDetails.interface";
import { PreviewModal } from "@/components/shared/models/PreviewModal";
import { OlmsFormTextarea } from "@/components/olms-textarea-field";
import { bioPesticidesStep6Schema } from "@/sharedvalidation/schemas";
import { AppcbDetails } from "@/sharedinterfaces/pesticides/manufacturing/appcbDeatils.interface";
import { BioPesticidesFormData } from "@/sharedinterfaces/pesticides/bioPesticides/bioPesticidesFormData.interface";
import { BioPesticidesApplication } from "@/sharedinterfaces/pesticides/bioPesticides/bioPesticidesApplication.interface";
import {
  baculovirusesGeneralRequirementList,
  equipmentRequirementList,
  manPowerRequirement,
} from "../../fieldNames";
import { BioPesticidesDynamicSection } from "./BioPesticidesDynamicSection";
import { AppcbConsentCapacityForm } from "../manufacturing/AppcbConsentCapacityForm";
import OlmsPreviewModal from "@/components/olmsPreviewModal";
import { generateBaculovirusBioPesticidePreview } from "@/actions/pdf-forms/pesticides/bioPesticides/baculovirusesBioPesticidePreview";
import { AppcbConsentCapacity } from "@/sharedinterfaces/pesticides/manufacturing/appcbConsentCapacity.interface";

export function BioPesticideStep6({
  onNext,
  applicationData,
  onPrevious,
}: {
  onNext: (data: Partial<BioPesticidesFormData>) => void;
  applicationData: BioPesticidesApplication;
  onPrevious: () => void;
}) {

  const _defaultValues: Partial<BioPesticidesFormData> = {
    baculovirusesDetails: {
      manPowerRequirement:
        applicationData.formData?.baculovirusesDetails
          ?.manPowerRequirement || {
            qcBiologist: {} as Qcdetails,
          supervisor: {} as Qcdetails,
        },
      baculovirusesGeneralRequirement:
        applicationData.formData?.baculovirusesDetails
          ?.baculovirusesGeneralRequirement || {
            postCultureRoom: {} as Qcdetails,
          mothOvipositionRoom: {} as Qcdetails,
          productionRoom: {} as Qcdetails,
          dietRoom: {} as Qcdetails,
          virusProcessingLab: {} as Qcdetails,
          qcLab: {} as Qcdetails,
          formulationUnit: {} as Qcdetails,
          coldStorage: {} as Qcdetails,
          washSterilizationFacility: {} as Qcdetails,
          storeRoom: {} as Qcdetails,
          protectiveClothing: {} as Qcdetails,
          respiratoryDevices: {} as Qcdetails,
          firstAid: {} as Qcdetails,
          wasteDisposal: {} as Qcdetails,
        },
      equipmentRequirement:
        applicationData.formData?.baculovirusesDetails
          ?.equipmentRequirement || {
            dietPrepMachine: {} as Qcdetails,
          dietDispenser: {} as Qcdetails,
          multiChannelPipette: {} as Qcdetails,
          vacuumPump: {} as Qcdetails,
          blenders: {} as Qcdetails,
          multiPurposeCentrifuges: {} as Qcdetails,
          bodIncubator: {} as Qcdetails,
          scaleBalance: {} as Qcdetails,
          digitalBalance: {} as Qcdetails,
          haemocytometer: {} as Qcdetails,
          hotAirOven: {} as Qcdetails,
          compoundResearchMicroscope: {} as Qcdetails,
          zoomMicroscope: {} as Qcdetails,
          vortexMixers: {} as Qcdetails,
          tallyCounters: {} as Qcdetails,
          electricStove: {} as Qcdetails,
          autoclave: {} as Qcdetails,
          shaker: {} as Qcdetails,
          waterDistillationUnit: {} as Qcdetails,
          airConditioners: {} as Qcdetails,
          humidifiers: {} as Qcdetails,
          ovipositionIronCage: {} as Qcdetails,
          washingMachine: {} as Qcdetails,
          racksAndCabinet: {} as Qcdetails,
          refrigerators: {} as Qcdetails,
        },
      appcbConsentCapacity:
        applicationData.formData?.baculovirusesDetails?.appcbConsentCapacity || ({
          establishment: {
            formulationType: '',
            capacity: '',
            appcbCapacity: '',
            validityType: '',
            validity: undefined,
          },
          operations: {
            formulationType: '',
            capacity: '',
            appcbCapacity: '',
            validityType: '',
            validity: undefined,
          },
        } as AppcbConsentCapacity),
      otherInfo:
        applicationData.formData?.baculovirusesDetails?.otherInfo || "",
    },
  };

  const form = useForm({
    resolver: zodResolver(bioPesticidesStep6Schema),
    mode: "all",
    defaultValues: _defaultValues,
  });
  const [showModal, setShowModal] = useState(false);

  const {
    control,
    handleSubmit,
    reset,
    getValues,
    formState: { errors, isValid },
  } = form;

  useEffect(() => {
    if (applicationData?.formData) {
      reset(_defaultValues);
    }
  }, [applicationData, reset]);

  const onSubmit = async (data: Partial<BioPesticidesFormData>) => {
    onNext(data);
  };

  const handleErrors = (errors: unknown) => {
    console.log(errors);
  };
  useEffect(() => {
    if (Object.keys(errors).length > 0) {
      console.log("Form errors:", errors);
    }
  }, [errors]);
  const generateBaculovirusPdf = useCallback(
    (Details: BioPesticidesFormData) => {
      if (!applicationData?.id) {
        return Promise.reject(
          new Error("reportsApplicationData.id is missing")
        );
      }
      return generateBaculovirusBioPesticidePreview(
        Details as BioPesticidesFormData
      );
    },
    [applicationData]
  );

  const memoizedGeneratePdf = useCallback(
    () => generateBaculovirusPdf(getValues() as BioPesticidesFormData),
    [generateBaculovirusPdf]
  );


  return (
    <div>
      {showModal && (
        <OlmsPreviewModal
          isOpen={showModal}
          onClose={() => setShowModal(false)}
          generatePdfFunction={memoizedGeneratePdf}
          fileName={"Form D Document"}
        />
      )}
      <FormProvider {...form}>
        <form onSubmit={handleSubmit(onSubmit, handleErrors)}>
          <Text className="text-xl font-semibold text-[#0B5F72]">
            Details of Baculoviruses (NPV, GV)
            <span className="text-olms-secondary-red">*</span>
          </Text>
          <BioPesticidesDynamicSection
            namePrefix="baculovirusesDetails.manPowerRequirement"
            title="Manpower Requirement"
            fields={manPowerRequirement}
          />
          <BioPesticidesDynamicSection
            namePrefix="baculovirusesDetails.baculovirusesGeneralRequirement"
            title="General Requirement"
            fields={baculovirusesGeneralRequirementList}
          />
          <BioPesticidesDynamicSection
            namePrefix="baculovirusesDetails.equipmentRequirement"
            title="Plant Equipment/Instrument Requirement"
            fields={equipmentRequirementList}
          />
          <Text className="text-md font-semibold text-[#000000] mt-6">
            Download and scan the Statement Signed by the Authorized Signatory
            on the List of Machinery, Lab Equipment and infrastructural
            facilities available in the unit towards the products proposed for
            manufacturing as per Insecticides Act, 1968 & Chapter VIII of
            Insecticide Rules, 1971 and upload it in the checklist*
            <span className="text-olms-secondary-red">*</span>
          </Text>

          <Text className="text-xl font-semibold text-[#0B5F72] mt-6 mb-6">
            Must download declaration document
            <span className="text-olms-secondary-red">*</span>
          </Text>

          <div className="mr-96 mt-6">
            <PreviewModal
              label="Download the Baculoviruses (NPV, GV) statement"
              onPreview={() => setShowModal(true)}
            />
          </div>

          <Text className="text-xl font-semibold text-[#0B5F72] mt-6 mb-6">
            Any other Relevant Information
          </Text>
          <div>
            <OlmsFormTextarea
              control={control}
              name="baculovirusesDetails.otherInfo"
              label="Description"
            />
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
    </div>
  );
}
