
'use client';
import React, { useCallback, useEffect, useState } from 'react';
import { UseFormReturn } from 'react-hook-form';
import { Text } from '@/components/ui/typography';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { useSession } from 'next-auth/react';
import { useSearchParams } from 'next/navigation';
import { useLoading } from '@/hooks/use-loading';
import { PesticidesManufacturingAmendmentApplicationtype } from '@/sharedinterfaces/seeds/seedsTypes';
import { OLMSMultiSelectDropdown } from '@/components/OLMSMultiSelectField';

import { createDocumentHandlers } from '@/components/utils/document-utils';
import { OlmsFileUpload } from '@/components/olmsFileUpload';
import { DeletionOfMfgMarketerLicense, MarketerDetails } from '@/sharedinterfaces/pesticides/amendment/manufacturing/inclusionOfMarketerLicenseFormulation';
import { LeaveLicenseAmendmentType } from '@/sharedinterfaces/pesticides/amendment/leaveLicense/leaveLicense.interface';
import { ManufacturingAmendmentType } from '@/sharedinterfaces/pesticides/amendment/manufacturing/manufacturingAmendmentType';
import { BioPesticideTypes } from '@/sharedinterfaces/pesticides/types';
export function DeletionOfMarketerInTheLicense({
    amendmentApplication,
    form, // Renamed mentally to formMethods for clarity
}: {
    amendmentApplication: PesticidesManufacturingAmendmentApplicationtype & { // Fixed: Union to allow broader amendmentData
        amendmentData: ManufacturingAmendmentType | BioPesticideTypes | LeaveLicenseAmendmentType;
    };
    form: UseFormReturn<any>;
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
        formState: { errors }, setValue,
        watch,
    } = form;

    // Reset form with amendment data (optional, uncomment if needed)

    const getInitialDocs = useCallback(
        (
            data?:
                | ManufacturingAmendmentType
                | BioPesticideTypes
                | LeaveLicenseAmendmentType
        ): DeletionOfMfgMarketerLicense => ({

            requestLetter:
                (data as ManufacturingAmendmentType | BioPesticideTypes | LeaveLicenseAmendmentType)?.deletionOfMarketerLicense
                    ?.requestLetter || [],

        }),
        []
    );

    const [uploadDocuments, setUploadDocuments] = useState<DeletionOfMfgMarketerLicense>(() =>
        getInitialDocs(amendmentApplication?.amendmentData)
    );


    useEffect(() => {
        const requiredDocs = amendmentApplication?.amendmentData?.deletionOfMarketerLicense?.requestLetter;
        if (requiredDocs) {
            form.reset({
                ...form.getValues(),
                deletionOfMarketerLicense: {
                    ...form.getValues('deletionOfInsecticideInPC'),
                    deletedInsecticides: amendmentApplication?.amendmentData?.deletionOfMarketerLicense,
                    requiredDocs,
                },
            });
        }
    }, [amendmentApplication, setValue]);


    const marketersOptions = useCallback(() => {
        const marketers = amendmentApplication?.formData?.marketerForLicenseDetails || [];

        return marketers.map((marketer: { nameOfMarketer: string }, index: number) => ({
            label: marketer.nameOfMarketer,
            value: index,
        }));
    }, [amendmentApplication?.formData]);

    const { handleFilesUpload, handleFilesRemove } = createDocumentHandlers<any>({
        form,
        setUploadDocuments,
        id,
        authHeader,
        showLoading,
        hideLoading,
        handleApiError,
        fieldPrefix: 'deletionOfMarketerLicense',
    });


    return (
        <div className="mb-4 mt-4">
            <div>
                <Text className="text-2xl font-semibold text-olms-primary-dark-blue">
                    Details of Marketer <span className="text-olms-secondary-red">*</span>
                </Text>
            </div>
            <div className="border-2 border-[#C1C1C1] rounded-lg p-6 w-full bg-[#ffffff] mt-4">


                <div className="border-2 border-[#C1C1C1] rounded-lg flex flex-col py-8 px-6 w-full bg-[#F4F4F4] mt-4 mb-4 gap-4">

                    <OLMSMultiSelectDropdown
                        control={control}
                        name={`deletionOfMarketerLicense.marketerNameIndex`}
                        label="Marketers"
                        items={marketersOptions()}
                        placeholder="Choose Marketer"
                    />
                </div>

                <div className='my-5'>
                    <OlmsFileUpload
                        control={control}
                        name="deletionOfMarketerLicense.requestLetter"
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
