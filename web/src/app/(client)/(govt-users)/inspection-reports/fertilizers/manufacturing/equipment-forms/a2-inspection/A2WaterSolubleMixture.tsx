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
import { A2WaterMixtureSchema } from '@/sharedvalidation/insepection-reports-schema';
import { ConfirmDialog } from '@/components/shared/models/ConfirmDialog';

interface InspectionBlockProps {
    applicationData: ApplicationStatus;
    onNext: (data: Partial<FertilizerFandA2InspectionReport>) => void;
    onPrevious: () => void;
}

const A2WaterSolubleMixture: FC<InspectionBlockProps> = ({ applicationData, onNext, onPrevious }) => {
    const equipData = (applicationData?.verificationData as FertilizerFandA2InspectionReport)?.equipmentInspectionReport;

    const _defaultValues: Partial<FertilizerFandA2InspectionReport> = {
        equipmentInspectionReport: {
            equipWaterMixtureRerport: {
                analyticalBalance: {
                    numberOfEquip: equipData?.equipWaterMixtureRerport?.analyticalBalance?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipWaterMixtureRerport?.analyticalBalance?.workingCondition ?? undefined,
                },
                chemicalBalance: {
                    numberOfEquip: equipData?.equipWaterMixtureRerport?.chemicalBalance?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipWaterMixtureRerport?.chemicalBalance?.workingCondition ?? undefined,
                },
                oven: {
                    numberOfEquip: equipData?.equipWaterMixtureRerport?.oven?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipWaterMixtureRerport?.oven?.workingCondition ?? undefined,
                },
                muffleFurncace: {
                    numberOfEquip: equipData?.equipWaterMixtureRerport?.muffleFurncace?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipWaterMixtureRerport?.muffleFurncace?.workingCondition ?? undefined,
                },
                hotPlates: {
                    numberOfEquip: equipData?.equipWaterMixtureRerport?.hotPlates?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipWaterMixtureRerport?.hotPlates?.workingCondition ?? undefined,
                },
                vacuumPump: {
                    numberOfEquip: equipData?.equipWaterMixtureRerport?.vacuumPump?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipWaterMixtureRerport?.vacuumPump?.workingCondition ?? undefined,
                },
                heatingMentle: {
                    numberOfEquip: equipData?.equipWaterMixtureRerport?.heatingMentle?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipWaterMixtureRerport?.heatingMentle?.workingCondition ?? undefined,
                },
                sampleGrinder: {
                    numberOfEquip: equipData?.equipWaterMixtureRerport?.sampleGrinder?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipWaterMixtureRerport?.sampleGrinder?.workingCondition ?? undefined,
                },
                distillationUnit: {
                    numberOfEquip: equipData?.equipWaterMixtureRerport?.distillationUnit?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipWaterMixtureRerport?.distillationUnit?.workingCondition ?? undefined,
                },
                cumDistillation: {
                    numberOfEquip: equipData?.equipWaterMixtureRerport?.cumDistillation?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipWaterMixtureRerport?.cumDistillation?.workingCondition ?? undefined,
                },
                deionizer: {
                    numberOfEquip: equipData?.equipWaterMixtureRerport?.deionizer?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipWaterMixtureRerport?.deionizer?.workingCondition ?? undefined,
                },
                distillationPlant: {
                    numberOfEquip: equipData?.equipWaterMixtureRerport?.distillationPlant?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipWaterMixtureRerport?.distillationPlant?.workingCondition ?? undefined,
                },
                refrigerator: {
                    numberOfEquip: equipData?.equipWaterMixtureRerport?.refrigerator?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipWaterMixtureRerport?.refrigerator?.workingCondition ?? undefined,
                },
                routineEquipments: {
                    numberOfEquip: equipData?.equipWaterMixtureRerport?.routineEquipments?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipWaterMixtureRerport?.routineEquipments?.workingCondition ?? undefined,
                },
            },
        },
    };

    const form = useForm<FertilizerFandA2InspectionReport>({
        resolver: zodResolver(A2WaterMixtureSchema as any),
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
        const waterMixtureReport = data.equipmentInspectionReport?.equipWaterMixtureRerport;

        if (waterMixtureReport) {
            waterMixtureReport.analyticalBalance.title = 'Analytical Balance';
            waterMixtureReport.chemicalBalance.title = 'Chemical Balance';
            waterMixtureReport.oven.title = 'Oven';
            waterMixtureReport.muffleFurncace.title = 'Muffle Furnace';
            waterMixtureReport.hotPlates.title = 'Hot Plates';
            waterMixtureReport.vacuumPump.title = 'Vacuum Pump';
            waterMixtureReport.heatingMentle.title = 'Heating Mantle';
            waterMixtureReport.sampleGrinder.title = 'Sample Grinder';
            waterMixtureReport.distillationUnit.title = 'Kjeldahl Digestion and Distillation Unit';
            waterMixtureReport.cumDistillation.title = 'Water bath cum distillation';
            waterMixtureReport.deionizer.title = 'Deionizer';
            waterMixtureReport.distillationPlant.title = 'Water Distillation Plant';
            waterMixtureReport.refrigerator.title = 'Refrigerator';
            waterMixtureReport.routineEquipments.title = 'Other Routine Equipments';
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
                            Equipment Inspection Report for 100% Water Soluble Mixture Fertilisers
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
                                        name="equipmentInspectionReport.equipWaterMixtureRerport.analyticalBalance"
                                        title="Analytical Balance"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipWaterMixtureRerport.chemicalBalance"
                                        title="Chemical Balance"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipWaterMixtureRerport.oven"
                                        title="Oven"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipWaterMixtureRerport.muffleFurncace"
                                        title="Muffle Furnace"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipWaterMixtureRerport.hotPlates"
                                        title="Hot Plates"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipWaterMixtureRerport.vacuumPump"
                                        title="Vacuum Pump"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipWaterMixtureRerport.heatingMentle"
                                        title="Heating Mantle"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipWaterMixtureRerport.sampleGrinder"
                                        title="Sample Grinder"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipWaterMixtureRerport.distillationUnit"
                                        title="Kjeldahl Digestion and Distillation Unit"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipWaterMixtureRerport.cumDistillation"
                                        title="Water bath cum distillation"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipWaterMixtureRerport.deionizer"
                                        title="Deionizer"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipWaterMixtureRerport.distillationPlant"
                                        title="Water Distillation Plant"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipWaterMixtureRerport.refrigerator"
                                        title="Refrigerator"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipWaterMixtureRerport.routineEquipments"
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

export default A2WaterSolubleMixture;
