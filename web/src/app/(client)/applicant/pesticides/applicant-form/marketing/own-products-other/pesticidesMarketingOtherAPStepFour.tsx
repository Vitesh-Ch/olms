import React, { useEffect, useState } from 'react';
import { Text } from '@/components/ui/typography';
import { ApPesticideMarketingOwnProductsApplication } from '@/sharedinterfaces/pesticides/marketing/own-products-AP/ApPesticideMarketingOwnProductsApplication.interface';
import { ApPesticideMarketingOwnProductsFormData } from '@/sharedinterfaces/pesticides/marketing/own-products-AP/ApPesticideMarketingOwnProductsFormData.interface';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { OlmsFormInput } from '@/components/olmsInputField';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { z } from 'zod';
import DynamicArrayInput from '@/components/shared/dynamic-array-input';
import { SelfPesticidesForm } from '../own-products-ap/SelfPesticidesForm';
import { NonApPesticidesMarketingOwnProductsApplication } from '@/sharedinterfaces/pesticides/marketing/own-products-non-AP/nonApPesticidesMarketingOwnProductsApplication.interface';
import { NonApPesticidesMarketingOwnProductsFormData } from '@/sharedinterfaces/pesticides/marketing/own-products-non-AP/nonApPesticidesMarketingOwnProductsFormData.interface';
import { ManufacturingUnitDetails } from '@/sharedinterfaces/pesticides/marketing/manufacturingUnitDetails.interface';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import {  pesticideMarketingSchema } from '@/sharedvalidation/pesticides-schemas';

export function PesticidesMarketingOtherAPStepFour({
    onNext,
    onPrevious,
    selectedType,
    applicationData,
}: {
    onNext: (data: Partial<NonApPesticidesMarketingOwnProductsFormData>) => void;
    onPrevious: () => void;
    selectedType: string;
    applicationData: NonApPesticidesMarketingOwnProductsApplication;
}) {
    const validationSchema = z.object({
        manufactureUnitDetails: z.array(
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
    const { handleSubmit, formState, reset, watch } = form;

    useEffect(() => {
        if (applicationData?.formData?.manufactureUnitDetails) {
            reset({
                manufactureUnitDetails: applicationData.formData.manufactureUnitDetails.map((unit) => ({
                    ...unit,
                    pesticides: unit.pesticides ?? [],
                })),
            });
        }
    }, [applicationData, reset]);

    const onSubmit = (data: Partial<NonApPesticidesMarketingOwnProductsFormData>) => {
        onNext(data);
    };

    const handlePrevious = () => {
        onPrevious();
    };

    const manufactureData: ManufacturingUnitDetails[] = watch('manufactureUnitDetails') || ([] as ManufacturingUnitDetails[]);

    return (
        <div>
            <FormProvider {...form}>
                <div>
                    <h3 className="mb-7 text-xl font-semibold text-olms-primary-dark-blue">
                        Details of the Own insecticides/Pesticides manufactured other than AP praposed by the applicant/ firm for
                        marketing in the state
                        <span className="text-olms-secondary-red">*</span>
                    </h3>
                </div>

                <form onSubmit={handleSubmit(onSubmit)}>
                    <div className="w-full ">
                        {manufactureData.map((item, manufactureIndex) => {
                            const unitPesticides = watch(`manufactureUnitDetails.${manufactureIndex}.pesticides`) || [];
                            const lastPesticide = unitPesticides[unitPesticides.length - 1] || {};
                                                           const isPesticidesCategoryRequired =
                              lastPesticide.pesticidesOption === "dropdown";
                            // Enable the button if there are no pesticides yet or if the last pesticide is valid
                            const isUnitLastEntryValid =
                                unitPesticides.length === 0 ||
                                (lastPesticide?.name?.trim() &&
                                    lastPesticide?.tradeName?.trim() &&
                                    lastPesticide?.cibrcDateOfIssue &&
                                    lastPesticide?.validityType &&
                                    lastPesticide?.cibrcRegistrationNo?.trim() &&
                                    lastPesticide.pesticidesOption?.trim());

                            return (
                                <Accordion
                                    type="single"
                                    key={manufactureIndex}
                                    collapsible
                                    className="mt-4 w-full rounded-lg border border-olms-primary-argent bg-olms-primary-white pl-3 pr-3 opacity-100"
                                >
                                    <AccordionItem value="item-1">
                                        <AccordionTrigger>
                                            <Text className="text-md font-semibold">
                                                {item.firmName} - {item.licenseNo}
                                            </Text>
                                        </AccordionTrigger>
                                        <AccordionContent>
                                            <DynamicArrayInput
                                                form={form}
                                                name={`manufactureUnitDetails.${manufactureIndex}.pesticides`}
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
                                                            namePrefix={`manufactureUnitDetails.${manufactureIndex}.pesticides.${pesticideIndex}`}
                                                            excludeAgreementField={true} form={form}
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
