'use client';

import { FC, useEffect, useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Text } from '@/components/ui/typography';
import { ApplicationStatus } from '@/sharedinterfaces/applicationStatus/applicationStatus.interface';
import { FertilizerFandA2InspectionReport } from '@/sharedinterfaces/fertilizers/reports/fertilizerInspectionReport.interface';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { EquipmentCardData } from '../shared/EquipmentCardData';
import { A2NitrogenousSchema } from '@/sharedvalidation/insepection-reports-schema';
import { ConfirmDialog } from '@/components/shared/models/ConfirmDialog';

interface InspectionBlockProps {
    applicationData: ApplicationStatus;
    onNext: (data: Partial<FertilizerFandA2InspectionReport>) => void;
    onPrevious: () => void;
}

const A2NitrogenousFertilizers: FC<InspectionBlockProps> = ({ applicationData, onNext, onPrevious }) => {
    const equipData = (applicationData?.verificationData as FertilizerFandA2InspectionReport)?.equipmentInspectionReport;

    const _defaultValues: Partial<FertilizerFandA2InspectionReport> = {
        equipmentInspectionReport: {
            equipNitrogenousReport: {
                analyticalBalance: {
                    numberOfEquip: equipData?.equipNitrogenousReport?.analyticalBalance?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipNitrogenousReport?.analyticalBalance?.workingCondition ?? undefined,
                },
                chemicalBalance: {
                    numberOfEquip: equipData?.equipNitrogenousReport?.chemicalBalance?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipNitrogenousReport?.chemicalBalance?.workingCondition ?? undefined,
                },
                oven: {
                    numberOfEquip: equipData?.equipNitrogenousReport?.oven?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipNitrogenousReport?.oven?.workingCondition ?? undefined,
                },
                muffleFurncace: {
                    numberOfEquip: equipData?.equipNitrogenousReport?.muffleFurncace?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipNitrogenousReport?.muffleFurncace?.workingCondition ?? undefined,
                },
                hotPlates: {
                    numberOfEquip: equipData?.equipNitrogenousReport?.hotPlates?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipNitrogenousReport?.hotPlates?.workingCondition ?? undefined,
                },
                vacuumPump: {
                    numberOfEquip: equipData?.equipNitrogenousReport?.vacuumPump?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipNitrogenousReport?.vacuumPump?.workingCondition ?? undefined,
                },
                heatingMentle: {
                    numberOfEquip: equipData?.equipNitrogenousReport?.heatingMentle?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipNitrogenousReport?.heatingMentle?.workingCondition ?? undefined,
                },
                sampleGrinder: {
                    numberOfEquip: equipData?.equipNitrogenousReport?.sampleGrinder?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipNitrogenousReport?.sampleGrinder?.workingCondition ?? undefined,
                },
                distillationUnit: {
                    numberOfEquip: equipData?.equipNitrogenousReport?.distillationUnit?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipNitrogenousReport?.distillationUnit?.workingCondition ?? undefined,
                },
                cumDistillation: {
                    numberOfEquip: equipData?.equipNitrogenousReport?.cumDistillation?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipNitrogenousReport?.cumDistillation?.workingCondition ?? undefined,
                },
                deionizer: {
                    numberOfEquip: equipData?.equipNitrogenousReport?.deionizer?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipNitrogenousReport?.deionizer?.workingCondition ?? undefined,
                },
                distillationPlant: {
                    numberOfEquip: equipData?.equipNitrogenousReport?.distillationPlant?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipNitrogenousReport?.distillationPlant?.workingCondition ?? undefined,
                },
                refrigerator: {
                    numberOfEquip: equipData?.equipNitrogenousReport?.refrigerator?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipNitrogenousReport?.refrigerator?.workingCondition ?? undefined,
                },
                routineEquipments: {
                    numberOfEquip: equipData?.equipNitrogenousReport?.routineEquipments?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipNitrogenousReport?.routineEquipments?.workingCondition ?? undefined,
                },
            },
        },
    };

    const form = useForm<FertilizerFandA2InspectionReport>({
        resolver: zodResolver(A2NitrogenousSchema as any),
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
        const nitrogenousReport = data.equipmentInspectionReport?.equipNitrogenousReport;

        if (nitrogenousReport) {
            nitrogenousReport.analyticalBalance.title = 'Analytical Balance';
            nitrogenousReport.chemicalBalance.title = 'Chemical Balance';
            nitrogenousReport.oven.title = 'Oven';
            nitrogenousReport.muffleFurncace.title = 'Muffle Furnace';
            nitrogenousReport.hotPlates.title = 'Hot Plates';
            nitrogenousReport.vacuumPump.title = 'Vacuum Pump';
            nitrogenousReport.heatingMentle.title = 'Heating Mantle';
            nitrogenousReport.sampleGrinder.title = 'Sample Grinder';
            nitrogenousReport.distillationUnit.title = 'Kjeldahl Digestion and Distillation Unit';
            nitrogenousReport.cumDistillation.title = 'Water Bath-cum-Shaker';
            nitrogenousReport.deionizer.title = 'Deionizer';
            nitrogenousReport.distillationPlant.title = 'Water Distillation Plant';
            nitrogenousReport.refrigerator.title = 'Refrigerator';
            nitrogenousReport.routineEquipments.title = 'Other Routine Equipments';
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
                            Equipment Inspection Report for Straight Nitrogenous Fertilizers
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
                                        name="equipmentInspectionReport.equipNitrogenousReport.analyticalBalance"
                                        title="Analytical Balance"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipNitrogenousReport.chemicalBalance"
                                        title="Chemical Balance"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipNitrogenousReport.oven"
                                        title="Oven"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipNitrogenousReport.muffleFurncace"
                                        title="Muffle Furnace"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipNitrogenousReport.hotPlates"
                                        title="Hot Plates"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipNitrogenousReport.vacuumPump"
                                        title="Vacuum Pump"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipNitrogenousReport.heatingMentle"
                                        title="Heating Mantle"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipNitrogenousReport.sampleGrinder"
                                        title="Sample Grinder"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipNitrogenousReport.distillationUnit"
                                        title="Kjeldahl Digestion and Distillation Unit"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipNitrogenousReport.cumDistillation"
                                        title="Water Bath-cum-Shaker"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipNitrogenousReport.deionizer"
                                        title="Deionizer"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipNitrogenousReport.distillationPlant"
                                        title="Water Distillation Plant"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipNitrogenousReport.refrigerator"
                                        title="Refrigerator"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipNitrogenousReport.routineEquipments"
                                        title="Other Routine Equipments"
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

export default A2NitrogenousFertilizers;
