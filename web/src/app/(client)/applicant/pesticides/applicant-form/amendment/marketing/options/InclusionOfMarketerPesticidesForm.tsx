'use client';

import React, { useEffect, useMemo } from 'react';
import { UseFormReturn } from 'react-hook-form';
import { Text } from '@/components/ui/typography';
import { MarketingAmendmentType } from '@/sharedinterfaces/pesticides/amendment/marketing/marketingAmendmentType';
import { PesticidesMarketingApplication } from '@/sharedinterfaces/seeds/seedsTypes';
import { OlmsDropdownField } from '@/components/olmsDropdownSearch';
import { DropdownItem } from '@/components/utils/dropdown-options';
import { ManufacturingUnitDetails } from '@/sharedinterfaces/pesticides/marketing/manufacturingUnitDetails.interface';
import { PesticideMarketingByOthersFormData } from '@/sharedinterfaces/pesticides/marketing/own-products-marketing-by-others/PesticideMarketingByOthersFormData.interface';
import DynamicArrayInput from '@/components/shared/dynamic-array-input';
import MarketersPesticidesSelection from '../../../marketing/pesticides-marketing-step-forms/MarketersPesticidesSelection';

export function InclusionOfMarketerPesticidesForm({
  form,
  amendmentApplication,
}: {
  form: UseFormReturn<any>;
  amendmentApplication: PesticidesMarketingApplication;
}) {
  const {
    control,
    formState: { errors },
    setValue,
    watch,
  } = form;

  const marketingByOthersUnits = {
    own: (amendmentApplication?.formData as PesticideMarketingByOthersFormData)?.manufacturingUnitWithinAp || [],
    other: (amendmentApplication?.formData as PesticideMarketingByOthersFormData)?.manufacturingUnitsOtherThanAp || [],
  };

  const getUnits = (): ManufacturingUnitDetails[] => {
    return [...marketingByOthersUnits.own, ...marketingByOthersUnits.other];
  };

  const manufacturingUnits = getUnits();

  const manufacturingUnitsData: DropdownItem[] = useMemo(() => {
    const existingMarketers = new Set<string>();

    manufacturingUnits.forEach((unit: ManufacturingUnitDetails) => {
      unit.marketerPesticidesDetails?.forEach((item) => {
        if (item.marketerName) {
          existingMarketers.add(item.marketerName);
        }
      });
    });

    return Array.from(existingMarketers).map((marketerName) => {
      const unit = manufacturingUnits.find((u) =>
        u.marketerPesticidesDetails?.some((item) => item.marketerName === marketerName)
      );
      const label = unit?.firmName ? `${marketerName} - ${unit.firmName} - Licno: ${unit.licenseNo}` : marketerName;

      return {
        value: label,
        label,
      };
    });
  }, [amendmentApplication]);

  useEffect(() => {
    const amendmentData = amendmentApplication?.amendmentData as MarketingAmendmentType | undefined;
    if (amendmentData?.inclusionOfMarketerPesticides) {
      // const { proposedPerson, requiredDocs } = amendmentData.inclusionOfPersonResponsibleForQualityControl;

      form.reset(
        {
          ...form.getValues(),
          inclusionOfMarketerPesticides: {
            proposedMarketerPesticides: amendmentData.inclusionOfMarketerPesticides.proposedMarketerPesticides || [],
          },
        },
        { keepDirty: true, keepTouched: true }
      );
    }
  }, [amendmentApplication?.amendmentData, form]);

  return (
    <div className="mb-4 mt-4">
      <div>
        <Text className="text-2xl font-semibold text-olms-primary-dark-blue">
          Details of Marketer <span className="text-olms-secondary-red">*</span>
        </Text>
      </div>

      <div>
        <DynamicArrayInput
          form={form}
          name="inclusionOfMarketerPesticides.proposedMarketerPesticides" // Updated to match field names
          defaultValue={{
            marketerName: '',
            pesticidesDetails: [
              {
                marketerPesticides: [],
                tradeName: '',
              },
            ],
            unitName: '',
            unitLicense: '',
          }}
          title=""
          addButton={<span className="text-white">+ Add Marketer</span>}
        >
          {(index: number) => {
            
            const selectedMarketerName = watch(
              `inclusionOfMarketerPesticides.proposedMarketerPesticides.${index}.marketerName`
            ) as string;

            const selectedUnit = manufacturingUnits.find((u) =>
              u.marketerPesticidesDetails?.some((item) => item.marketerName === selectedMarketerName.split('-')[0].trim())
            );

            const pesticideOptions: DropdownItem[] = (selectedUnit?.pesticides ?? []).map((p) => ({
              value: p.name,
              label: p.name,
            }));

            return (
              <div className="border-2 border-[#C1C1C1] rounded-lg px-6 pt-8 pb-6 w-full bg-[#F4F4F4] mt-4 mb-4 gap-4">
                <OlmsDropdownField
                  control={control}
                  name={`inclusionOfMarketerPesticides.proposedMarketerPesticides.${index}.marketerName`}
                  label="Choose Marketer"
                  placeholder="Choose Marketer With Unit"
                  items={manufacturingUnitsData}
                />
                <MarketersPesticidesSelection
                  namePrefix={`inclusionOfMarketerPesticides.proposedMarketerPesticides.${index}.pesticidesDetails`}
                  pesticides={pesticideOptions}
                  form={form}
                />
              </div>
            );
          }}
        </DynamicArrayInput>
      </div>
    </div>
  );
}
