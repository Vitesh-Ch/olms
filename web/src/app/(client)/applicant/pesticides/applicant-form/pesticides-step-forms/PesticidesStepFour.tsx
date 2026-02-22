import React, { useCallback,useEffect, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ChevronLeft, ChevronRight, Eye } from "lucide-react";
import { Text } from "@/components/ui/typography";
import { Button } from "@/components/ui/button";
import { pesticideFormulationsSchema } from "@/sharedvalidation/pesticides-schemas";
import { ManPowerInfraSection } from "../manufacturing/ManPowerInfraSection";
import { MachinaryAndEquipment } from "../manufacturing/MachinaryAndEquipment";
import { MachineryEquip } from "@/sharedinterfaces/pesticides/options.interface";
import {
  ManPowerDetails,
  Qcdetails,
} from "@/sharedinterfaces/pesticides/manufacturing/manPowerDetails.interface";
import { QALabAndPackingPlantEquipments } from "../manufacturing/QALabAndPackingPlantEquipments";
import { AppcbConsentCapacityForm } from "../manufacturing/AppcbConsentCapacityForm";
import { AppcbDetails } from "@/sharedinterfaces/pesticides/manufacturing/appcbDeatils.interface";
import { PreviewModal } from "@/components/shared/models/PreviewModal";
import { OlmsFormTextarea } from "@/components/olms-textarea-field";
import { PesticidesBothFormData } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesBothFormData.interface";
import { PesticidesBothApplication } from "@/sharedinterfaces/pesticides/manufacturing/pesticdesBothApplication.interface";
import { PesticidesFormulationsFormData } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesFormulationsFormData.interface";
import { PesticidesFormulationsApplication } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesFormulationsApplication.interface";
import { PesticideFormulations } from "@/sharedinterfaces/pesticides/manufacturing/pesticideFormulations.interface";
import PesticidesStatementPreviewModal from "@/components/pesticidesStatementPreviewModel";
import { generatePesticidesManufacturingFormulationsPreview } from "@/actions/pdf-forms/pesticides/manufacturingFormulations";
import OlmsPreviewModal from "@/components/olmsPreviewModal";

