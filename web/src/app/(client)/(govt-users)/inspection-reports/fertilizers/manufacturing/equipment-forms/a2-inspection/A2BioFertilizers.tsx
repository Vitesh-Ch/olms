'use client';

import { FC, useEffect, useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Text } from '@/components/ui/typography';
import { ApplicationStatus } from '@/sharedinterfaces/applicationStatus/applicationStatus.interface';
import { A2BioFertilizersSchema } from '@/sharedvalidation/insepection-reports-schema';
import { FertilizerFandA2InspectionReport } from '@/sharedinterfaces/fertilizers/reports/fertilizerInspectionReport.interface';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { EquipmentCardData } from '../shared/EquipmentCardData';
import { ConfirmDialog } from '@/components/shared/models/ConfirmDialog';

interface InspectionBlockProps {
    applicationData: ApplicationStatus;
    onNext: (data: Partial<FertilizerFandA2InspectionReport>) => void;
    onPrevious: () => void;
}

const A2BioFertilizers: FC<InspectionBlockProps> = ({ applicationData, onNext, onPrevious }) => {
    const equipData = (applicationData?.verificationData as FertilizerFandA2InspectionReport)?.equipmentInspectionReport;

    const _defaultValues: Partial<FertilizerFandA2InspectionReport> = {
        equipmentInspectionReport: {
            equipBioFertlizersReport: {
                hotAirOven: {
                    specification:
                        equipData?.equipBioFertlizersReport?.hotAirOven?.specification ?? 'Chamber size 24’’x24’’x24’’',
                    numberOfEquip: equipData?.equipBioFertlizersReport?.hotAirOven?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipBioFertlizersReport?.hotAirOven?.workingCondition ?? undefined,
                },
                autoClave: {
                    numberOfEquip: equipData?.equipBioFertlizersReport?.autoClave?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipBioFertlizersReport?.autoClave?.workingCondition ?? undefined,
                },
                bodIncubator: {
                    specification: equipData?.equipBioFertlizersReport?.bodIncubator?.specification ?? `Min 9cft, 5°C-50°C`,
                    numberOfEquip: equipData?.equipBioFertlizersReport?.bodIncubator?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipBioFertlizersReport?.bodIncubator?.workingCondition ?? undefined,
                },
                phMeter: {
                    numberOfEquip: equipData?.equipBioFertlizersReport?.phMeter?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipBioFertlizersReport?.phMeter?.workingCondition ?? undefined,
                },
                laminarAirflow: {
                    specification: equipData?.equipBioFertlizersReport?.laminarAirflow?.specification ?? 'Min 3x2x2 ft',
                    numberOfEquip: equipData?.equipBioFertlizersReport?.laminarAirflow?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipBioFertlizersReport?.laminarAirflow?.workingCondition ?? undefined,
                },
                incubatorShaker: {
                    numberOfEquip: equipData?.equipBioFertlizersReport?.incubatorShaker?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipBioFertlizersReport?.incubatorShaker?.workingCondition ?? undefined,
                },
                countingDevice: {
                    numberOfEquip: equipData?.equipBioFertlizersReport?.countingDevice?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipBioFertlizersReport?.countingDevice?.workingCondition ?? undefined,
                },
                waterBath: {
                    numberOfEquip: equipData?.equipBioFertlizersReport?.waterBath?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipBioFertlizersReport?.waterBath?.workingCondition ?? undefined,
                },
                electronicBlance: {
                    numberOfEquip: equipData?.equipBioFertlizersReport?.electronicBlance?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipBioFertlizersReport?.electronicBlance?.workingCondition ?? undefined,
                },
                distillationUnit: {
                    numberOfEquip: equipData?.equipBioFertlizersReport?.distillationUnit?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipBioFertlizersReport?.distillationUnit?.workingCondition ?? undefined,
                },
                digestionUnit: {
                    numberOfEquip: equipData?.equipBioFertlizersReport?.digestionUnit?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipBioFertlizersReport?.digestionUnit?.workingCondition ?? undefined,
                },
                distillationAssembly: {
                    numberOfEquip: equipData?.equipBioFertlizersReport?.distillationAssembly?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipBioFertlizersReport?.distillationAssembly?.workingCondition ?? undefined,
                },
                standardIsSieve: {
                    numberOfEquip: equipData?.equipBioFertlizersReport?.standardIsSieve?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipBioFertlizersReport?.standardIsSieve?.workingCondition ?? undefined,
                },
                spectrophotometer: {
                    specification: equipData?.equipBioFertlizersReport?.spectrophotometer?.specification ?? '360-960 nm',
                    numberOfEquip: equipData?.equipBioFertlizersReport?.spectrophotometer?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipBioFertlizersReport?.spectrophotometer?.workingCondition ?? undefined,
                },
                microScope: {
                    specification:
                        equipData?.equipBioFertlizersReport?.microScope?.specification ??
                        '40x 100X objective, preferable with phase contrast attachments having 10X, 40X, 100X',
                    numberOfEquip: equipData?.equipBioFertlizersReport?.microScope?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipBioFertlizersReport?.microScope?.workingCondition ?? undefined,
                },
                falmePhotometer: {
                    numberOfEquip: equipData?.equipBioFertlizersReport?.falmePhotometer?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipBioFertlizersReport?.falmePhotometer?.workingCondition ?? undefined,
                },
                rotaryShaker: {
                    numberOfEquip: equipData?.equipBioFertlizersReport?.rotaryShaker?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipBioFertlizersReport?.rotaryShaker?.workingCondition ?? undefined,
                },
                vacuumDevice: {
                    numberOfEquip: equipData?.equipBioFertlizersReport?.vacuumDevice?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipBioFertlizersReport?.vacuumDevice?.workingCondition ?? undefined,
                },
                vacuumPump: {
                    numberOfEquip: equipData?.equipBioFertlizersReport?.vacuumPump?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipBioFertlizersReport?.vacuumPump?.workingCondition ?? undefined,
                },
                earthenPost: {
                    numberOfEquip: equipData?.equipBioFertlizersReport?.earthenPost?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipBioFertlizersReport?.earthenPost?.workingCondition ?? undefined,
                },
                cabinetForSamples: {
                    specification: equipData?.equipBioFertlizersReport?.cabinetForSamples?.specification ?? `10-25°C`,
                    numberOfEquip: equipData?.equipBioFertlizersReport?.cabinetForSamples?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipBioFertlizersReport?.cabinetForSamples?.workingCondition ?? undefined,
                },
                vacuumDryer: {
                    numberOfEquip: equipData?.equipBioFertlizersReport?.vacuumDryer?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipBioFertlizersReport?.vacuumDryer?.workingCondition ?? undefined,
                },
            },
        },
    };

    const form = useForm<FertilizerFandA2InspectionReport>({
        resolver: zodResolver(A2BioFertilizersSchema as any),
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
        const bioReport = data.equipmentInspectionReport?.equipBioFertlizersReport;

        if (bioReport) {
            bioReport.hotAirOven.title = 'Hot air oven (up to 250°C) ';
            bioReport.autoClave.title = 'Vertical autoclave';
            bioReport.bodIncubator.title = 'BOD Incubator';
            bioReport.phMeter.title = 'pH meter ';
            bioReport.laminarAirflow.title = 'Laminar airflow';
            bioReport.incubatorShaker.title = 'Reciprocal/orbital incubator shaker';
            bioReport.countingDevice.title = 'Colony counter or mechanical counting device';
            bioReport.waterBath.title = 'Serological water bath';
            bioReport.electronicBlance.title = 'Electronic balance';
            bioReport.distillationUnit.title = 'Water distillation unit ';
            bioReport.digestionUnit.title = 'Kjeldahl Digestion unit';
            bioReport.distillationAssembly.title = 'Kjeldahl distillation assembly';
            bioReport.standardIsSieve.title = 'Standard IS sieve';
            bioReport.spectrophotometer.title = 'Spectrophotometer';
            bioReport.microScope.title = 'Binocular research micro scope';
            bioReport.falmePhotometer.title = 'Flame photometer ';
            bioReport.rotaryShaker.title = 'Rotary shaker';
            bioReport.vacuumDevice.title = 'Vacuum filtration device';
            bioReport.vacuumPump.title = 'Vacuum pump';
            bioReport.earthenPost.title = 'Earthen pots';
            bioReport.cabinetForSamples.title = 'Cooling storage cabinet for samples';
            bioReport.vacuumDryer.title = 'Rotary vacuum dryer ';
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
                            Equipment Inspection Report for Bio Fertilizers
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
                                        name="equipmentInspectionReport.equipBioFertlizersReport.hotAirOven"
                                        title="Hot air oven (up to 250°C)"
                                        specification
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipBioFertlizersReport.autoClave"
                                        title="Vertical autoclave"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipBioFertlizersReport.bodIncubator"
                                        title="BOD Incubator"
                                        specification
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipBioFertlizersReport.phMeter"
                                        title="pH meter"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipBioFertlizersReport.laminarAirflow"
                                        title="Laminar airflow"
                                        specification
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipBioFertlizersReport.incubatorShaker"
                                        title="Reciprocal/orbital incubator shaker"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipBioFertlizersReport.countingDevice"
                                        title="Colony counter or mechanical counting device"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipBioFertlizersReport.waterBath"
                                        title="Serological water bath"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipBioFertlizersReport.electronicBlance"
                                        title="Electronic balance"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipBioFertlizersReport.distillationUnit"
                                        title="Water distillation unit"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipBioFertlizersReport.digestionUnit"
                                        title="Kjeldahl Digestion unit"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipBioFertlizersReport.distillationAssembly"
                                        title="Kjeldahl distillation assembly"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipBioFertlizersReport.standardIsSieve"
                                        title="Standard IS sieve"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipBioFertlizersReport.spectrophotometer"
                                        title="Spectrophotometer"
                                        specification
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipBioFertlizersReport.microScope"
                                        title="Binocular research micro scope"
                                        specification
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipBioFertlizersReport.falmePhotometer"
                                        title="Flame photometer"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipBioFertlizersReport.rotaryShaker"
                                        title="Rotary shaker"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipBioFertlizersReport.vacuumDevice"
                                        title="Vacuum filtration device"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipBioFertlizersReport.vacuumPump"
                                        title="Vacuum pump"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipBioFertlizersReport.earthenPost"
                                        title="Earthen pots"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipBioFertlizersReport.cabinetForSamples"
                                        title="Cooling storage cabinet for samples"
                                        specification
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipBioFertlizersReport.vacuumDryer"
                                        title="Rotary vacuum dryer"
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

export default A2BioFertilizers;
