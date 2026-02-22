import { OlmsFileUpload } from '@/components/olmsFileUpload';
import { useFormContext, UseFormReturn } from 'react-hook-form';
import { useCallback, useEffect, useState } from 'react';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { useSession } from 'next-auth/react';
import { useParams, useSearchParams } from 'next/navigation';
import { useLoading } from '@/hooks/use-loading';
import { Text } from '@/components/ui/typography';
import { createDocumentHandlers } from '@/components/utils/document-utils';
import { PesticidesManufacturingAmendmentApplicationtype } from '@/sharedinterfaces/seeds/seedsTypes';

import {
    NonFumigationAmendmentType,
    RequiredDocsForCancellationOfLicense,
} from '@/sharedinterfaces/pesticides/amendment/non-fumigation/NonFumigation';
import { SurrenderLabels } from '@/sharedutilities/enum/amendments';

type RequiredDocsFieldPaths = keyof RequiredDocsForCancellationOfLicense;

const requiredDocsFields: RequiredDocsFieldPaths[] = ['licenseCopy', 'inspectionReport'];

const fieldToEnumMap: Record<RequiredDocsFieldPaths, string> = {
    licenseCopy: SurrenderLabels.LICENSE_COPY,
    inspectionReport: SurrenderLabels.INSPECTION_REPORT,
};

export function SurrenderLicense({
    amendmentApplication,
    form,
}: {
    amendmentApplication: PesticidesManufacturingAmendmentApplicationtype;
    form: UseFormReturn<any>;
}) {
    const { control, formState } = useFormContext();
    const { data: session } = useSession();
    const { showLoading, hideLoading } = useLoading();
    const accessToken = session?.accessToken ?? '';
    const searchParams = useSearchParams();
    const id = searchParams.get("applicationId") ?? "";
    const authHeader = `Bearer ${accessToken}`;
    const handleApiError = useApiErrorHandler();

    useEffect(() => {
        console.log('formstate.errors', JSON.stringify(formState.errors));
    }, [formState.errors]);

    const getInitialDocs = useCallback(
        (data?: NonFumigationAmendmentType): RequiredDocsForCancellationOfLicense => ({
            licenseCopy: (data as NonFumigationAmendmentType)?.cancellationOfLicense?.requiredDocs?.licenseCopy || [],
            inspectionReport: (data as NonFumigationAmendmentType)?.cancellationOfLicense?.requiredDocs?.inspectionReport || [],
        }),
        []
    );

    const [uploadDocuments, setUploadDocuments] = useState<RequiredDocsForCancellationOfLicense>(() =>
        getInitialDocs(amendmentApplication?.amendmentData)
    );

    useEffect(() => {
        const requiredDocs = (amendmentApplication?.amendmentData as NonFumigationAmendmentType)?.cancellationOfLicense
            ?.requiredDocs;
        if (requiredDocs) {
            setUploadDocuments(getInitialDocs(amendmentApplication?.amendmentData as NonFumigationAmendmentType));
            form.reset({
                ...form.getValues(),
                cancellationOfLicense: {
                    ...form.getValues('cancellationOfLicense'),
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
        fieldPrefix: 'cancellationOfLicense.requiredDocs',
    });

    return (
        <div className="mb-4 mt-4">
            <div>
                <Text className="text-2xl font-semibold text-olms-primary-dark-blue mt-8">
                    List of the required documents <span className="text-olms-secondary-red">*</span>
                </Text>
                <Text className="text-sm font-semibold text-olms-primary-black mt-2">Cancellation / Surrender of License</Text>
                <div className="grid gap-x-20 gap-y-6 mt-2">
                    {requiredDocsFields.map((field) => (
                        <OlmsFileUpload
                            key={field}
                            control={control}
                            name={`cancellationOfLicense.requiredDocs.${field}`}
                            label={field}
                            text={fieldToEnumMap[field]}
                            selectedFiles={uploadDocuments[field]?.map((doc) => doc.name) || []}
                            onFileUpload={(files) => handleFilesUpload(files, field)}
                            onRemove={(doc) =>
                                handleFilesRemove(doc, field, amendmentApplication?.id || '', amendmentApplication)
                            }
                        />
                    ))}
                </div>
            </div>
        </div>
    );
}
