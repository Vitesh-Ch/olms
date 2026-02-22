import React, { useCallback, useEffect, useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ChevronLeft, ChevronRight, Eye } from 'lucide-react';
import { Text } from '@/components/ui/typography';
import { Button } from '@/components/ui/button';
import { Qcdetails } from '@/sharedinterfaces/pesticides/manufacturing/manPowerDetails.interface';
import { PreviewModal } from '@/components/shared/models/PreviewModal';
import { OlmsFormTextarea } from '@/components/olms-textarea-field';
import { bioPesticidesStep5Schema } from '@/sharedvalidation/schemas';
import { AppcbDetails } from '@/sharedinterfaces/pesticides/manufacturing/appcbDeatils.interface';
import { BioPesticidesFormData } from '@/sharedinterfaces/pesticides/bioPesticides/bioPesticidesFormData.interface';
import { BioPesticidesApplication } from '@/sharedinterfaces/pesticides/bioPesticides/bioPesticidesApplication.interface';
import {
  botinicalPlantEquipmentRequirement,
  botnicalLabEquipmentRequirement,
  botonicalGeneralRequirement,
  manPowerRequirement,
} from '../../fieldNames';
import { BioPesticidesDynamicSection } from './BioPesticidesDynamicSection';
import { AppcbConsentCapacityForm } from '../manufacturing/AppcbConsentCapacityForm';
import OlmsPreviewModal from '@/components/olmsPreviewModal';
import { generateMicrobialBioPesticidePreview } from '@/actions/pdf-forms/pesticides/bioPesticides/microbialBioPesticidePreview';
import { generateBotanicalBioPesticidePreview } from '@/actions/pdf-forms/pesticides/bioPesticides/botanicalBioPesticidePreview';
import { AppcbConsentCapacity } from '@/sharedinterfaces/pesticides/manufacturing/appcbConsentCapacity.interface';

