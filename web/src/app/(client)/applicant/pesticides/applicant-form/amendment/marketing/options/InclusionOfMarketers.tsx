'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { UseFormReturn } from 'react-hook-form';
import { Text } from '@/components/ui/typography';
import { MarketingAmendmentType } from '@/sharedinterfaces/pesticides/amendment/marketing/marketingAmendmentType';
import { PesticidesMarketingApplication } from '@/sharedinterfaces/seeds/seedsTypes';
import { OlmsDropdownField } from '@/components/olmsDropdownSearch';
import { DropdownItem } from '@/components/utils/dropdown-options';
import { ManufacturingUnitDetails } from '@/sharedinterfaces/pesticides/marketing/manufacturingUnitDetails.interface';
import { PesticideMarketingByOthersFormData } from '@/sharedinterfaces/pesticides/marketing/own-products-marketing-by-others/PesticideMarketingByOthersFormData.interface';
import DynamicArrayInput from '@/components/shared/dynamic-array-input';
import PestcidesMarketerDetails from '../../../marketing/pesticides-marketing-step-forms/PesticidesMarketersDetails';
import { PesticideCoMarketingFormData } from '@/sharedinterfaces/pesticides/marketing/co-marketing/PesticideCoMarketingFormData.interface';
import { ApPesticideMarketingOwnProductsFormData } from '@/sharedinterfaces/pesticides/marketing/own-products-AP/ApPesticideMarketingOwnProductsFormData.interface';
import { NonApPesticidesMarketingOwnProductsFormData } from '@/sharedinterfaces/pesticides/marketing/own-products-non-AP/nonApPesticidesMarketingOwnProductsFormData.interface';
import { SubCategory } from '@/sharedutilities/enum/type';
import { MarketerRequiredDocs } from '@/sharedinterfaces/pesticides/amendment/marketing/inclusionAndDeletionOfMarketer';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { useLoading } from '@/hooks/use-loading';
import { useSession } from 'next-auth/react';
import { useSearchParams } from 'next/navigation';
import { Document } from '@/sharedinterfaces/document/document.interface';
import { RequiredDocsPersonResponsible } from '@/sharedinterfaces/pesticides/amendment/marketing/inclusionAndDeletionResponsiblePersonDayToDay';
import { OlmsFileUpload } from '@/components/olmsFileUpload';
import { createDocumentHandlers } from '@/components/utils/document-utils';

type RequiredDocsFieldPaths = keyof MarketerRequiredDocs;
const requiredDocsFields: RequiredDocsFieldPaths[] = [
    'requestLetter',
    'copyOfLicense',
    'marketingEndorsement',
    'marketingAgreement',
    'pesticideLicence',
    'labelsOfOtherMarketers',
];

const fieldToEnumMap: Record<RequiredDocsFieldPaths, string> = {
    requestLetter: 'Request Letter',
    copyOfLicense: 'Copy of manufacturing license in Form-III',
    marketingEndorsement: 'Marketing Endorsement (NOC) - Other Marketers',
    marketingAgreement: 'Marketing Agreement  - Other Marketers',
    pesticideLicence: 'Pesticide License - Other Marketers',
    labelsOfOtherMarketers: 'Copies of Labels & Leaflets -  Other Marketers',
};

