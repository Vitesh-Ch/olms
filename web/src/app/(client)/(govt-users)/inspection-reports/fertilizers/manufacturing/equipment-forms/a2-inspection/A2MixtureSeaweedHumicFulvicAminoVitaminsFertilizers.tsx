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
import { A2MixtureSeaweedHumicFulvicAminoVitaminsSchema } from '@/sharedvalidation/insepection-reports-schema';
import { ConfirmDialog } from '@/components/shared/models/ConfirmDialog';

interface InspectionBlockProps {
    applicationData: ApplicationStatus;
    onNext: (data: Partial<FertilizerFandA2InspectionReport>) => void;
    onPrevious: () => void;
}

const A2MixtureSeaweedHumicFulvicAminoVitaminsFertilizers: FC<InspectionBlockProps> = ({ applicationData, onNext }) => {
    const equipData = (applicationData?.verificationData as FertilizerFandA2InspectionReport)?.equipmentInspectionReport
        ?.equipMixtureSeaweedHumicFulvicAminoVitaminsLiquidReport;

    const _defaultValues: Partial<FertilizerFandA2InspectionReport> = {
        equipmentInspectionReport: {
            equipMixtureSeaweedHumicFulvicAminoVitaminsLiquidReport: {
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
                rotaryEvaporatorOrHotAirOvenOrHotPlate2: {
                    numberOfEquip: equipData?.rotaryEvaporatorOrHotAirOvenOrHotPlate2?.numberOfEquip,
                    workingCondition: equipData?.rotaryEvaporatorOrHotAirOvenOrHotPlate2?.workingCondition,
                },
                vortexMixer: {
                    numberOfEquip: equipData?.vortexMixer?.numberOfEquip,
                    workingCondition: equipData?.vortexMixer?.workingCondition,
                },
                hplcRIDSystem: {
                    numberOfEquip: equipData?.hplcRIDSystem?.numberOfEquip,
                    workingCondition: equipData?.hplcRIDSystem?.workingCondition,
                },
                highSpeedCentrifuge: {
                    numberOfEquip: equipData?.highSpeedCentrifuge?.numberOfEquip,
                    workingCondition: equipData?.highSpeedCentrifuge?.workingCondition,
                },
                syringeFilter045: {
                    numberOfEquip: equipData?.syringeFilter045?.numberOfEquip,
                    workingCondition: equipData?.syringeFilter045?.workingCondition,
                },
                dryingOven: {
                    numberOfEquip: equipData?.dryingOven?.numberOfEquip,
                    workingCondition: equipData?.dryingOven?.workingCondition,
                },
                spectrophotometer: {
                    numberOfEquip: equipData?.spectrophotometer?.numberOfEquip,
                    workingCondition: equipData?.spectrophotometer?.workingCondition,
                },
                peristalticPump: {
                    numberOfEquip: equipData?.peristalticPump?.numberOfEquip,
                    workingCondition: equipData?.peristalticPump?.workingCondition,
                },
                muffleFurnace: {
                    numberOfEquip: equipData?.muffleFurnace?.numberOfEquip,
                    workingCondition: equipData?.muffleFurnace?.workingCondition,
                },
                rotatingShakingMixer: {
                    numberOfEquip: equipData?.rotatingShakingMixer?.numberOfEquip,
                    workingCondition: equipData?.rotatingShakingMixer?.workingCondition,
                },
                dessicator: {
                    numberOfEquip: equipData?.dessicator?.numberOfEquip,
                    workingCondition: equipData?.dessicator?.workingCondition,
                },
                uhplcSystemWithFLD: {
                    numberOfEquip: equipData?.uhplcSystemWithFLD?.numberOfEquip,
                    workingCondition: equipData?.uhplcSystemWithFLD?.workingCondition,
                },
                chromatographyColumnC18_3_9x150_4u: {
                    numberOfEquip: equipData?.chromatographyColumnC18_3_9x150_4u?.numberOfEquip,
                    workingCondition: equipData?.chromatographyColumnC18_3_9x150_4u?.workingCondition,
                },
                adjustableMicropipettes: {
                    numberOfEquip: equipData?.adjustableMicropipettes?.numberOfEquip,
                    workingCondition: equipData?.adjustableMicropipettes?.workingCondition,
                },
                heatingBlock: {
                    numberOfEquip: equipData?.heatingBlock?.numberOfEquip,
                    workingCondition: equipData?.heatingBlock?.workingCondition,
                },
                chromatographyColumnC18_250x4_6mm_5u: {
                    numberOfEquip: equipData?.chromatographyColumnC18_250x4_6mm_5u?.numberOfEquip,
                    workingCondition: equipData?.chromatographyColumnC18_250x4_6mm_5u?.workingCondition,
                },
                uvDetector: {
                    numberOfEquip: equipData?.uvDetector?.numberOfEquip,
                    workingCondition: equipData?.uvDetector?.workingCondition,
                },
                syringeFilter022: {
                    numberOfEquip: equipData?.syringeFilter022?.numberOfEquip,
                    workingCondition: equipData?.syringeFilter022?.workingCondition,
                },
            },
        },
    };

    const form = useForm<FertilizerFandA2InspectionReport>({
        resolver: zodResolver(A2MixtureSeaweedHumicFulvicAminoVitaminsSchema as any),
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
        const report = data.equipmentInspectionReport?.equipMixtureSeaweedHumicFulvicAminoVitaminsLiquidReport;

        if (report) {
            report.rotaryShaker.title = 'Rotary Shaker';
            report.pHMeter.title = 'pH Meter';
            report.pycnometer.title = 'Pycnometer';
            report.analyticalBalance.title = 'Analytical Balance';
            report.rotaryEvaporatorOrHotAirOvenOrHotPlate.title = 'Rotary evaporator or hot air oven or hot plate';
            report.magneticStirrerWithTempControl.title = 'Magnetic stirrer with temperature control';
            report.constantTempWaterBath.title = 'Constant temperature water bath';
            report.whatman934AHFilter.title = 'Whatman grade 934-AH rtu glass microfiber filters';
            report.rotaryEvaporatorOrHotAirOvenOrHotPlate2.title = 'Rotary evaporator or hot air oven or hot plate';
            report.vortexMixer.title = 'Vortex Mixer';
            report.hplcRIDSystem.title = 'HPLC-RID System';
            report.highSpeedCentrifuge.title = 'High Speed Centrifuge';
            report.syringeFilter045.title = '0.45 µ syringe filter';
            report.dryingOven.title = 'Drying oven';
            report.spectrophotometer.title = 'Spectrophotometer';
            report.peristalticPump.title = 'Peristaltic pump';
            report.muffleFurnace.title = 'Muffle Furnace';
            report.rotatingShakingMixer.title = 'Rotating Shaking mixer';
            report.dessicator.title = 'Dessicator';
            report.uhplcSystemWithFLD.title = 'UHPLC system with FLD';
            report.chromatographyColumnC18_3_9x150_4u.title = 'Chromatography column: C18 (3.9 mm x 150 mm); 4µ';
            report.adjustableMicropipettes.title = 'Adjustable micropipettes (10, 20, 200 and 1000 µl) and tips';
            report.heatingBlock.title = 'Heating Block';
            report.chromatographyColumnC18_250x4_6mm_5u.title = 'Chromatography column: C18 (250 mm x 4.6 mm); 5µ';
            report.uvDetector.title = 'UV detector';
            report.syringeFilter022.title = '0.22 µ syringe filter';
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
                        Equipment Inspection Report for Mixture of Seaweed, Humic, Fulvic, Amino & Vitamins Fertilizer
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
                                        name="equipmentInspectionReport.equipMixtureSeaweedHumicFulvicAminoVitaminsLiquidReport.rotaryShaker"
                                        title="Rotary Shaker"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipMixtureSeaweedHumicFulvicAminoVitaminsLiquidReport.pHMeter"
                                        title="pH Meter"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipMixtureSeaweedHumicFulvicAminoVitaminsLiquidReport.pycnometer"
                                        title="Pycnometer"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipMixtureSeaweedHumicFulvicAminoVitaminsLiquidReport.analyticalBalance"
                                        title="Analytical Balance"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipMixtureSeaweedHumicFulvicAminoVitaminsLiquidReport.rotaryEvaporatorOrHotAirOvenOrHotPlate"
                                        title="Rotary evaporator or hot air oven or hot plate"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipMixtureSeaweedHumicFulvicAminoVitaminsLiquidReport.magneticStirrerWithTempControl"
                                        title="Magnetic stirrer with temperature control"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipMixtureSeaweedHumicFulvicAminoVitaminsLiquidReport.constantTempWaterBath"
                                        title="Constant temperature water bath"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipMixtureSeaweedHumicFulvicAminoVitaminsLiquidReport.whatman934AHFilter"
                                        title="Whatman grade 934-AH rtu glass microfiber filters"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipMixtureSeaweedHumicFulvicAminoVitaminsLiquidReport.rotaryEvaporatorOrHotAirOvenOrHotPlate2"
                                        title="Rotary evaporator or hot air oven or hot plate"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipMixtureSeaweedHumicFulvicAminoVitaminsLiquidReport.vortexMixer"
                                        title="Vortex Mixer"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipMixtureSeaweedHumicFulvicAminoVitaminsLiquidReport.hplcRIDSystem"
                                        title="HPLC-RID System"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipMixtureSeaweedHumicFulvicAminoVitaminsLiquidReport.highSpeedCentrifuge"
                                        title="High Speed Centrifuge"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipMixtureSeaweedHumicFulvicAminoVitaminsLiquidReport.syringeFilter045"
                                        title="0.45 µ syringe filter"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipMixtureSeaweedHumicFulvicAminoVitaminsLiquidReport.dryingOven"
                                        title="Drying oven"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipMixtureSeaweedHumicFulvicAminoVitaminsLiquidReport.spectrophotometer"
                                        title="Spectrophotometer"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipMixtureSeaweedHumicFulvicAminoVitaminsLiquidReport.peristalticPump"
                                        title="Peristaltic pump"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipMixtureSeaweedHumicFulvicAminoVitaminsLiquidReport.muffleFurnace"
                                        title="Muffle Furnace"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipMixtureSeaweedHumicFulvicAminoVitaminsLiquidReport.rotatingShakingMixer"
                                        title="Rotating Shaking mixer"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipMixtureSeaweedHumicFulvicAminoVitaminsLiquidReport.dessicator"
                                        title="Dessicator"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipMixtureSeaweedHumicFulvicAminoVitaminsLiquidReport.uhplcSystemWithFLD"
                                        title="UHPLC system with FLD"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipMixtureSeaweedHumicFulvicAminoVitaminsLiquidReport.chromatographyColumnC18_3_9x150_4u"
                                        title="Chromatography column: C18 (3.9 mm x 150 mm); 4µ"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipMixtureSeaweedHumicFulvicAminoVitaminsLiquidReport.adjustableMicropipettes"
                                        title="Adjustable micropipettes (10, 20, 200 and 1000 µl) and tips"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipMixtureSeaweedHumicFulvicAminoVitaminsLiquidReport.heatingBlock"
                                        title="Heating Block"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipMixtureSeaweedHumicFulvicAminoVitaminsLiquidReport.chromatographyColumnC18_250x4_6mm_5u"
                                        title="Chromatography column: C18 (250 mm x 4.6 mm); 5µ"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipMixtureSeaweedHumicFulvicAminoVitaminsLiquidReport.uvDetector"
                                        title="UV detector"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipMixtureSeaweedHumicFulvicAminoVitaminsLiquidReport.syringeFilter022"
                                        title="0.22 µ syringe filter"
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

export default A2MixtureSeaweedHumicFulvicAminoVitaminsFertilizers;
