import { useFormContext, UseFormReturn } from 'react-hook-form';
import { RequiredDocsForFertilizersCancellationOfLicense } from '@/sharedutilities/enum/amendments';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { useSession } from 'next-auth/react';
import { useSearchParams } from 'next/navigation';
import { useLoading } from '@/hooks/use-loading';
import { Text } from '@/components/ui/typography';
import { createDocumentHandlers } from '@/components/utils/document-utils';
import { FertilizerApplicationDataType } from '@/sharedinterfaces/seeds/seedsTypes';
import {
    FertilizersManufacturingLicenseAmendments,
    RequiredDocsForCancellationOfLicense,
} from '@/sharedinterfaces/fertilizers/amendment/manufacturing/fertilizersLicenseAmendments';
import { FertilizerFileUpload } from '@/components/utils/fertilizerFileUpload';
import { SubCategory } from '@/sharedutilities/enum/type';

type RequiredDocsFieldPaths = keyof RequiredDocsForCancellationOfLicense;


const fieldToEnumMap: Record<RequiredDocsFieldPaths, string> = {
    requestLetter: RequiredDocsForFertilizersCancellationOfLicense.REQUEST_LETTER,
    existingFormF: RequiredDocsForFertilizersCancellationOfLicense.EXISTING_FORM_F,
    existingFormA2: RequiredDocsForFertilizersCancellationOfLicense.EXISTING_FORM_A2,
};

export function FertilizersCancellationOfLicense({
    amendmentApplication,
    form,
    subCategory,
}: {
    amendmentApplication: FertilizerApplicationDataType;
    form: UseFormReturn<any>;
    subCategory: string;
}) {
    const { control, formState } = useFormContext();
    const { data: session } = useSession();
    const { showLoading, hideLoading } = useLoading();
    const accessToken = session?.accessToken ?? '';
    const searchParams = useSearchParams();
    const id = searchParams.get("applicationId") ?? "";
    const authHeader = `Bearer ${accessToken}`;
    const handleApiError = useApiErrorHandler();

    const requiredDocsFields: RequiredDocsFieldPaths[] = useMemo(() => {
        return subCategory === SubCategory.MANUFACTURING_F_LICENSE ? ['requestLetter', 'existingFormF']
            : ['requestLetter', 'existingFormA2'];
    }, [subCategory]);

    const getInitialDocs = useCallback(
        (data?: FertilizersManufacturingLicenseAmendments): RequiredDocsForCancellationOfLicense => ({
            requestLetter: data?.cancellationOfLicense?.requiredDocs?.requestLetter || [],
            existingFormF: data?.cancellationOfLicense?.requiredDocs?.existingFormF || [],
            existingFormA2: data?.cancellationOfLicense?.requiredDocs?.existingFormA2 || [],
        }),
        []
    );

    const [uploadDocuments, setUploadDocuments] = useState<RequiredDocsForCancellationOfLicense>(() =>
        getInitialDocs(amendmentApplication?.amendmentData)
    );

    useEffect(() => {
        const requiredDocs = (amendmentApplication?.amendmentData as FertilizersManufacturingLicenseAmendments)
            ?.cancellationOfLicense?.requiredDocs;
        if (requiredDocs) {
            setUploadDocuments(getInitialDocs(amendmentApplication?.amendmentData));
            form.reset({
                ...form.getValues(),
                cancellationOfLicense: {
                    ...form.getValues('cancellationOfLicense'),
                    requiredDocs: {
                        requestLetter: requiredDocs?.requestLetter || [],
                        existingFormF: requiredDocs?.existingFormF || [],
                        existingFormA2: requiredDocs?.existingFormA2 || [],
                    },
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
        fieldPrefix: 'cancellationOfLicense.requiredDocs',
    });

    return (
        <div className="mb-4 mt-4">
            <Text className="text-2xl font-semibold text-olms-primary-dark-blue mt-4">
                List of Required Documents <span className="text-olms-secondary-red">*</span>
            </Text>
            <Text className="text-sm font-semibold text-olms-primary-dark-blue my-4">
                You can upload multiple files in each field (up to 10 MB per file)
            </Text>

            <div className="grid gap-x-20 gap-y-6 mt-2">
                {requiredDocsFields.map((field) => (
                    <FertilizerFileUpload
                        key={field}
                        control={control}
                        name={`cancellationOfLicense.requiredDocs.${field}`}
                        label={field}
                        text={fieldToEnumMap[field]}
                        selectedFiles={uploadDocuments[field]?.map((doc) => doc.name) || []}
                        onFileUpload={(files) => handleFilesUpload(files, field)}
                        onRemove={(doc) => handleFilesRemove(doc, field, id, amendmentApplication)}
                    />
                ))}
            </div>
        </div>
    );
}
