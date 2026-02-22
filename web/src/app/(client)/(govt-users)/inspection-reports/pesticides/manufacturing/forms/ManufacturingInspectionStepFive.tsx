'use client';

import { FC, useEffect } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Text } from '@/components/ui/typography';
import { ApplicationStatus } from '@/sharedinterfaces/applicationStatus/applicationStatus.interface';
import { PesticidesManufacturingReportData, PesticidesManufacturingInspectionReport, pesticidesFormulationMachineryDetails, TechnicalPlantChecklist, FormulationPlantsChecklist, MaterialTypeRequirement, TechnicalAndFormulationPlantChecklist, PackagingAndProcessingEquipment } from '@/sharedinterfaces/pesticides/reports/PesticideInspectionReport.interface';
import { PesticideManufacturingInspectionStepFiveSchema } from '@/sharedvalidation/insepection-reports-schema';
import { ManPowerComponent } from './ManPower';
import { TechnicalEquipPlantComponent } from './TechnicalEquipPlant';
import { FormulationEquipPlantComponent } from './FormulationEquipPlant';
import { QualityControlAndPackageComponent } from './QualityControlAndPackage';
import { SubCategory } from '@/sharedutilities/enum/type';

interface StepProps {
    onNext: (data: Partial<PesticidesManufacturingInspectionReport>) => void;
    applicationData: ApplicationStatus;
    onPrev: () => void;
}

