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
import { A2FortifiedSchema } from '@/sharedvalidation/insepection-reports-schema';
import { ConfirmDialog } from '@/components/shared/models/ConfirmDialog';

interface InspectionBlockProps {
    applicationData: ApplicationStatus;
    onNext: (data: Partial<FertilizerFandA2InspectionReport>) => void;
    onPrevious: () => void;
}

const A2FortifiedFertilizers: FC<InspectionBlockProps> = ({ applicationData, onNext, onPrevious }) => {
    const equipData = (applicationData?.verificationData as FertilizerFandA2InspectionReport)?.equipmentInspectionReport;

    const _defaultValues: Partial<FertilizerFandA2InspectionReport> = {
        equipmentInspectionReport: {
            equipFortifiedReport: {
                atomicAbsorption: {
                    numberOfEquip: equipData?.equipFortifiedReport?.atomicAbsorption?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipFortifiedReport?.atomicAbsorption?.workingCondition ?? undefined,
                },
                spectrophotometer: {
                    numberOfEquip: equipData?.equipFortifiedReport?.spectrophotometer?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipFortifiedReport?.spectrophotometer?.workingCondition ?? undefined,
                },
                phMeter: {
                    numberOfEquip: equipData?.equipFortifiedReport?.phMeter?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipFortifiedReport?.phMeter?.workingCondition ?? undefined,
                },
                analyticalBalance: {
                    numberOfEquip: equipData?.equipFortifiedReport?.analyticalBalance?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipFortifiedReport?.analyticalBalance?.workingCondition ?? undefined,
                },
                deionizer: {
                    numberOfEquip: equipData?.equipFortifiedReport?.deionizer?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipFortifiedReport?.deionizer?.workingCondition ?? undefined,
                },
                distillationPlant: {
                    numberOfEquip: equipData?.equipFortifiedReport?.distillationPlant?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipFortifiedReport?.distillationPlant?.workingCondition ?? undefined,
                },
                sieveShaker: {
                    numberOfEquip: equipData?.equipFortifiedReport?.sieveShaker?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipFortifiedReport?.sieveShaker?.workingCondition ?? undefined,
                },
                routineEquipment: {
                    numberOfEquip: equipData?.equipFortifiedReport?.routineEquipment?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipFortifiedReport?.routineEquipment?.workingCondition ?? undefined,
                },
            },
        },
    };

    const form = useForm<FertilizerFandA2InspectionReport>({
        resolver: zodResolver(A2FortifiedSchema as any),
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
        const fortiFiedReport = data.equipmentInspectionReport?.equipFortifiedReport;

        if (fortiFiedReport) {
            fortiFiedReport.atomicAbsorption.title = 'Atomic Absorption Spectrophotometer';
            fortiFiedReport.spectrophotometer.title = 'Spectrophotometer';
            fortiFiedReport.phMeter.title = 'pH Meter';
            fortiFiedReport.analyticalBalance.title = 'Electronic Analytical balance';
            fortiFiedReport.deionizer.title = 'Deionizer';
            fortiFiedReport.distillationPlant.title = 'Water Distillation Plant';
            fortiFiedReport.sieveShaker.title = 'Sieve shaker';
            fortiFiedReport.routineEquipment.title = 'Other Routine Equipment';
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
                            Equipment Inspection Report For Fortified Fertilizers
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
                                        name="equipmentInspectionReport.equipFortifiedReport.atomicAbsorption"
                                        title="Atomic Absorption Spectrophotometer"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipFortifiedReport.spectrophotometer"
                                        title="Spectrophotometer"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipFortifiedReport.phMeter"
                                        title="pH Meter"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipFortifiedReport.analyticalBalance"
                                        title="Electronic Analytical Balance"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipFortifiedReport.deionizer"
                                        title="Deionizer"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipFortifiedReport.distillationPlant"
                                        title="Water Distillation Plant"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipFortifiedReport.sieveShaker"
                                        title="Sieve shaker"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipFortifiedReport.routineEquipment"
                                        title="Other Routine Equipment"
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

export default A2FortifiedFertilizers;
