import React, { useCallback,useEffect, useState } from "react";
import { Controller, FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ChevronLeft, ChevronRight, Eye } from "lucide-react";
import { Text } from "@/components/ui/typography";
import { Button } from "@/components/ui/button";
import { ManPowerInfraSection } from "../manufacturing/ManPowerInfraSection";
import {
  ManPowerDetails,
  Qcdetails,
} from "@/sharedinterfaces/pesticides/manufacturing/manPowerDetails.interface";
import { CibrcDetails } from "@/sharedinterfaces/pesticides/cibrcDeatils.interface";
import { PreviewModal } from "@/components/shared/models/PreviewModal";
import { OlmsFormTextarea } from "@/components/olms-textarea-field";
import { MachineryAndEquipmentOnlyAvailability } from "../manufacturing/MachineryAndEquipmentOnlyAvailability";
import { manufactureStepFiveValidation } from "@/sharedvalidation/schemas";
import { Equipment } from "@/sharedinterfaces/pesticides/equipment.interface";
import { PesticidesTechnicalFormData } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesTechnicalFormData.interface";
import { PesticidesTechnicalApplication } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesTechnicalApplication.interface";
import { AppcbEstablishmentAndOperations } from "../manufacturing/AppcbEstablishmentAndOperations";
import { PesticidesBothFormData } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesBothFormData.interface";
import { PesticidesBothApplication } from "@/sharedinterfaces/pesticides/manufacturing/pesticdesBothApplication.interface";
import { AppcbConsentCapacityForm } from "../manufacturing/AppcbConsentCapacityForm";
import { AppcbDetails } from "@/sharedinterfaces/pesticides/manufacturing/appcbDeatils.interface";
import PesticidesStatementPreviewModal from "@/components/pesticidesStatementPreviewModel";
import { generatePesticidesManufacturingTechnicalsPreview } from "@/actions/pdf-forms/pesticides/manufacturingTechnicals";
import OlmsPreviewModal from "@/components/olmsPreviewModal";