export function BioPesticideStep5({
  onNext,
  applicationData,
  onPrevious,
}: {
  onNext: (data: Partial<BioPesticidesFormData>) => void;
  applicationData: BioPesticidesApplication;
  onPrevious: () => void;
}) {
  const _defaultValues: Partial<BioPesticidesFormData> = {
    botanicalBioPesticides: {
      manPowerRequirement: applicationData.formData?.botanicalBioPesticides?.manPowerRequirement || {
        qcBiologist: {} as Qcdetails,
        supervisor: {} as Qcdetails,
      },
      generalRequirement: applicationData.formData?.botanicalBioPesticides?.generalRequirement || {
        extractionRoom: {} as Qcdetails,
        productionRoom: {} as Qcdetails,
        formulationUnit: {} as Qcdetails,
        packingAndStoragRoom: {} as Qcdetails,
        qcLaboratory: {} as Qcdetails,
        protectiveClothing: {} as Qcdetails,
        respiratoryDevices: {} as Qcdetails,
        firstAidMeasures: {} as Qcdetails,
        wasteDisposal: {} as Qcdetails,
      },
      plantEquipmentRequirement: applicationData.formData?.botanicalBioPesticides?.plantEquipmentRequirement || {
        vessels: {} as Qcdetails,
        decanter: {} as Qcdetails,
        mixingVessels: {} as Qcdetails,
        centrifuge: {} as Qcdetails,
        soxhletApparatus: {} as Qcdetails,
        thermometer: {} as Qcdetails,
        chemicalCylinders: {} as Qcdetails,
        chemicalPumps: {} as Qcdetails,
        pressurePump: {} as Qcdetails,
        measuringCans: {} as Qcdetails,
        weighingMachine: {} as Qcdetails,
        counterScales: {} as Qcdetails,
        filtrationAssembly: {} as Qcdetails,
        distillationUnit: {} as Qcdetails,
        wristShaker: {} as Qcdetails,
        blender: {} as Qcdetails,
        vortex: {} as Qcdetails,
        largeContainers: {} as Qcdetails,
        fillingTrays: {} as Qcdetails,
        storageTank: {} as Qcdetails,
        fillingMachine: {} as Qcdetails,
        sealingMachine: {} as Qcdetails,
        packingAccessories: {} as Qcdetails,
      },
      labEquipmentRequirement: applicationData.formData?.botanicalBioPesticides?.labEquipmentRequirement || {
        hpclSystem: {} as Qcdetails,
        phMeter: {} as Qcdetails,
        spectrophotometer: {} as Qcdetails,
        refrigerator: {} as Qcdetails,
        thermometer: {} as Qcdetails,
        microscope: {} as Qcdetails,
        autoclave: {} as Qcdetails,
        uvlamp: {} as Qcdetails,
        flashPointApparatus: {} as Qcdetails,
        incubator: {} as Qcdetails,
        glasswareEtc: {} as Qcdetails,
        pipetteFillers: {} as Qcdetails,
        pipette: {} as Qcdetails,
        burette: {} as Qcdetails,
        TLCApparatus: {} as Qcdetails,
        microSyringes: {} as Qcdetails,
      },
      otherInfo: applicationData.formData?.botanicalBioPesticides?.otherInfo || '',
    },
  };

  const form = useForm({
    resolver: zodResolver(bioPesticidesStep5Schema),
    mode: 'all',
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

  const onError = (errors: unknown) => {
    console.log('errors', errors);
  };

  const generateMicroBial = useCallback(
    (Details: BioPesticidesFormData) => {
      if (!applicationData?.id) {
        return Promise.reject(new Error('reportsApplicationData.id is missing'));
      }
      return generateBotanicalBioPesticidePreview(Details as BioPesticidesFormData);
    },
    [applicationData]
  );

  const memoizedGeneratePdf = useCallback(() => generateMicroBial(getValues() as BioPesticidesFormData), [generateMicroBial]);
  return (
    <div>
      {showModal && (
        <OlmsPreviewModal
          isOpen={showModal}
          onClose={() => setShowModal(false)}
          generatePdfFunction={memoizedGeneratePdf}
          fileName={'Form D Document'}
        />
      )}
      <FormProvider {...form}>
        <form onSubmit={handleSubmit(onSubmit, onError)}>
          <Text className="text-xl font-semibold text-[#0B5F72]">
            Details of Botanical Biopesticides (Pyrethrum, Azadirachtin, Cymbopogon etc.)
            <span className="text-olms-secondary-red">*</span>
          </Text>
          <BioPesticidesDynamicSection
            namePrefix="botanicalBioPesticides.manPowerRequirement"
            title="Manpower Requirement"
            fields={manPowerRequirement}
          />
          <BioPesticidesDynamicSection
            namePrefix="botanicalBioPesticides.generalRequirement"
            title="General Requirement"
            fields={botonicalGeneralRequirement}
          />
          <BioPesticidesDynamicSection
            namePrefix="botanicalBioPesticides.plantEquipmentRequirement"
            title="Plant Equipment Requirement"
            fields={botinicalPlantEquipmentRequirement}
          />
          <BioPesticidesDynamicSection
            namePrefix="botanicalBioPesticides.labEquipmentRequirement"
            title="Laboratory Equipment/ Instrument Requirement"
            fields={botnicalLabEquipmentRequirement}
          />
          <Text className="text-md font-semibold text-[#000000] mt-6">
            Download and scan the Statement Signed by the Authorized Signatory on the List of Machinery, Lab Equipment
            and infrastructural facilities available in the unit towards the products proposed for manufacturing as
            per Insecticides Act, 1968 & Chapter VIII of Insecticide Rules, 1971 and upload it in the checklist
            <span className="text-olms-secondary-red">*</span>
          </Text>

          <Text className="text-xl font-semibold text-[#0B5F72] mt-6 mb-6">
            Must download declaration document
            <span className="text-olms-secondary-red">*</span>
          </Text>

          <div className="mr-96 mt-6">
            <PreviewModal
              label="Download the botanical biopesticides statement"
              onPreview={() => setShowModal(true)}
            />
          </div>

          <Text className="text-xl font-semibold text-[#0B5F72] mt-6 mb-6">Any other Relevant Information</Text>
          <div>
            <OlmsFormTextarea control={control} name="botanicalBioPesticides.otherInfo" label="Description" />
          </div>

          <div className="flex justify-between items-center mt-8">
            <Button
              type="button"
              onClick={onPrevious}
              className="w-48 h-14 text-olms-primary-green bg-olms-primary-white text-xl py-5 px-4 rounded-md hover:opacity-90 focus:outline-none border-2 border-olms-primary-green flex justify-between items-center"
            >
              <ChevronLeft style={{ width: '30px', height: '30px' }} />
              <span className="flex-grow text-center">Prev</span>
            </Button>

            <Button
              type="submit"
              className="w-48 h-14 bg-olms-linear-gradient text-white text-xl py-4 px-4 rounded-md hover:opacity-90 focus:outline-none disabled:opacity-50"
              style={{
                background: 'linear-gradient(207deg, #4BBA5C 0%, #008F83 100%)',
              }}
            >
              <span className="flex-grow text-center">Next</span>
              <ChevronRight style={{ width: '30px', height: '30px' }} />
            </Button>
          </div>
        </form>
      </FormProvider>
    </div>
  );
}
