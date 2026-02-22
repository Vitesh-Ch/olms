import { generateMicrobialBioPesticidePreview } from "@/actions/pdf-forms/pesticides/bioPesticides/microbialBioPesticidePreview";
import { OlmsFormTextarea } from "@/components/olms-textarea-field";
import OlmsPreviewModal from "@/components/olmsPreviewModal";
import { PreviewModal } from "@/components/shared/models/PreviewModal";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/typography";
import { BioPesticidesApplication } from "@/sharedinterfaces/pesticides/bioPesticides/bioPesticidesApplication.interface";
import { BioPesticidesFormData } from "@/sharedinterfaces/pesticides/bioPesticides/bioPesticidesFormData.interface";
import { AppcbDetails } from "@/sharedinterfaces/pesticides/manufacturing/appcbDeatils.interface";
import { Qcdetails } from "@/sharedinterfaces/pesticides/manufacturing/manPowerDetails.interface";
import { bioPesticidesStep4Schema } from "@/sharedvalidation/schemas";
import { zodResolver } from "@hookform/resolvers/zod";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import {
  generalRequirement,
  labEquipmentRequirement,
  manPowerRequirement,
  plantEquipmentRequirement,
} from "../../fieldNames";
import { AppcbConsentCapacityForm } from "../manufacturing/AppcbConsentCapacityForm";
import { BioPesticidesDynamicSection } from "./BioPesticidesDynamicSection";

