
import React, { useEffect, useMemo, useState } from "react";
import { Text } from "@/components/ui/typography";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  optionalPesticideMarketingSchema,
  otherPesticidesMarketingSchema,
  PestcidesMarketerDetailsSchema,
  pesticideMarketingSchema,
} from "@/sharedvalidation/pesticides-schemas";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { z } from "zod";

import { ManufacturingUnitDetails } from "@/sharedinterfaces/pesticides/marketing/manufacturingUnitDetails.interface";
import { Accordion } from "@/components/ui/accordion";
import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { PesticideMarketingByOthersFormData } from "@/sharedinterfaces/pesticides/marketing/own-products-marketing-by-others/PesticideMarketingByOthersFormData.interface";
import { PesticideMarketingByOthersApplication } from "@/sharedinterfaces/pesticides/marketing/own-products-marketing-by-others/PesticideMarketingByOthersApplication.interface";
import { DropdownItem } from "@/components/utils/dropdown-options";
import  PestcidesMarketerDetails from "../pesticides-marketing-step-forms/PesticidesMarketersDetails";

export function PesticidesMarketersStepFive({
  onNext,
  onPrevious,
  selectedType,
  applicationData,
}: {
  onNext: (data: Partial<PesticideMarketingByOthersFormData>) => void;
  onPrevious: () => void;
  selectedType: string;
  applicationData: PesticideMarketingByOthersApplication;
}) {
  const validationSchema = z.object({
    manufacturingUnitWithinAp: z.array(
      z
        .object({
          pesticides: z.array(optionalPesticideMarketingSchema),
          marketerPesticidesDetails: z.array(PestcidesMarketerDetailsSchema),
        })
        .passthrough()
    ),
    manufacturingUnitsOtherThanAp: z.array(
      z
        .object({
          pesticides: z.array(optionalPesticideMarketingSchema),
          marketerPesticidesDetails: z.array(PestcidesMarketerDetailsSchema),
        })
        .passthrough()
    ),
  });

  const form = useForm({
    resolver: zodResolver(validationSchema),
    mode: "all",
  });
  const { handleSubmit, reset, watch } = form;

  useEffect(() => {
    if (applicationData?.formData) {
      reset({
        manufacturingUnitWithinAp:
          applicationData.formData.manufacturingUnitWithinAp.map((unit) => ({
            ...unit,
            marketerPesticidesDetails: unit.marketerPesticidesDetails ?? [],
          })),
        manufacturingUnitsOtherThanAp:
          applicationData.formData.manufacturingUnitsOtherThanAp.map(
            (unit) => ({
              ...unit,
              marketerPesticidesDetails: unit.marketerPesticidesDetails ?? [],
            })
          ),
        coMarketingbyOthersManufacturingUnit:
          applicationData.formData.coMarketingbyOthersManufacturingUnit.map(
            (unit) => ({
              ...unit,
              marketerPesticidesDetails: unit.marketerPesticidesDetails ?? [],
            })
          ),
      });
    }
  }, [applicationData.formData, reset]);

  const onSubmit = (data: Partial<PesticideMarketingByOthersFormData>) => {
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

  // Filter valid manufacturing units
  const ownManufactureData: ManufacturingUnitDetails[] = (
    watch("manufacturingUnitWithinAp") || []
  ).filter(isValidManufacturingUnit);
  const otherManufactureData: ManufacturingUnitDetails[] = (
    watch("manufacturingUnitsOtherThanAp") || []
  ).filter(isValidManufacturingUnit);
  const coMarketingManufactureData: ManufacturingUnitDetails[] = (
    watch("coMarketingbyOthersManufacturingUnit") || []
  ).filter(isValidManufacturingUnit);

  const getPesticideDropdownItems = (
    units: ManufacturingUnitDetails[]
  ): DropdownItem[] => {
    return units
      .flatMap((unit) =>
        (unit.pesticides || []).map((pesticide) => ({
          label: pesticide.name,
          value: pesticide.name,
        }))
      )
      .filter(Boolean); // Remove any undefined/null values
  };

  const ownManufacturePestcides = useMemo(
    () => getPesticideDropdownItems(ownManufactureData),
    [ownManufactureData]
  );

  const otherManufacturePestcides = useMemo(
    () => getPesticideDropdownItems(otherManufactureData),
    [otherManufactureData]
  );

  const coMarketingManufacturePestcides = useMemo(
    () => getPesticideDropdownItems(coMarketingManufactureData),
    [coMarketingManufactureData]
  );

  const onerror = (errors: any) => {
    console.log(errors, "errors");
  };

  return (
    <div>
      <FormProvider {...form}>
        <div>
          <h3 className="mb-7 text-2xl font-semibold text-olms-primary-dark-blue">
            Details of the Marketers
            <span className="text-olms-secondary-red">*</span>
          </h3>
        </div>

        <form onSubmit={handleSubmit(onSubmit, onerror)}>
          {ownManufactureData.length > 0 && (
            <>
              <p className="mb-4 text-xl font-semibold">
                List of the Marketers within A.P.
              </p>

              <div className="w-full">
                {ownManufactureData.map((item, ownManufactureIndex) => {
                  const unitPesticides = (item.pesticides || []).map(
                    (pesticide) => ({
                      label: pesticide.name,
                      value: pesticide.name,
                    })
                  );
                  return (
                    <Accordion
                      type="single"
                      collapsible
                      key={ownManufactureIndex}
                      className="mt-4 w-full rounded-lg border border-olms-primary-argent bg-olms-primary-white pl-3 pr-3 opacity-100"
                    >
                      <AccordionItem value="item-1">
                        <AccordionTrigger>
                          <div className="flex flex-row items-center justify-between">
                            <div>
                              <Text className="text-md font-semibold">
                                {item.firmName} - {item.licenseNo} - (Own)
                              </Text>
                            </div>
                          </div>
                        </AccordionTrigger>
                        <AccordionContent>
                          <PestcidesMarketerDetails
                            namePrefix={`manufacturingUnitWithinAp.${ownManufactureIndex}.marketerPesticidesDetails`}
                            form={form}
                            pesticides={unitPesticides}
                          />
                        </AccordionContent>
                      </AccordionItem>
                    </Accordion>
                  );
                })}
              </div>
            </>
          )}

          {otherManufactureData.length > 0 && (
            <>
              <div className="w-full">
                <p className="my-4 text-xl font-semibold">
                  List of the Marketers other than A.P.
                </p>
                {otherManufactureData.map((item, otherManufactureIndex) => {
                  const unitPesticides = (item.pesticides || []).map(
                    (pesticide) => ({
                      label: pesticide.name,
                      value: pesticide.name,
                    })
                  );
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
                            {item.firmName} - {item.licenseNo} - (Other)
                          </Text>
                        </AccordionTrigger>
                        <AccordionContent>
                          <PestcidesMarketerDetails
                            namePrefix={`manufacturingUnitsOtherThanAp.${otherManufactureIndex}.marketerPesticidesDetails`}
                            pesticides={unitPesticides}
                            form={form}
                          />
                        </AccordionContent>
                      </AccordionItem>
                    </Accordion>
                  );
                })}
              </div>
            </>
          )}

          <div className="flex justify-between mb-52 items-center">
            <Button
              type="button"
              onClick={handlePrevious}
              className="w-48 h-14 mt-7 mr-5 text-olms-primary-green bg-olms-primary-white text-xl py-5 px-4 rounded-md hover:opacity-90 focus:outline-none border-2 border-olms-primary-green flex justify-between items-center"
            >
              <ChevronLeft style={{ width: "30px", height: "30px" }} />
              <span className="flex-grow text-center">Prev</span>
            </Button>

            <Button
              type="submit"
              className="w-48 h-14 bg-olms-linear-gradient mt-7 text-white text-xl py-4 px-4 rounded-md hover:opacity-90 focus:outline-none disabled:opacity-50"
              style={{
                background: "linear-gradient(207deg, #4BBA5C 0%, #008F83 100%)",
              }}
            >
              <span className="flex-grow text-center">Next</span>
              <ChevronRight style={{ width: "30px", height: "30px" }} />
            </Button>
          </div>
        </form>
      </FormProvider>
    </div>
  );
}
