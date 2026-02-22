'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useFormContext, UseFormReturn } from 'react-hook-form';
import { Text } from '@/components/ui/typography';
import DynamicArrayInput from '@/components/shared/dynamic-array-input';
import { PesticidesMarketingApplication } from '@/sharedinterfaces/seeds/seedsTypes';
import { OlmsFormInput } from '@/components/olmsInputField';
import { OlmsDropdownField } from '@/components/olmsDropdownSearch';
import { SubCategory } from '@/sharedutilities/enum/type';
import { DropdownItem } from '@/components/utils/dropdown-options';
import { ManufacturingUnitDetails } from '@/sharedinterfaces/pesticides/marketing/manufacturingUnitDetails.interface';
import { PesticideCoMarketingFormData } from '@/sharedinterfaces/pesticides/marketing/co-marketing/PesticideCoMarketingFormData.interface';
import { ApPesticideMarketingOwnProductsFormData } from '@/sharedinterfaces/pesticides/marketing/own-products-AP/ApPesticideMarketingOwnProductsFormData.interface';
import { PesticideMarketingByOthersFormData } from '@/sharedinterfaces/pesticides/marketing/own-products-marketing-by-others/PesticideMarketingByOthersFormData.interface';
import { NonApPesticidesMarketingOwnProductsFormData } from '@/sharedinterfaces/pesticides/marketing/own-products-non-AP/nonApPesticidesMarketingOwnProductsFormData.interface';
import { MarketingAmendmentType } from '@/sharedinterfaces/pesticides/amendment/marketing/marketingAmendmentType';
import { OlmsFileUpload } from '@/components/olmsFileUpload';
import { id } from 'date-fns/locale';
import { createDocumentHandlers } from '@/components/utils/document-utils';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { useLoading } from '@/hooks/use-loading';
import { useSession } from 'next-auth/react';
import { useSearchParams } from 'next/navigation';
import { InclusionOfProductsDocs } from '@/sharedinterfaces/pesticides/amendment/marketing/inclusionOfProducts';

interface ComponentProps {
    subCategory: SubCategory;
    form: UseFormReturn<any>;
    amendmentApplication: PesticidesMarketingApplication;
}

export function ChangeOfFirmNameForm({ form, amendmentApplication, subCategory }: ComponentProps) {
    const ownManufactureData = (amendmentApplication?.formData as ApPesticideMarketingOwnProductsFormData)
        ?.ownManufactureUnitDetails;
    const otherManufactureData = (amendmentApplication?.formData as NonApPesticidesMarketingOwnProductsFormData)
        ?.manufactureUnitDetails;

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
        formState: { errors },
        watch,
        setValue
    } = form;

    const coMarketingUnitsdata = {
        own: (amendmentApplication?.formData as PesticideCoMarketingFormData)?.ownManufactureUnitDetails || [],
        other: (amendmentApplication?.formData as PesticideCoMarketingFormData)?.otherManufactureUnitDetails || [],
        coMarketing: (amendmentApplication?.formData as PesticideCoMarketingFormData)?.coMarketingManufactureUnitDetails || [],
    };

    const marketingByOthersUnits = {
        own: (amendmentApplication?.formData as PesticideMarketingByOthersFormData)?.manufacturingUnitWithinAp || [],
        other: (amendmentApplication?.formData as PesticideMarketingByOthersFormData)?.manufacturingUnitsOtherThanAp || [],
        coMarketing:
            (amendmentApplication?.formData as PesticideMarketingByOthersFormData)?.coMarketingbyOthersManufacturingUnit || [],
    };
    const getUnits = (): ManufacturingUnitDetails[] => {
        switch (subCategory) {
            case 'OWN_PRODUCTS_WITH_IN_AP':
                return ownManufactureData || [];
            case 'OWN_PRODUCTS_MARKETING_BY_OTHERS':
                return [...marketingByOthersUnits.own, ...marketingByOthersUnits.other, ...marketingByOthersUnits.coMarketing];
            case 'OWN_PRODUCTS_AND_CO_MARKETING':
                return [...coMarketingUnitsdata.own, ...coMarketingUnitsdata.other, ...coMarketingUnitsdata.coMarketing];
            case 'OWN_PRODUCTS_OTHER_THAN_AP':
                return otherManufactureData || [];
            default:
                return [];
        }
    };

    const manufacturingUnits = getUnits();

    const manufacturingUnitsData: DropdownItem[] = useMemo(() => {
        const existingFirmNames = new Set<string>();

        manufacturingUnits.forEach((unit: ManufacturingUnitDetails) => {
            if (unit.firmName) {
                existingFirmNames.add(unit.firmName);
            }
        });

        return Array.from(existingFirmNames).map((firmName) => {
            const unit = manufacturingUnits.find((u) => u.firmName === firmName);
            const label = unit?.licenseNo ? `${firmName} (${unit.licenseNo})` : firmName;

            return {
                value: firmName,
                label: label,
            };
        });
    }, [manufacturingUnits]);


        const getInitialDocs = useCallback(
            (data?: MarketingAmendmentType): InclusionOfProductsDocs => ({
                requestLetter: data?.changeOfFirmName?.requiredDocs?.requestLetter || [],
            }),
            []
        );
        
          const [uploadDocuments, setUploadDocuments] = useState<InclusionOfProductsDocs>(() =>
              getInitialDocs(amendmentApplication?.amendmentData)
          );


