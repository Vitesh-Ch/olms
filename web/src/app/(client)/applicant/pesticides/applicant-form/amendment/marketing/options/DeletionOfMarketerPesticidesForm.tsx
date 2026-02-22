'use client';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useFormContext, UseFormReturn } from 'react-hook-form';
import { Text } from '@/components/ui/typography';
import { OlmsDropdownField } from '@/components/olmsDropdownSearch';
import { PesticidesMarketingApplication } from '@/sharedinterfaces/seeds/seedsTypes';
import { DropdownItem } from '@/components/utils/dropdown-options';
import { ManufacturingUnitDetails } from '@/sharedinterfaces/pesticides/marketing/manufacturingUnitDetails.interface';
import { PesticideMarketingByOthersFormData } from '@/sharedinterfaces/pesticides/marketing/own-products-marketing-by-others/PesticideMarketingByOthersFormData.interface';
import DynamicArrayInput from '@/components/shared/dynamic-array-input';
import { OLMSMultiSelectDropdown } from '@/components/OLMSMultiSelectField';
import { createDocumentHandlers } from '@/components/utils/document-utils';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { useLoading } from '@/hooks/use-loading';
import { useSession } from 'next-auth/react';
import { useSearchParams } from 'next/navigation';
import { RequiredDocumentsForMarketer } from '@/sharedinterfaces/pesticides/amendment/marketing/inclusionAndDeletionOfMarketer';
import { MarketingAmendmentType } from '@/sharedinterfaces/pesticides/amendment/marketing/marketingAmendmentType';
import { OlmsFileUpload } from '@/components/olmsFileUpload';

