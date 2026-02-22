'use client';

import { FC, useEffect, useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Text } from '@/components/ui/typography';
import { ApplicationStatus } from '@/sharedinterfaces/applicationStatus/applicationStatus.interface';
import { A2NonEditOiledSchema } from '@/sharedvalidation/insepection-reports-schema';
import { FertilizerFandA2InspectionReport } from '@/sharedinterfaces/fertilizers/reports/fertilizerInspectionReport.interface';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { EquipmentCardData } from '../shared/EquipmentCardData';
import { ConfirmDialog } from '@/components/shared/models/ConfirmDialog';

interface InspectionBlockProps {
    applicationData: ApplicationStatus;
    onNext: (data: Partial<FertilizerFandA2InspectionReport>) => void;
    onPrevious: () => void;
}

const A2NonEdibleFertilizers: FC<InspectionBlockProps> = ({ applicationData, onNext, onPrevious }) => {
    const equipData = (applicationData?.verificationData as FertilizerFandA2InspectionReport)?.equipmentInspectionReport;

    const _defaultValues: Partial<FertilizerFandA2InspectionReport> = {
        equipmentInspectionReport: {
            equipNonEdibleReport: {
                hotAirOven: {
                    specification: equipData?.equipNonEdibleReport?.hotAirOven?.specification ?? 'Chamber size 24’’x24’’x24’’',
                    numberOfEquip: equipData?.equipNonEdibleReport?.hotAirOven?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipNonEdibleReport?.hotAirOven?.workingCondition ?? undefined,
                },
                rotaryShaker: {
                    numberOfEquip: equipData?.equipNonEdibleReport?.rotaryShaker?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipNonEdibleReport?.rotaryShaker?.workingCondition ?? undefined,
                },
                vacuumFiltration: {
                    numberOfEquip: equipData?.equipNonEdibleReport?.vacuumFiltration?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipNonEdibleReport?.vacuumFiltration?.workingCondition ?? undefined,
                },
                vacuumPump: {
                    numberOfEquip: equipData?.equipNonEdibleReport?.vacuumPump?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipNonEdibleReport?.vacuumPump?.workingCondition ?? undefined,
                },
                phMeter: {
                    numberOfEquip: equipData?.equipNonEdibleReport?.phMeter?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipNonEdibleReport?.phMeter?.workingCondition ?? undefined,
                },
                weighingBalance: {
                    numberOfEquip: equipData?.equipNonEdibleReport?.weighingBalance?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipNonEdibleReport?.weighingBalance?.workingCondition ?? undefined,
                },
                conductivityMeter: {
                    numberOfEquip: equipData?.equipNonEdibleReport?.conductivityMeter?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipNonEdibleReport?.conductivityMeter?.workingCondition ?? undefined,
                },
                flamePhotometer: {
                    numberOfEquip: equipData?.equipNonEdibleReport?.flamePhotometer?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipNonEdibleReport?.flamePhotometer?.workingCondition ?? undefined,
                },
                spectrophotometer: {
                    specification: equipData?.equipNonEdibleReport?.hotAirOven?.specification ?? '360-960 nm',
                    numberOfEquip: equipData?.equipNonEdibleReport?.spectrophotometer?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipNonEdibleReport?.spectrophotometer?.workingCondition ?? undefined,
                },
                muffleFurnace: {
                    numberOfEquip: equipData?.equipNonEdibleReport?.muffleFurnace?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipNonEdibleReport?.muffleFurnace?.workingCondition ?? undefined,
                },
                cumStirrer: {
                    numberOfEquip: equipData?.equipNonEdibleReport?.cumStirrer?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipNonEdibleReport?.cumStirrer?.workingCondition ?? undefined,
                },
                atomicAbsorption: {
                    numberOfEquip: equipData?.equipNonEdibleReport?.atomicAbsorption?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipNonEdibleReport?.atomicAbsorption?.workingCondition ?? undefined,
                },
                assemblyForAAS: {
                    numberOfEquip: equipData?.equipNonEdibleReport?.assemblyForAAS?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipNonEdibleReport?.assemblyForAAS?.workingCondition ?? undefined,
                },
                digestionUnit: {
                    numberOfEquip: equipData?.equipNonEdibleReport?.digestionUnit?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipNonEdibleReport?.digestionUnit?.workingCondition ?? undefined,
                },
                distillationAssembly: {
                    numberOfEquip: equipData?.equipNonEdibleReport?.distillationAssembly?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipNonEdibleReport?.distillationAssembly?.workingCondition ?? undefined,
                },
                exhaustFacility: {
                    numberOfEquip: equipData?.equipNonEdibleReport?.exhaustFacility?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipNonEdibleReport?.exhaustFacility?.workingCondition ?? undefined,
                },
                refluxing: {
                    numberOfEquip: equipData?.equipNonEdibleReport?.refluxing?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipNonEdibleReport?.refluxing?.workingCondition ?? undefined,
                },
            },
        },
    };

    const form = useForm<FertilizerFandA2InspectionReport>({
        resolver: zodResolver(A2NonEditOiledSchema as any),
        mode: 'all',
        defaultValues: _defaultValues,
    });

    const { control, reset, formState: { isValid } } = form;

    useEffect(() => {
        reset(_defaultValues);
    }, [applicationData, reset]);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [submitData, setSubmitData] = useState<Partial<FertilizerFandA2InspectionReport> | undefined>(undefined)

    const onSubmit = (data: Partial<FertilizerFandA2InspectionReport>) => {
        const nonEdibleReport = data.equipmentInspectionReport?.equipNonEdibleReport;

        if (nonEdibleReport) {
            nonEdibleReport.hotAirOven.title = 'Hot air oven (up to 250°C)';
            nonEdibleReport.rotaryShaker.title = 'Rotary shaker';
            nonEdibleReport.vacuumFiltration.title = 'Vacuum filtration device';
            nonEdibleReport.vacuumPump.title = 'Vacuum Pump';
            nonEdibleReport.phMeter.title = 'pH Meter';
            nonEdibleReport.weighingBalance.title = 'Electronic weighing balance';
            nonEdibleReport.conductivityMeter.title = 'Conductivity meter';
            nonEdibleReport.flamePhotometer.title = 'Flame photometer';
            nonEdibleReport.spectrophotometer.title = 'Spectrophotometer';
            nonEdibleReport.muffleFurnace.title = 'Muffle Furnace';
            nonEdibleReport.cumStirrer.title = 'Hot plate cum stirrer';
            nonEdibleReport.atomicAbsorption.title = 'Atomic Absorption Spectrophotometer';
            nonEdibleReport.assemblyForAAS.title = 'Cold vapour mercury analyser or vapor generator assembly for AAS';
            nonEdibleReport.digestionUnit.title = 'Kjeldahl Digestion unit';
            nonEdibleReport.distillationAssembly.title = 'Kjeldahl distillation assembly';
            nonEdibleReport.exhaustFacility.title = 'Fume hood with exhaust facility';
            nonEdibleReport.refluxing.title = 'Soxhlet apparatus for refluxing';
        }
        setSubmitData(data);
        setIsModalOpen(true);
    };
    const onerror = (error: unknown) => {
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
            <form onSubmit={form.handleSubmit(onSubmit, onerror)}>
                <div className="mb-16 gap-x-12 gap-y-7">
                    <div>
                        <Text className="text-2xl text-2xl font-semibold text-olms-primary-dark-blue mt-5 mb-3">
                            Equipment Inspection Report for Non-edible Oiled Cake Fertilizers
                        </Text>
                    </div>

                    <div>
                        <Text className="mt-4 text-2xl font-semibold text-olms-primary-dark-blue mt-5 mb-3">
                            List Of The Equipment Required
                            <span className="text-olms-secondary-red"> *</span>
                        </Text>
                    </div>

                    <div className="w-full rounded-lg border border-[#2F4859] bg-white pl-3 pr-3 opacity-100">
                        <Accordion type="single" collapsible defaultValue="item-1">
                            <AccordionItem value="item-1">
                                <AccordionTrigger>
                                    <Text className="text-md font-semibold text-[#0B5F72]">Equipments</Text>
                                </AccordionTrigger>
                                <AccordionContent>
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipNonEdibleReport.hotAirOven"
                                        title="Hot air oven (up to 250°C)"
                                        specification
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipNonEdibleReport.rotaryShaker"
                                        title="Rotary shaker"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipNonEdibleReport.vacuumFiltration"
                                        title="Vacuum filtration device"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipNonEdibleReport.vacuumPump"
                                        title="Vacuum pump"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipNonEdibleReport.phMeter"
                                        title="pH Meter"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipNonEdibleReport.weighingBalance"
                                        title="Electronic weighing balance"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipNonEdibleReport.conductivityMeter"
                                        title="Conductivity meter"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipNonEdibleReport.flamePhotometer"
                                        title="Flame photometer"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipNonEdibleReport.spectrophotometer"
                                        title="Spectrophotometer"
                                        specification
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipNonEdibleReport.muffleFurnace"
                                        title="Muffle Furnace"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipNonEdibleReport.cumStirrer"
                                        title="Hot plate cum stirrer"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipNonEdibleReport.atomicAbsorption"
                                        title="Atomic Absorption Spectrophotometer"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipNonEdibleReport.assemblyForAAS"
                                        title="Cold vapour mercury analyser or vapor generator assembly for AAS"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipNonEdibleReport.digestionUnit"
                                        title="Kjeldahl Digestion unit"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipNonEdibleReport.distillationAssembly"
                                        title="Kjeldahl distillation assembly"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipNonEdibleReport.exhaustFacility"
                                        title="Fume hood with exhaust facility"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipNonEdibleReport.refluxing"
                                        title="Soxhlet apparatus for refluxing"
                                    />
                                </AccordionContent>
                            </AccordionItem>
                        </Accordion>
                    </div>
                </div>

                <div className="flex flex-row items-center justify-end">
                    {/* <Button
                        type="button"
                        onClick={onPrevious}
                        className="w-48 h-14 bg-olms-linear-gradient mt-7 text-white text-xl py-4 px-4 rounded-md hover:opacity-90 focus:outline-none"
                        style={{
                            background: 'linear-gradient(207deg, #4BBA5C 0%, #008F83 100%)',
                        }}
                    >
                        <ChevronLeft style={{ width: '30px', height: '30px' }} />
                        <span className="flex-grow text-center">Previous</span>
                    </Button> */}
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

export default A2NonEdibleFertilizers;
