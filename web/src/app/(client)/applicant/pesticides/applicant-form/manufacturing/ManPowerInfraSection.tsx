
import React from 'react';
import { useFormContext } from 'react-hook-form';
import { OlmsFormInput } from '@/components/olmsInputField';
import { OlmsYesOrNoField } from '@/components/olmsYesOrNoField';
import { Text } from '@/components/ui/typography';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { manPowerFields } from '../../fieldNames';

export function ManPowerInfraSection({ namePrefix }: { namePrefix: string }) {
  const { control, watch } = useFormContext();

  return (
    <div className="mt-6">
      <div className="rounded-lg border border-[#2F4859] bg-white p-1">
        <Accordion type="single" collapsible defaultValue="item-1">
          <AccordionItem value="item-1">
            <AccordionTrigger>
              <Text className="text-lg font-semibold text-[#0B5F72]">
                The minimum infrastructure with respect to manpower
              </Text>
            </AccordionTrigger>
            <AccordionContent className="pt-6 space-y-6">
              {manPowerFields.map((field) => {
                const isRequired = watch(`${namePrefix}.${field.key}.isRequired`);
                const isAvailable = watch(`${namePrefix}.${field.key}.isAvailable`);

                return (
                  <div
                    key={field.key}
                    className="rounded-lg border border-[#C1C1C1] bg-[#F9F9F9] p-2"
                  >
                    <Accordion type="single" collapsible>
                      <AccordionItem value={field.key}>
                        <AccordionTrigger>
                          <Text className="font-bold text-[#0B5F72] text-left">
                            {field.title}
                          </Text>
                        </AccordionTrigger>
                        <AccordionContent className="pt-4 space-y-6">
                          {/* 1. Is Required? */}
                          <div className="grid grid-cols-12 gap-4 items-center">
                            <Text className="col-span-5 font-medium">Required?</Text>
                            <div className="col-span-7">
                              <OlmsYesOrNoField
                                control={control}
                                name={`${namePrefix}.${field.key}.isRequired`}
                              />
                            </div>
                          </div>

                          {/* 2. Is Available? → Only if Required = Yes */}
                          {isRequired && (
                            <div className="grid grid-cols-12 gap-4 items-center animate-in fade-in duration-300">
                              <Text className="col-span-5 font-medium">Is this role available?</Text>
                              <div className="col-span-7">
                                <OlmsYesOrNoField
                                  control={control}
                                  name={`${namePrefix}.${field.key}.isAvailable`}
                                />
                              </div>
                            </div>
                          )}

                          {/* 3. Count → Only if Available = Yes */}
                          {isRequired && isAvailable && (
                            <div className="grid grid-cols-12 gap-4 items-center animate-in fade-in duration-300">
                              <Text className="col-span-5 font-medium">Number of personnel</Text>
                              <div className="col-span-4">
                                <OlmsFormInput
                                  control={control}
                                  name={`${namePrefix}.${field.key}.count`}
                                  placeholder="Enter number"
                                  type="number"

                                />
                              </div>
                            </div>
                          )}

                          {/* Optional Warning */}
                          {isRequired && isAvailable === false && (
                            <div className="mt-4 p-3 bg-yellow-50 border border-yellow-300 rounded-md">
                              <Text className="text-sm text-yellow-800">
                                Warning: This role is required but not available in your unit.
                              </Text>
                            </div>
                          )}
                        </AccordionContent>
                      </AccordionItem>
                    </Accordion>
                  </div>
                );
              })}
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>
    </div>
  );
}