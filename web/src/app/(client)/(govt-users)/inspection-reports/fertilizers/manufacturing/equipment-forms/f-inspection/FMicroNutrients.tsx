'use client';

import { FC, useEffect, useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { ChevronRight } from 'lucide-react';
import { Text } from '@/components/ui/typography';
import { ApplicationStatus } from '@/sharedinterfaces/applicationStatus/applicationStatus.interface';
import { FMicroNutrientsSchema } from '@/sharedvalidation/insepection-reports-schema';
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

const FMicroNutrients: FC<InspectionBlockProps> = ({ applicationData, onNext, onPrevious }) => {
    const equipData = (applicationData?.verificationData as FertilizerFandA2InspectionReport)?.equipmentInspectionReport;

    const { handleFileUpload, handleFileRemove } = useFileHandlers();
    const { id } = useParams<{ id: string }>();

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [submitData, setSubmitData] = useState<Partial<FertilizerFandA2InspectionReport> | undefined>(undefined)

    const _defaultValues: Partial<FertilizerFandA2InspectionReport> = {
        equipmentInspectionReport: {
            equipMicroNutrientReport: {
                atomicAbsorption: {
                    numberOfEquip: equipData?.equipMicroNutrientReport?.atomicAbsorption?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipMicroNutrientReport?.atomicAbsorption?.workingCondition ?? undefined,
                },
                spectrophotometer: {
                    numberOfEquip: equipData?.equipMicroNutrientReport?.spectrophotometer?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipMicroNutrientReport?.spectrophotometer?.workingCondition ?? undefined,
                },
                phMeter: {
                    numberOfEquip: equipData?.equipMicroNutrientReport?.phMeter?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipMicroNutrientReport?.phMeter?.workingCondition ?? undefined,
                },
                analyticalBalance: {
                    numberOfEquip: equipData?.equipMicroNutrientReport?.analyticalBalance?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipMicroNutrientReport?.analyticalBalance?.workingCondition ?? undefined,
                },
                deionizer: {
                    numberOfEquip: equipData?.equipMicroNutrientReport?.deionizer?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipMicroNutrientReport?.deionizer?.workingCondition ?? undefined,
                },
                waterPlant: {
                    numberOfEquip: equipData?.equipMicroNutrientReport?.waterPlant?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipMicroNutrientReport?.waterPlant?.workingCondition ?? undefined,
                },
                routineEquipment: {
                    numberOfEquip: equipData?.equipMicroNutrientReport?.routineEquipment?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipMicroNutrientReport?.routineEquipment?.workingCondition ?? undefined,
                },
                image1: equipData?.equipMicroNutrientReport?.image1 ?? undefined,
                image2: equipData?.equipMicroNutrientReport?.image2 ?? undefined,
            },
        },
    };

    const form = useForm<FertilizerFandA2InspectionReport>({
        resolver: zodResolver(FMicroNutrientsSchema as any),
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
            clearErrors(`equipmentInspectionReport.equipMicroNutrientReport.${label}`);
            setValue(`equipmentInspectionReport.equipMicroNutrientReport.${label}`, uploadedDoc, { shouldValidate: true });
        }
    };

    const handleRemoveWrapper = async (docUrl: string, label: 'image1' | 'image2') => {
        await handleFileRemove(form, `equipmentInspectionReport.equipMicroNutrientReport.${label}`, docUrl, id, applicationData, true);
        setValue(`equipmentInspectionReport.equipMicroNutrientReport.${label}`, {} as Document, { shouldValidate: true });
    };

    const onSubmit = (data: Partial<FertilizerFandA2InspectionReport>) => {
        const microNutrients = data.equipmentInspectionReport?.equipMicroNutrientReport;

        if (microNutrients) {
            microNutrients.atomicAbsorption.title = 'Atomic Absorption Spectrophotometer';
            microNutrients.spectrophotometer.title = 'Spectrophotometer';
            microNutrients.phMeter.title = 'pH Meter';
            microNutrients.analyticalBalance.title = 'Electronic Analytical balance';
            microNutrients.deionizer.title = 'Deionizer';
            microNutrients.waterPlant.title = 'Water Distillation Plant';
            microNutrients.routineEquipment.title = 'Other Routine Equipment';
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
                            Equipment Inspection Report For Micro Nutrient Mixture Formulations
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
                                        name="equipmentInspectionReport.equipMicroNutrientReport.atomicAbsorption"
                                        title="Atomic Absorption Spectrophotometer"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipMicroNutrientReport.spectrophotometer"
                                        title="Spectrophotometer"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipMicroNutrientReport.phMeter"
                                        title="pH Meter"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipMicroNutrientReport.analyticalBalance"
                                        title="Electronic Analytical Balance"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipMicroNutrientReport.deionizer"
                                        title="Deionizer"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipMicroNutrientReport.waterPlant"
                                        title="Water Distillation Plant"
                                    />
                                    <EquipmentCardData
                                        control={control}
                                        name="equipmentInspectionReport.equipMicroNutrientReport.routineEquipment"
                                        title="Other Routine Equipment"
                                    />
                                    <Text className="mr-3 ml-3 text-2xl font-semibold text-olms-primary-dark-blue mt-5 mb-3">
                                        Upload equipment images <span className="text-olms-secondary-red"> *</span>
                                    </Text>
                                    <div className="grid grid-cols-2">
                                        <LegacyDocUpload
                                            isPDFAllowed={false}
                                            isFertilizers
                                            control={control}
                                            name={`equipmentInspectionReport.equipMicroNutrientReport.image1`}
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
                                            name={`equipmentInspectionReport.equipMicroNutrientReport.image2`}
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

export default FMicroNutrients;
