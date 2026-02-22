import React from "react";
import { Text } from "@/components/ui/typography";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { AppcbConsentCapacityForm } from "../manufacturing/AppcbConsentCapacityForm";

interface AppcbAccordionSectionProps {
  namePrefix: string;
  cibrcItemName?: string;
}

export function AppcbEstablishmentAndOperations({ 
  namePrefix, 
  cibrcItemName 
}: AppcbAccordionSectionProps) {
  return (
    <div className="mt-4 w-full rounded-lg border border-[#2F4859] bg-white pl-3 pr-3 opacity-100">
      <Accordion type="single" collapsible className="w-full">
        <AccordionItem value="appcb-details">
          <AccordionTrigger className="py-2">
            {cibrcItemName ? (
              <Text className="text-lg font-semibold text-[#0B5F72]">
                {cibrcItemName}
              </Text>
            ) : (
              <Text className="text-lg font-semibold text-[#0B5F72]">
                APPCB Details
              </Text>
            )}
          </AccordionTrigger>
          <AccordionContent>
            <div className="space-y-6">
              <div className="border-[#8B8B8B] pt-4">
                <AppcbConsentCapacityForm 
                  namePrefix={`${namePrefix}`}
                  isFormulations={false}
                  isDropDown
                />
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}