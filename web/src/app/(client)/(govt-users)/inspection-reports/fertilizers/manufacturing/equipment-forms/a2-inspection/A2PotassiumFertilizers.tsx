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
import { A2PotassiumSchema } from '@/sharedvalidation/insepection-reports-schema';
import { ConfirmDialog } from '@/components/shared/models/ConfirmDialog';

interface InspectionBlockProps {
    applicationData: ApplicationStatus;
    onNext: (data: Partial<FertilizerFandA2InspectionReport>) => void;
    onPrevious: () => void;
}

const A2PotassiumFertlizers: FC<InspectionBlockProps> = ({ applicationData, onNext, onPrevious }) => {
    const equipData = (applicationData?.verificationData as FertilizerFandA2InspectionReport)?.equipmentInspectionReport;

    const _defaultValues: Partial<FertilizerFandA2InspectionReport> = {
        equipmentInspectionReport: {
            equipPotassiuReport: {
                analyticalBalance: {
                    numberOfEquip: equipData?.equipPotassiuReport?.analyticalBalance?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipPotassiuReport?.analyticalBalance?.workingCondition ?? undefined,
                },
                chemicalBalance: {
                    numberOfEquip: equipData?.equipPotassiuReport?.chemicalBalance?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipPotassiuReport?.chemicalBalance?.workingCondition ?? undefined,
                },
                oven: {
                    numberOfEquip: equipData?.equipPotassiuReport?.oven?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipPotassiuReport?.oven?.workingCondition ?? undefined,
                },
                muffleFurncace: {
                    numberOfEquip: equipData?.equipPotassiuReport?.muffleFurncace?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipPotassiuReport?.muffleFurncace?.workingCondition ?? undefined,
                },
                hotPlates: {
                    numberOfEquip: equipData?.equipPotassiuReport?.hotPlates?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipPotassiuReport?.hotPlates?.workingCondition ?? undefined,
                },
                vacuumPump: {
                    numberOfEquip: equipData?.equipPotassiuReport?.vacuumPump?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipPotassiuReport?.vacuumPump?.workingCondition ?? undefined,
                },
                heatingMentle: {
                    numberOfEquip: equipData?.equipPotassiuReport?.heatingMentle?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipPotassiuReport?.heatingMentle?.workingCondition ?? undefined,
                },
                sampleGrinder: {
                    numberOfEquip: equipData?.equipPotassiuReport?.sampleGrinder?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipPotassiuReport?.sampleGrinder?.workingCondition ?? undefined,
                },
                distillationUnit: {
                    numberOfEquip: equipData?.equipPotassiuReport?.distillationUnit?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipPotassiuReport?.distillationUnit?.workingCondition ?? undefined,
                },
                cumDistillation: {
                    numberOfEquip: equipData?.equipPotassiuReport?.cumDistillation?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipPotassiuReport?.cumDistillation?.workingCondition ?? undefined,
                },
                deionizer: {
                    numberOfEquip: equipData?.equipPotassiuReport?.deionizer?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipPotassiuReport?.deionizer?.workingCondition ?? undefined,
                },
                distillationPlant: {
                    numberOfEquip: equipData?.equipPotassiuReport?.distillationPlant?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipPotassiuReport?.distillationPlant?.workingCondition ?? undefined,
                },
                refrigerator: {
                    numberOfEquip: equipData?.equipPotassiuReport?.refrigerator?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipPotassiuReport?.refrigerator?.workingCondition ?? undefined,
                },
                routineEquipments: {
                    numberOfEquip: equipData?.equipPotassiuReport?.routineEquipments?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipPotassiuReport?.routineEquipments?.workingCondition ?? undefined,
                },
            },
        },
    };

    const form = useForm<FertilizerFandA2InspectionReport>({
        resolver: zodResolver(A2PotassiumSchema as any),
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
        const pottasiumReport = data.equipmentInspectionReport?.equipPotassiuReport;

        if (pottasiumReport) {
            pottasiumReport.analyticalBalance.title = 'Analytical Balance';
            pottasiumReport.chemicalBalance.title = 'Chemical Balance';
            pottasiumReport.oven.title = 'Oven';
            pottasiumReport.muffleFurncace.title = 'Muffle Furnace';
            pottasiumReport.hotPlates.title = 'Hot Plates';
            pottasiumReport.vacuumPump.title = 'Vacuum Pump';
            pottasiumReport.heatingMentle.title = 'Heating Mantle';
            pottasiumReport.sampleGrinder.title = 'Sample Grinder';
            pottasiumReport.distillationUnit.title = 'Kjeldahl Digestion and Distillation Unit';
            pottasiumReport.cumDistillation.title = 'Water bath cum distillation';
            pottasiumReport.deionizer.title = 'Deionizer';
            pottasiumReport.distillationPlant.title = 'Water Distillation Plant';
            pottasiumReport.refrigerator.title = 'Refrigerator';
            pottasiumReport.routineEquipments.title = 'Other Routine Equipments';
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
                            Equipment Inspection Report for Straight Potassium Fertilisers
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
                                        name="equipmentInspectionReport.equipPotassiuReport.analyticalBalance"
                                        title="Analytical Balance"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipPotassiuReport.chemicalBalance"
                                        title="Chemical Balance"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipPotassiuReport.oven"
                                        title="Oven"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipPotassiuReport.muffleFurncace"
                                        title="Muffle Furnace"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipPotassiuReport.hotPlates"
                                        title="Hot Plates"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipPotassiuReport.vacuumPump"
                                        title="Vacuum Pump"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipPotassiuReport.heatingMentle"
                                        title="Heating Mantle"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipPotassiuReport.sampleGrinder"
                                        title="Sample Grinder"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipPotassiuReport.distillationUnit"
                                        title="Kjeldahl Digestion and Distillation Unit"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipPotassiuReport.cumDistillation"
                                        title="Water bath cum distillation"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipPotassiuReport.deionizer"
                                        title="Deionizer"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipPotassiuReport.distillationPlant"
                                        title="Water Distillation Plant"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipPotassiuReport.refrigerator"
                                        title="Refrigerator"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipPotassiuReport.routineEquipments"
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

export default A2PotassiumFertlizers;