const ManufacturingInspectionStepFive: FC<StepProps> = ({ onNext, applicationData, onPrev }) => {
    const saleData = applicationData?.verificationData?.saleInspectionDetails as PesticidesManufacturingReportData;

    const createInfrastructureDefaults = (data?: pesticidesFormulationMachineryDetails) => ({
        productionManager: {
            technicalPlant: data?.productionManager?.technicalPlant ?? undefined,
            formulationPlant: data?.productionManager?.formulationPlant ?? undefined,
        },
        supervisor: {
            technicalPlant: data?.supervisor?.technicalPlant ?? undefined,
            formulationPlant: data?.supervisor?.formulationPlant ?? undefined,
        },
        instrumentAndProcessControl: {
            technicalPlant: data?.instrumentAndProcessControl?.technicalPlant ?? undefined,
            formulationPlant: data?.instrumentAndProcessControl?.formulationPlant ?? undefined,
        },
        maintenance: {
            technicalPlant: data?.maintenance?.technicalPlant ?? undefined,
            formulationPlant: data?.maintenance?.formulationPlant ?? undefined,
        },
        storeKeeper: {
            technicalPlant: data?.storeKeeper?.technicalPlant ?? undefined,
            formulationPlant: data?.storeKeeper?.formulationPlant ?? undefined,
        },
        qualityControlChemist: {
            technicalPlant: data?.qualityControlChemist?.technicalPlant ?? undefined,
            formulationPlant: data?.qualityControlChemist?.formulationPlant ?? undefined,
        },
        securityPersonnel: {
            technicalPlant: data?.securityPersonnel?.technicalPlant ?? undefined,
            formulationPlant: data?.securityPersonnel?.formulationPlant ?? undefined,
        },
    });

    const createMinimumInfrastructureTechnical = (data?: TechnicalPlantChecklist) => ({
        controlConsole: data?.controlConsole ?? undefined,
        feedTankForRawMaterial: data?.feedTankForRawMaterial ?? undefined,
        reactors: data?.reactors ?? undefined,
        distillationTowers: data?.distillationTowers ?? undefined,
        evaporators: data?.evaporators ?? undefined,
        condenserBoilerPlantSystem: data?.condenserBoilerPlantSystem ?? undefined,
        crystallizer: data?.crystallizer ?? undefined,
        centrifuge: data?.centrifuge ?? undefined,
        drier: data?.drier ?? undefined,
        phaseSeparator: data?.phaseSeparator ?? undefined,
        extractor: data?.extractor ?? undefined,
        storageTank: data?.storageTank ?? undefined,
        processWaterTank: data?.processWaterTank ?? undefined,
        pipelinesWithColourCode: data?.pipelinesWithColourCode ?? undefined,
        gasPlant: data?.gasPlant ?? undefined,
    });

    const subFormulationsPlant = (data?: MaterialTypeRequirement) => ({
        solid: data?.solid ?? undefined,
        wgOrG: data?.wgOrG ?? undefined,
        liquid: data?.liquid ?? undefined,
    })

    const createMinimumInfrastructureFormulation = (data?: FormulationPlantsChecklist) => ({
        feedingChannelChute: subFormulationsPlant(data?.feedingChannelChute),
        jawCrusher: subFormulationsPlant(data?.jawCrusher),
        rawMaterialFeedTank: subFormulationsPlant(data?.rawMaterialFeedTank),
        pulveriser: subFormulationsPlant(data?.pulveriser),
        blender: subFormulationsPlant(data?.blender),
        siever: subFormulationsPlant(data?.siever),
        bagFilter: subFormulationsPlant(data?.bagFilter),
        homogenizer: subFormulationsPlant(data?.homogenizer),
        ballMill: subFormulationsPlant(data?.ballMill),
        weighingMachine: subFormulationsPlant(data?.weighingMachine),
        platformBalance: subFormulationsPlant(data?.platformBalance),
        vesselWithStirrer: subFormulationsPlant(data?.vesselWithStirrer),
        drier: subFormulationsPlant(data?.drier),
        coolingMachine: subFormulationsPlant(data?.coolingMachine),
        sprayer: subFormulationsPlant(data?.sprayer),
        waterTankForLiquid: subFormulationsPlant(data?.waterTankForLiquid),
        filter: subFormulationsPlant(data?.filter),
    });

    const createEquipmentForQualityControlDefaults = (data?: TechnicalAndFormulationPlantChecklist) => ({
        analyticalWeighingBalance: data?.analyticalWeighingBalance ?? undefined,
        hotAirOven: data?.hotAirOven ?? undefined,
        refrigerator: data?.refrigerator ?? undefined,
        pHmeter: data?.pHmeter ?? undefined,
        spectroPhotometerOrColourimeter: data?.spectroPhotometerOrColourimeter ?? undefined,
        glc: data?.glc ?? undefined,
        hplc: data?.hplc ?? undefined,
        standardGlasswareChemicalRequirements: data?.standardGlasswareChemicalRequirements ?? undefined,
        pesticideRepository: data?.pesticideRepository ?? undefined,
        specificationOrBISStandard: data?.specificationOrBISStandard ?? undefined,
        sieveShaker: data?.sieveShaker ?? undefined,
        fumeHood: data?.fumeHood ?? undefined,
        distilledWaterStill: data?.distilledWaterStill ?? undefined,
        flashPointApparatus: data?.flashPointApparatus ?? undefined,
        meltingPointApparatus: data?.meltingPointApparatus ?? undefined,
    });
    const createTechnicalAndFormulationPlantDefaults = (data?: PackagingAndProcessingEquipment) => ({
        packagingMachinery: data?.packagingMachinery ?? undefined,
        fillingMachineAutomaticOrSemiAutomatic: data?.fillingMachineAutomaticOrSemiAutomatic ?? undefined,
        weighingMachine: data?.weighingMachine ?? undefined,
        baggingMachine: data?.baggingMachine ?? undefined,
        sealingMachine: data?.sealingMachine ?? undefined,
        labellingEquipment: data?.labellingEquipment ?? undefined,
    });

    const _defaultValues: Partial<PesticidesManufacturingReportData> = {
        minimumInfrastructure: createInfrastructureDefaults(saleData?.minimumInfrastructure),
        minimumInfrastructureMachinery: {
            technicalPlant: createMinimumInfrastructureTechnical(saleData?.minimumInfrastructureMachinery?.technicalPlant),
            formulationPlant: createMinimumInfrastructureFormulation(saleData?.minimumInfrastructureMachinery?.formulationPlant),
        },
        equipmentForQualityControl: createEquipmentForQualityControlDefaults(saleData?.equipmentForQualityControl),
        technicalAndFormulationPlant: createTechnicalAndFormulationPlantDefaults(saleData?.technicalAndFormulationPlant),
    };

    const form = useForm<PesticidesManufacturingInspectionReport>({
        resolver: zodResolver(PesticideManufacturingInspectionStepFiveSchema(applicationData.application?.applicationForm?.subCategory)),
        mode: 'all',
        defaultValues: {
            saleInspectionDetails: _defaultValues,
        },
    });

    const { control, reset, watch } = form;

    useEffect(() => {
        console.log('manufacturing inspection form', applicationData)
        reset({
            saleInspectionDetails: _defaultValues,
        });
    }, [applicationData, reset]);

    const onSubmit = (data: Partial<PesticidesManufacturingInspectionReport>) => {
        onNext(data);
    };

    const onerror = (error: unknown) => {
        console.log('errors in step five', error);
    };

    return (
        <div className="h-auto mb-16 gap-x-4">
            <FormProvider {...form}>
                <form onSubmit={form.handleSubmit(onSubmit, onerror)}>
                    <div className="mb-8 bg-white rounded-[10px] p-6 grid grid-cols-1 gap-y-4">
                        <Text className="text-md font-semibold text-[#000000]">The minimum infrastructure to be created by the manufacturers of pesticides and their formulations</Text>
                        <ManPowerComponent control={control} name="saleInspectionDetails.minimumInfrastructure" />

                        <Text className="text-md font-semibold text-[#000000]">Minimum infrastructure with respect to machinery & equipment</Text>
                        {applicationData.application?.applicationForm?.subCategory !== SubCategory.MANUFACTURING_PESTICIDE_FORMULATIONS && (
                            <TechnicalEquipPlantComponent control={control} name="saleInspectionDetails.minimumInfrastructureMachinery" />
                        )}
                        {applicationData.application?.applicationForm?.subCategory !== SubCategory.MANUFACTURING_PESTICIDE_TECHNICALS && (
                            <FormulationEquipPlantComponent control={control} name="saleInspectionDetails.minimumInfrastructureMachinery" />
                        )}
                        <QualityControlAndPackageComponent control={control} qualityControlName="saleInspectionDetails.equipmentForQualityControl" packageName="saleInspectionDetails.technicalAndFormulationPlant" />
                    </div>

                    <div className="flex flex-row items-center justify-end">
                        <Button
                            type="button"
                            onClick={onPrev}
                            className="w-48 h-14 mr-5 mt-7 text-olms-primary-green bg-olms-primary-white text-xl py-5 px-4 rounded-md hover:opacity-90 focus:outline-none border-2 rounded-lg border-olms-primary-green flex justify-between items-center"
                        >
                            <ChevronLeft style={{ width: "30px", height: "30px" }} />
                            <span className="flex-grow text-center">Prev</span>
                        </Button>
                        <Button
                            type="submit"
                            className="w-48 h-14 bg-olms-linear-gradient mt-7 text-white text-xl py-4 px-4 rounded-md hover:opacity-90 focus:outline-none"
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
};

export default ManufacturingInspectionStepFive;
