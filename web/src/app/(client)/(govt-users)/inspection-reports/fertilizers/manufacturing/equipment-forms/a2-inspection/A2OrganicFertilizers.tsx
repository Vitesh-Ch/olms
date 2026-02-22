'use client';

import { FC, useEffect, useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Text } from '@/components/ui/typography';
import { ApplicationStatus } from '@/sharedinterfaces/applicationStatus/applicationStatus.interface';
import { A2OrganicFertilizersSchema } from '@/sharedvalidation/insepection-reports-schema';
import { FertilizerFandA2InspectionReport } from '@/sharedinterfaces/fertilizers/reports/fertilizerInspectionReport.interface';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { EquipmentCardData } from '../shared/EquipmentCardData';
import { ConfirmDialog } from '@/components/shared/models/ConfirmDialog';

interface InspectionBlockProps {
    applicationData: ApplicationStatus;
    onNext: (data: Partial<FertilizerFandA2InspectionReport>) => void;
    onPrevious: () => void;
}

const A2OrganicFertilizers: FC<InspectionBlockProps> = ({ applicationData, onNext, onPrevious }) => {
    const equipData = (applicationData?.verificationData as FertilizerFandA2InspectionReport)?.equipmentInspectionReport;

    const _defaultValues: Partial<FertilizerFandA2InspectionReport> = {
        equipmentInspectionReport: {
            equipOrganicFertlizersReport: {
                hotAirOven: {
                    specification:
                        equipData?.equipOrganicFertlizersReport?.hotAirOven?.specification ?? 'Chamber size 24’’x24’’x24’’',
                    numberOfEquip: equipData?.equipOrganicFertlizersReport?.hotAirOven?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipOrganicFertlizersReport?.hotAirOven?.workingCondition ?? undefined,
                },
                rotaryShaker: {
                    numberOfEquip: equipData?.equipOrganicFertlizersReport?.rotaryShaker?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipOrganicFertlizersReport?.rotaryShaker?.workingCondition ?? undefined,
                },
                vacuumFiltration: {
                    numberOfEquip: equipData?.equipOrganicFertlizersReport?.vacuumFiltration?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipOrganicFertlizersReport?.vacuumFiltration?.workingCondition ?? undefined,
                },
                vacuumPump: {
                    numberOfEquip: equipData?.equipOrganicFertlizersReport?.vacuumPump?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipOrganicFertlizersReport?.vacuumPump?.workingCondition ?? undefined,
                },
                phMeter: {
                    numberOfEquip: equipData?.equipOrganicFertlizersReport?.phMeter?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipOrganicFertlizersReport?.phMeter?.workingCondition ?? undefined,
                },
                weighingBalance: {
                    numberOfEquip: equipData?.equipOrganicFertlizersReport?.weighingBalance?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipOrganicFertlizersReport?.weighingBalance?.workingCondition ?? undefined,
                },
                conductivityMeter: {
                    numberOfEquip: equipData?.equipOrganicFertlizersReport?.conductivityMeter?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipOrganicFertlizersReport?.conductivityMeter?.workingCondition ?? undefined,
                },
                flamePhotometer: {
                    numberOfEquip: equipData?.equipOrganicFertlizersReport?.flamePhotometer?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipOrganicFertlizersReport?.flamePhotometer?.workingCondition ?? undefined,
                },
                spectrophotometer: {
                    specification: equipData?.equipOrganicFertlizersReport?.hotAirOven?.specification ?? '360-960 nm',
                    numberOfEquip: equipData?.equipOrganicFertlizersReport?.spectrophotometer?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipOrganicFertlizersReport?.spectrophotometer?.workingCondition ?? undefined,
                },
                muffleFurnace: {
                    numberOfEquip: equipData?.equipOrganicFertlizersReport?.muffleFurnace?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipOrganicFertlizersReport?.muffleFurnace?.workingCondition ?? undefined,
                },
                cumStirrer: {
                    numberOfEquip: equipData?.equipOrganicFertlizersReport?.cumStirrer?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipOrganicFertlizersReport?.cumStirrer?.workingCondition ?? undefined,
                },
                atomicAbsorption: {
                    numberOfEquip: equipData?.equipOrganicFertlizersReport?.atomicAbsorption?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipOrganicFertlizersReport?.atomicAbsorption?.workingCondition ?? undefined,
                },
                assemblyForAAS: {
                    numberOfEquip: equipData?.equipOrganicFertlizersReport?.assemblyForAAS?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipOrganicFertlizersReport?.assemblyForAAS?.workingCondition ?? undefined,
                },
                digestionUnit: {
                    numberOfEquip: equipData?.equipOrganicFertlizersReport?.digestionUnit?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipOrganicFertlizersReport?.digestionUnit?.workingCondition ?? undefined,
                },
                distillationAssembly: {
                    numberOfEquip: equipData?.equipOrganicFertlizersReport?.distillationAssembly?.numberOfEquip ?? undefined,
                    workingCondition:
                        equipData?.equipOrganicFertlizersReport?.distillationAssembly?.workingCondition ?? undefined,
                },
                exhaustFacility: {
                    numberOfEquip: equipData?.equipOrganicFertlizersReport?.exhaustFacility?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipOrganicFertlizersReport?.exhaustFacility?.workingCondition ?? undefined,
                },
                refluxing: {
                    numberOfEquip: equipData?.equipOrganicFertlizersReport?.refluxing?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipOrganicFertlizersReport?.refluxing?.workingCondition ?? undefined,
                },
            },
        },
    };

    const form = useForm<FertilizerFandA2InspectionReport>({
        resolver: zodResolver(A2OrganicFertilizersSchema as any),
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
        const organicReport = data.equipmentInspectionReport?.equipOrganicFertlizersReport;

        if (organicReport) {
            organicReport.hotAirOven.title = 'Hot air oven (up to 250°C)';
            organicReport.rotaryShaker.title = 'Rotary shaker';
            organicReport.vacuumFiltration.title = 'Vacuum filtration device';
            organicReport.vacuumPump.title = 'Vacuum Pump';
            organicReport.phMeter.title = 'pH Meter';
            organicReport.weighingBalance.title = 'Electronic weighing balance';
            organicReport.conductivityMeter.title = 'Conductivity meter';
            organicReport.flamePhotometer.title = 'Flame photometer';
            organicReport.spectrophotometer.title = 'Spectrophotometer';
            organicReport.muffleFurnace.title = 'Muffle Furnace';
            organicReport.cumStirrer.title = 'Hot plate cum stirrer';
            organicReport.atomicAbsorption.title = 'Atomic Absorption Spectrophotometer';
            organicReport.assemblyForAAS.title = 'Cold vapour mercury analyser or vapor generator assembly for AAS';
            organicReport.digestionUnit.title = 'Kjeldahl Digestion unit';
            organicReport.distillationAssembly.title = 'Kjeldahl distillation assembly';
            organicReport.exhaustFacility.title = 'Fume hood with exhaust facility';
            organicReport.refluxing.title = 'Soxhlet apparatus for refluxing';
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
                            Equipment Inspection Report for Organic Fertilizers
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
                                        name="equipmentInspectionReport.equipOrganicFertlizersReport.hotAirOven"
                                        title="Hot air oven (up to 250°C)"
                                        specification
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipOrganicFertlizersReport.rotaryShaker"
                                        title="Rotary shaker"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipOrganicFertlizersReport.vacuumFiltration"
                                        title="Vacuum filtration device"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipOrganicFertlizersReport.vacuumPump"
                                        title="Vacuum pump"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipOrganicFertlizersReport.phMeter"
                                        title="pH Meter"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipOrganicFertlizersReport.weighingBalance"
                                        title="Electronic weighing balance"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipOrganicFertlizersReport.conductivityMeter"
                                        title="Conductivity meter"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipOrganicFertlizersReport.flamePhotometer"
                                        title="Flame photometer"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipOrganicFertlizersReport.spectrophotometer"
                                        title="Spectrophotometer"
                                        specification
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipOrganicFertlizersReport.muffleFurnace"
                                        title="Muffle Furnace"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipOrganicFertlizersReport.cumStirrer"
                                        title="Hot plate cum stirrer"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipOrganicFertlizersReport.atomicAbsorption"
                                        title="Atomic Absorption Spectrophotometer"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipOrganicFertlizersReport.assemblyForAAS"
                                        title="Cold vapour mercury analyser or vapor generator assembly for AAS"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipOrganicFertlizersReport.digestionUnit"
                                        title="Kjeldahl Digestion unit"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipOrganicFertlizersReport.distillationAssembly"
                                        title="Kjeldahl distillation assembly"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipOrganicFertlizersReport.exhaustFacility"
                                        title="Fume hood with exhaust facility"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipOrganicFertlizersReport.refluxing"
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

export default A2OrganicFertilizers;