useEffect(() => {
    const amendmentData = amendmentApplication?.amendmentData;
    const requiredDocs = amendmentData?.changeOfFirmName?.requiredDocs;
    const firmNameDetails = amendmentData?.changeOfFirmName?.firmNameDetails || []; // Use correct prop name

    // Always reset to ensure object structure, regardless of requiredDocs
    form.reset({
        ...form.getValues(),
        changeOfFirmName: {
            firmNameDetails, // Assign array here (matches schema)
            requiredDocs: requiredDocs || { requestLetter: [] }, // Default empty if missing
        },
    }, { keepDirty: true, keepTouched: true });

    // Update upload state after reset
    setUploadDocuments(getInitialDocs(amendmentData));
}, [amendmentApplication, form, getInitialDocs]);



    const { handleFilesUpload, handleFilesRemove } = createDocumentHandlers<any>({
        form,
        setUploadDocuments,
        id,
        authHeader,
        showLoading,
        hideLoading,
        handleApiError,
        fieldPrefix: 'changeOfFirmName.requiredDocs',
    });

    return (
        <div>
            <div>
                <Text className="text-2xl font-semibold text-olms-primary-dark-blue">
                    Change of Firm Name <span className="text-olms-secondary-red">*</span>
                </Text>
            </div>
                        <div className="border-2 border-[#C1C1C1] rounded-lg p-6 w-full bg-[#ffffff] mt-4">
            <DynamicArrayInput
                form={form}
                name="changeOfFirmName.firmNameDetails"
                defaultValue={{
                    existingFirmName: '',
                    proposedFirmName: '',
                    proposedFirmAddress: '',
                }}
                addButton={<span className="text-white">+ Add Firm </span>}
                title="Change Firm Name"
            >
                {(index: number) => {
                    const selectedFirmName = watch(`changeOfFirmName.firmNameDetails.${index}.existingFirmName`);
                    const selectedUnit = manufacturingUnits.find((unit) => unit.firmName === selectedFirmName);

                    return (
                        <div className="border-2 border-[#C1C1C1] rounded-lg px-6 pb-6 pt-10 w-full bg-[#F4F4F4] mt-4 mb-4 gap-4">
                            <OlmsDropdownField
                                control={control}
                                name={`changeOfFirmName.firmNameDetails.${index}.existingFirmName`}
                                label="Existing Firm Name"
                                placeholder="Choose Firm"
                                items={manufacturingUnitsData}
                            />
                            {selectedUnit && (
                                <div className="w-full mt-4">
                                    <Text className="text-xl font-semibold text-olms-primary-dark-blue">
                                        Selected Firm Details
                                    </Text>
                                    <div className="border-2 border-[#C1C1C1] rounded-lg p-6 w-full bg-[#F5F5F5] mt-2">
                                        <Text className="text-sm font-bold text-black">Firm Name:</Text>
                                        <Text className="text-[14px] text-gray-700 mb-2">{selectedUnit.firmName}</Text>
                                        <Text className="text-sm font-bold text-black">Address:</Text>
                                        <Text className="text-[14px] text-gray-700">
                                            {selectedUnit.address || 'Not available'}
                                        </Text>
                                    </div>
                                </div>
                            )}
                            <div className="mt-6 grid grid-cols-2 gap-x-12 gap-y-7">
                                <OlmsFormInput
                                    control={control}
                                    name={`changeOfFirmName.firmNameDetails.${index}.proposedFirmName`}
                                    label="Proposed Firm Name"
                                    placeholder="Enter proposed firm name"
                                />
                                <OlmsFormInput
                                    control={control}
                                    name={`changeOfFirmName.firmNameDetails.${index}.proposedFirmAddress`}
                                    label="Proposed Address"
                                    placeholder="Enter proposed address"
                                />
                            </div>
                        </div>
                    );
                }}
            </DynamicArrayInput>
            <div className="my-5">
                <OlmsFileUpload
                    control={control}
                    name="changeOfFirmName.requiredDocs.requestLetter"
                    label="requestLetter"
                    text="Request Letter"
                    selectedFiles={uploadDocuments.requestLetter?.map((doc) => doc.name) || []}
                    onFileUpload={(files) => handleFilesUpload(files, 'requestLetter')}
                    onRemove={(doc) => handleFilesRemove(doc, 'requestLetter', id, amendmentApplication)}
                />
            </div>
            </div>
        </div>
    );
}