export function DeletionOfMarketerPesticidesForm({
    form,
    amendmentApplication,
}: {
    form: UseFormReturn<any>;
    amendmentApplication: PesticidesMarketingApplication;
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
        formState: { errors },
        setValue,
        watch,
    } = form;

    useEffect(() => {
        form.reset({
            ...form.getValues(),
            deletionOfMarketerPesticides: {
                ...form.getValues('deletionOfMarketerPesticides'),
                proposedMarketersData:
                    amendmentApplication.amendmentData?.deletionOfMarketerPesticides?.proposedMarketersData || [],
            },
        });
    }, [amendmentApplication, form]);

    // Combine manufacturing units
    const marketingByOthersUnits = {
        own: (amendmentApplication?.formData as PesticideMarketingByOthersFormData)?.manufacturingUnitWithinAp || [],
        other: (amendmentApplication?.formData as PesticideMarketingByOthersFormData)?.manufacturingUnitsOtherThanAp || [],
        coMarketing:
            (amendmentApplication?.formData as PesticideMarketingByOthersFormData)?.coMarketingbyOthersManufacturingUnit || [],
    };

    const getUnits = (): ManufacturingUnitDetails[] => {
        return [...marketingByOthersUnits.own, ...marketingByOthersUnits.other, ...marketingByOthersUnits.coMarketing];
    };

    const manufacturingUnits = getUnits();

    // Create dropdown items for marketers with compound keys
    const manufacturingUnitsData: DropdownItem[] = useMemo(() => {
        const data: DropdownItem[] = [];

        manufacturingUnits.forEach((unit, unitIndex) => {
            unit.marketerPesticidesDetails?.forEach((marketer, marketerIndex) => {
                if (marketer.marketerName) {
                    const label = unit.firmName
                        ? `${marketer.marketerName} - (${unit.firmName} - ${unit.licenseNo})`
                        : marketer.marketerName;

                    data.push({
                        value: `${unitIndex}-${marketerIndex}`, // Compound key
                        label,
                    });
                }
            });
        });

        return data;
    }, [manufacturingUnits]);

    // Reset form data to match new structure
    useEffect(() => {
        const requiredDocs = amendmentApplication?.amendmentData?.deletionOfMarketerPesticides?.requiredDocs;
        const existingData = amendmentApplication.amendmentData?.deletionOfMarketerPesticides?.proposedMarketersData || [];

        const resetData = existingData.map(() => ({
            marketerIndex: '',
            pesticidesIndex: [],
        }));

        form.reset({
            ...form.getValues(),
            deletionOfMarketerPesticides: {
                ...form.getValues('deletionOfMarketerPesticides'),
                proposedMarketersData: resetData,
                requiredDocs,
            },
        });
    }, [amendmentApplication, form]);

    const marketers = watch('deletionOfMarketerPesticides.proposedMarketersData');

    const getInitialDocs = useCallback(
        (data?: MarketingAmendmentType): RequiredDocumentsForMarketer => ({
            requestLetter: data?.deletionOfMarketers?.requiredDocs?.requestLetter || [],
        }),
        []
    );

    const [uploadDocuments, setUploadDocuments] = useState<RequiredDocumentsForMarketer>(() =>
        getInitialDocs(amendmentApplication?.amendmentData)
    );

    const { handleFilesUpload, handleFilesRemove } = createDocumentHandlers<any>({
        form,
        setUploadDocuments,
        id,
        authHeader,
        showLoading,
        hideLoading,
        handleApiError,
        fieldPrefix: 'deletionOfMarketerPesticides.requiredDocs',
    });

    return (
        <div className="mb-4 mt-4">
            <div>
                <Text className="text-2xl font-semibold text-olms-primary-dark-blue">
                    Details of Marketer <span className="text-olms-secondary-red">*</span>
                </Text>
            </div>
            <DynamicArrayInput
                form={form}
                name="deletionOfMarketerPesticides.proposedMarketersData"
                defaultValue={{
                    marketerIndex: '',
                    pesticidesIndex: [],
                    unitName: '',
                    unitLicense: '',
                }}
                title="Deletion of Marketer"
                addButton={<span className="text-white">+ Add Marketer</span>}
            >
                {(index: number) => {
                    const selectedCompoundKey = watch(
                        `deletionOfMarketerPesticides.proposedMarketersData.${index}.marketerIndex`
                    );

                    // Parse compound key
                    let selectedMarketer = null;
                    if (selectedCompoundKey) {
                        const [unitIndex, marketerIndex] = selectedCompoundKey.split('-').map(Number);
                        const unit = manufacturingUnits[unitIndex];
                        selectedMarketer = unit?.marketerPesticidesDetails?.[marketerIndex];
                    }

                    // Get pesticides ONLY for selected marketer
                    const pesticideOptions: DropdownItem[] =
                        selectedMarketer?.selectedMarketerPesticides?.map((pesticide, idx) => ({
                            value: idx.toString(),
                            label: pesticide.marketerPesticides || '',
                        })) || [];

                    return (
                        <div className="border-2 border-[#C1C1C1] rounded-lg flex flex-col p-6 w-full bg-[#F4F4F4] mt-4 mb-4 gap-4">
                            <OlmsDropdownField
                                control={control}
                                name={`deletionOfMarketerPesticides.proposedMarketersData.${index}.marketerIndex`}
                                label="Choose Marketer"
                                placeholder="Choose Marketer With Unit"
                                items={manufacturingUnitsData}
                                onChange={() => {
                                    setValue(`deletionOfMarketerPesticides.proposedMarketersData.${index}.pesticidesIndex`, []);
                                }}
                            />
                            <OLMSMultiSelectDropdown
                                key={`pesticides-${index}-${selectedCompoundKey}`}
                                control={control}
                                name={`deletionOfMarketerPesticides.proposedMarketersData.${index}.pesticidesIndex`}
                                label="Choose Pesticides"
                                items={pesticideOptions || []}
                                placeholder="Choose Pesticides"
                            />
                        </div>
                    );
                }}
            </DynamicArrayInput>
            <div className="my-5">
                <OlmsFileUpload
                    control={control}
                    name="deletionOfMarketerPesticides.requiredDocs.requestLetter"
                    label="requestLetter"
                    text="Request Letter"
                    selectedFiles={uploadDocuments.requestLetter?.map((doc) => doc.name) || []}
                    onFileUpload={(files) => handleFilesUpload(files, 'requestLetter')}
                    onRemove={(doc) => handleFilesRemove(doc, 'requestLetter', id, amendmentApplication)}
                />
            </div>
        </div>
    );
}
