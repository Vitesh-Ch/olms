import React, { useEffect, useState } from 'react';
import { Text } from '@/components/ui/typography';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
    otherPesticidesMarketingSchema,
    pesticideMarketingSchema,
} from '@/sharedvalidation/pesticides-schemas';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { z } from 'zod';
import DynamicArrayInput from '@/components/shared/dynamic-array-input';
import { SelfPesticidesForm } from '../own-products-ap/SelfPesticidesForm';
import { PesticideCoMarketingFormData } from '@/sharedinterfaces/pesticides/marketing/co-marketing/PesticideCoMarketingFormData.interface';
import { PesticideCoMarketingApplication } from '@/sharedinterfaces/pesticides/marketing/co-marketing/PesticideCoMarketingApplication.interface';
import { ManufacturingUnitDetails } from '@/sharedinterfaces/pesticides/marketing/manufacturingUnitDetails.interface';
import { Accordion } from '@radix-ui/react-accordion';
import { AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

export function PesticidesComarketingStepFour({
    onNext,
    onPrevious,
    selectedType,
    applicationData,
}: {
    onNext: (data: Partial<PesticideCoMarketingFormData>) => void;
    onPrevious: () => void;
    selectedType: string;
    applicationData: PesticideCoMarketingApplication;
}) {
    const validationSchema = z.object({
        ownManufactureUnitDetails: z.array(
            z
                .object({
                    pesticides: z.array(pesticideMarketingSchema),
                })
                .passthrough()
        ),
        otherManufactureUnitDetails: z.array(
            z
                .object({
                    pesticides: z.array(pesticideMarketingSchema),
                })
                .passthrough()
        ),

        coMarketingManufactureUnitDetails: z.array(
            z
                .object({
                    pesticides: z.array(otherPesticidesMarketingSchema),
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
        if (applicationData?.formData) {
            reset({
                ownManufactureUnitDetails: applicationData.formData.ownManufactureUnitDetails.map((unit) => ({
                    ...unit,
                    pesticides: unit.pesticides ?? [],
                })),
                otherManufactureUnitDetails: applicationData.formData.otherManufactureUnitDetails.map((unit) => ({
                    ...unit,
                    pesticides: unit.pesticides ?? [],
                })),
                coMarketingManufactureUnitDetails: applicationData.formData.coMarketingManufactureUnitDetails.map((unit) => ({
                    ...unit,
                    pesticides: unit.pesticides ?? [],
                })),
            });
        }
    }, [applicationData.formData, reset]);
    console.log('applicationData', applicationData);

    const onSubmit = (data: Partial<PesticideCoMarketingFormData>) => {
        onNext(data);
    };

    const handlePrevious = () => {
        onPrevious();
    };
    const isValidManufacturingUnit = (unit: ManufacturingUnitDetails) => {
        return (
            unit.firmName?.trim() &&
            unit.firmStatus?.trim() &&
            unit.name?.trim() &&
            unit.address?.trim() &&
            unit.licenseNo?.trim() &&
            unit.dateofIssue &&
            unit.validity &&
            unit.licenseAuthority?.trim() &&
            unit.licenseAuthorityAddress?.trim()
        );
    };

    const ownManufactureData: ManufacturingUnitDetails[] = (watch('ownManufactureUnitDetails') || []).filter(
        isValidManufacturingUnit
    );
    const otherManufactureData: ManufacturingUnitDetails[] = (watch('otherManufactureUnitDetails') || []).filter(
        isValidManufacturingUnit
    );
    const coMarketingManufactureData: ManufacturingUnitDetails[] =
        watch('coMarketingManufactureUnitDetails') || ([] as ManufacturingUnitDetails[]);

    const onerror = (errors: any) => {
        console.log(errors, 'onerror');
    };

    return (
        <div>
            <FormProvider {...form}>
                <div>
                    <h3 className="mb-7 text-2xl font-semibold text-olms-primary-dark-blue">
                        Details of the Pesticides
                        <span className="text-olms-secondary-red">*</span>
                    </h3>
                </div>

                <form onSubmit={handleSubmit(onSubmit, onerror)}>
                    <div className="w-full">
                        {ownManufactureData.length > 0 && (
                            <>
                                {ownManufactureData.map((item, ownManufactureIndex) => {
                                    const ownPesticides =
                                        watch(`ownManufactureUnitDetails.${ownManufactureIndex}.pesticides`) || [];
                                    const lastOwnPesticide = ownPesticides[ownPesticides.length - 1] || {};
                                    const isPesticidesCategoryRequired = lastOwnPesticide.pesticidesOption === 'dropdown';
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
                            </>
                        )}
                    </div>

                    <div className="w-full">
                        {otherManufactureData.length > 0 && (
                            <>
                                {otherManufactureData.map((item, otherManufactureIndex) => {
                                    const otherPesticides =
                                        watch(`otherManufactureUnitDetails.${otherManufactureIndex}.pesticides`) || [];
                                    const lastOtherPesticide = otherPesticides[otherPesticides.length - 1] || {};
                                    const isPesticidesCategoryRequired = lastOtherPesticide.pesticidesOption === 'dropdown';
                                    const isUnitLastEntryValid =
                                        lastOtherPesticide.length === 0 ||
                                        (lastOtherPesticide?.name?.trim() &&
                                            lastOtherPesticide?.tradeName?.trim() &&
                                            lastOtherPesticide?.cibrcDateOfIssue &&
                                            lastOtherPesticide?.validityType &&
                                            lastOtherPesticide?.cibrcRegistrationNo?.trim() &&
                                            lastOtherPesticide.pesticidesOption?.trim());
                                    return (
                                        <Accordion
                                            type="single"
                                            collapsible
                                            key={otherManufactureIndex}
                                            className="mt-4 w-full rounded-lg border border-olms-primary-argent bg-olms-primary-white pl-3 pr-3 opacity-100"
                                        >
                                            <AccordionItem value="item-1">
                                                <AccordionTrigger>
                                                    <Text className="text-md font-semibold">
                                                        {item.firmName} - {item.licenseNo} (Other)
                                                    </Text>
                                                </AccordionTrigger>
                                                <AccordionContent>
                                                    <DynamicArrayInput
                                                        form={form}
                                                        name={`otherManufactureUnitDetails.${otherManufactureIndex}.pesticides`}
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
                                                                    namePrefix={`otherManufactureUnitDetails.${otherManufactureIndex}.pesticides.${pesticideIndex}`}
                                                                    form={form}
                                                                    excludeAgreementField={true}
                                                                />
                                                            </div>
                                                        )}
                                                    </DynamicArrayInput>
                                                </AccordionContent>
                                            </AccordionItem>
                                        </Accordion>
                                    );
                                })}
                            </>
                        )}
                    </div>
                    <div className="w-full">
                        {coMarketingManufactureData.map((item, coMarketingManufactureIndex) => {
                            const coMarketingPesticides =
                                watch(`coMarketingManufactureUnitDetails.${coMarketingManufactureIndex}.pesticides`) || [];
                            const lastCoMarketingPesticide = coMarketingPesticides[coMarketingPesticides.length - 1] || {};
                          
                            const isCoMarketingUnitLastEntryValid =
                                lastCoMarketingPesticide.length === 0 ||
                                (lastCoMarketingPesticide?.name?.trim() &&
                                    lastCoMarketingPesticide?.tradeName?.trim() &&
                                    lastCoMarketingPesticide?.cibrcDateOfIssue &&
                                    lastCoMarketingPesticide?.validityType &&
                                    lastCoMarketingPesticide?.cibrcRegistrationNo?.trim() &&
                                    lastCoMarketingPesticide?.agreementPeriod?.trim() &&
                                    lastCoMarketingPesticide.pesticidesOption?.trim());
                            return (
                                <Accordion
                                    type="single"
                                    collapsible
                                    key={coMarketingManufactureIndex}
                                    className="mt-4 w-full rounded-lg border border-olms-primary-argent bg-olms-primary-white pl-3 pr-3 opacity-100"
                                >
                                    <AccordionItem value="item-1">
                                        <AccordionTrigger>
                                            <Text className="text-md font-semibold">
                                                {item.firmName} - {item.licenseNo}(Co-Marketing)
                                            </Text>
                                        </AccordionTrigger>
                                        <AccordionContent>
                                            <DynamicArrayInput
                                                form={form}
                                                name={`coMarketingManufactureUnitDetails.${coMarketingManufactureIndex}.pesticides`}
                                                defaultValue={{
                                                    pesticidesOption: '',
                                                    pesticidesCategory: '',
                                                    name: '',
                                                    tradeName: '',
                                                    cibrcRegistrationNo: '',
                                                    cibrcDateOfIssue: '',
                                                    validityType: '',
                                                    agreementPeriod: '',
                                                }}
                                                addButton={<span className="text-white">+ Add Pesticide</span>}
                                                disable={!isCoMarketingUnitLastEntryValid}
                                                title={`Pesticides `}
                                            >
                                                {(pesticideIndex: number) => (
                                                    <div className="mt-4 w-full rounded-lg border-2 border-olms-primary-argent p-6 bg-olms-white-smoke">
                                                        <Text className="text-md mb-4 text-left font-semibold text-black">
                                                            Insecticides/Pesticides {pesticideIndex + 1}
                                                        </Text>
                                                        <SelfPesticidesForm
                                                            form={form}
                                                            namePrefix={`coMarketingManufactureUnitDetails.${coMarketingManufactureIndex}.pesticides.${pesticideIndex}`}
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