export function PesticidesStepFive({
  onNext,
  applicationData,
  selectedType,
  onPrevious,
}: {
  onNext: (data: Partial<PesticidesTechnicalFormData> | Partial<PesticidesBothFormData>) => void;
  selectedType?: string;
  applicationData?: PesticidesTechnicalApplication | PesticidesBothApplication;
  onPrevious: () => void;
}) {
  const form = useForm({
    resolver: zodResolver(manufactureStepFiveValidation),
    mode: "all",
    defaultValues: {
      pesticidesTechnical: {
        manPowerInfra: {
          productionManager: {} as ManPowerDetails,
          supervisor: {} as ManPowerDetails,
          manualControl: {} as ManPowerDetails,
          autoControl: {} as ManPowerDetails,
          maintenance: {} as ManPowerDetails,
          storKeeper: {} as ManPowerDetails,
          qc: {} as ManPowerDetails,
          security: {} as ManPowerDetails,
        },
        machineryEquipTech: {
          controlConsole: {} as Equipment,
          feedTank: {} as Equipment,
          reactors: {} as Equipment,
          distillationTowers: {} as Equipment,
          evaporators: {} as Equipment,
          thermalEquipment: {} as Equipment,
          crystallizer: {} as Equipment,
          centrifuge: {} as Equipment,
          drier: {} as Equipment,
          phaseSeparator: {} as Equipment,
          extractor: {} as Equipment,
          storageTank: {} as Equipment,
          processWaterTank: {} as Equipment,
          pipeLines: {} as Equipment,
          gasPlant: {} as Equipment,
        },
        qcLabEquipment: {
          weighingBalance: {} as Equipment,
          oven: {} as Qcdetails,
          refrigerator: {} as Qcdetails,
          phMeter: {} as Qcdetails,
          spcMeter: {} as Qcdetails,
          ghAnalyzer: {} as Qcdetails,
          labSGCR: {} as Qcdetails,
          pestiRepo: {} as Qcdetails,
          bismForm: {} as Qcdetails,
          sieveshaker: {} as Qcdetails,
          fumeHood: {} as Qcdetails,
          distilPure: {} as Qcdetails,
          fpApparatus: {} as Qcdetails,
          mpApparatus: {} as Qcdetails,
        },
        packing: {
          pMachinery: {} as Qcdetails,
          fMachine: {} as Qcdetails,
          wMachine: {} as Qcdetails,
          bMachine: {} as Qcdetails,
          sMachine: {} as Qcdetails,
          lEquipment: {} as Qcdetails,
        },
        appcbEstablishment: {} as AppcbDetails,
        otherInfo: "",
      },
      cibrcDetails: [] as CibrcDetails[],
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
    if (applicationData?.formData) {
      reset({
        pesticidesTechnical: {
          manPowerInfra:
            applicationData.formData.pesticidesTechnical?.manPowerInfra || {},
          machineryEquipTech:
            applicationData.formData.pesticidesTechnical?.machineryEquipTech ||
            {},
          qcLabEquipment:
            applicationData.formData.pesticidesTechnical?.qcLabEquipment || {},
          packing: applicationData.formData.pesticidesTechnical?.packing || {},
          appcbEstablishment: applicationData.formData.pesticidesTechnical?.appcbEstablishment || {},
          otherInfo:
            applicationData.formData.pesticidesTechnical?.otherInfo || "",
        },
        cibrcDetails:
          applicationData.formData.cibrcDetails || [],
      });
    }
  }, [applicationData, reset]);

  const onSubmit = async (data: Partial<PesticidesBothFormData> | Partial<PesticidesTechnicalFormData>) => {
    onNext(data);
  };

  const handleErrors = (errors: unknown) => {
    console.log(errors);
  };
  useEffect(() => {
    if (Object.keys(errors).length > 0) {
      console.log('Form errors:', errors);
    }
  }, [errors]);


  const generateDeclarationPdf = useCallback(
    (Details: PesticidesTechnicalFormData) => {
      if (!applicationData?.id) {
        return Promise.reject(
          new Error("reportsApplicationData.id is missing")
        );
      }
      return generatePesticidesManufacturingTechnicalsPreview(
        Details as PesticidesTechnicalFormData
      );
    },
    [applicationData]
  );

  const memoizedGeneratePdf = useCallback(
    () => generateDeclarationPdf(getValues() as unknown as PesticidesTechnicalFormData),
    [generateDeclarationPdf]
  );

  return (
    <div>
      {showModal && (
         <OlmsPreviewModal
         isOpen={showModal}
         onClose={() => setShowModal(false)}
         generatePdfFunction={memoizedGeneratePdf}
         fileName={"Technical"}
       />
        // <PesticidesStatementPreviewModal
        //   type="Technical"
        //   formData={applicationData?.formData as PesticidesTechnicalFormData}
        //   isOpen={showModal}
        //   onClose={() => setShowModal(false)}
        // />
      )}
      <FormProvider {...form}>
        <form onSubmit={handleSubmit(onSubmit, handleErrors)}>
          <Text className="text-xl font-semibold text-[#0B5F72]">
            Details for Manufacturing Pesticide Technicals
            <span className="text-olms-secondary-red">*</span>
          </Text>
          <ManPowerInfraSection namePrefix="pesticidesTechnical.manPowerInfra" />
          <MachineryAndEquipmentOnlyAvailability namePrefix="pesticidesTechnical.machineryEquipTech" />
          <MachineryAndEquipmentOnlyAvailability namePrefix="pesticidesTechnical.qcLabEquipment" />
          <MachineryAndEquipmentOnlyAvailability namePrefix="pesticidesTechnical.packing" />
          <Text className="text-xl font-semibold text-[#0B5F72] mt-6">
            Details of the Installed Capacity and APPCB Consent Capacity (KL/MTs) in the Manufacturing Unit
            <span className="text-olms-secondary-red">*</span>
          </Text>
          <div className="rounded-lg border border-[#C1C1C1] p-6 opacity-100 mt-4">
            <Text className="text-md font-semibold text-[#000000] mb-4">
              APPCB Details
            </Text>
            <div className="rounded-lg border border-[#C1C1C1] bg-[#F4F4F4] p-6 opacity-100 mt-4">
              <Text className="text-md font-semibold text-[#000000] mb-4">
                APPCB Establishment
              </Text>
              <AppcbConsentCapacityForm
                namePrefix={`pesticidesTechnical.appcbEstablishment`}
              />
            </div>
            <div className="rounded-lg border border-[#C1C1C1] bg-[#F4F4F4] p-6 opacity-100 mt-4">
              <Text className="text-md font-semibold text-[#000000] mb-4">
                APPCB Operations
              </Text>
              {applicationData?.formData?.cibrcDetails?.map((item, index) => (
                <AppcbEstablishmentAndOperations
                  key={index}
                  namePrefix={`cibrcDetails.${index}.appcbOperations`}
                  cibrcItemName={item.name}
                />
              ))}
            </div>
          </div>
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
              label="Download the Manufacturing Pesticide Technical statement"
              onPreview={() => setShowModal(true)} 
            />
          </div>

          <Text className="text-xl font-semibold text-[#0B5F72] mt-6 mb-6">
            Any other Relevant Information
          </Text>
          <div>
            <OlmsFormTextarea
              control={control}
              name="pesticidesTechnical.otherInfo"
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
