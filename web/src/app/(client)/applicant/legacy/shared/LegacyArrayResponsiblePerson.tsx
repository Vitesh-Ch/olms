"use client";

import React from "react";
import { OlmsFormInput } from "@/components/olmsInputField";
import { Accordion } from "@radix-ui/react-accordion";
import {
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";
import { FieldValues, Path, UseFormReturn } from "react-hook-form";
import { Text } from "@/components/ui/typography";
import OlmsAadhaarField from "@/components/aadhaarNumberField";
import DynamicArrayInput from '@/components/shared/dynamic-array-input';
import {ResponsiblePersonFields} from '../../pesticides/applicant-form/marketing/own-products-ap/ResponisblePersonFields';

interface LegacyResponsiblePersonProps<T extends FieldValues> {
    form: UseFormReturn<any>;
    name: Path<T>;
    title: string;
    disable?: boolean;
}

export function LegacyArrayResponsiblePerson<T extends FieldValues>({
    form,
    name,
    title,
    disable,
}: LegacyResponsiblePersonProps<T>) {
    // const { control, watch, clearErrors, setValue, reset, formState: { isValid } } = form;
    return (
        <Accordion
            type="single"
            collapsible
            className="mt-6 w-full rounded-lg border-2 border-olms-primary-argent bg-olms-primary-white pl-3 pr-3 opacity-100"
        >
            <AccordionItem value="responsiblePerson">
                <AccordionTrigger>
                    <Text className="text-md font-semibold">{title}</Text>
                </AccordionTrigger>
                <AccordionContent>
                          <DynamicArrayInput
                            form={form}
                            name={name}
                            defaultValue={{
                                name: '',
                                fatherName: '',
                                age: '',
                                designation: '',
                                qualification: '',
                                residentialAddress: '',
                                postalAddress: '',
                                mobileNumber: '',
                                aadharNumber: '',
                            }}
                            title="Person"
                            addButton={<span className="text-white">+ Add Responsible Person</span>}
                        >
                            {(index: number) => (
                                <div className="border-2 border-[#C1C1C1] rounded-lg p-6 w-full bg-[#F4F4F4] mt-4 mb-4">
                                    <ResponsiblePersonFields form={form} namePrefix={`${name}.${index}`} />
                                </div>
                            )}
                        </DynamicArrayInput>
                    {/* <div className="mb-6 mt-8 grid grid-cols-3 gap-x-12 gap-y-7">

                    </div> */}
                </AccordionContent>
            </AccordionItem>
        </Accordion>
    );
}