export function PesticidesStepFour({
  onNext,
  applicationData,
  onPrevious,
}: {
  onNext: (
    data:
      | Partial<PesticidesFormulationsFormData>
      | Partial<PesticidesBothFormData>
  ) => void;
  selectedType?: string;
  applicationData:
    | PesticidesFormulationsApplication
    | PesticidesBothApplication;
  onPrevious: () => void;
}) {
  const [showModal, setShowModal] = useState(false);
  const [data, setData] = useState<PesticideFormulations | null>(null);

  const pesticidesFormulations = applicationData.formData?.pesticidesFormulations;

  const _defaultValues: Partial<PesticidesFormulationsFormData> = {
    pesticidesFormulations: {
      manPowerInfra: {
        productionManager: pesticidesFormulations?.manPowerInfra?.productionManager ?? {} as ManPowerDetails,
        supervisor: pesticidesFormulations?.manPowerInfra?.supervisor ?? {} as ManPowerDetails,
        manualControl: pesticidesFormulations?.manPowerInfra?.manualControl ?? {} as ManPowerDetails,
        autoControl: pesticidesFormulations?.manPowerInfra?.autoControl ?? {} as ManPowerDetails,
        maintenance: pesticidesFormulations?.manPowerInfra?.maintenance ?? {} as ManPowerDetails,
        storKeeper: pesticidesFormulations?.manPowerInfra?.storKeeper ?? {} as ManPowerDetails,
        qc: pesticidesFormulations?.manPowerInfra?.qc ?? {} as ManPowerDetails,
        security: pesticidesFormulations?.manPowerInfra?.security ?? {} as ManPowerDetails,
      },
      machineryEquip: {
        fChannel: pesticidesFormulations?.machineryEquip?.fChannel ?? {} as MachineryEquip,
        jCrusher: pesticidesFormulations?.machineryEquip?.jCrusher ?? {} as MachineryEquip,
        rawMaterial: pesticidesFormulations?.machineryEquip?.rawMaterial ?? {} as MachineryEquip,
        pulveriser: pesticidesFormulations?.machineryEquip?.pulveriser ?? {} as MachineryEquip,
        blender: pesticidesFormulations?.machineryEquip?.blender ?? {} as MachineryEquip,
        siever: pesticidesFormulations?.machineryEquip?.siever ?? {} as MachineryEquip,
        bFilter: pesticidesFormulations?.machineryEquip?.bFilter ?? {} as MachineryEquip,
        homogenizer: pesticidesFormulations?.machineryEquip?.homogenizer ?? {} as MachineryEquip,
        bMill: pesticidesFormulations?.machineryEquip?.bMill ?? {} as MachineryEquip,
        wMachine: pesticidesFormulations?.machineryEquip?.wMachine ?? {} as MachineryEquip,
        platformBalance: pesticidesFormulations?.machineryEquip?.platformBalance ?? {} as MachineryEquip,
        vessel: pesticidesFormulations?.machineryEquip?.vessel ?? {} as MachineryEquip,
        drier: pesticidesFormulations?.machineryEquip?.drier ?? {} as MachineryEquip,
        cMachine: pesticidesFormulations?.machineryEquip?.cMachine ?? {} as MachineryEquip,
        sprayer: pesticidesFormulations?.machineryEquip?.sprayer ?? {} as MachineryEquip,
        waterTank: pesticidesFormulations?.machineryEquip?.waterTank ?? {} as MachineryEquip,
        filter: pesticidesFormulations?.machineryEquip?.filter ?? {} as MachineryEquip,
      },
      qcLabEquipment: {
        weighingBalance: pesticidesFormulations?.qcLabEquipment?.weighingBalance ?? {} as Qcdetails,
        oven: pesticidesFormulations?.qcLabEquipment?.oven ?? {} as Qcdetails,
        refrigerator: pesticidesFormulations?.qcLabEquipment?.refrigerator ?? {} as Qcdetails,
        phMeter: pesticidesFormulations?.qcLabEquipment?.phMeter ?? {} as Qcdetails,
        spcMeter: pesticidesFormulations?.qcLabEquipment?.spcMeter ?? {} as Qcdetails,
        ghAnalyzer: pesticidesFormulations?.qcLabEquipment?.ghAnalyzer ?? {} as Qcdetails,
        hplcAnalyzer: pesticidesFormulations?.qcLabEquipment?.hplcAnalyzer ?? {} as Qcdetails,
        labSGCR: pesticidesFormulations?.qcLabEquipment?.labSGCR ?? {} as Qcdetails,
        pestiRepo: pesticidesFormulations?.qcLabEquipment?.pestiRepo ?? {} as Qcdetails,
        bismForm: pesticidesFormulations?.qcLabEquipment?.bismForm ?? {} as Qcdetails,
        sieveshaker: pesticidesFormulations?.qcLabEquipment?.sieveshaker ?? {} as Qcdetails,
        fumeHood: pesticidesFormulations?.qcLabEquipment?.fumeHood ?? {} as Qcdetails,
        distilPure: pesticidesFormulations?.qcLabEquipment?.distilPure ?? {} as Qcdetails,
        fpApparatus: pesticidesFormulations?.qcLabEquipment?.fpApparatus ?? {} as Qcdetails,
        mpApparatus: pesticidesFormulations?.qcLabEquipment?.mpApparatus ?? {} as Qcdetails,
      },
      packing: {
        pMachinery: pesticidesFormulations?.packing?.pMachinery ?? {} as Qcdetails,
        fMachine: pesticidesFormulations?.packing?.fMachine ?? {} as Qcdetails,
        wMachine: pesticidesFormulations?.packing?.wMachine ?? {} as Qcdetails,
        bMachine: pesticidesFormulations?.packing?.bMachine ?? {} as Qcdetails,
        sMachine: pesticidesFormulations?.packing?.sMachine ?? {} as Qcdetails,
        lEquipment: pesticidesFormulations?.packing?.lEquipment ?? {} as Qcdetails,
      },
      appcbConsentCapacity: {
        establishment: pesticidesFormulations?.appcbConsentCapacity?.establishment ?? {} as AppcbDetails,
        operations: pesticidesFormulations?.appcbConsentCapacity?.operations ?? {} as AppcbDetails,
      },
      otherInfo: pesticidesFormulations?.otherInfo ?? "",
    },
  };

  const form = useForm({
    resolver: zodResolver(pesticideFormulationsSchema),
    mode: "all",
    defaultValues: _defaultValues,
  });

  const {
    control,
    handleSubmit,
    reset,
    getValues,
  } = form;

  useEffect(() => {
    if (applicationData?.formData?.pesticidesFormulations) {
      reset(_defaultValues);
      setData(applicationData.formData.pesticidesFormulations);
    }
  }, [applicationData, reset]);

  const onSubmit = async (
    data: Partial<PesticidesFormulationsFormData | PesticidesBothFormData>
  ) => {
    onNext(data);
  };

  let Label = "";
  const handlePreview = (label: string) => {
    console.log(label);
    Label = label;
    setShowModal(true);
  };
  const onError = (error: unknown) => {
    console.log('erorr', error);
  };

  const generateDeclarationPdf = useCallback(
    (Details: PesticidesFormulationsFormData) => {
      if (!applicationData?.id) {
        return Promise.reject(
          new Error("reportsApplicationData.id is missing")
        );
      }
      return generatePesticidesManufacturingFormulationsPreview(
        Details as PesticidesFormulationsFormData
      );
    },
    [applicationData]
  );

  const memoizedGeneratePdf = useCallback(
    () => generateDeclarationPdf(getValues() as PesticidesFormulationsFormData),
    [generateDeclarationPdf]
  );


  return (
    <div>
      {showModal && (
         <OlmsPreviewModal
         isOpen={showModal}
         onClose={() => setShowModal(false)}
         generatePdfFunction={memoizedGeneratePdf}
         fileName={"Formulations"}
       />
        // <PesticidesStatementPreviewModal
        //   type="Formulations"
        //   formData={applicationData?.formData as PesticidesFormulationsFormData}
        //   isOpen={showModal}
        //   onClose={() => setShowModal(false)}
        // />
      )}
      <FormProvider {...form}>
        <form onSubmit={handleSubmit(onSubmit, onError)}>
          <Text className="text-xl font-semibold text-[#0B5F72]">
            Details for Manufacturing Pesticide Formulations
            <span className="text-olms-secondary-red">*</span>
          </Text>
          <ManPowerInfraSection namePrefix="pesticidesFormulations.manPowerInfra" />
          <MachinaryAndEquipment namePrefix="pesticidesFormulations.machineryEquip" />
          <QALabAndPackingPlantEquipments namePrefix="pesticidesFormulations.qcLabEquipment" />
          <QALabAndPackingPlantEquipments namePrefix="pesticidesFormulations.packing" />
          <Text className="text-xl font-semibold text-[#0B5F72] mt-6">
          Details of the Installed Capacity and APPCB Consent Capacity (KL/MTs) in the Manufacturing Unit for Establishment and Operations
            <span className="text-olms-secondary-red">*</span>
          </Text>
          <div className="rounded-lg border border-[#C1C1C1] bg-[#F4F4F4] p-6 opacity-100 mt-4">
            <Text className="text-md font-semibold text-[#000000] mt-4">
              APPCB Estabilishment
            </Text>
            <AppcbConsentCapacityForm namePrefix="pesticidesFormulations.appcbConsentCapacity.establishment" />
            <Text className="text-md font-semibold text-[#000000] mt-6">
              APPCB Operations
            </Text>
            <AppcbConsentCapacityForm namePrefix="pesticidesFormulations.appcbConsentCapacity.operations" isDropDown />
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
              label="Download the Manufacturing Pesticide Formulations statement"
              onPreview={() =>
                handlePreview(
                  "Download the Manufacturing Pesticide Formulations statement"
                )
              }
            />
          </div>
          <Text className="text-xl font-semibold text-[#0B5F72] mt-6 mb-6">
            Any other Relevant Information
          </Text>
          <div>
            <OlmsFormTextarea
              control={control}
              name="pesticidesFormulations.otherInfo"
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
