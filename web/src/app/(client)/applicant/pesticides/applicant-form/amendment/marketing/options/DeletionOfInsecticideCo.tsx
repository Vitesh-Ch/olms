'use client';

import { UseFormReturn } from 'react-hook-form';
import { Text } from '@/components/ui/typography';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useSearchParams } from 'next/navigation';
import { PesticidesMarketingApplication } from '@/sharedinterfaces/seeds/seedsTypes';
import { PreviewModal } from '@/components/shared/models/PreviewModal';
import OlmsPreviewModal from '@/components/olmsPreviewModal';
import { OLMSMultiSelectDropdown } from '@/components/OLMSMultiSelectField';
import { useFormContext } from 'react-hook-form';
import { PesticideCoMarketingFormData } from '@/sharedinterfaces/pesticides/marketing/co-marketing/PesticideCoMarketingFormData.interface';
import { amendmentPesticidesWithInAp } from '@/actions/pdf-forms/pesticides/amendments/with-in-AP/inclusionOfInsecticidesPreviewPdf';
import { SubCategory } from '@/sharedutilities/enum/type';
import DynamicArrayInput from '@/components/shared/dynamic-array-input';
import { DropdownItem, OlmsDropdownField } from '@/components/olmsDropdownSearch';
import { Form } from '@/sharedinterfaces/license/myLicense.interface';
import { ManufacturingUnitDetails } from '@/sharedinterfaces/pesticides/marketing/manufacturingUnitDetails.interface';
import { OlmsFileUpload } from '@/components/olmsFileUpload';
import { createDocumentHandlers } from '@/components/utils/document-utils';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { useLoading } from '@/hooks/use-loading';
import { InclusionOfProductsDocs } from '@/sharedinterfaces/pesticides/amendment/marketing/inclusionOfProducts';
import { MarketingAmendmentType } from '@/sharedinterfaces/pesticides/amendment/marketing/marketingAmendmentType';

