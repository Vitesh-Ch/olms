import { OlmsFileUpload } from '@/components/olmsFileUpload';
import { useFormContext, UseFormReturn } from 'react-hook-form';
import { useCallback, useEffect, useState } from 'react';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { useSession } from 'next-auth/react';
import { useParams, useRouter } from 'next/navigation';
import { useLoading } from '@/hooks/use-loading';
import { Text } from '@/components/ui/typography';
import { ArrowLeft } from 'lucide-react';
import { createDocumentHandlers } from '@/components/utils/document-utils';
import { PesticidesManufacturingAmendmentApplicationtype } from '@/sharedinterfaces/seeds/seedsTypes';

import {
    NonFumigationAmendmentType,
    RequiredDocsForDuplicateLicense,
} from '@/sharedinterfaces/pesticides/amendment/non-fumigation/NonFumigation';
import { DuplicateLabels } from '@/sharedutilities/enum/amendments';

type RequiredDocsFieldPaths = keyof RequiredDocsForDuplicateLicense;

const requiredDocsFields: RequiredDocsFieldPaths[] = ['representationOfDealer', 'inspectionReport', 'gst', 'photos'];

const fieldToEnumMap: Record<RequiredDocsFieldPaths, string> = {
    representationOfDealer: DuplicateLabels.REPRESENTAION_OF_DEALER,
    inspectionReport: DuplicateLabels.INSPECTION_REPORT,
    gst: DuplicateLabels.GST,
    photos: DuplicateLabels.PHOTOS,
};

export function DuplicateLicense({
    amendmentApplication,
    form,
}: {
    amendmentApplication: PesticidesManufacturingAmendmentApplicationtype;
    form: UseFormReturn<any>;
}) {
    const router = useRouter();
    const { control, formState } = useFormContext();
    const { data: session } = useSession();
    const { showLoading, hideLoading } = useLoading();
    const accessToken = session?.accessToken ?? '';
    const { id } = useParams<{ id: string }>();
    const authHeader = `Bearer ${accessToken}`;
    const handleApiError = useApiErrorHandler();

    useEffect(() => {
        console.log('formstate.errors', JSON.stringify(formState.errors));
    }, [formState.errors]);

    const getInitialDocs = useCallback(
        (data?: NonFumigationAmendmentType): RequiredDocsForDuplicateLicense => ({
            representationOfDealer:
                (data as NonFumigationAmendmentType)?.duplicateLicense?.requiredDocs?.representationOfDealer || [],
            inspectionReport: (data as NonFumigationAmendmentType)?.duplicateLicense?.requiredDocs?.inspectionReport || [],
            gst: (data as NonFumigationAmendmentType)?.duplicateLicense?.requiredDocs?.gst || [],
            photos: (data as NonFumigationAmendmentType)?.duplicateLicense?.requiredDocs?.photos || [],
        }),
        []
    );

    const [uploadDocuments, setUploadDocuments] = useState<RequiredDocsForDuplicateLicense>(() =>
        getInitialDocs(amendmentApplication?.amendmentData)
    );

    useEffect(() => {
        const requiredDocs = (amendmentApplication?.amendmentData as NonFumigationAmendmentType)?.duplicateLicense?.requiredDocs;
        if (requiredDocs) {
            setUploadDocuments(getInitialDocs(amendmentApplication?.amendmentData as NonFumigationAmendmentType));
            form.reset({
                ...form.getValues(),
                duplicateLicense: {
                    ...form.getValues('duplicateLicense'),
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
        fieldPrefix: 'duplicateLicense.requiredDocs',
    });

    return (
        <div className="mb-4 mt-4">
            <div>
                <div className="flex items-center gap-3 mt-8">
                    <Text className="text-2xl font-semibold text-olms-primary-dark-blue">
                        List of the required documents <span className="text-olms-secondary-red">*</span>
                    </Text>
                </div>
                <Text className="text-sm font-semibold text-olms-primary-black mt-2">Duplicate License</Text>
                <div className="grid gap-x-20 gap-y-6 mt-2">
                    {requiredDocsFields.map((field) => (
                        <OlmsFileUpload
                            key={field}
                            control={control}
                            name={`duplicateLicense.requiredDocs.${field}`}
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
