'use client';

import { UseFormReturn } from 'react-hook-form';
import { AddressComponents } from '@/components/addressFields';
import { Text } from '@/components/ui/typography';
import DynamicArrayInput from '@/components/shared/dynamic-array-input';
import { HouseHoldGodown } from '@/sharedutilities/enum/amendments';
import { OlmsFileUpload } from '@/components/olmsFileUpload';
import { useCallback, useEffect, useState } from 'react';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { useSession } from 'next-auth/react';
import { useParams, useSearchParams } from 'next/navigation';
import { useLoading } from '@/hooks/use-loading';
import { createDocumentHandlers } from '@/components/utils/document-utils';
import {
    NonFumigationAmendmentType,
    RequiredDocsForInclusionOfGodown,
} from '@/sharedinterfaces/pesticides/amendment/non-fumigation/NonFumigation';
import { PesticidesManufacturingAmendmentApplicationtype } from '@/sharedinterfaces/seeds/seedsTypes';

type RequiredDocsFieldPaths = keyof RequiredDocsForInclusionOfGodown;
const requiredDocsFields: RequiredDocsFieldPaths[] = ['rentalAgreement', 'gst', 'licenseCopy'];

const fieldToEnumMap: Record<RequiredDocsFieldPaths, string> = {
    rentalAgreement: HouseHoldGodown.RENTAL_AGREEMENT,
    gst: HouseHoldGodown.GST,
    licenseCopy: HouseHoldGodown.LICENSE_COPY,
};

export function GodownInclusion({
    form,
    amendmentApplication,
}: {
    form: UseFormReturn<any>;
    amendmentApplication: PesticidesManufacturingAmendmentApplicationtype;
}) {
    const { data: session } = useSession();
    const { showLoading, hideLoading } = useLoading();
    const accessToken = session?.accessToken ?? '';
    const searchParams = useSearchParams();
    const id = searchParams.get("applicationId") ?? "";
    const authHeader = `Bearer ${accessToken}`;
    const handleApiError = useApiErrorHandler();

    const { control } = form;

    const getInitialDocs = useCallback(
        (data?: NonFumigationAmendmentType): RequiredDocsForInclusionOfGodown => ({
            rentalAgreement: (data as NonFumigationAmendmentType)?.inclusionOfGodown?.requiredDocs?.rentalAgreement || [],
            gst: (data as NonFumigationAmendmentType)?.inclusionOfGodown?.requiredDocs?.gst || [],
            licenseCopy: (data as NonFumigationAmendmentType)?.inclusionOfGodown?.requiredDocs?.licenseCopy || [],
        }),
        []
    );

    const [uploadDocuments, setUploadDocuments] = useState<RequiredDocsForInclusionOfGodown>(() =>
        getInitialDocs(amendmentApplication?.amendmentData)
    );

    useEffect(() => {
        const requiredDocs = (amendmentApplication?.amendmentData as NonFumigationAmendmentType)?.inclusionOfGodown?.requiredDocs;

        if (requiredDocs) {
            setUploadDocuments(getInitialDocs(amendmentApplication?.amendmentData));

            const currentValues = form.getValues();

            form.reset({
                ...currentValues,
                inclusionOfStorageUnit: {
                    ...form.getValues('inclusionOfGodown'),
                    godownDetails: {
                        ...form.getValues('inclusionOfGodown')?.godownDetails,
                        ...((amendmentApplication?.amendmentData as NonFumigationAmendmentType)?.inclusionOfGodown
                            ?.godownDetails || {}),
                    },
                    requiredDocs: requiredDocs || {},
                },
            });
        }
    }, [amendmentApplication?.amendmentData, form, getInitialDocs]);

    const { handleFilesUpload, handleFilesRemove } = createDocumentHandlers<any>({
        form,
        setUploadDocuments,
        id,
        authHeader,
        showLoading,
        hideLoading,
        handleApiError,
        fieldPrefix: 'inclusionOfGodown.requiredDocs',
    });

    return (
        <div className="mb-4 mt-4">
            <DynamicArrayInput
                form={form}
                name="inclusionOfGodown.godownDetails"
                defaultValue={{
                    firmName: '',
                    doorNo: '',
                    vtc: '',
                    mmc: '',
                    district: '',
                    location: '',
                    pinCode: '',
                    coordinates: '',
                }}
                addButton={<span className="text-white">+ Add address</span>}
                title="New Storage Address"
            >
                {(index) => (
                    <div className="border-2 border-[#C1C1C1] rounded-lg p-6 w-full bg-[#F4F4F4] mt-4">
                        <Text className="font-semibold text-md text-black text-left mb-4">Godown {index + 1}</Text>
                        <AddressComponents
                            control={control}
                            namePrefix={`inclusionOfGodown.godownDetails.${index}`}
                            isGeolocation={true}
                        />
                    </div>
                )}
            </DynamicArrayInput>

            <div>
                <Text className="text-2xl font-semibold text-olms-primary-dark-blue mt-4">
                    List of the Required Documents <span className="text-olms-secondary-red">*</span>
                </Text>
                <Text className="text-sm font-semibold text-olms-primary-black mt-2">Godown Inclusion</Text>
                <div className="grid gap-x-20 gap-y-6 mt-5">
                    {requiredDocsFields.map((field) => (
                        <OlmsFileUpload
                            key={field}
                            control={control}
                            name={`inclusionOfGodown.requiredDocs.${field}`}
                            label={field}
                            text={fieldToEnumMap[field]}
                            selectedFiles={uploadDocuments[field]?.map((doc) => doc.name) || []}
                            onFileUpload={(files) => handleFilesUpload(files, field)}
                            onRemove={(doc) => handleFilesRemove(doc, field, id, amendmentApplication)}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
}
