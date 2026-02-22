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
import { A2SulphurSchema } from '@/sharedvalidation/insepection-reports-schema';
import { ConfirmDialog } from '@/components/shared/models/ConfirmDialog';

interface InspectionBlockProps {
    applicationData: ApplicationStatus;
    onNext: (data: Partial<FertilizerFandA2InspectionReport>) => void;
    onPrevious: () => void;
}

const A2SulphurFertlizers: FC<InspectionBlockProps> = ({ applicationData, onNext, onPrevious }) => {
    const equipData = (applicationData?.verificationData as FertilizerFandA2InspectionReport)?.equipmentInspectionReport;

    const _defaultValues: Partial<FertilizerFandA2InspectionReport> = {
        equipmentInspectionReport: {
            equipSulphurReport: {
                analyticalBalance: {
                    numberOfEquip: equipData?.equipSulphurReport?.analyticalBalance?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipSulphurReport?.analyticalBalance?.workingCondition ?? undefined,
                },
                phMeter: {
                    numberOfEquip: equipData?.equipSulphurReport?.phMeter?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipSulphurReport?.phMeter?.workingCondition ?? undefined,
                },
                sieveShaker: {
                    numberOfEquip: equipData?.equipSulphurReport?.sieveShaker?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipSulphurReport?.sieveShaker?.workingCondition ?? undefined,
                },
                oven: {
                    numberOfEquip: equipData?.equipSulphurReport?.oven?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipSulphurReport?.oven?.workingCondition ?? undefined,
                },
                muffleFurnace: {
                    numberOfEquip: equipData?.equipSulphurReport?.muffleFurnace?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipSulphurReport?.muffleFurnace?.workingCondition ?? undefined,
                },
                hotPlates: {
                    numberOfEquip: equipData?.equipSulphurReport?.hotPlates?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipSulphurReport?.hotPlates?.workingCondition ?? undefined,
                },
                vacuumPump: {
                    numberOfEquip: equipData?.equipSulphurReport?.vacuumPump?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipSulphurReport?.vacuumPump?.workingCondition ?? undefined,
                },
                deionizer: {
                    numberOfEquip: equipData?.equipSulphurReport?.deionizer?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipSulphurReport?.deionizer?.workingCondition ?? undefined,
                },
                sampleGrinder: {
                    numberOfEquip: equipData?.equipSulphurReport?.sampleGrinder?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipSulphurReport?.sampleGrinder?.workingCondition ?? undefined,
                },
                waterDistillationPlate: {
                    numberOfEquip: equipData?.equipSulphurReport?.waterDistillationPlate?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipSulphurReport?.waterDistillationPlate?.workingCondition ?? undefined,
                },
                magneticStirrer: {
                    numberOfEquip: equipData?.equipSulphurReport?.magneticStirrer?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipSulphurReport?.magneticStirrer?.workingCondition ?? undefined,
                },

                routineEquip: {
                    numberOfEquip: equipData?.equipSulphurReport?.routineEquip?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipSulphurReport?.routineEquip?.workingCondition ?? undefined,
                },
            },
        },
    };

    const form = useForm<FertilizerFandA2InspectionReport>({
        resolver: zodResolver(A2SulphurSchema),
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
        const sulpharReport = data.equipmentInspectionReport?.equipSulphurReport;

        if (sulpharReport) {
            sulpharReport.analyticalBalance.title = 'Electronic Analytical balance';
            sulpharReport.phMeter.title = 'pH Meter';
            sulpharReport.sieveShaker.title = 'Sieve shaker';
            sulpharReport.muffleFurnace.title = 'Muffle Furnace';
            sulpharReport.oven.title = 'Oven';
            sulpharReport.hotPlates.title = 'Hot Plates';
            sulpharReport.vacuumPump.title = 'Vacuum Pump';
            sulpharReport.sampleGrinder.title = 'Sample Grinder';
            sulpharReport.waterDistillationPlate.title = 'Water Distillation Plate';
            sulpharReport.deionizer.title = 'Deionizer';
            sulpharReport.magneticStirrer.title = 'Magnetic Stirrer';
            sulpharReport.routineEquip.title = 'Other Routine Equipments';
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
                            Equipment Inspection Report for Straight Sulphur Fertilizers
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
                                        name="equipmentInspectionReport.equipSulphurReport.analyticalBalance"
                                        title="Electronic Analytical balance"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipSulphurReport.phMeter"
                                        title="pH Meter"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipSulphurReport.sieveShaker"
                                        title="Sieve shaker"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipSulphurReport.oven"
                                        title="Oven"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipSulphurReport.muffleFurnace"
                                        title="Muffle Furnace"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipSulphurReport.vacuumPump"
                                        title="Vacuum Pump"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipSulphurReport.hotPlates"
                                        title="Hot Plates"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipSulphurReport.deionizer"
                                        title="Deionizer"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipSulphurReport.sampleGrinder"
                                        title="Sample Grinder"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipSulphurReport.waterDistillationPlate"
                                        title="Water Distillation Plate"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipSulphurReport.magneticStirrer"
                                        title="Magnetic Stirrer"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipSulphurReport.routineEquip"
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

export default A2SulphurFertlizers;