export function InclusionOfUnitMarketers({
    form,
    amendmentApplication,
    subCategory,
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

    const {
        control,
        formState: { errors },
        setValue,
        watch,
    } = form;
    console.log(form, 'formformform');
    console.log(amendmentApplication, 'amendmentApplication');

    const ownManufactureData = (amendmentApplication?.formData as ApPesticideMarketingOwnProductsFormData)
        ?.ownManufactureUnitDetails;

    const otherManufactureData = (amendmentApplication?.formData as NonApPesticidesMarketingOwnProductsFormData)
        ?.manufactureUnitDetails;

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

    // const marketingByOthersUnits = {
    //   own: (amendmentApplication?.formData as PesticideMarketingByOthersFormData)?.manufacturingUnitWithinAp || [],
    //   other: (amendmentApplication?.formData as PesticideMarketingByOthersFormData)?.manufacturingUnitsOtherThanAp || [],
    // };

    // const getUnits = (): ManufacturingUnitDetails[] => {
    //   return [...marketingByOthersUnits.own, ...marketingByOthersUnits.other];
    // };

    const manufacturingUnits = getUnits();
    console.log(manufacturingUnits, 'manufacturingUnits');
    const manufacturingUnitsData: DropdownItem[] = useMemo(() => {
        const existingMarketers = new Set<string>();

        return manufacturingUnits
            .filter((unit) => {
                if (unit.firmName && !existingMarketers.has(unit.firmName)) {
                    existingMarketers.add(unit.firmName);
                    return true;
                }
                return false;
            })
            .map((unit) => ({
                label: unit.firmName || '',
                value: unit.firmName || '',
            }));
    }, [amendmentApplication]);

    const getInitialDocs = useCallback(
        (data?: MarketingAmendmentType): MarketerRequiredDocs => ({
            copyOfLicense: data?.inclusionOfMarketers?.requiredDocs?.copyOfLicense || [],
            marketingEndorsement: data?.inclusionOfMarketers?.requiredDocs?.marketingEndorsement || [],
            pesticideLicence: data?.inclusionOfMarketers?.requiredDocs?.pesticideLicence || [],
            marketingAgreement: data?.inclusionOfMarketers?.requiredDocs?.marketingAgreement || [],
            requestLetter: data?.inclusionOfMarketers?.requiredDocs?.requestLetter || [],
            labelsOfOtherMarketers: data?.inclusionOfMarketers?.requiredDocs?.labelsOfOtherMarketers || [],
        }),
        []
    );

    const [uploadDocuments, setUploadDocuments] = useState<MarketerRequiredDocs>(() =>
        getInitialDocs(amendmentApplication?.amendmentData as MarketingAmendmentType)
    );

    useEffect(() => {
        const amendmentData = amendmentApplication?.amendmentData as MarketingAmendmentType | undefined;
        if (amendmentData?.inclusionOfMarketers) {
            const { requiredDocs } = amendmentData?.inclusionOfMarketers;
            console.log('calling');
            setUploadDocuments(getInitialDocs(amendmentData));
            form.reset(
                {
                    ...form.getValues(),
                    inclusionOfMarketers: {
                        proposedMarketers: amendmentData.inclusionOfMarketers.proposedMarketers || [],
                        requiredDocs: requiredDocs || getInitialDocs(amendmentData),
                    },
                },
                { keepDirty: true, keepTouched: true }
            );
        }
    }, [amendmentApplication?.amendmentData, form]);

    const { handleFilesUpload, handleFilesRemove } = createDocumentHandlers<any>({
        form,
        setUploadDocuments,
        id,
        authHeader,
        showLoading,
        hideLoading,
        handleApiError,
        fieldPrefix: 'inclusionOfMarketers.requiredDocs',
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
                    name="inclusionOfMarketers.proposedMarketers"
                    defaultValue={{
                        manufactureUnit: '',
                        marketerDetails: [
                            {
                                marketerName: '',
                                marketerFirmAddress: '',
                                marketerValidity: '',
                                marketerValidUpto: undefined,
                                selectedMarketerPesticides: [
                                    {
                                        marketerPesticides: [],
                                        tradeName: '',
                                    },
                                ],
                            },
                        ],
                    }}
                    addButton={<span className="text-white">+ Add Manufacture Unit</span>}
                    title="Proposed Insecticide Manufacture Unit"
                >
                    {(index) => {
                        const selectedUnit = watch(`inclusionOfMarketers.proposedMarketers.${index}.manufactureUnit`);

                        const units = manufacturingUnits.find((item) => item.firmName === selectedUnit);

                        const unitPesticides = (units?.pesticides || []).map((pesticide) => ({
                            label: pesticide.name,
                            value: pesticide.name,
                        }));

                        return (
                            <div className="border-2 border-[#C1C1C1] rounded-lg px-6 pt-8 pb-6 w-full bg-[#F4F4F4] mt-4">
                                <OlmsDropdownField
                                    control={control}
                                    name={`inclusionOfMarketers.proposedMarketers.${index}.manufactureUnit`}
                                    label="Manufacturing Unit"
                                    placeholder="Choose Manufacturing Unit to Add Pesticides"
                                    items={manufacturingUnitsData || []}
                                />
                                <Text className="font-semibold text-md text-black text-left my-4">Insecticide {index + 1}</Text>
                                <PestcidesMarketerDetails
                                    namePrefix={`inclusionOfMarketers.proposedMarketers.${index}.marketerDetails`}
                                    pesticides={unitPesticides}
                                    form={form}
                                />
                            </div>
                        );
                    }}
                </DynamicArrayInput>

                <div>
                    <Text className="text-2xl font-semibold text-olms-primary-dark-blue mt-4">
                        List of Required Documents <span className="text-olms-secondary-red">*</span>
                    </Text>
                    <div className="grid gap-x-20 gap-y-6 mt-5">
                        {requiredDocsFields.map((field) => (
                            <OlmsFileUpload
                                key={field}
                                control={control}
                                name={`inclusionOfMarketers.requiredDocs.${field}`}
                                label={field}
                                text={fieldToEnumMap[field]}
                                selectedFiles={uploadDocuments[field]?.map((doc: Document) => doc.name) || []}
                                onFileUpload={(files) => handleFilesUpload(files, field)}
                                onRemove={(doc) => handleFilesRemove(doc, field, id, amendmentApplication)}
                            />
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
