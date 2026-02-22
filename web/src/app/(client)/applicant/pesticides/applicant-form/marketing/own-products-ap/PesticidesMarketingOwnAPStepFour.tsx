import React, { useEffect, useState } from 'react';
import { Text } from '@/components/ui/typography';
import { ApPesticideMarketingOwnProductsApplication } from '@/sharedinterfaces/pesticides/marketing/own-products-AP/ApPesticideMarketingOwnProductsApplication.interface';
import { ApPesticideMarketingOwnProductsFormData } from '@/sharedinterfaces/pesticides/marketing/own-products-AP/ApPesticideMarketingOwnProductsFormData.interface';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { pesticideMarketingSchema } from '@/sharedvalidation/pesticides-schemas';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { z } from 'zod';
import DynamicArrayInput from '@/components/shared/dynamic-array-input';
import { SelfPesticidesForm } from '../own-products-ap/SelfPesticidesForm';
import { ManufacturingUnitDetails } from '@/sharedinterfaces/pesticides/marketing/manufacturingUnitDetails.interface';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

export function PesticidesMarketingOwnAPStepFour({
    onNext,
    onPrevious,
    selectedType,
    applicationData,
}: {
    onNext: (data: Partial<ApPesticideMarketingOwnProductsFormData>) => void;
    onPrevious: () => void;
    selectedType: string;
    applicationData: ApPesticideMarketingOwnProductsApplication;
}) {
    const validationSchema = z.object({
        ownManufactureUnitDetails: z.array(
            z
                .object({
                    pesticides: z.array(pesticideMarketingSchema),
                })
                .passthrough()
        ),
    });

    const form = useForm({
        resolver: zodResolver(validationSchema),
        mode: 'all',
    });
    const { handleSubmit, reset, watch } = form;

    useEffect(() => {
        if (applicationData.formData) {
            reset({
                ownManufactureUnitDetails: applicationData.formData.ownManufactureUnitDetails.map((unit) => ({
                    ...unit,
                    pesticides: unit.pesticides ?? [],
                })),
            });
        }
    }, [applicationData, reset]);

    const onSubmit = (data: Partial<ApPesticideMarketingOwnProductsFormData>) => {
        onNext(data);
    };

    const handlePrevious = () => {
        onPrevious();
    };

    const ownManufactureData: ManufacturingUnitDetails[] =
        watch('ownManufactureUnitDetails') || ([] as ManufacturingUnitDetails[]);

    return (
        <div>
            <FormProvider {...form}>
                <div>
                    <h3 className="mb-7 text-2xl font-semibold text-olms-primary-dark-blue">
                        Details of the Pesticides Manufacture by the firm in the AP
                        <span className="text-olms-secondary-red">*</span>
                    </h3>
                </div>

                <form onSubmit={handleSubmit(onSubmit)}>
                    <div className="w-full">
                        {ownManufactureData.map((item, ownManufactureIndex) => {
                            const ownPesticides = watch(`ownManufactureUnitDetails.${ownManufactureIndex}.pesticides`) || [];
                            const lastOwnPesticide = ownPesticides[ownPesticides.length - 1] || {};
                              const isPesticidesCategoryRequired =
    lastOwnPesticide.pesticidesOption === "dropdown";
                            const isUnitLastEntryValid =
                                lastOwnPesticide.length === 0 ||
                                (lastOwnPesticide?.name?.trim() &&
                                    lastOwnPesticide?.tradeName?.trim() &&
                                    lastOwnPesticide?.cibrcDateOfIssue &&
                                    lastOwnPesticide?.validityType &&
                                    lastOwnPesticide?.cibrcRegistrationNo?.trim() &&
                                    lastOwnPesticide.pesticidesOption?.trim());

                            return (
                                <Accordion
                                    type="single"
                                    collapsible
                                    key={ownManufactureIndex}
                                    className="mt-4 w-full rounded-lg border border-olms-primary-argent bg-olms-primary-white pl-3 pr-3 opacity-100"
                                >
                                    <AccordionItem value="item-1">
                                        <AccordionTrigger>
                                            <Text className="text-md font-semibold">
                                                {item.firmName} - {item.licenseNo} (Self)
                                            </Text>
                                        </AccordionTrigger>
                                        <AccordionContent>
                                            <DynamicArrayInput
                                                form={form}
                                                name={`ownManufactureUnitDetails.${ownManufactureIndex}.pesticides`}
                                                defaultValue={{
                                                    pesticidesOption: '',
                                                    pesticidesCategory: '',
                                                    name: '',
                                                    tradeName: '',
                                                    cibrcRegistrationNo: '',
                                                    cibrcDateOfIssue: '',
                                                    validityType: '',
                                                }}
                                                addButton={<span className="text-white">+ Add Pesticide</span>}
                                                disable={!isUnitLastEntryValid}
                                               title={`Pesticides `}
                                            >
                                                {(pesticideIndex: number) => (
                                                    <div className="mt-4 w-full rounded-lg border-2 border-olms-primary-argent p-6 bg-olms-white-smoke">
                                                        <Text className="text-md mb-4 text-left font-semibold text-black">
                                                            Insecticides/Pesticides {pesticideIndex + 1}
                                                        </Text>
                                                        <SelfPesticidesForm
                                                            namePrefix={`ownManufactureUnitDetails.${ownManufactureIndex}.pesticides.${pesticideIndex}`}
                                                            excludeAgreementField={true}
                                                            form={form}
                                                        />
                                                    </div>
                                                )}
                                            </DynamicArrayInput>
                                        </AccordionContent>
                                    </AccordionItem>
                                </Accordion>
                            );
                        })}
                    </div>

                    <div className="flex justify-between mb-52 items-center">
                        <Button
                            type="button"
                            onClick={handlePrevious}
                            className="w-48 h-14 mt-7 mr-5  text-olms-primary-green bg-olms-primary-white text-xl py-5 px-4 rounded-md hover:opacity-90 focus:outline-none border-2 border-olms-primary-green flex justify-between items-center"
                        >
                            <ChevronLeft style={{ width: '30px', height: '30px' }} />
                            <span className="flex-grow text-center">Prev</span>
                        </Button>

                        <Button
                            type="submit"
                            className="w-48 h-14 bg-olms-linear-gradient mt-7 text-white text-xl py-4 px-4 rounded-md hover:opacity-90 focus:outline-none disabled:opacity-50"
                            style={{
                                background: 'linear-gradient(207deg, #4BBA5C 0%, #008F83 100%)',
                            }}
                        >
                            <span className="flex-grow text-center">Next</span>
                            <ChevronRight style={{ width: '30px', height: '30px' }} />
                        </Button>
                    </div>
                </form>
            </FormProvider>
        </div>
    );
}
