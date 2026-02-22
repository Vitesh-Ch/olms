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

interface LegacyResponsiblePersonProps<T extends FieldValues> {
  form: UseFormReturn<any>;
  name: Path<T>;
  title: string;
  disable?: boolean;
}

export function LegacyResponsiblePerson<T extends FieldValues>({
  form,
  name,
  title,
  disable,
}: LegacyResponsiblePersonProps<T>) {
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
          <div className="mb-6 mt-8 grid grid-cols-3 gap-x-12 gap-y-7">
            <OlmsFormInput
              control={form.control}
              name={`${name}.name`}
              label="Name of the Person"
              placeholder="Name of the Person"
              disable={disable}
            />
            <OlmsFormInput
              control={form.control}
              name={`${name}.fatherName`}
              label={`Person father's name`}
              placeholder={`Person father's name`}
              disable={disable}
            />
            <OlmsFormInput
              control={form.control}
              name={`${name}.age`}
              label="Age"
              placeholder="Age"
              maxLength={2}
              disable={disable}
            />
            <OlmsFormInput
              control={form.control}
              name={`${name}.designation`}
              label="Designation"
              placeholder="Designation"
              disable={disable}
            />
            <OlmsFormInput
              control={form.control}
              name={`${name}.residentialAddress`}
              label="Residential Address"
              placeholder="Residential Address"
              disable={disable}
            />
            <OlmsFormInput
              control={form.control}
              name={`${name}.postalAddress`}
              label="Postal Address"
              placeholder="Postal Address"
              disable={disable}
            />
            <OlmsFormInput
              control={form.control}
              name={`${name}.mobileNumber`}
              label="Phone number"
              placeholder="Phone number"
              maxLength={10}
              disable={disable}
            />
            <OlmsAadhaarField form={form} name={`${name}.aadharNumber`}/>
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}