import { FC, useEffect, useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { ChevronRight } from 'lucide-react';
import { Text } from '@/components/ui/typography';
import { ApplicationStatus } from '@/sharedinterfaces/applicationStatus/applicationStatus.interface';
import { FertilizerFandA2InspectionReport } from '@/sharedinterfaces/fertilizers/reports/fertilizerInspectionReport.interface';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { EquipmentCardData } from '../shared/EquipmentCardData';
import { A2VinasseResidueGlutamicAcid18LiquidSchema } from '@/sharedvalidation/insepection-reports-schema';
import { ConfirmDialog } from '@/components/shared/models/ConfirmDialog';

interface InspectionBlockProps {
    applicationData: ApplicationStatus;
    onNext: (data: Partial<FertilizerFandA2InspectionReport>) => void;
    onPrevious: () => void;
}

const A2VinasseResidueGlutamicAcid18LiquidFertilizers: FC<InspectionBlockProps> = ({ applicationData, onNext }) => {
    const equipData = (applicationData?.verificationData as FertilizerFandA2InspectionReport)?.equipmentInspectionReport
        ?.equipVinasseResidueGlutamicAcid18LiquidReport;

    const _defaultValues: Partial<FertilizerFandA2InspectionReport> = {
        equipmentInspectionReport: {
            equipVinasseResidueGlutamicAcid18LiquidReport: {
                rotaryShaker: {
                    numberOfEquip: equipData?.rotaryShaker?.numberOfEquip,
                    workingCondition: equipData?.rotaryShaker?.workingCondition,
                },
                pHMeter: {
                    numberOfEquip: equipData?.pHMeter?.numberOfEquip,
                    workingCondition: equipData?.pHMeter?.workingCondition,
                },
                pycnometer: {
                    numberOfEquip: equipData?.pycnometer?.numberOfEquip,
                    workingCondition: equipData?.pycnometer?.workingCondition,
                },
                analyticalBalance: {
                    numberOfEquip: equipData?.analyticalBalance?.numberOfEquip,
                    workingCondition: equipData?.analyticalBalance?.workingCondition,
                },
                rotaryEvaporatorOrHotAirOvenOrHotPlate: {
                    numberOfEquip: equipData?.rotaryEvaporatorOrHotAirOvenOrHotPlate?.numberOfEquip,
                    workingCondition: equipData?.rotaryEvaporatorOrHotAirOvenOrHotPlate?.workingCondition,
                },
                magneticStirrerWithTempControl: {
                    numberOfEquip: equipData?.magneticStirrerWithTempControl?.numberOfEquip,
                    workingCondition: equipData?.magneticStirrerWithTempControl?.workingCondition,
                },
                constantTempWaterBath: {
                    numberOfEquip: equipData?.constantTempWaterBath?.numberOfEquip,
                    workingCondition: equipData?.constantTempWaterBath?.workingCondition,
                },
                whatman934AHFilter: {
                    numberOfEquip: equipData?.whatman934AHFilter?.numberOfEquip,
                    workingCondition: equipData?.whatman934AHFilter?.workingCondition,
                },
                uhplcSystemWithFLD: {
                    numberOfEquip: equipData?.uhplcSystemWithFLD?.numberOfEquip,
                    workingCondition: equipData?.uhplcSystemWithFLD?.workingCondition,
                },
                chromatographyColumnC18_4um: {
                    numberOfEquip: equipData?.chromatographyColumnC18_4um?.numberOfEquip,
                    workingCondition: equipData?.chromatographyColumnC18_4um?.workingCondition,
                },
                adjustableMicropipettes: {
                    numberOfEquip: equipData?.adjustableMicropipettes?.numberOfEquip,
                    workingCondition: equipData?.adjustableMicropipettes?.workingCondition,
                },
                vortexMixer: {
                    numberOfEquip: equipData?.vortexMixer?.numberOfEquip,
                    workingCondition: equipData?.vortexMixer?.workingCondition,
                },
                heatingBlock: {
                    numberOfEquip: equipData?.heatingBlock?.numberOfEquip,
                    workingCondition: equipData?.heatingBlock?.workingCondition,
                },
                laboratoryOven: {
                    numberOfEquip: equipData?.laboratoryOven?.numberOfEquip,
                    workingCondition: equipData?.laboratoryOven?.workingCondition,
                },
            },
        },
    };

    const form = useForm<FertilizerFandA2InspectionReport>({
        resolver: zodResolver(A2VinasseResidueGlutamicAcid18LiquidSchema as any),
        mode: 'all',
        defaultValues: _defaultValues,
    });

    const {
        control,
        reset,
        formState: { isValid },
    } = form;

    useEffect(() => {
        reset(_defaultValues);
    }, [applicationData, reset]);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [submitData, setSubmitData] = useState<Partial<FertilizerFandA2InspectionReport> | undefined>(undefined)

    const onSubmit = (data: Partial<FertilizerFandA2InspectionReport>) => {
        const report = data.equipmentInspectionReport?.equipVinasseResidueGlutamicAcid18LiquidReport;

        if (report) {
            report.rotaryShaker.title = 'Rotary Shaker';
            report.pHMeter.title = 'pH Meter';
            report.pycnometer.title = 'Pycnometer';
            report.analyticalBalance.title = 'Analytical Balance';
            report.rotaryEvaporatorOrHotAirOvenOrHotPlate.title = 'Rotary evaporator or hot air oven or hot plate';
            report.magneticStirrerWithTempControl.title = 'Magnetic stirrer with temperature control';
            report.constantTempWaterBath.title = 'Constant temperature water bath';
            report.whatman934AHFilter.title = 'Whatman grade 934-AH rtu glass microfiber filters';
            report.uhplcSystemWithFLD.title = 'UHPLC system with FLD';
            report.chromatographyColumnC18_4um.title = 'Chromatography column: C18 (3.9 mm x 150 mm); 4µ (particle size)';
            report.adjustableMicropipettes.title = 'Adjustable micropipettes (10, 20, 200 and 1000 µl) and tips';
            report.vortexMixer.title = 'Vortex Mixer';
            report.heatingBlock.title = 'Heating Block';
            report.laboratoryOven.title = 'Laboratory Oven';
        }

        setSubmitData(data);
        setIsModalOpen(true);
    };

    const onError = (error: unknown) => {
        console.log('error', error);
    };

    const cancelRenewalDialoge = () => {
        setIsModalOpen(false);
    };

    const confirmOk = () => {
        setIsModalOpen(false);
        if (submitData) {
            onNext(submitData);
        }
    };

    return (
        <FormProvider {...form}>
            <ConfirmDialog
                open={isModalOpen}
                onOpenChange={setIsModalOpen}
                onConfirm={confirmOk}
                onCancel={cancelRenewalDialoge}
                message={`Once submitted, you cannot make any changes to the report`}
                confirmText="Confirm"
                cancelText="Cancel"
            />
            <form onSubmit={form.handleSubmit(onSubmit, onError)}>
                <div className="mb-16 gap-x-12 gap-y-7">
                    <Text className="text-2xl font-semibold text-olms-primary-dark-blue mt-5 mb-3">
                        Equipment Inspection Report for Vinasse Residue Glutamic Acid 18% Liquid Fertilizer
                    </Text>

                    <Text className="mt-4 text-2xl font-semibold text-olms-primary-dark-blue mt-5 mb-3">
                        List Of The Equipment Required
                        <span className="text-olms-secondary-red"> *</span>
                    </Text>

                    <div className="w-full rounded-lg border border-[#2F4859] bg-white pl-3 pr-3 opacity-100">
                        <Accordion type="single" collapsible defaultValue="item-1">
                            <AccordionItem value="item-1">
                                <AccordionTrigger>
                                    <Text className="text-md font-semibold text-[#0B5F72]">Equipments</Text>
                                </AccordionTrigger>
                                <AccordionContent>
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipVinasseResidueGlutamicAcid18LiquidReport.rotaryShaker"
                                        title="Rotary Shaker"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipVinasseResidueGlutamicAcid18LiquidReport.pHMeter"
                                        title="pH Meter"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipVinasseResidueGlutamicAcid18LiquidReport.pycnometer"
                                        title="Pycnometer"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipVinasseResidueGlutamicAcid18LiquidReport.analyticalBalance"
                                        title="Analytical Balance"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipVinasseResidueGlutamicAcid18LiquidReport.rotaryEvaporatorOrHotAirOvenOrHotPlate"
                                        title="Rotary evaporator or hot air oven or hot plate"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipVinasseResidueGlutamicAcid18LiquidReport.magneticStirrerWithTempControl"
                                        title="Magnetic stirrer with temperature control"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipVinasseResidueGlutamicAcid18LiquidReport.constantTempWaterBath"
                                        title="Constant temperature water bath"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipVinasseResidueGlutamicAcid18LiquidReport.whatman934AHFilter"
                                        title="Whatman grade 934-AH rtu glass microfiber filters"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipVinasseResidueGlutamicAcid18LiquidReport.uhplcSystemWithFLD"
                                        title="UHPLC system with FLD"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipVinasseResidueGlutamicAcid18LiquidReport.chromatographyColumnC18_4um"
                                        title="Chromatography column: C18 (3.9 mm x 150 mm); 4µ (particle size)"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipVinasseResidueGlutamicAcid18LiquidReport.adjustableMicropipettes"
                                        title="Adjustable micropipettes (10, 20, 200 and 1000 µl) and tips"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipVinasseResidueGlutamicAcid18LiquidReport.vortexMixer"
                                        title="Vortex Mixer"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipVinasseResidueGlutamicAcid18LiquidReport.heatingBlock"
                                        title="Heating Block"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipVinasseResidueGlutamicAcid18LiquidReport.laboratoryOven"
                                        title="Laboratory Oven"
                                    />
                                </AccordionContent>
                            </AccordionItem>
                        </Accordion>
                    </div>
                </div>

                <div className="flex flex-row items-center justify-end">
                    <Button
                        type="submit"
                        className="mt-7 h-14 w-48 rounded-md bg-olms-linear-gradient px-4 py-4 text-xl text-white hover:opacity-90 focus:outline-none"
                        style={{ backgroundColor: isValid ? '#4BBA5C' : '#D9534F' }}
                    >
                        <span className="flex-grow text-center">Next</span>
                        <ChevronRight style={{ width: '30px', height: '30px' }} />
                    </Button>
                </div>
            </form>
        </FormProvider>
    );
};

export default A2VinasseResidueGlutamicAcid18LiquidFertilizers;
