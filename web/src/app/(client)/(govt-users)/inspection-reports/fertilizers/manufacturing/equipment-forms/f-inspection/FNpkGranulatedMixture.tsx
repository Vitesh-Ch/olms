'use client';

import { FC, useEffect, useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { ChevronRight } from 'lucide-react';
import { Text } from '@/components/ui/typography';
import { ApplicationStatus } from '@/sharedinterfaces/applicationStatus/applicationStatus.interface';
import { FNpkGranulatedMixtureSchema } from '@/sharedvalidation/insepection-reports-schema';
import { FertilizerFandA2InspectionReport } from '@/sharedinterfaces/fertilizers/reports/fertilizerInspectionReport.interface';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { EquipmentCardData } from '../shared/EquipmentCardData';
import { OlmsDocsUpload } from '@/components/olmsDocUpload';
import { Upload, Document } from '@/sharedinterfaces/document/document.interface';
import { useFileHandlers } from '@/components/utils/file-handlers';
import { useParams } from 'next/navigation';
import { ConfirmDialog } from '@/components/shared/models/ConfirmDialog';
import { LegacyDocUpload } from '@/app/(client)/(govt-users)/legacy-data/legacy-fertilizers/legacyDocUpload';

interface InspectionBlockProps {
    applicationData: ApplicationStatus;
    onNext: (data: Partial<FertilizerFandA2InspectionReport>) => void;
    onPrevious: () => void;
}

const FNpkGranulatedMixture: FC<InspectionBlockProps> = ({ applicationData, onNext, onPrevious }) => {
    const equipData = (applicationData?.verificationData as FertilizerFandA2InspectionReport)?.equipmentInspectionReport;

    const { handleFileUpload, handleFileRemove } = useFileHandlers();
    const { id } = useParams<{ id: string }>();

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [submitData, setSubmitData] = useState<Partial<FertilizerFandA2InspectionReport> | undefined>(undefined)

    const _defaultValues: Partial<FertilizerFandA2InspectionReport> = {
        equipmentInspectionReport: {
            equipNPKGranulatedReport: {
                analyticalBalance: {
                    numberOfEquip: equipData?.equipNPKGranulatedReport?.analyticalBalance?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipNPKGranulatedReport?.analyticalBalance?.workingCondition ?? undefined,
                },
                chemicalBalance: {
                    numberOfEquip: equipData?.equipNPKGranulatedReport?.chemicalBalance?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipNPKGranulatedReport?.chemicalBalance?.workingCondition ?? undefined,
                },
                oven: {
                    numberOfEquip: equipData?.equipNPKGranulatedReport?.oven?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipNPKGranulatedReport?.oven?.workingCondition ?? undefined,
                },
                muffleFurnace: {
                    numberOfEquip: equipData?.equipNPKGranulatedReport?.muffleFurnace?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipNPKGranulatedReport?.muffleFurnace?.workingCondition ?? undefined,
                },
                hotPlates: {
                    numberOfEquip: equipData?.equipNPKGranulatedReport?.hotPlates?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipNPKGranulatedReport?.hotPlates?.workingCondition ?? undefined,
                },
                vacuumPump: {
                    numberOfEquip: equipData?.equipNPKGranulatedReport?.vacuumPump?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipNPKGranulatedReport?.vacuumPump?.workingCondition ?? undefined,
                },
                heatingMantle: {
                    numberOfEquip: equipData?.equipNPKGranulatedReport?.heatingMantle?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipNPKGranulatedReport?.heatingMantle?.workingCondition ?? undefined,
                },
                sampleGrinder: {
                    numberOfEquip: equipData?.equipNPKGranulatedReport?.sampleGrinder?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipNPKGranulatedReport?.sampleGrinder?.workingCondition ?? undefined,
                },
                distillationUnit: {
                    numberOfEquip: equipData?.equipNPKGranulatedReport?.distillationUnit?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipNPKGranulatedReport?.distillationUnit?.workingCondition ?? undefined,
                },
                cumShaker: {
                    numberOfEquip: equipData?.equipNPKGranulatedReport?.cumShaker?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipNPKGranulatedReport?.cumShaker?.workingCondition ?? undefined,
                },
                deionizer: {
                    numberOfEquip: equipData?.equipNPKGranulatedReport?.deionizer?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipNPKGranulatedReport?.deionizer?.workingCondition ?? undefined,
                },
                distillationPlant: {
                    numberOfEquip: equipData?.equipNPKGranulatedReport?.distillationPlant?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipNPKGranulatedReport?.distillationPlant?.workingCondition ?? undefined,
                },
                refrigerator: {
                    numberOfEquip: equipData?.equipNPKGranulatedReport?.refrigerator?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipNPKGranulatedReport?.refrigerator?.workingCondition ?? undefined,
                },
                routineEquipment: {
                    numberOfEquip: equipData?.equipNPKGranulatedReport?.routineEquipment?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipNPKGranulatedReport?.routineEquipment?.workingCondition ?? undefined,
                },
                image1: equipData?.equipNPKGranulatedReport?.image1 ?? undefined,
                image2: equipData?.equipNPKGranulatedReport?.image2 ?? undefined,
            },
        },
    };

    const form = useForm<FertilizerFandA2InspectionReport>({
        resolver: zodResolver(FNpkGranulatedMixtureSchema as any),
        mode: 'all',
        defaultValues: _defaultValues,
    });

    const { control, reset, formState: { isValid }, clearErrors, setValue } = form;

    useEffect(() => {
        reset(_defaultValues);
    }, [applicationData, reset]);

    const handleFileUploadWrapper = async (files: Upload, label: 'image1' | 'image2') => {
        const uploadedDoc = await handleFileUpload(files, label, id);
        if (uploadedDoc) {
            clearErrors(`equipmentInspectionReport.equipNPKGranulatedReport.${label}`);
            setValue(`equipmentInspectionReport.equipNPKGranulatedReport.${label}`, uploadedDoc, { shouldValidate: true });
        }
    };

    const handleRemoveWrapper = async (docUrl: string, label: 'image1' | 'image2') => {
        await handleFileRemove(form, `equipmentInspectionReport.equipNPKGranulatedReport.${label}`, docUrl, id, applicationData, true);
        setValue(`equipmentInspectionReport.equipNPKGranulatedReport.${label}`, { url: '' } as Document);
    };

    const onSubmit = (data: Partial<FertilizerFandA2InspectionReport>) => {
        const pottasiumReport = data.equipmentInspectionReport?.equipNPKGranulatedReport;

        if (pottasiumReport) {
            pottasiumReport.analyticalBalance.title = 'Analytical Balance';
            pottasiumReport.chemicalBalance.title = 'Chemical Balance';
            pottasiumReport.oven.title = 'Oven';
            pottasiumReport.muffleFurnace.title = 'Muffle Furnace';
            pottasiumReport.hotPlates.title = 'Hot Plates';
            pottasiumReport.vacuumPump.title = 'Vacuum Pump';
            pottasiumReport.heatingMantle.title = 'Heating Mantle';
            pottasiumReport.sampleGrinder.title = 'Sample Grinder';
            pottasiumReport.distillationUnit.title = 'Kjeldahl Digestion and Distillation Unit';
            pottasiumReport.cumShaker.title = 'Water Bath-cum-Shaker';
            pottasiumReport.deionizer.title = 'Deionizer';
            pottasiumReport.distillationPlant.title = 'Water Distillation Plant';
            pottasiumReport.refrigerator.title = 'Refrigerator';
            pottasiumReport.routineEquipment.title = 'Other Routine Equipments';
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
                            Equipment Inspection Report For NPK Granulated Mixture
                        </Text>
                    </div>

                    <div>
                        <Text className="mt-4 text-2xl font-semibold text-olms-primary-dark-blue mt-5 mb-3">
                            List Of The Equipment Required
                            <span className="text-olms-secondary-red"> *</span>
                        </Text>
                    </div>

                    <div className="w-full rounded-lg border border-[#2F4859] bg-white pl-3 pr-3 opacity-100">
                        <Accordion type="single" collapsible>
                            <AccordionItem value="item-1">
                                <AccordionTrigger>
                                    <Text className="text-md font-semibold text-[#0B5F72]">Equipments</Text>
                                </AccordionTrigger>
                                <AccordionContent>
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipNPKGranulatedReport.analyticalBalance"
                                        title="Analytical Balance"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipNPKGranulatedReport.chemicalBalance"
                                        title="Chemical Balance"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipNPKGranulatedReport.oven"
                                        title="Oven"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipNPKGranulatedReport.muffleFurnace"
                                        title="Muffle Furnace"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipNPKGranulatedReport.hotPlates"
                                        title="Hot Plates"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipNPKGranulatedReport.vacuumPump"
                                        title="Vacuum Pump"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipNPKGranulatedReport.heatingMantle"
                                        title="Heating Mantle"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipNPKGranulatedReport.sampleGrinder"
                                        title="Sample Grinder"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipNPKGranulatedReport.distillationUnit"
                                        title="Kjeldahl Digestion and Distillation Unit"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipNPKGranulatedReport.cumShaker"
                                        title="Water Bath-cum-Shaker"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipNPKGranulatedReport.deionizer"
                                        title="Deionizer"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipNPKGranulatedReport.distillationPlant"
                                        title="Water Distillation Plant"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipNPKGranulatedReport.refrigerator"
                                        title="Refrigerator"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipNPKGranulatedReport.routineEquipment"
                                        title="Other Routine Equipments"
                                    />
                                    <Text className="mr-3 ml-3 text-2xl font-semibold text-olms-primary-dark-blue mt-5 mb-3">
                                        Upload equipment images <span className="text-olms-secondary-red"> *</span>
                                    </Text>
                                    <div className="grid grid-cols-2">
                                        <LegacyDocUpload
                                            isPDFAllowed={false}
                                            isFertilizers
                                            control={control}
                                            name={`equipmentInspectionReport.equipNPKGranulatedReport.image1`}
                                            label="image1"
                                            subLabel="Upload equipment image1"
                                            onFileUpload={(files: Upload) => handleFileUploadWrapper(files, 'image1')}
                                            onRemove={(docUrl: string) => handleRemoveWrapper(docUrl, 'image1')}
                                        />
                                    </div>
                                    <div className="mt-4"></div>
                                    <div className="grid grid-cols-2">
                                        <LegacyDocUpload
                                            isPDFAllowed={false}
                                            isFertilizers
                                            control={control}
                                            name={`equipmentInspectionReport.equipNPKGranulatedReport.image2`}
                                            label="image2"
                                            subLabel="Upload equipment image2"
                                            onFileUpload={(files: Upload) => handleFileUploadWrapper(files, 'image2')}
                                            onRemove={(docUrl: string) => handleRemoveWrapper(docUrl, 'image2')}
                                        />
                                    </div>
                                </AccordionContent>
                            </AccordionItem>
                        </Accordion>
                    </div>
                </div>

                <div className="flex flex-row items-center justify-end">
                    <Button
                        type="submit"
                        className="h-14 w-48 rounded-md bg-olms-linear-gradient px-4 py-4 text-xl text-white hover:opacity-90 focus:outline-none"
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

export default FNpkGranulatedMixture;
