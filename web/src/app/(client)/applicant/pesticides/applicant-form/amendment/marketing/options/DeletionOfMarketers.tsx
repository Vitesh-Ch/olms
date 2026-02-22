
'use client';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useFormContext, UseFormReturn } from 'react-hook-form';
import { Text } from '@/components/ui/typography';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { useSession } from 'next-auth/react';
import { useSearchParams } from 'next/navigation';
import { useLoading } from '@/hooks/use-loading';
import { OlmsDropdownField } from '@/components/olmsDropdownSearch';
import { PesticidesMarketingApplication } from '@/sharedinterfaces/seeds/seedsTypes';
import { DropdownItem } from '@/components/utils/dropdown-options';
import { ManufacturingUnitDetails } from '@/sharedinterfaces/pesticides/marketing/manufacturingUnitDetails.interface';
import { PesticideMarketingByOthersFormData } from '@/sharedinterfaces/pesticides/marketing/own-products-marketing-by-others/PesticideMarketingByOthersFormData.interface';
import DynamicArrayInput from '@/components/shared/dynamic-array-input';
import { OLMSMultiSelectDropdown } from '@/components/OLMSMultiSelectField';
import { SubCategory } from '@/sharedutilities/enum/type';
import {PesticideCoMarketingFormData} from '@/sharedinterfaces/pesticides/marketing/co-marketing/PesticideCoMarketingFormData.interface';
import {NonApPesticidesMarketingOwnProductsFormData} from '@/sharedinterfaces/pesticides/marketing/own-products-non-AP/nonApPesticidesMarketingOwnProductsFormData.interface';
import { MarketingAmendmentType } from '@/sharedinterfaces/pesticides/amendment/marketing/marketingAmendmentType';
import { RequiredDocumentsForMarketer } from '@/sharedinterfaces/pesticides/amendment/marketing/inclusionAndDeletionOfMarketer';
import { createDocumentHandlers } from '@/components/utils/document-utils';
import { OlmsFileUpload } from '@/components/olmsFileUpload';
import { ApPesticideMarketingOwnProductsFormData } from '@/sharedinterfaces/pesticides/marketing/own-products-AP/ApPesticideMarketingOwnProductsFormData.interface';
export function DeletionOfUnitMarketers({
  subCategory,
  form,
  amendmentApplication,
}: {
  form: UseFormReturn<any>;
  amendmentApplication: PesticidesMarketingApplication;
  subCategory: SubCategory;
}) {
    const { data: session } = useSession();
    const { showLoading, hideLoading } = useLoading();
    const accessToken = session?.accessToken ?? '';
    const searchParams = useSearchParams();
    const id = searchParams.get('applicationId') || '';
    const authHeader = `Bearer ${accessToken}`;
    const handleApiError = useApiErrorHandler();
    const formString = searchParams.get('form') || '';
    const [licenseNo, setLicenseNo] = useState<string>('');


  const {
    control,
    formState: { errors },setValue,
    watch,
  } = form;

  // Reset form with amendment data (optional, uncomment if needed)

      const getInitialDocs = useCallback(
          (data?: MarketingAmendmentType): RequiredDocumentsForMarketer => ({
              requestLetter: data?.deletionOfMarketers?.requiredDocs?.requestLetter || [],
          }),
          []
      );
  
      const [uploadDocuments, setUploadDocuments] = useState<RequiredDocumentsForMarketer>(() =>
          getInitialDocs(amendmentApplication?.amendmentData)
      );
  
  useEffect(() => {
      const requiredDocs = amendmentApplication?.amendmentData?.deletionOfMarketers?.requiredDocs;
    form.reset({
      ...form.getValues(),
      deletionOfMarketers: {
        ...form.getValues('deletionOfMarketers'),
        proposedDeletionMarketers: amendmentApplication.amendmentData?.deletionOfMarketers?.proposedDeletionMarketers || [],
        requiredDocs
      },
    });
  }, [amendmentApplication, form]);
  

  // Combine manufacturing units
  const marketingByOthersUnits = {
    own: (amendmentApplication?.formData as PesticideMarketingByOthersFormData)?.manufacturingUnitWithinAp || [],
    other: (amendmentApplication?.formData as PesticideMarketingByOthersFormData)?.manufacturingUnitsOtherThanAp || [],
  };

  const withInApUnits = {
    own: (amendmentApplication?.formData as ApPesticideMarketingOwnProductsFormData)?.ownManufactureUnitDetails || [],
  }

  const otherThanApUnits = {
    other: (amendmentApplication?.formData as NonApPesticidesMarketingOwnProductsFormData)?.manufactureUnitDetails || [],
  }

  const coMarketingUnits = {
    own: (amendmentApplication?.formData as PesticideCoMarketingFormData)?.ownManufactureUnitDetails || [],
    other: (amendmentApplication?.formData as PesticideCoMarketingFormData)?.otherManufactureUnitDetails || [],
  }

  const getUnits = (): ManufacturingUnitDetails[] => {
    switch (subCategory) {
        case 'OWN_PRODUCTS_WITH_IN_AP':
            return [...withInApUnits.own || []];
        case 'OWN_PRODUCTS_MARKETING_BY_OTHERS':
            return [
                ...marketingByOthersUnits.own,
                ...marketingByOthersUnits.other,
            ];
        case 'OWN_PRODUCTS_AND_CO_MARKETING':
            return [
                ...coMarketingUnits.own,
                ...coMarketingUnits.other,
            ];
        case 'OWN_PRODUCTS_OTHER_THAN_AP':
            return [...otherThanApUnits.other || []];
        default:
            return [];
    }
};

  const manufacturingUnits = getUnits();

  const manufacturingUnitsData: DropdownItem[] = useMemo(() => {
    const existingManufacturingUnit = new Set<string>();

    return manufacturingUnits
      .filter((unit) => {
        if (unit.firmName && !existingManufacturingUnit.has(unit.firmName)) {
          existingManufacturingUnit.add(unit.firmName);
          return true;
        }
        return false;
      })
      .map((unit) => ({
        label: unit.firmName || '',
        value: unit.firmName || '',
      }));
  }, [amendmentApplication]);

      const { handleFilesUpload, handleFilesRemove } = createDocumentHandlers<any>({
          form,
          setUploadDocuments,
          id,
          authHeader,
          showLoading,
          hideLoading,
          handleApiError,
          fieldPrefix: 'deletionOfMarketers.requiredDocs',
      });


  return (
    <div className="mb-4 mt-4">
      <div>
        <Text className="text-2xl font-semibold text-olms-primary-dark-blue">
          Details of Marketer <span className="text-olms-secondary-red">*</span>
        </Text>
      </div>
        <div className="border-2 border-[#C1C1C1] rounded-lg p-6 w-full bg-[#ffffff] mt-4">

        <DynamicArrayInput
          form={form}
          name="deletionOfMarketers.proposedDeletionMarketers"
          defaultValue={{
            marketersIndex: [],
            manufactureUnit: ''
          }}
          title="Deletion of Marketer"
          addButton={<span className="text-white">+ Add Manufacture Unit</span>}
        >
          {(index: number) => {
            const selectedManufactureunit = watch(`deletionOfMarketers.proposedDeletionMarketers.${index}.manufactureUnit`);

            const selectedUnit = manufacturingUnits.find((item) => item.firmName === selectedManufactureunit)

            const marketerOptions: DropdownItem[] = (selectedUnit?.marketerPesticidesDetails?? []).map((marketer, marketerIndex) => ({
                value: marketerIndex.toString() + marketer.marketerName,
                label: marketer.marketerName
            }));

            return (
              <div className="border-2 border-[#C1C1C1] rounded-lg flex flex-col py-8 px-6 w-full bg-[#F4F4F4] mt-4 mb-4 gap-4">
                <OlmsDropdownField
                  control={control}
                  name={`deletionOfMarketers.proposedDeletionMarketers.${index}.manufactureUnit`}
                  label="Manufacture unit"
                  placeholder="Choose Manufacture Unit"
                  items={manufacturingUnitsData}
                />
                <OLMSMultiSelectDropdown
                  control={control}
                  name={`deletionOfMarketers.proposedDeletionMarketers.${index}.marketersIndex`}
                  label="Marketers"
                  items={marketerOptions}
                  placeholder="Choose Marketer"
                />
              </div>
            );
          }}
        </DynamicArrayInput>
                        <div className='my-5'>
                            <OlmsFileUpload
                            control={control}
                            name="deletionOfMarketers.requiredDocs.requestLetter"
                            label="requestLetter"
                            text="Request Letter"
                            onFileUpload={(files) => handleFilesUpload(files, 'requestLetter')}
                            onRemove={(doc) => handleFilesRemove(doc, 'requestLetter', id, amendmentApplication)}
                        />
                        </div>

            </div>
    </div>
  );
}
