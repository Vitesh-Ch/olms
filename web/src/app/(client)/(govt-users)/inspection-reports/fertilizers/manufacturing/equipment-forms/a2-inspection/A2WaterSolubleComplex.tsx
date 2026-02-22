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
import { A2WaterSolubleSchema } from '@/sharedvalidation/insepection-reports-schema';
import { ConfirmDialog } from '@/components/shared/models/ConfirmDialog';

interface InspectionBlockProps {
    applicationData: ApplicationStatus;
    onNext: (data: Partial<FertilizerFandA2InspectionReport>) => void;
    onPrevious: () => void;
}

const A2WaterSolubleComplex: FC<InspectionBlockProps> = ({ applicationData, onNext, onPrevious }) => {
    const equipData = (applicationData?.verificationData as FertilizerFandA2InspectionReport)?.equipmentInspectionReport;

    const _defaultValues: Partial<FertilizerFandA2InspectionReport> = {
        equipmentInspectionReport: {
            equipWaterSoubleRerport: {
                analyticalBalance: {
                    numberOfEquip: equipData?.equipWaterSoubleRerport?.analyticalBalance?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipWaterSoubleRerport?.analyticalBalance?.workingCondition ?? undefined,
                },
                chemicalBalance: {
                    numberOfEquip: equipData?.equipWaterSoubleRerport?.chemicalBalance?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipWaterSoubleRerport?.chemicalBalance?.workingCondition ?? undefined,
                },
                oven: {
                    numberOfEquip: equipData?.equipWaterSoubleRerport?.oven?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipWaterSoubleRerport?.oven?.workingCondition ?? undefined,
                },
                muffleFurncace: {
                    numberOfEquip: equipData?.equipWaterSoubleRerport?.muffleFurncace?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipWaterSoubleRerport?.muffleFurncace?.workingCondition ?? undefined,
                },
                hotPlates: {
                    numberOfEquip: equipData?.equipWaterSoubleRerport?.hotPlates?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipWaterSoubleRerport?.hotPlates?.workingCondition ?? undefined,
                },
                vacuumPump: {
                    numberOfEquip: equipData?.equipWaterSoubleRerport?.vacuumPump?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipWaterSoubleRerport?.vacuumPump?.workingCondition ?? undefined,
                },
                heatingMentle: {
                    numberOfEquip: equipData?.equipWaterSoubleRerport?.heatingMentle?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipWaterSoubleRerport?.heatingMentle?.workingCondition ?? undefined,
                },
                sampleGrinder: {
                    numberOfEquip: equipData?.equipWaterSoubleRerport?.sampleGrinder?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipWaterSoubleRerport?.sampleGrinder?.workingCondition ?? undefined,
                },
                distillationUnit: {
                    numberOfEquip: equipData?.equipWaterSoubleRerport?.distillationUnit?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipWaterSoubleRerport?.distillationUnit?.workingCondition ?? undefined,
                },
                cumDistillation: {
                    numberOfEquip: equipData?.equipWaterSoubleRerport?.cumDistillation?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipWaterSoubleRerport?.cumDistillation?.workingCondition ?? undefined,
                },
                deionizer: {
                    numberOfEquip: equipData?.equipWaterSoubleRerport?.deionizer?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipWaterSoubleRerport?.deionizer?.workingCondition ?? undefined,
                },
                distillationPlant: {
                    numberOfEquip: equipData?.equipWaterSoubleRerport?.distillationPlant?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipWaterSoubleRerport?.distillationPlant?.workingCondition ?? undefined,
                },
                refrigerator: {
                    numberOfEquip: equipData?.equipWaterSoubleRerport?.refrigerator?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipWaterSoubleRerport?.refrigerator?.workingCondition ?? undefined,
                },
                routineEquipments: {
                    numberOfEquip: equipData?.equipWaterSoubleRerport?.routineEquipments?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipWaterSoubleRerport?.routineEquipments?.workingCondition ?? undefined,
                },
            },
        },
    };

    const form = useForm<FertilizerFandA2InspectionReport>({
        resolver: zodResolver(A2WaterSolubleSchema as any),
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
        const waterSoluableReport = data.equipmentInspectionReport?.equipWaterSoubleRerport;

        if (waterSoluableReport) {
            waterSoluableReport.analyticalBalance.title = 'Analytical Balance';
            waterSoluableReport.chemicalBalance.title = 'Chemical Balance';
            waterSoluableReport.oven.title = 'Oven';
            waterSoluableReport.muffleFurncace.title = 'Muffle Furnace';
            waterSoluableReport.hotPlates.title = 'Hot Plates';
            waterSoluableReport.vacuumPump.title = 'Vacuum Pump';
            waterSoluableReport.heatingMentle.title = 'Heating Mantle';
            waterSoluableReport.sampleGrinder.title = 'Sample Grinder';
            waterSoluableReport.distillationUnit.title = 'Kjeldahl Digestion and Distillation Unit';
            waterSoluableReport.cumDistillation.title = 'Water bath cum distillation';
            waterSoluableReport.deionizer.title = 'Deionizer';
            waterSoluableReport.distillationPlant.title = 'Water Distillation Plant';
            waterSoluableReport.refrigerator.title = 'Refrigerator';
            waterSoluableReport.routineEquipments.title = 'Other Routine Equipments';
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
                            Equipment Inspection Report for 100% Water Soluble Complex Fertilisers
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
                                        name="equipmentInspectionReport.equipWaterSoubleRerport.analyticalBalance"
                                        title="Analytical Balance"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipWaterSoubleRerport.chemicalBalance"
                                        title="Chemical Balance"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipWaterSoubleRerport.oven"
                                        title="Oven"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipWaterSoubleRerport.muffleFurncace"
                                        title="Muffle Furnace"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipWaterSoubleRerport.hotPlates"
                                        title="Hot Plates"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipWaterSoubleRerport.vacuumPump"
                                        title="Vacuum Pump"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipWaterSoubleRerport.heatingMentle"
                                        title="Heating Mantle"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipWaterSoubleRerport.sampleGrinder"
                                        title="Sample Grinder"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipWaterSoubleRerport.distillationUnit"
                                        title="Kjeldahl Digestion and Distillation Unit"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipWaterSoubleRerport.cumDistillation"
                                        title="Water bath cum distillation"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipWaterSoubleRerport.deionizer"
                                        title="Deionizer"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipWaterSoubleRerport.distillationPlant"
                                        title="Water Distillation Plant"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipWaterSoubleRerport.refrigerator"
                                        title="Refrigerator"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipWaterSoubleRerport.routineEquipments"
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

export default A2WaterSolubleComplex;