export function DeletionOfInsecticidesCo({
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
    const { watch } = useFormContext();
    const formString = searchParams.get('form') || '';
    const [licenseNo, setLicenseNo] = useState<string>('');

    const {
        control,
        formState: { errors },
        setValue,
    } = form;

    const marketingByOthersUnits = {
        own: (amendmentApplication?.formData as PesticideCoMarketingFormData)?.ownManufactureUnitDetails || [],
        other: (amendmentApplication?.formData as PesticideCoMarketingFormData)?.otherManufactureUnitDetails || [],
        coMarketing: (amendmentApplication?.formData as PesticideCoMarketingFormData)?.coMarketingManufactureUnitDetails || [],
    };

    const getUnits = (): ManufacturingUnitDetails[] => {
        return [...marketingByOthersUnits.own, ...marketingByOthersUnits.other, ...marketingByOthersUnits.coMarketing];
    };

    const manufacturingUnits = getUnits();

    // Create dropdown options for manufacturing units
    const manufacturedByOptions: DropdownItem[] = useMemo(() => {
        return manufacturingUnits
            .filter((unit) => unit.firmName && unit.address)
            .map((unit) => ({
                value: `${unit.firmName} - ${unit.address}`,
                label: `${unit.firmName} - ${unit.address}`,
            }));
    }, [manufacturingUnits]);
    useEffect(() => {
        form.register('deletionOfInsecticideInPC.existingInsecticides');
    }, [form]);

    useEffect(() => {
        let licenseNo = '';
        try {
            const formData = JSON.parse(decodeURIComponent(formString)) as Form;
            licenseNo = formData.number || '';
        } catch (error) {
            console.error('Error parsing form parameter:', error);
        }
        setLicenseNo(licenseNo);
    }, [formString]);

        const getInitialDocs = useCallback(
            (data?: MarketingAmendmentType): InclusionOfProductsDocs => ({
                requestLetter: data?.deletionOfInsecticideInPC?.requiredDocs?.requestLetter || [],
            }),
            []
        );
    
        const [uploadDocuments, setUploadDocuments] = useState<InclusionOfProductsDocs>(() =>
            getInitialDocs(amendmentApplication?.amendmentData)
        );
    

    useEffect(() => {
        const requiredDocs = amendmentApplication?.amendmentData?.deletionOfInsecticideInPC?.requiredDocs;
        if (requiredDocs) {
            form.reset({
                ...form.getValues(),
                deletionOfInsecticideInPC: {
                    ...form.getValues('deletionOfInsecticideInPC'),
                    deletedInsecticides: amendmentApplication?.amendmentData?.deletionOfInsecticideInPC,
                    requiredDocs,
                },
            });
        }
    }, [amendmentApplication, setValue]);

    const selectedPesticide = watch('deletionOfInsecticideInPC.nameOfInsecticides');
    useEffect(() => {
        if (Array.isArray(selectedPesticide)) {
            const parsedIndexes = selectedPesticide.map((item) => parseInt(item, 10));
            setValue('deletionOfInsecticideInPC.indexesToDelete', parsedIndexes);
        }
    }, [selectedPesticide]);

    const [showModal, setShowModal] = useState(false);

    const handlePreview = (label: string) => {
        setShowModal(true);
    };

    const generatePdfFunction = useCallback(
        (id: string, accessToken: string, subCategory: SubCategory) => {
            return amendmentPesticidesWithInAp(id, accessToken, subCategory);
        },
        [amendmentApplication.id, accessToken]
    );

    const memoizedGeneratePdf = useCallback(
        () => generatePdfFunction(amendmentApplication.id || '', accessToken, SubCategory.OWN_PRODUCTS_AND_CO_MARKETING),
        [generatePdfFunction]
    );

        const { handleFilesUpload, handleFilesRemove } = createDocumentHandlers<any>({
            form,
            setUploadDocuments,
            id,
            authHeader,
            showLoading,
            hideLoading,
            handleApiError,
            fieldPrefix: 'deletionOfInsecticideInPC.requiredDocs',
        });

    return (
        <div className="mb-4 mt-4">
            {showModal && (
                <OlmsPreviewModal
                    isOpen={showModal}
                    onClose={() => setShowModal(false)}
                    generatePdfFunction={memoizedGeneratePdf}
                    fileName={'Declaration Document'}
                />
            )}
            <div>
                <Text className="text-2xl font-semibold text-olms-primary-dark-blue">
                    Existing Products Details <span className="text-olms-secondary-red">*</span>
                </Text>
                <div className="rounded-lg p-6 w-full bg-[#F5F5F5] mt-4">
                    <Text className="text-sm font-bold text-black">Endorsement No:</Text>
                    <Text className="text-[14px] text-gray-700 mb-4">
                        {/* {
              amendmentApplication.amendmentData?.deletionOfInsecticideInPC
                ?.existingEndorsementNumber
            } */}
                        {licenseNo || 'NA'}
                    </Text>
                    <PreviewModal
                        label="List of existing insecticides"
                        onPreview={() => handlePreview('List of existing insecticides')}
                    />
                </div>
            </div>
            <div className="border-2 border-[#C1C1C1] rounded-lg p-6 w-full bg-[#ffffff] mt-4">
                <DynamicArrayInput
                    form={form}
                    name="deletionOfInsecticideInPC.deletedInsecticides"
                    defaultValue={{
                        manufactureUnit: '',
                        nameOfInsecticides: [],
                    }}
                    addButton={<span className="text-white">+ Add Manufacture Unit</span>}
                    title="Proposed Insecticide Manufacture Unit"
                >
                    {(index) => {
                        // Watch the selected manufactureUnit for this specific index
                        const selectedUnit = watch(`deletionOfInsecticideInPC.deletedInsecticides.${index}.manufactureUnit`);

                        const selectedManufacturingUnit = manufacturingUnits.find(
                            (unit) => `${unit.firmName} - ${unit.address}` === selectedUnit
                        );

                        const pesticideOptions: DropdownItem[] = (selectedManufacturingUnit?.pesticides ?? []).map(
                            (pesticide, pesticideIndex) => ({
                                value: `${selectedUnit}-${pesticideIndex}`, // Now it's unique per manufacturing unit
                                label: pesticide.name,
                            })
                        );

                        return (
                            <div className="border-2 border-[#C1C1C1] rounded-lg px-6 pt-8 pb-6 w-full bg-[#F4F4F4] mt-4 ">
                                <div className="space-y-5">
                                    <OlmsDropdownField
                                        control={control}
                                        name={`deletionOfInsecticideInPC.deletedInsecticides.${index}.manufactureUnit`}
                                        label="Manufacturing Unit"
                                        placeholder="Choose Manufacturing Unit to Delete Pesticides"
                                        items={manufacturedByOptions}
                                        onChange={() =>{
                                         setValue(`deletionOfInsecticideInPC.deletedInsecticides.${index}.nameOfInsecticides`,[])
                                        }}
                                    />
                                    <OLMSMultiSelectDropdown
                                        key = {`pesticides -${index}-${selectedUnit}`}
                                        control={control}
                                        name={`deletionOfInsecticideInPC.deletedInsecticides.${index}.nameOfInsecticides`}
                                        label="Proposed Insecticides"
                                        items={pesticideOptions || []}
                                        placeholder="Choose insecticide(s)"
                                    />
                                </div>
                            </div>
                        );
                    }}
                </DynamicArrayInput>
                 <div className='my-5'>
                                    <OlmsFileUpload
                                    control={control}
                                    name="deletionOfInsecticideInPC.requiredDocs.requestLetter"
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