export function BioPesticidesStep4({
  onNext,
  applicationData,
  onPrevious,
}: {
  onNext: (data: Partial<BioPesticidesFormData>) => void;
  applicationData?: BioPesticidesApplication;
  onPrevious: () => void;
}) {
  const form = useForm<Partial<BioPesticidesFormData>>({
    resolver: zodResolver(bioPesticidesStep4Schema),
    mode: "all",
    defaultValues: {
      microbialBioPesticides: {
        manPowerRequirement: {
          qcBiologist: {} as Qcdetails,
          supervisor: {} as Qcdetails,
        },
        generalRequirement: {
          fungiFormulationUnit: {} as Qcdetails,
          bacteriaFormulationUnit: {} as Qcdetails,
          packagingStorage: {} as Qcdetails,
          qcLab: {} as Qcdetails,
          protectiveClothing: {} as Qcdetails,
          respiratoryDevices: {} as Qcdetails,
          firstAid: {} as Qcdetails,
          wasteDisposal: {} as Qcdetails,
        },
        plantEquipmentRequirement: {
          plantFermentor: {} as Qcdetails,
          steamBioler: {} as Qcdetails,
          chillingPoint: {} as Qcdetails,
          airCompressor: {} as Qcdetails,
          roSoftener: {} as Qcdetails,
          distillationUnit: {} as Qcdetails,
          microCentrifuge: {} as Qcdetails,
          magneticStirrer: {} as Qcdetails,
          sieves: {} as Qcdetails,
          electronicWeighingBalance: {} as Qcdetails,
          blenderHomogenizer: {} as Qcdetails,
          vortex: {} as Qcdetails,
          vibroScreen: {} as Qcdetails,
          autoclavableBag: {} as Qcdetails,
          airtightContainer: {} as Qcdetails,
          pouchSealingMachine: {} as Qcdetails,
          boxStrappingMachine: {} as Qcdetails,
          racksCabinet: {} as Qcdetails,
        },
        labEquipmentRequirement: {
          autoclave: {} as Qcdetails,
          waterBath: {} as Qcdetails,
          shakingIncubator: {} as Qcdetails,
          refrigerator: {} as Qcdetails,
          thermoHygrometer: {} as Qcdetails,
          uvLight: {} as Qcdetails,
          bodIncubator: {} as Qcdetails,
          hotAirOven: {} as Qcdetails,
          laminarFlow: {} as Qcdetails,
          pHMeter: {} as Qcdetails,
          balance: {} as Qcdetails,
          vacuumPump: {} as Qcdetails,
          vibroScreen: {} as Qcdetails,
          hotPlate: {} as Qcdetails,
          deepFreezer: {} as Qcdetails,
          spirit: {} as Qcdetails,
          microscope: {} as Qcdetails,
          glassware: {} as Qcdetails,
          petriDishes: {} as Qcdetails,
          titanium: {} as Qcdetails,
          pipetteFillers: {} as Qcdetails,
          pipettes: {} as Qcdetails,
          haemocytometer: {} as Qcdetails,
          colonyCounter: {} as Qcdetails,
        },
        otherInfo: "",
      },
    },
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
    if (applicationData?.formData?.microbialBioPesticides) {
      reset({
        microbialBioPesticides: {
          manPowerRequirement:
            applicationData.formData.microbialBioPesticides
              ?.manPowerRequirement || {},
          generalRequirement:
            applicationData.formData.microbialBioPesticides
              ?.generalRequirement || {},
          plantEquipmentRequirement:
            applicationData.formData.microbialBioPesticides
              ?.plantEquipmentRequirement || {},
          labEquipmentRequirement:
            applicationData.formData.microbialBioPesticides
              ?.labEquipmentRequirement || {},
          otherInfo:
            applicationData.formData.microbialBioPesticides?.otherInfo || "",
        },
      });
    }
  }, [applicationData, reset]);

  const onSubmit = async (data: Partial<BioPesticidesFormData>) => {
    onNext(data);
  };

  const onError = (errors: unknown) => {
    console.log("errors", errors);
  }
  const generateDeclarationPdf = useCallback(
    (Details: BioPesticidesFormData) => {
      if (!applicationData?.id) {
        return Promise.reject(
          new Error("reportsApplicationData.id is missing")
        );
      }
      return generateMicrobialBioPesticidePreview(
        Details as BioPesticidesFormData
      );
    },
    [applicationData]
  );

  const memoizedGeneratePdf = useCallback(
    () => generateDeclarationPdf(getValues() as BioPesticidesFormData),
    [generateDeclarationPdf]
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
        <form onSubmit={handleSubmit(onSubmit, onError)}>
          <Text className="text-xl font-semibold text-[#0B5F72]">
            Details of Microbial Biopesticides (Antagonistic fungi,
            Entomopathogenic fungi, Antagonistic bacteria, Entomotoxic bacteria)
            <span className="text-olms-secondary-red">*</span>
          </Text>
          <BioPesticidesDynamicSection
            namePrefix="microbialBioPesticides.manPowerRequirement"
            title="Manpower Requirement"
            fields={manPowerRequirement}
          />
          <BioPesticidesDynamicSection
            namePrefix="microbialBioPesticides.generalRequirement"
            title="General Requirement"
            fields={generalRequirement}
          />
          <BioPesticidesDynamicSection
            namePrefix="microbialBioPesticides.plantEquipmentRequirement"
            title="Plant Equipment/Instrument Requirement"
            fields={plantEquipmentRequirement}
          />
          <BioPesticidesDynamicSection
            namePrefix="microbialBioPesticides.labEquipmentRequirement"
            title="Laboratory Equipment/ Instrument Requirement"
            fields={labEquipmentRequirement}
          />

          <Text className="text-md font-semibold text-[#000000] mt-6">
            Download and scan the Statement Signed by the Authorized Signatory
            on the List of Machinery, Lab Equipment and infrastructural
            facilities available in the unit towards the products proposed for
            manufacturing as per Insecticides Act, 1968 & Chapter VIII of
            Insecticide Rules, 1971 and upload it in the checklist
            <span className="text-olms-secondary-red">*</span>
          </Text>

          <Text className="text-xl font-semibold text-[#0B5F72] mt-6 mb-6">
            Must download declaration document
            <span className="text-olms-secondary-red">*</span>
          </Text>

          <div className="mr-96 mt-6">
            <PreviewModal
              label="Download the microbial biopesticides statement"
              onPreview={() => setShowModal(true)}
            />
          </div>

          <Text className="text-xl font-semibold text-[#0B5F72] mt-6 mb-6">
            Any other Relevant Information
          </Text>
          <div>
            <OlmsFormTextarea
              control={control}
              name="microbialBioPesticides.otherInfo"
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